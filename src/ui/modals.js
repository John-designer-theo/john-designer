/* Close buttons and backdrop clicks. Escape is native to <dialog>. */
['folder', 'mailbox'].map(id => document.getElementById(id)).forEach(dialog => {
  const isOutside = e => {
    const box = dialog.getBoundingClientRect();
    return e.target === dialog && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom);
  };
  let pressedOutside = false;
  dialog.addEventListener('pointerdown', e => { pressedOutside = isOutside(e); });
  dialog.addEventListener('click', e => {
    if (e.target.closest('[data-close]') || (pressedOutside && isOutside(e))) dialog.close();
  });
});

folder.addEventListener('close', () => { folder.innerHTML = ''; }); // also stops any video


document.querySelectorAll('dialog').forEach(d => { let opener; const show = d.showModal.bind(d);
  d.showModal = () => { opener = document.activeElement; show(); };
  d.addEventListener('close', () => { if (opener?.isConnected) opener.focus({ preventScroll: true }); }); });
document.addEventListener('click', e => { e.target.closest('.card, [data-case], [data-email], .gallery img')?.focus?.({ preventScroll: true }); }, true);
