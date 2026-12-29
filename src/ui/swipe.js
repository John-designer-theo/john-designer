
/* Swipe, mouse-drag and trackpad navigation. It presses the existing buttons and tabs,
   so buttons, keys and gestures always stay in step. */
(() => {
  const zoom = document.getElementById('zoom'), root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const rtl = () => root.dir === 'rtl';

  /* What can move in this dialog right now, and how */
  function view(d) {
    if (d === zoom) {
      const many = folder.querySelectorAll('.gallery img').length > 1;
      return { el: () => zoom.querySelector('img'), dir: 1,
        go: step => many ? () => zoom.querySelector(`[data-z="${step}"]`).click() : null };
    }
    const mirror = rtl() ? -1 : 1;
    if (folder.querySelector('.case')) return { el: () => folder.querySelector('.case'), dir: mirror,
      go: step => { const b = folder.querySelector(`[data-step="${step}"]`); return b && !b.disabled ? () => b.click() : null; } };
    return { el: () => folder.querySelector('.grid'), dir: mirror, go: step => {
      const tabs = [...folder.querySelectorAll('[data-tab]')];
      if (tabs.length) { const b = tabs[tabs.findIndex(t => t.getAttribute('aria-pressed') === 'true') + step]; return b ? () => b.click() : null; }
      const g = G[G.indexOf(current) + step];
      return g ? () => openFolder(g.key) : null;
    } };
  }

  function cue(d, dx, strength) {
    let c = d.querySelector(':scope > .swipe-cue');
    if (!c) { c = document.createElement('span'); c.className = 'swipe-cue'; c.setAttribute('aria-hidden', 'true'); d.append(c); }
    const box = d.getBoundingClientRect();
    c.textContent = dx < 0 ? '›' : '‹';
    c.style.left = `${dx < 0 ? box.right - 56 : box.left + 12}px`;
    c.style.opacity = strength;
  }
  const clearCue = d => d.querySelector(':scope > .swipe-cue')?.remove();

  /* dx is the finger direction: negative = swiped left */
  function commit(d, dx) {
    const v = view(d), step = (dx < 0 ? 1 : -1) * v.dir, act = v.go(step), el = v.el();
    clearCue(d);
    if (!el) return;
    const from = el.style.transform || 'translateX(0)';
    el.style.transform = el.style.opacity = '';
    const move = !still.matches && el.animate;
    if (!act) { if (move) el.animate([{ transform: from }, { transform: `translateX(${Math.sign(dx) * 22}px)` }, { transform: 'translateX(0)' }], { duration: 260, easing: 'ease-out' }); return; }
    act();
    const next = view(d).el();
    if (move && next) next.animate([{ transform: `translateX(${-Math.sign(dx) * 48}px)`, opacity: .35 }, { transform: 'translateX(0)', opacity: 1 }], { duration: 240, easing: 'ease-out' });
  }
  const reset = (d, el) => {
    clearCue(d);
    if (!el?.style.transform) return;
    const from = el.style.transform;
    el.style.transform = el.style.opacity = '';
    if (!still.matches) el.animate?.([{ transform: from }, { transform: 'translate(0)' }], { duration: 180, easing: 'ease-out' });
  };

  const pinched = () => (window.visualViewport?.scale || 1) > 1.05;
  window.visualViewport?.addEventListener('resize', () => root.classList.toggle('zoomed', pinched()));

  let drag = null, swallowUntil = 0;
  [folder, zoom].forEach(d => {
    d.addEventListener('pointerdown', e => {
      if (!e.isPrimary) { if (drag) { reset(drag.d, drag.el); drag = null; } return; } // second finger: pinching
      drag = null; swallowUntil = 0;
      if (e.button !== 0 || pinched() || e.target.closest('video, input, textarea, select, .tabs, .bar, #zoom div')) return;
      if (e.pointerType === 'mouse' && d === folder && !e.target.closest('.gallery')) return; // keep text selectable
      drag = { d, id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, axis: '', el: view(d).el() };
    });
    d.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.axis) {
        if (Math.hypot(dx, dy) < 10) return;
        drag.axis = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'x' : 'y';
        if (drag.axis === 'y' && d !== zoom) { drag = null; return; } // normal page-style scrolling
        d.setPointerCapture(e.pointerId); d.classList.add('swiping');
      }
      e.preventDefault();
      if (!drag.el) return;
      if (drag.axis === 'x') {
        const v = view(d), can = v.go((dx < 0 ? 1 : -1) * v.dir);
        drag.el.style.transform = `translateX(${dx * (can ? .55 : .15)}px)`;
        drag.el.style.opacity = can ? Math.max(.55, 1 - Math.abs(dx) / 700) : '';
        cue(d, dx, can ? Math.min(1, Math.abs(dx) / 80) : 0);
      } else {
        drag.el.style.transform = `translateY(${dy * .7}px)`;
        drag.el.style.opacity = Math.max(.35, 1 - Math.abs(dy) / 500);
      }
    });
    const end = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const { axis, el, x, y, t } = drag, dx = e.clientX - x, dy = e.clientY - y;
      drag = null; d.classList.remove('swiping');
      if (!axis) return;
      swallowUntil = performance.now() + 400; // the click that follows a drag is not a tap
      const dist = axis === 'x' ? dx : dy, far = Math.abs(dist) > 60 || (Math.abs(dist) > 28 && Math.abs(dist) / (e.timeStamp - t) > .5);
      if (e.type === 'pointercancel' || !far) return reset(d, el);
      if (axis === 'x') commit(d, dx);
      else { reset(d, el); zoom.close(); } // swipe up or down closes the full-screen image
    };
    d.addEventListener('pointerup', end);
    d.addEventListener('pointercancel', end);
    d.addEventListener('dragstart', e => e.preventDefault());

    /* Trackpad or horizontal wheel: one step per gesture, inertia included */
    let sum = 0, locked = false, idle;
    d.addEventListener('wheel', e => {
      if (e.ctrlKey || pinched() || e.target.closest('.tabs, video')) return;
      const x = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
      if (Math.abs(x) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return;
      e.preventDefault(); // also stops the browser's swipe-back
      clearTimeout(idle); idle = setTimeout(() => { sum = 0; locked = false; clearCue(d); }, 220);
      if (locked) return;
      sum += x * (e.deltaMode === 1 ? 16 : 1);
      cue(d, -sum, Math.min(1, Math.abs(sum) / 80));
      if (Math.abs(sum) < 70) return;
      locked = true;
      commit(d, -sum); // scrolling right is the same as swiping left
    }, { passive: false });
  });
  window.addEventListener('click', e => {
    if (e.isTrusted && performance.now() < swallowUntil) { swallowUntil = 0; e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
})();
