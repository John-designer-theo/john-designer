
(() => {
  const $ = s => document.querySelector(s), root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)');
  const theme = $('#theme');
  const paint = () => { const night = root.dataset.theme === 'night'; theme.textContent = night ? 'Light' : 'Night'; theme.setAttribute('aria-pressed', night); };
  theme.addEventListener('click', () => { root.dataset.theme = root.dataset.theme === 'night' ? 'light' : 'night'; try { localStorage.setItem('theme', root.dataset.theme); } catch {} paint(); });
  paint();

  /* Focus blur: highlight the chosen folder, then open it */
  let busy = false;
  const later = fn => { busy = true; setTimeout(() => { busy = false; fn(); }, still.matches ? 0 : 420); };
  const clear = () => { document.body.classList.remove('focusing'); document.querySelectorAll('.picked').forEach(x => x.classList.remove('picked')); };
  document.addEventListener('click', e => {
    const hit = e.target.closest('.card, [data-case]');
    if (!hit) return;
    e.stopPropagation();
    if (busy) return;
    clear();
    (hit.closest('.cs') || hit).classList.add('picked');
    document.body.classList.add('focusing');
    later(() => {
      openFolder(hit.dataset.case || hit.dataset.folder);
      if (hit.dataset.case) showCase(visible().findIndex(p => p.title === hit.dataset.title));
    });
  }, true);
  folder.addEventListener('click', e => {
    const tile = e.target.closest('[data-open]');
    if (!tile) return;
    e.stopPropagation();
    if (busy) return;
    tile.classList.add('picked'); tile.parentElement.classList.add('picking');
    later(() => { if (folder.open) showCase(Number(tile.dataset.open)); });
  }, true);
  folder.addEventListener('close', clear);

  /* Services tabs */
  const tabs = [...document.querySelectorAll('.stabs [role=tab]')];
  const select = tab => tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = !on; });
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => { if (!/^Arrow(Left|Right)$/.test(e.key)) return; const n = tabs[(i + 1) % tabs.length]; select(n); n.focus(); });
  });
  select(tabs[0]);

  /* Request builder: deterministic summary in the chosen output language */
  const form = $('#request'), out = $('#req-out'), text = $('#req-text'), msg = $('#req-msg'), el = form.elements;
  let chosen = false;
  const sync = () => { form.querySelectorAll('.svc').forEach(s => { const off = !s.querySelector('[name=svc]').checked; s.querySelectorAll('select, .add').forEach(x => { x.disabled = off; }); }); };
  const fresh = () => { out.hidden = true; msg.textContent = ''; $('#print-req').textContent = ''; };
  form.addEventListener('input', e => { if (e.target.name === 'out') chosen = true; e.target.removeAttribute('aria-invalid'); const s = e.target.parentElement.querySelector('.err'); if (s) s.textContent = ''; sync(); fresh(); });
  form.addEventListener('reset', () => setTimeout(() => { chosen = false; el.out.value = root.lang; form.querySelectorAll('.err').forEach(x => { x.textContent = ''; }); form.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid')); sync(); fresh(); }));
  document.addEventListener('langchange', () => { if (!chosen) el.out.value = root.lang; fresh(); form.querySelectorAll('.err').forEach(x => { x.textContent = ''; }); });
  el.out.value = root.lang;
  document.querySelectorAll('[data-req]').forEach(b => b.addEventListener('click', () => { select(tabs[1]); const c = form.querySelectorAll('[name=svc]')[b.dataset.req]; c.checked = true; sync(); fresh(); c.focus(); c.closest('.svc').scrollIntoView({ block: 'center' }); }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    let bad;
    form.querySelectorAll('input:not([type=checkbox])').forEach(i => {
      const ok = i.checkValidity() && !(i.required && !i.value.trim());
      i.setAttribute('aria-invalid', !ok);
      i.parentElement.querySelector('.err').textContent = ok ? '' : i.value.trim() ? 'Enter a valid value.' : 'This field is required.';
      if (!ok) bad ||= i;
    });
    if (bad) return bad.focus();
    const picked = [...form.querySelectorAll('[name=svc]:checked')];
    if (!picked.length) { msg.textContent = 'Choose at least one service.'; return form.querySelector('[name=svc]').focus(); }
    const lang = el.out.value, L = s => ({ ar: AR, fr: FR }[lang]?.[s]) || s, v = n => el[n].value.trim() || '—';
    const line = (k, x) => `${L(k)}: ${x}`;
    text.value = [L('Service request'), line('Client name', v('client')), line('Phone / WhatsApp', v('tel')), line('Email', v('email')), line('Client type', L(v('ctype'))),
      ...picked.map(c => { const s = CAT[c.value], o = c.closest('.svc').querySelector('select').value; const adds = [...c.closest('.svc').querySelectorAll('.add:checked')].map(a => L(s[1][a.value])).join(lang === 'ar' ? '، ' : ', '); return `• ${L(s[0])}: ${L(s[1][o])}${adds ? ` — ${adds}` : ''}`; }),
      line('Target date', v('date')), line('Date flexibility', L(v('flex'))), line('Budget', el.budget.value ? `${v('budget')} ${L(v('cur'))}` : '—'),
      line('Preferred reply', L(v('reply'))), line('Reference link (optional)', safeUrl(v('ref')) || '—'), line('Project brief', v('details'))].join('\n');
    const c = PORTFOLIO_DATA.contact;
    $('#req-wa').href = `https://wa.me/${c.phone.replace(/\D/g, '')}?text=${encodeURIComponent(text.value)}`;
    $('#req-mail').href = `mailto:${c.email}?subject=${encodeURIComponent(L('Service request'))}&body=${encodeURIComponent(text.value)}`;
    $('#print-req').textContent = text.value;
    out.hidden = false; msg.textContent = 'Request ready. Choose how to send it.';
  });
  $('#req-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(text.value); msg.textContent = 'Copied.'; }
    catch { text.select(); msg.textContent = 'Press Ctrl+C or Cmd+C to copy.'; }
  });
})();
