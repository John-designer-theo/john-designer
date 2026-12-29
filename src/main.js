
const { contact, folders: G, projects: P } = PORTFOLIO_DATA;
const EMAIL = contact.email, PHONE = contact.phone;
const media = m => typeof m === 'string' ? { src: m } : m;
P.forEach(p => { p.items = p.media.map(media); });
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => root.querySelectorAll(selector);
const folder = $('#folder');
const mailbox = $('#mailbox');
const links = $('.links');
const menu = $('#menu');
const printwork = $('#printwork');

const esc = text => String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const badge = p => p.spec ? '<span class="tagx">Spec Work</span>' : '<span class="tagx client">Client Work</span>';
const alt = p => esc(p.title + (p.spec ? ' (spec work)' : ''));
const img = (src, p) => `<img src="${A(src)}" data-key="${src}" alt="${alt(p)}" loading="lazy" decoding="async">`;
const empty = p => `<span class="empty"><b>${esc(p.title)}</b>Preview coming soon</span>`;
const inFolder = key => P.filter(p => p.folder === key);

/* Image, inline video, or link to a motion piece */
const player = (m, p) => {
  if (!m.video) return img(m.src, p);

  if (/\.(mp4|webm)$/i.test(m.video)) return `<video controls playsinline preload="none" poster="${A(m.src)}" src="${esc(A(m.video))}" aria-label="${alt(p)}"></video>`;
  return `<div>${img(m.src, p)}<a class="btn" href="${esc(m.video)}" target="_blank" rel="noopener noreferrer">Watch motion</a></div>`;
};

/* Counts and contact details come from PORTFOLIO_DATA */
const spec = P.filter(p => p.spec).length;
$('#s-years').textContent = PORTFOLIO_DATA.yearsExperience;
$('#s-total').textContent = P.length;
$('#s-client').textContent = P.length - spec;
$('.note').textContent = `${P.length - spec} client projects and ${spec} self-initiated Spec Work concepts. Open a folder to browse it.`;
const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(contact.subject)}`;
$$('[data-email]').forEach(a => { a.href = mailto; });
$$('.address').forEach(el => { el.textContent = EMAIL; });
$('.ph').textContent = contact.phoneLabel;
$('[data-whatsapp]').href = `https://wa.me/${PHONE.replace(/\D/g, '')}?text=${encodeURIComponent(contact.whatsappText)}`;
{
  $('#mailbox [name="subject"]').value = contact.subject;
  $('#gmail').href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(EMAIL)}&su=${encodeURIComponent(contact.subject)}`;
}

/* Folder cards */
$('.folders').innerHTML = G.map(g => {
  const list = inFolder(g.key);
  const subs = (g.tabs || []).filter(([v]) => list.some(p => p.tab === v));
  return `<button type="button" class="card" data-folder="${g.key}" aria-haspopup="dialog">
    <span class="cover">${g.covers.map(src => `<img decoding="async" src="${A(src)}" alt="" loading="lazy">`).join('')}</span>
    <span class="meta"><b>${esc(g.name)}</b><small>${esc(g.description)}</small>
    <span class="pills"><span class="pill count">${plural(list.length, 'project')}</span>${subs.map(([, label]) => `<span class="pill">${esc(label)}</span>`).join('')}</span></span></button>`;
}).join('');

/* Print-only sheet. Lazy, so nothing extra downloads until the visitor prints. */
printwork.innerHTML = G.map(g => `<h3>${esc(g.name)}</h3><div class="sheet">${
  inFolder(g.key).map(p => p.items.map(m => `<figure>${img(m.src, p)}<figcaption>${esc(p.title)}${p.spec ? ' (Spec Work)' : ''}</figcaption></figure>`).join('')).join('')
}</div>`).join('');

function loadPrintImages() {
  const full = $('#print-all')?.checked;
  document.documentElement.classList.toggle('print-all', !!full);
  const images = [...$$('main img, footer img')].filter(i => full || !printwork.contains(i));
  images.forEach(i => { i.loading = 'eager'; });
  /* A missing file fails first, then decodes again once its placeholder is in */
  return Promise.all(images.map(i => i.decode().catch(() => new Promise(r => setTimeout(r, 50)).then(() => i.decode())).catch(() => {})));
}
$$('[data-print]').forEach(button => button.addEventListener('click', async () => {
  await loadPrintImages();
  window.print();
}));
window.addEventListener('beforeprint', loadPrintImages);

/* Folder viewer: project grid -> case study */
let current, filter = 'all';
const visible = () => inFolder(current.key).filter(p => filter === 'all' || p.tab === filter);

function showGrid(focusIndex) {
  const all = inFolder(current.key);
  const list = visible();
  const tabs = !current.tabs ? '' : `<div class="tabs" role="group" aria-label="Sub-folders">${
    [['all', 'All'], ...current.tabs]
      .map(([value, label]) => [value, label, all.filter(p => value === 'all' || p.tab === value).length])
      .filter(([, , n]) => n)
      .map(([value, label, n]) => `<button type="button" data-tab="${value}" aria-pressed="${value === filter}">${esc(label)}<span>${n}</span></button>`).join('')
  }</div>`;

  folder.innerHTML = `<div class="bar"><div class="bar-row"><h3 id="dlg-title">${esc(current.name)}</h3><span class="pill" role="status">${plural(list.length, 'project')}</span><button type="button" class="ghost" data-close>Close</button></div>${tabs}</div>
  <div class="grid">${list.map((p, i) => `<button type="button" class="tile" data-open="${i}">
    <span class="thumb">${p.items.length ? img(p.items[0].src, p) : empty(p)}${p.items.length > 1 ? `<span class="num">${plural(p.items.length, 'image')}</span>` : ''}</span>
    <span class="info"><b>${esc(p.title)}</b><small>${esc(p.tag)}</small>${badge(p)}</span></button>`).join('')}</div>`;

  const active = $('[data-tab][aria-pressed="true"]', folder);
  if (active) active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  folder.scrollTop = 0;
  if (focusIndex !== undefined) $(`[data-open="${focusIndex}"]`, folder)?.focus();
}

let index = 0;
function showCase(i) {
  const list = visible();
  const p = list[i];
  index = i;
  /* A brand system leads with one wide hero; other sets sit side by side. */
  const wide = n => p.items.length === 1 || (n === 0 && p.items.length % 2 === 1);
  folder.innerHTML = `<div class="bar"><div class="bar-row"><button type="button" class="ghost" data-back>← Back</button><h3 id="dlg-title">${esc(current.name)}</h3>
    <button type="button" class="ghost" data-step="-1" aria-label="Previous project" ${i === 0 ? 'disabled' : ''}>‹</button>
    <button type="button" class="ghost" data-step="1" aria-label="Next project" ${i === list.length - 1 ? 'disabled' : ''}>›</button>
    <button type="button" class="ghost" data-close aria-label="Close">✕</button></div></div>
  <div class="case">
    <div class="case-head"><div>${badge(p)}<h4 tabindex="-1">${esc(p.title)}</h4><p>${esc(p.brief)}</p>
      ${safeUrl(p.link) ? `<p><a class="btn" href="${esc(safeUrl(p.link))}" target="_blank" rel="noopener noreferrer">View live</a></p>` : ''}</div>
      <dl class="facts"><div><dt>Client / type</dt><dd>${esc(p.tag)}</dd></div><div><dt>Deliverables</dt><dd>${esc(p.deliverables)}</dd></div><div><dt>Role and tools</dt><dd>${esc(p.role)}</dd></div></dl></div>
    ${p.illustrated ? '<p style="margin-bottom:12px;font-size:12px;color:#475569">Illustrated concept previews</p>' : ''}
    <div class="gallery">${p.items.length ? p.items.map((m, n) => `<figure class="${wide(n) ? 'wide' : ''}">${player(m, p)}</figure>`).join('') : `<figure class="wide">${empty(p)}</figure>`}</div>
  </div>`;
  folder.scrollTop = 0;
  $('h4', folder).focus({ preventScroll: true });
}

function openFolder(target) {
  const [key, sub] = target.split(':');
  current = G.find(g => g.key === key);
  if (!current) return;
  filter = sub || 'all';
  showGrid();
  if (!folder.open) folder.showModal();
  folder.scrollTop = 0;
}

folder.addEventListener('click', e => {
  const button = e.target.closest('button');
  if (!button) return;
  if (button.dataset.tab) {
    filter = button.dataset.tab;
    showGrid();
    $(`[data-tab="${filter}"]`, folder).focus();
  } else if (button.dataset.open) showCase(Number(button.dataset.open));
  else if ('back' in button.dataset) showGrid(index);
  else if (button.dataset.step) showCase(index + Number(button.dataset.step));
});
folder.addEventListener('keydown', e => {
  if (!$('.case', folder)) return;
  const next = index + (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0) * (document.documentElement.dir === 'rtl' ? -1 : 1);
  if (e.target.closest('video')) return;
  if (next !== index && next >= 0 && next < visible().length) showCase(next);
});

$$('.card').forEach(card => card.addEventListener('click', () => openFolder(card.dataset.folder)));
$$('[data-go]').forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  $('#work').scrollIntoView();
  openFolder(link.dataset.go);
}));

/* Mobile menu */
function setMenu(open) {
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && links.classList.contains('open')) { setMenu(false); menu.focus(); } });
menu.addEventListener('click', () => setMenu(!links.classList.contains('open')));
links.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) setMenu(false); });

/* Email: the mailto: link runs natively; the form opens as a fallback behind it. */
const form = $('form', mailbox);
const mailParts = () => ({
  subject: encodeURIComponent(form.elements.subject.value),
  body: encodeURIComponent(form.elements.message.value.replace(/\r?\n/g, '\r\n'))
});
const updateGmail = () => {
  const { subject, body } = mailParts();
  $('#gmail').href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(EMAIL)}&su=${subject}&body=${body}`;
};
$$('[data-email]').forEach(link => link.addEventListener('click', () => {
  updateGmail();
  if (!mailbox.open) mailbox.showModal();
}));
form.addEventListener('input', updateGmail);
form.addEventListener('submit', e => {
  e.preventDefault();
  const { subject, body } = mailParts();
  window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
});

/* Copy buttons */
let tipTimer;
$$('[data-copy]').forEach(button => button.addEventListener('click', async () => {
  const tip = button.closest('form') ? $('.status', form) : $('#tip');
  try {
    await navigator.clipboard.writeText(button.dataset.copy === 'phone' ? PHONE : EMAIL);
    tip.textContent = 'Copied!';
  } catch {
    tip.textContent = 'Couldn’t copy. Select the text and copy it.';
  }
  clearTimeout(tipTimer);
  tipTimer = setTimeout(() => { tip.textContent = ''; }, 2500);
}));
