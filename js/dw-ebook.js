(() => {
  const reader = document.querySelector('[data-dw-reader]');
  if (!reader) return;

  const pages = [
    { src: './images/dw-category-ebook/page-01.jpg', category: 'TOPS · CATEGORY', alt: '상의 카테고리 비주얼' },
    { src: './images/dw-category-ebook/page-02.jpg', category: 'TOPS · NEW ARRIVAL', alt: '스모키 니트 착용 이미지' },
    { src: './images/dw-category-ebook/page-03.jpg', category: 'TOPS · NOCTURNE LACE', alt: '레이스 랩 탑 착용 이미지' },
    { src: './images/dw-category-ebook/page-04.jpg', category: 'BOTTOMS · CATEGORY', alt: '하의 카테고리 비주얼' },
    { src: './images/dw-category-ebook/page-05.jpg', category: 'BOTTOMS · FALSE STEP', alt: '스코트 착용 이미지' },
    { src: './images/dw-category-ebook/page-06.jpg', category: 'BOTTOMS · VIGIL LACE', alt: '레이스 스커트 착용 이미지' },
    { src: './images/dw-category-ebook/page-07.jpg', category: 'OUTERWEAR · CATEGORY', alt: '아우터 카테고리 비주얼' },
    { src: './images/dw-category-ebook/page-09.jpg', category: 'OUTERWEAR · VEIL MESH', alt: '메시 볼레로 착용 이미지' },
    { src: './images/dw-category-ebook/page-11.jpg', category: 'ACCESSORIES · METAL CLAW', alt: '이어 커프 착용 이미지' },
    { src: './images/dw-category-ebook/accessories-skull-mouth-ring.jpg', category: 'ACCESSORIES · SKULL MOUTH RING', alt: '스컬 마우스 링 착용 이미지' },
    { src: './images/dw-category-ebook/accessories-broken-sigil-pendant.png', category: 'ACCESSORIES · BROKEN SIGIL', alt: '브로큰 시질 펜던트 착용 이미지' }
  ];
  const book = reader.querySelector('[data-dw-book]');
  const page = reader.querySelector('[data-dw-page]');
  const sheet = reader.querySelector('[data-dw-sheet]');
  const sheetImage = sheet.querySelector('img');
  const previous = reader.querySelectorAll('[data-dw-previous]');
  const next = reader.querySelectorAll('[data-dw-next]');
  const counter = reader.querySelector('[data-dw-count]');
  const total = reader.querySelector('[data-dw-total]');
  const fullscreen = reader.querySelector('[data-dw-fullscreen]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let busy = false;
  let touch = null;
  let lastSwipe = -Infinity;
  sheet.hidden = true;

  const pageNumber = index => String(index + 1).padStart(2, '0');
  const setRatio = image => {
    if (image.naturalWidth && image.naturalHeight) {
      book.style.setProperty('--page-ratio', String(image.naturalWidth / image.naturalHeight));
    }
  };
  const show = index => {
    const entry = pages[index];
    page.src = entry.src;
    page.alt = entry.alt;
    const measure = new Image();
    measure.onload = () => { if (current === index) setRatio(measure); };
    measure.src = entry.src;
  };
  const update = () => {
    previous.forEach(button => { button.disabled = current === 0; });
    next.forEach(button => { button.disabled = current === pages.length - 1; });
    counter.textContent = pageNumber(current);
    total.textContent = String(pages.length);
    for (const index of [current - 1, current + 1]) {
      if (index >= 0 && index < pages.length) new Image().src = pages[index].src;
    }
  };

  const turn = async direction => {
    const target = current + direction;
    if (busy || target < 0 || target >= pages.length) return;
    busy = true;
    try {
      const incoming = new Image();
      incoming.src = pages[target].src;
      await incoming.decode();
      setRatio(incoming);
      if (!reducedMotion.matches && typeof sheet.animate === 'function') {
        const forward = direction > 0;
        sheetImage.src = forward ? pages[current].src : incoming.src;
        if (forward) show(target);
        sheet.hidden = false;
        const flat = { transform: 'rotateY(0)', filter: 'brightness(1)' };
        const turned = { transform: 'rotateY(-180deg)', filter: 'brightness(.86)' };
        await sheet.animate(forward ? [flat, turned] : [turned, flat], {
          duration: 850,
          easing: 'cubic-bezier(.48,.04,.24,1)',
          fill: 'both'
        }).finished.catch(() => {});
      }
      current = target;
      show(current);
      update();
    } catch {
      counter.setAttribute('aria-label', '이미지를 불러오지 못했습니다. 다시 시도해 주세요.');
    } finally {
      sheet.getAnimations().forEach(animation => animation.cancel());
      sheet.hidden = true;
      busy = false;
    }
    counter.removeAttribute('aria-label');
  };

  for (const [buttons, direction] of [[previous, -1], [next, 1]]) {
    buttons.forEach(button => button.addEventListener('click', () => {
      if (performance.now() - lastSwipe > 450) void turn(direction);
    }));
  }
  reader.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    void turn(event.key === 'ArrowRight' ? 1 : -1);
  });
  book.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' && event.isPrimary) touch = event;
  });
  book.addEventListener('pointerup', event => {
    if (touch?.pointerId !== event.pointerId) return;
    const dx = event.clientX - touch.clientX;
    const dy = event.clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) <= Math.abs(dy)) return;
    lastSwipe = performance.now();
    void turn(dx < 0 ? 1 : -1);
  });
  book.addEventListener('pointercancel', () => { touch = null; });
  fullscreen.hidden = !document.fullscreenEnabled;
  fullscreen.addEventListener('click', () => {
    const action = document.fullscreenElement === reader ? document.exitFullscreen() : reader.requestFullscreen();
    action.catch(() => {});
  });
  document.addEventListener('fullscreenchange', () => {
    fullscreen.setAttribute('aria-label', document.fullscreenElement === reader ? '전체 화면 종료' : '전체 화면으로 보기');
  });
  show(current);
  update();
})();
