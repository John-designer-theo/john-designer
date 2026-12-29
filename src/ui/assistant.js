
(() => {
  const NOTE = "";
  const T = {
    en: { open:'Ask me', ph:'Type a question', send:'Send', hi:'Hi! I am an automated guide to this portfolio. Pick a topic or ask.', services:'Services', work:'Projects', flow:'Workflow', langs:'Languages', contact:'Contact', brief:'Build a brief', flowA:'Discovery, then concept and direction, then production, then delivery and revisions.', langsA:'This site is available in English, Arabic and French.', none:'I do not have that answer. Please contact John directly.', price:'Pricing and timing depend on the scope. Send a brief for a quote.', q1:'Which service do you need?', q2:'What is your timeline?', q3:'Budget and currency? (for example 5000 EGP)', q4:'Any notes?', skip:'Skip', title:'Project brief', copy:'Copy', copied:'Copied.', fail:'Select the text and copy it.', wa:'WhatsApp', mail:'Email', found:'Matching projects:', P:'Problem', D:'Decision', O:'Outcome' },
    ar: { open:'اسألني', ph:'اكتب سؤالك', send:'إرسال', hi:'أهلًا! أنا دليل آلي لهذا المعرض. اختر موضوعًا أو اكتب سؤالك.', services:'الخدمات', work:'المشاريع', flow:'طريقة العمل', langs:'اللغات', contact:'التواصل', brief:'جهّز طلبك', flowA:'الاستكشاف، ثم الفكرة والتوجه، ثم الإنتاج، ثم التسليم والتعديلات.', langsA:'الموقع متاح بالعربية والإنجليزية والفرنسية.', none:'لا أملك إجابة لهذا السؤال. تواصل مباشرة من فضلك.', price:'السعر والمدة يتوقفان على حجم العمل. أرسل طلبك لتحصل على عرض.', q1:'ما الخدمة التي تحتاجها؟', q2:'ما الجدول الزمني؟', q3:'ما الميزانية والعملة؟', q4:'هل لديك ملاحظات؟', skip:'تخطَّ', title:'طلب مشروع', copy:'نسخ', copied:'تم النسخ.', fail:'حدّد النص وانسخه.', wa:'واتساب', mail:'البريد', found:'مشاريع مطابقة:', P:'التحدي', D:'القرار', O:'النتيجة' },
    fr: { open:'Une question ?', ph:'Posez votre question', send:'Envoyer', hi:'Bonjour ! Je suis un guide automatique de ce portfolio. Choisissez un sujet ou écrivez.', services:'Services', work:'Projets', flow:'Méthode', langs:'Langues', contact:'Contact', brief:'Créer un brief', flowA:'Découverte, concept et direction, production, puis livraison et retouches.', langsA:'Ce site existe en anglais, arabe et français.', none:'Je n’ai pas cette réponse. Contactez John directement.', price:'Le tarif et le délai dépendent du projet. Envoyez un brief pour un devis.', q1:'Quel service recherchez-vous ?', q2:'Quel est votre calendrier ?', q3:'Budget et devise ?', q4:'Des précisions ?', skip:'Passer', title:'Brief de projet', copy:'Copier', copied:'Copié.', fail:'Sélectionnez le texte et copiez-le.', wa:'WhatsApp', mail:'E-mail', found:'Projets correspondants :', P:'Problème', D:'Décision', O:'Résultat' } };
  const chipText = {"en": {"recommend": "Recommend a service", "nav": "Show me around", "handoff": "WhatsApp or email", "spec": "Client vs Spec Work", "priceChip": "Pricing and scope", "clear": "Clear chat", "fill": "Fill request form", "back": "Back", "goal": "What do you need?", "g1": "Build a brand", "g2": "Promote on social", "g3": "Cover an event", "g4": "Run an event", "g5": "Print something", "where": "Where to?", "specA": "Client Work was made for a client. Spec Work is a self-initiated concept, not commissioned.", "price": "Pricing and scope"}, "ar": {"recommend": "رشّح لي خدمة", "nav": "دليل الموقع", "handoff": "واتساب أو بريد", "spec": "أعمال العملاء والمقترحة", "clear": "مسح المحادثة", "fill": "املأ نموذج الطلب", "back": "رجوع", "goal": "ماذا تحتاج؟", "g1": "بناء هوية", "g2": "الترويج على السوشيال", "g3": "تغطية فعالية", "g4": "تنظيم فعالية", "g5": "طباعة", "where": "إلى أين؟", "specA": "أعمال العملاء نُفذت لعميل. الأعمال المقترحة مشاريع ذاتية غير مكلَّف بها.", "priceChip": "الأسعار ونطاق العمل"}, "fr": {"recommend": "Conseillez-moi un service", "nav": "Visiter le site", "handoff": "WhatsApp ou e-mail", "spec": "Projets clients ou libres", "clear": "Effacer", "fill": "Remplir le formulaire", "back": "Retour", "goal": "De quoi avez-vous besoin ?", "g1": "Créer une marque", "g2": "Promouvoir sur les réseaux", "g3": "Couvrir un événement", "g4": "Organiser un événement", "g5": "Imprimer", "where": "Où aller ?", "specA": "Les projets clients sont des commandes. Les projets libres sont des concepts personnels.", "priceChip": "Tarifs et périmètre"}};
  for (const l in chipText) Object.assign(T[l], chipText[l]);
  T.en.price = "Price depends on the service, quantity, deadline, usage and revision rounds. Build a brief to get a quote.";
  T.ar.price = "يعتمد السعر على الخدمة والكمية والموعد والاستخدام وعدد جولات التعديل. جهّز طلبك للحصول على عرض سعر.";
  T.fr.price = "Le tarif dépend du service, de la quantité, du délai, de l’usage et des retours. Créez un brief pour un devis.";
  const $ = s => document.querySelector(s), lang = () => T[document.documentElement.lang] ? document.documentElement.lang : 'en', t = k => T[lang()][k];
  const tx = s => ({ ar: AR, fr: FR }[lang()]?.[s]) || s, C = PORTFOLIO_DATA.contact;
  const fab = $('#ai-fab'), panel = $('#ai'), log = $('#ai-log'), chips = $('#ai-chips'), form = panel.querySelector('form'), input = form.querySelector('input');
  let step = -1, brief = [];
  const say = (text, me) => { const p = document.createElement('p'); p.textContent = text; p.dir = 'auto'; if (me) p.className = 'me'; log.append(p); log.scrollTop = log.scrollHeight; };
  const chip = (label, fn, href) => { const b = document.createElement(href ? 'a' : 'button'); b.textContent = label; if (href) { b.href = href; b.target = '_blank'; b.rel = 'noopener noreferrer'; } else { b.type = 'button'; b.onclick = fn; } chips.append(b); };
  const menu = () => { chips.replaceChildren(); ['recommend','brief','nav','handoff','services','spec','price','flow','langs','clear'].forEach(k => chip(t(k === 'price' ? 'priceChip' : k), () => { say(t(k === 'price' ? 'priceChip' : k), true); answer(k); })); };
  const ask = () => { chips.replaceChildren(); say(t('q' + (step + 1))); if (step === 0) CAT.forEach(s => chip(tx(s[0]), () => take(tx(s[0])))); else chip(t('skip'), () => take('—')); };
  const take = v => {
    say(v, true); brief.push(v);
    if (++step < 4) return ask();
    step = -1;
    const text = t('title') + '\n' + brief.map((v, i) => `${t('q' + (i + 1))} ${v}`).join('\n');
    say(text); menu();
    chip(t('fill'), () => fill(text));
    chip(t('copy'), () => navigator.clipboard?.writeText(text).then(() => say(t('copied')), () => say(t('fail'))) ?? say(t('fail')));
    chip(t('wa'), null, `https://wa.me/${C.phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`);
    chip(t('mail'), null, `mailto:${C.email}?subject=${encodeURIComponent(t('title'))}&body=${encodeURIComponent(text)}`);
    chips.prepend(...[...chips.children].slice(-4));
  };
  const answer = k => {
    if (k === 'clear') return paint();
    if (k === 'recommend') { chips.replaceChildren(); say(t('goal'));
      return [[0, 'g1'], [2, 'g2'], [7, 'g3'], [8, 'g4'], [9, 'g5']].forEach(([i, g]) => chip(t(g), () => {
        say(t(g), true); say(tx(CAT[i][0]) + '\n' + CAT[i][1].map(tx).join(', '));
        brief = [tx(CAT[i][0])]; step = 1; ask(); })); }
    if (k === 'nav') { chips.replaceChildren(); say(t('where'));
      [['services', 'services'], ['work', 'work'], ['request', 'brief'], ['contact', 'contact']].forEach(([id, label]) => chip(t(label), () => { toggle(false); go(id); }));
      return chip(t('back'), menu); }
    if (k === 'handoff') { chips.replaceChildren(); say(t('contact'));
      chip(t('wa'), null, `https://wa.me/${C.phone.replace(/\D/g, '')}`); chip(t('mail'), null, `mailto:${C.email}`);
      return chip(t('back'), menu); }
    if (k === 'spec') { const n = PORTFOLIO_DATA.projects.filter(p => p.spec).length;
      return say(t('specA') + `\nClient Work: ${PORTFOLIO_DATA.projects.length - n}\nSpec Work: ${n}`); }
    if (k === 'brief') { step = 0; brief = []; return ask(); }
    say({ services: () => CAT.map(s => '• ' + tx(s[0]) + ': ' + s[1].map(tx).join(', ')).join('\n'),
      work: () => PORTFOLIO_DATA.folders.map(f => `• ${tx(f.name)}: ${PORTFOLIO_DATA.projects.filter(p => p.folder === f.key).length}`).join('\n'),
      flow: () => t('flowA'), langs: () => t('langsA'), contact: () => `${C.email}\n${C.phoneLabel}`, price: () => NOTE || t('price') }[k]());
  };
  const go = id => { if (id === 'request') document.querySelectorAll('.stabs [role=tab]')[1].click();
    else if (id === 'services') document.querySelectorAll('.stabs [role=tab]')[0].click();
    document.getElementById(id === 'request' ? 'services' : id).scrollIntoView(); };
  const fill = text => {
    const f = document.getElementById('request'), i = CAT.findIndex(s => tx(s[0]) === brief[0]);
    const box = f.querySelector(`[name=svc][value="${i}"]`);
    if (box) { box.checked = true; box.dispatchEvent(new Event('input', { bubbles: true })); }
    f.elements.details.value = text; f.elements.details.dispatchEvent(new Event('input', { bubbles: true }));
    toggle(false); go('request'); f.elements.client.focus();
  };
  const KEYS = { spec:/spec|client work|مقترح|fictif/i, brief:/brief|quote|طلب|devis/i, price:/price|cost|long|deadline|سعر|تكلفة|مدة|prix|tarif|délai/i, contact:/contact|email|phone|whats|تواصل|رقم|بريد|joindre/i, services:/service|offer|خدم|proposez/i, flow:/process|workflow|how do|طريقة|خطوات|méthode/i, langs:/language|لغ|langue/i };
  form.onsubmit = async e => {
    e.preventDefault(); const q = input.value.trim(); if (!q) return; input.value = '';
    if (step >= 0) return take(q);
    say(q, true);
    const k = Object.keys(KEYS).find(k => KEYS[k].test(q));
    if (k) return answer(k);
    const words = q.toLowerCase().split(/\s+/).filter(w => w.length > 2);
    const hits = PORTFOLIO_DATA.projects.filter(p => words.some(w => `${p.title} ${p.tag} ${p.deliverables}`.toLowerCase().includes(w))).slice(0, 4);
    if (hits.length) return say(t('found') + '\n' + hits.map(p => `• ${p.title}: ${p.deliverables}`).join('\n'));
    if (window.PORTFOLIO_AI_ENDPOINT) try {
      const r = await fetch(window.PORTFOLIO_AI_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: q, lang: lang() }) });
      const d = await r.json(); if (r.ok && d.answer) return say(String(d.answer));
    } catch {}
    say(t('none'));
  };
  const paint = () => { fab.textContent = t('open'); input.placeholder = t('ph'); input.setAttribute('aria-label', t('ph')); form.querySelector('button').textContent = t('send'); step = -1; log.replaceChildren(); say(t('hi')); menu(); };
  const toggle = on => { panel.hidden = !on; fab.setAttribute('aria-expanded', on); (on ? input : fab).focus(); };
  fab.onclick = () => toggle(panel.hidden);
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
  document.addEventListener('langchange', paint); paint();

  /* Share links and case notes */
  const slug = p => 'case-' + `${p.folder}-${p.title}`.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
  const base = showCase;
  showCase = i => {
    base(i);
    const p = visible()[i], box = document.createElement('div'); box.className = 'pdo';
    [['P', p.problem || p.brief], ['D', p.decision || p.deliverables], ['O', p.outcome]].forEach(([k, v]) => {
      if (!v) return; const d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span');
      b.textContent = t(k); s.textContent = v; s.dir = 'auto'; d.append(b, s); box.append(d);
    });
    folder.querySelector('.gallery')?.before(box);
    history.replaceState(null, '', '#' + slug(p));
  };
  folder.addEventListener('click', e => { if (e.target.closest('[data-back]')) history.replaceState(null, '', location.pathname + location.search); });
  folder.addEventListener('close', () => { if (location.hash.startsWith('#case-')) history.replaceState(null, '', location.pathname + location.search); });
  const route = () => {
    let h; try { h = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const p = h.startsWith('case-') && PORTFOLIO_DATA.projects.find(p => slug(p) === h);
    if (!p) return;
    openFolder(p.folder); showCase(visible().findIndex(x => slug(x) === h));
  };
  addEventListener('hashchange', route); route();
})();
