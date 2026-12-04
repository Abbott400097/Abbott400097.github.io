window.SlidePreview = (() => {
  'use strict';

  const { escape } = window.StudyMath;
  const dialog = document.querySelector('#slide-preview');
  const title = dialog.querySelector('#slide-preview-title');
  const previous = dialog.querySelector('[data-slide-previous]');
  const next = dialog.querySelector('[data-slide-next]');
  const pageSelect = dialog.querySelector('#slide-preview-page');
  const largePage = dialog.querySelector('[data-slide-large]');
  const status = dialog.querySelector('[data-slide-status]');
  const imageBox = dialog.querySelector('[data-slide-image]');
  let active;

  function button(unit, edition, ranges, label, className = 'slide-badge') {
    const pages = new Set();
    for (const [from, to = from] of ranges || []) {
      for (let page = from; page <= to; page++) pages.add(page);
    }
    if (!pages.size) return '';
    return `<button type="button" class="${escape(className)} slide-preview-trigger" aria-haspopup="dialog"
      data-slide-unit="${escape(unit)}" data-slide-edition="${escape(edition)}" data-slide-pages="${escape([...pages].join(','))}">${escape(label)}</button>`;
  }

  function showPage(index) {
    if (!active || index < 0 || index >= active.pages.length) return;
    active.index = index;
    const page = active.pages[index];
    const filename = `slides/${active.unit}/${active.edition}/${String(page).padStart(3, '0')}.webp`;
    const image = new Image();
    image.alt = `${title.textContent} 第 ${page} 页`;
    image.hidden = true;
    status.textContent = '加载课件…';
    largePage.hidden = true;
    image.onload = () => {
      if (imageBox.firstElementChild !== image) return;
      image.hidden = false;
      status.textContent = '';
      largePage.href = filename;
      largePage.hidden = false;
    };
    image.onerror = () => {
      if (imageBox.firstElementChild !== image) return;
      image.remove();
      status.textContent = '这页暂时加载失败。可以切换页码后重试。';
    };
    imageBox.replaceChildren(image);
    image.src = filename;
    pageSelect.selectedIndex = index;
    previous.disabled = index === 0;
    next.disabled = index === active.pages.length - 1;
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-slide-pages]');
    if (!trigger) return;
    const { slideUnit: unit, slideEdition: edition, slidePages: pages } = trigger.dataset;
    active = { unit, edition, pages: pages.split(',').map(Number), index: 0, trigger };
    title.textContent = `PPT ${unit} ${edition === 'annotated' ? '批注版' : '原版'} PDF`;
    pageSelect.replaceChildren(...active.pages.map((page, index) => new Option(`第 ${page} 页`, index)));
    dialog.showModal();
    showPage(0);
  });

  previous.addEventListener('click', () => showPage(active.index - 1));
  next.addEventListener('click', () => showPage(active.index + 1));
  pageSelect.addEventListener('change', () => showPage(pageSelect.selectedIndex));
  dialog.addEventListener('keydown', event => {
    if (event.key === '/') event.stopPropagation();
    if (event.target === pageSelect || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    showPage(active.index + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  dialog.addEventListener('close', () => {
    active?.trigger.focus({ preventScroll: true });
    active = null;
    imageBox.replaceChildren();
  });

  return { button };
})();
