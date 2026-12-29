// Sources of truth: src/data/portfolio.js, src/data/assets.js, src/i18n.js. Never edit backend/generated/.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import vm from 'node:vm';
const root = new URL('../', import.meta.url), check = process.argv.includes('--check');
const box = vm.createContext({ document: { querySelector: () => null, querySelectorAll: () => [] }, URL });
box.window = box;
const read = f => readFileSync(new URL(f, root), 'utf8');
const get = (code, expr) => JSON.parse(vm.runInContext(`(()=>{${code};return JSON.stringify(${expr})})()`, box));
const i18n = read('src/i18n.js').split('\n');
const line = n => i18n.find(l => l.startsWith(`const ${n} =`)) ?? (() => { throw new Error(`missing ${n}`); })();
const assets = get(read('src/data/assets.js'), 'ASSETS');
const data = get(read('src/data/portfolio.js'), 'PORTFOLIO_DATA');
data.services = get(line('CAT'), 'CAT').map(([name, options]) => ({ name, options }));
data.assets = assets;
for (const f of Object.values(assets)) readFileSync(new URL(f, root));
const out = { 'portfolio.json': data, 'i18n.json': { ar: get(line('AR'), 'AR'), fr: get(line('FR'), 'FR') } };
mkdirSync(new URL('backend/generated/', root), { recursive: true });
for (const [name, value] of Object.entries(out)) {
  const file = new URL(`backend/generated/${name}`, root), next = JSON.stringify(value);
  if (!check) writeFileSync(file, next);
  else if (read(`backend/generated/${name}`) !== next) { console.error(`${name} is stale`); process.exitCode = 1; }
}
// The page CSP must allow the API it is configured to call.
const api = read('src/config.js').match(/API_BASE\s*=\s*['"]([^'"]*)['"]/)?.[1];
const csp = read('index.html').match(/connect-src ([^;"]*)/)?.[1].split(' ') ?? [];
if (api && !csp.includes(new URL(api).origin)) { console.error(`add ${new URL(api).origin} to connect-src in index.html`); process.exitCode = 1; }
