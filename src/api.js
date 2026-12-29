(() => {
  const form = document.getElementById('request'); if (!form) return;
  const trap = Object.assign(document.createElement('input'), { name: 'website', tabIndex: -1, autocomplete: 'off' });
  trap.setAttribute('aria-hidden', 'true'); trap.style.cssText = 'position:absolute;opacity:0;width:1px;height:1px;pointer-events:none';
  form.append(trap);
  form.addEventListener('submit', async () => {
    // runs after the brief builder has validated and written the summary
    const msg = document.getElementById('req-msg'), v = n => form.elements[n]?.value.trim() || '';
    if (!window.API_BASE || document.getElementById('req-out').hidden) return;
    try {
      const r = await fetch(window.API_BASE + '/api/briefs', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: v('client'), email: v('email'), phone: v('tel'), summary: document.getElementById('req-text').value, website: trap.value }) });
      if (!r.ok) throw 0;
      msg.textContent = 'Request saved. You can also send it by WhatsApp or email.';
    } catch { msg.textContent = 'Could not save online. Please send it by WhatsApp or email.'; }
  });
})();
