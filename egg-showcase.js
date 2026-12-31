/* Leave normal image links usable when JS or <dialog> is unavailable. */
(() => {
  const links = [...document.querySelectorAll('[data-frame]')];
  const dialog = document.querySelector('.viewer');
  if (!links.length || !dialog || typeof dialog.showModal !== 'function') return;
  const image = dialog.querySelector('#viewer-img');
  const title = dialog.querySelector('#viewer-title');
  const meta = dialog.querySelector('#viewer-meta');
  const close = dialog.querySelector('.close');
  let active = 0, returnTo = null, start = null;
  function show(index) {
    active = (index + links.length) % links.length;
    const link = links[active];
    image.alt = link.querySelector('img').alt;
    image.src = link.href;
    title.textContent = link.dataset.title;
    meta.textContent = (active + 1) + ' / ' + links.length + ' · ' + link.dataset.skin + ' skin';
  }
  links.forEach((link, index) => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    returnTo = link;
    show(index); dialog.showModal();
    document.documentElement.classList.add('viewing'); close.focus();
  }));
  function move(delta) { show(active + delta); }
  dialog.querySelector('[data-prev]').addEventListener('click', () => move(-1));
  dialog.querySelector('[data-next]').addEventListener('click', () => move(1));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    start = null;
    document.documentElement.classList.remove('viewing');
    if (returnTo?.isConnected) returnTo.focus({preventScroll:true});
  });
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  image.addEventListener('touchstart', event => {
    const p = event.touches[0];
    start = event.touches.length === 1 ? [p.clientX, p.clientY] : null;
  }, {passive:true});
  image.addEventListener('touchcancel', () => {start = null;});
  image.addEventListener('touchend', event => {
    if (!start || !event.changedTouches.length) return;
    const p = event.changedTouches[0], dx = p.clientX - start[0], dy = p.clientY - start[1]; start = null;
    if (Math.abs(dx) >= 55 && Math.abs(dx) > Math.abs(dy) * 1.6) move(dx < 0 ? 1 : -1);
  }, {passive:true});
})();
