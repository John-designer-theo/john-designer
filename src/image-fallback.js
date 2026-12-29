
/* Missing-image fallback. Lives in <head> so it also catches images that fail while the page is loading. */
(() => {
  const x = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const wrap = (text, max) => text.split(/\s+/).reduce((lines, word) => {
    const last = lines[lines.length - 1];
    if (last && (last + ' ' + word).length <= max) lines[lines.length - 1] = last + ' ' + word;
    else lines.push(word);
    return lines;
  }, []).slice(0, 3);
  const info = (img, path) => {
    if (path.includes('whatsapp-qr')) return { title: 'WhatsApp QR', tag: 'Use the WhatsApp button' };
    if (typeof PORTFOLIO_DATA !== 'undefined') {
      const list = PORTFOLIO_DATA.projects;
      const uses = p => p.media.some(m => (m.src || m) === path);
      const p = list.find(uses);
      if (p) return { title: p.title, tag: PORTFOLIO_DATA.folders.find(f => f.key === p.folder).name };
    }
    return { title: img.alt || 'John Designs', tag: 'Portfolio' };
  };
  const paint = img => {
    const path = img.dataset.missing;
    const { title, tag } = info(img, path);
    const square = path.includes('whatsapp-qr');
    const W = 600, H = square ? 600 : 750;
    const lines = wrap(title, 16);
    const text = lines.map((line, i) => `<text x="56" y="${H - 150 - (lines.length - 1 - i) * 58}" font-size="50" font-weight="700" fill="#0f172a">${x(line)}</text>`).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="'Space Grotesk',Inter,Arial,sans-serif">` +
      `<rect width="${W}" height="${H}" fill="#f6f2ea"/><path d="M56 90h110l24 30h130v110H56z" fill="#f4552c"/>` +
      `<circle cx="${W - 90}" cy="${H * .36}" r="150" fill="#0f172a" opacity=".06"/>${text}` +
      `<rect x="56" y="${H - 116}" width="80" height="6" fill="#f4552c"/><text x="56" y="${H - 62}" font-size="28" fill="#475569">${x(tag)}</text></svg>`;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  };
  document.addEventListener('error', e => {
    const img = e.target;
    if (img.tagName !== 'IMG' || img.dataset.missing) return;
    img.dataset.missing = img.getAttribute('src');
    paint(img);
  }, true);
  /* Repaint any that failed before PORTFOLIO_DATA had loaded */
  document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('img[data-missing]').forEach(paint));
})();
