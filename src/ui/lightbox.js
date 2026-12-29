
(() => {
  const zoom = document.getElementById('zoom'), view = zoom.querySelector('img');
  let set = [], at = 0, from;
  const show = i => { at = (i + set.length) % set.length; const n = view.cloneNode(); n.removeAttribute('data-missing'); n.src = set[at].src; n.alt = set[at].alt; zoom.querySelector('img').replaceWith(n); };
  const open = img => { from = img; set = [...folder.querySelectorAll('.gallery img')]; show(set.indexOf(img)); zoom.showModal(); };
  folder.addEventListener('click', e => { if (e.target.matches('.gallery img')) open(e.target); });
  folder.addEventListener('keydown', e => { if (e.target.matches('.gallery img') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(e.target); } });
  zoom.addEventListener('click', e => { const z = e.target.dataset.z; if (z === '0' || e.target === zoom) zoom.close(); else if (z) show(at + Number(z)); });
  zoom.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });
  zoom.addEventListener('close', () => from?.focus());

  const names = { logos: 'Logo system', palette: 'Colour and type', stationery: 'Stationery', apps: 'Applications' };
  new MutationObserver(() => folder.querySelectorAll('.gallery img:not([tabindex])').forEach(img => {
    img.tabIndex = 0; img.setAttribute('role', 'button');
    const path = img.dataset.key || '', key = Object.keys(names).find(k => path.includes('-' + k + '.'));
    if (key) img.insertAdjacentHTML('afterend', `<figcaption>${names[key]}</figcaption>`);
  })).observe(folder, { childList: true, subtree: true });

  document.querySelectorAll('[data-case]').forEach(button => button.addEventListener('click', () => {
    openFolder(button.dataset.case);
    [...folder.querySelectorAll('.tile')].find(t => t.querySelector('b').textContent === button.dataset.title)?.click();
  }));

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  [folder, mailbox].forEach(dialog => {
    const close = dialog.close.bind(dialog);
    dialog.close = () => {
      if (still.matches) return close();
      dialog.classList.add('closing');
      setTimeout(() => { dialog.classList.remove('closing'); close(); }, 200);
    };
    dialog.addEventListener('cancel', e => { e.preventDefault(); dialog.close(); });
  });

  if (!still.matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(list => list.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .08 });
    document.querySelectorAll('main h2, .cs, .cards > *, #services article, ol > li').forEach(el => { el.classList.add('rv'); io.observe(el); });
  }
})();
