/* Screenshot viewer. The native dialog keeps keyboard focus in the popup. */
(() => {
  const dialog = document.getElementById('issueImageViewer');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const image = dialog.querySelector('[data-viewer-image]');
  const caption = dialog.querySelector('[data-viewer-caption]');
  const stage = dialog.querySelector('[data-viewer-stage]');
  const zoom = dialog.querySelector('[data-viewer-zoom]');
  const close = dialog.querySelector('[data-viewer-close]');
  let opener = null;
  let backdropPressed = false;
  let wasScrollLocked = false;

  function resetZoom() {
    dialog.classList.remove('is-zoomed');
    zoom.textContent = '더 크게';
    zoom.setAttribute('aria-pressed', 'false');
    stage.scrollTop = 0;
    stage.scrollLeft = 0;
  }

  document.querySelectorAll('a[data-image-viewer]').forEach(trigger => {
    trigger.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const source = trigger.querySelector('img');
      opener = trigger;
      image.src = trigger.href;
      image.alt = source.alt;
      caption.textContent = trigger.closest('figure').querySelector('figcaption').textContent;
      zoom.disabled = false;
      resetZoom();
      wasScrollLocked = document.documentElement.classList.contains('image-viewer-open');
      document.documentElement.classList.add('image-viewer-open');
      dialog.showModal();
      close.focus({ preventScroll: true });
    });
  });

  zoom.addEventListener('click', () => {
    const enlarged = dialog.classList.toggle('is-zoomed');
    zoom.textContent = enlarged ? '화면에 맞추기' : '더 크게';
    zoom.setAttribute('aria-pressed', String(enlarged));
    stage.scrollTop = 0;
    stage.scrollLeft = 0;
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    dialog.close();
  });
  const outside = event => {
    const box = dialog.getBoundingClientRect();
    return event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom);
  };
  dialog.addEventListener('pointerdown', event => { backdropPressed = outside(event); });
  dialog.addEventListener('click', event => {
    if (backdropPressed && outside(event)) dialog.close();
    backdropPressed = false;
  });
  dialog.addEventListener('close', () => {
    if (!wasScrollLocked) document.documentElement.classList.remove('image-viewer-open');
    image.removeAttribute('src');
    image.alt = '';
    caption.textContent = '';
    resetZoom();
    if (opener?.isConnected) opener.focus({ preventScroll: true });
    opener = null;
  });
  image.addEventListener('error', () => {
    if (!dialog.open) return;
    caption.textContent = '이미지를 불러오지 못했습니다. 닫은 뒤 다시 눌러 주세요.';
    zoom.disabled = true;
  });
})();
