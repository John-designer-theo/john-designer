import data from '../generated/portfolio.json' with { type: 'json' };
import dict from '../generated/i18n.json' with { type: 'json' };

interface Env { DB: any; ALLOWED_ORIGINS: string; IP_SALT: string; WEBHOOK_URL?: string }
const EMAIL = /^[^\s@,;:"()\\?&]+@[^\s@,;:"()\\?&]+\.[^\s@,;:"()\\?&]+$/;
const PHONE = /^\+?[\d\u0660-\u0669 ().-]{6,30}$/;
const hex = async (s: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const clean = (v: unknown, max: number) => typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069<>]/g, '').trim().slice(0, max) : '';
const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff', ...headers } });
const fail = (status: number, code: string, h: Record<string, string>) => json({ error: { code } }, status, h);

function localize(value: any, d: Record<string, string>, key = ''): any {
  if (Array.isArray(value)) return value.map(v => localize(v, d, key));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, k === 'assets' || k === 'contact' ? v : localize(v, d, k)]));
  // keys that drive logic stay untranslated; missing strings fall back to English
  return typeof value === 'string' && !['key', 'folder', 'tab'].includes(key) ? d[value] ?? value : value;
}

export default {
  async fetch(req: Request, env: Env, ctx?: { waitUntil(p: Promise<unknown>): void }): Promise<Response> {
    const url = new URL(req.url), origin = req.headers.get('Origin') ?? '';
    const allowed = (env.ALLOWED_ORIGINS ?? '').split(',').map(s => s.trim()).includes(origin);
    const h: Record<string, string> = { Vary: 'Origin', ...(allowed ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET,POST', 'Access-Control-Allow-Headers': 'Content-Type' } : {}) };
    try {
      if (req.method === 'OPTIONS') return new Response(null, { status: allowed ? 204 : 403, headers: h });

      if (req.method === 'GET' && url.pathname === '/api/portfolio') {
        const lang = url.searchParams.get('lang') ?? 'en';
        if (!['en', 'ar', 'fr'].includes(lang)) return fail(400, 'bad_lang', h);
        const body = localize(data, (dict as any)[lang] ?? {});
        const etag = `"${(await hex(JSON.stringify(body))).slice(0, 24)}"`;
        const cache = { ...h, ETag: etag, 'Cache-Control': 'public, max-age=300' };
        return req.headers.get('If-None-Match')?.split(',').some(t => t.trim().replace(/^W\//, '') === etag) ? new Response(null, { status: 304, headers: cache }) : json(body, 200, cache);
      }

      if (req.method === 'POST' && url.pathname === '/api/briefs') {
        if (!allowed) return fail(403, 'origin', h);
        if (!req.headers.get('Content-Type')?.startsWith('application/json')) return fail(415, 'content_type', h);
        if (Number(req.headers.get('Content-Length')) > 20000) return fail(413, 'too_large', h);
        const raw = await req.text();
        if (new TextEncoder().encode(raw).length > 20000) return fail(413, 'too_large', h);
        let b: any; try { b = JSON.parse(raw); } catch { return fail(400, 'bad_json', h); }
        if (b?.website) return json({ ok: true }, 202, h); // honeypot
        const line = (v: unknown, max: number) => clean(v, max).replace(/[\r\n\t]+/g, ' ');
        const name = line(b?.name, 100), email = line(b?.email, 200), phone = line(b?.phone, 30), summary = clean(b?.summary, 6000);
        if (!name || !summary || (!email && !phone) || (email && !EMAIL.test(email)) || (phone && !PHONE.test(phone))) return fail(422, 'invalid_fields', h);
        if (!env.IP_SALT) { console.error('IP_SALT missing'); return fail(500, 'server_error', h); }
        const ip = await hex(env.IP_SALT + (req.headers.get('CF-Connecting-IP') ?? ''));
        const now = Math.floor(Date.now() / 1000);
        // one statement, so parallel requests cannot slip past the limit (5 per hour)
        const res = await env.DB.prepare('INSERT INTO briefs (id,name,email,phone,summary,ip_hash,created_at) SELECT ?1,?2,?3,?4,?5,?6,?7 WHERE (SELECT COUNT(*) FROM briefs WHERE ip_hash=?6 AND created_at>?7-3600)<5')
          .bind(crypto.randomUUID(), name, email, phone, summary, ip, now).run();
        if (!res.meta.changes) return fail(429, 'rate_limited', { ...h, 'Retry-After': '3600' });
        if (env.WEBHOOK_URL) {
          const send = fetch(env.WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, phone, summary }) })
            .then(r => { if (!r.ok) console.error('webhook', r.status); }).catch(e => console.error('webhook', e.message));
          ctx?.waitUntil(send);
        }
        return json({ ok: true }, 201, h);
      }
      return fail(404, 'not_found', h);
    } catch (e) { console.error(e); return fail(500, 'server_error', h); }
  },
};
