const siteMenuToggle = document.querySelector('[data-site-menu-toggle]');
const siteMenu = document.querySelector('[data-site-menu]');

function setSiteMenuOpen(isOpen) {
  if (!siteMenuToggle || !siteMenu) return;
  siteMenuToggle.setAttribute('aria-expanded', String(isOpen));
  siteMenuToggle.setAttribute('aria-label', isOpen ? '메뉴 닫기' : '메뉴 열기');
  siteMenuToggle.querySelector('.site-menu-trigger__icon').textContent = isOpen ? '×' : '+';
  siteMenu.classList.toggle('is-open', isOpen);
  siteMenu.setAttribute('aria-hidden', String(!isOpen));
  if (isOpen) siteMenu.querySelector('.site-menu-overlay__link')?.focus({ preventScroll: true });
  else siteMenuToggle.focus({ preventScroll: true });
}

siteMenuToggle?.addEventListener('click', () => {
  setSiteMenuOpen(siteMenuToggle.getAttribute('aria-expanded') !== 'true');
});
siteMenu?.querySelectorAll('.site-menu-overlay__link').forEach((link) => {
  link.addEventListener('click', () => setSiteMenuOpen(false));
});
document.addEventListener('pointerdown', (event) => {
  const isOpen = siteMenuToggle?.getAttribute('aria-expanded') === 'true';
  if (isOpen && !siteMenuToggle.contains(event.target) && !siteMenu?.contains(event.target)) {
    setSiteMenuOpen(false);
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && siteMenuToggle?.getAttribute('aria-expanded') === 'true') {
    setSiteMenuOpen(false);
  }
});

const profileCard = document.querySelector('.profile-card');
const profileCardFront = profileCard?.querySelector('.profile-card__front');
const profileCardBack = profileCard?.querySelector('.profile-card__back');
const profileCardHint = document.querySelector('.profile-card-hint');

const profileCardStage = document.querySelector('.profile-card-stage');
if (profileCardStage && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  profileCardStage.classList.add('badge-pending');
  const startBadgeEntrance = () => {
    profileCardStage.classList.remove('badge-pending');
    profileCardStage.classList.add('badge-animate');
  };

  if ('IntersectionObserver' in window) {
    const badgeObserver = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        startBadgeEntrance();
        badgeObserver.disconnect();
      }
    }, { threshold: 0.2 });
    badgeObserver.observe(profileCardStage);
  } else {
    startBadgeEntrance();
  }
}

profileCard?.addEventListener('click', () => {
  const isFlipped = profileCard.classList.toggle('is-flipped');
  profileCard.setAttribute('aria-pressed', String(isFlipped));
  profileCard.setAttribute('aria-label', isFlipped ? '프로필 카드 앞면 사진 보기' : '프로필 카드 뒷면 보기');
  profileCardFront?.setAttribute('aria-hidden', String(isFlipped));
  profileCardBack?.setAttribute('aria-hidden', String(!isFlipped));
  if (profileCardHint) {
    profileCardHint.firstChild.textContent = isFlipped ? 'CLICK TO SEE PHOTO ' : 'CLICK HERE ';
  }
});

const initPortfolioCarousel = (carousel, slides) => {
  if (!carousel) return;

  const image = carousel.querySelector('.portfolio-carousel__image');
  const count = carousel.querySelector('[data-carousel-current]');
  const progressBar = carousel.querySelector('.portfolio-carousel__progress');
  const segments = [...carousel.querySelectorAll('[data-carousel-segment]')];
  const previous = carousel.querySelector('[data-carousel-previous]');
  const next = carousel.querySelector('[data-carousel-next]');
  const viewport = carousel.querySelector('.portfolio-carousel__viewport');
  let activeIndex = 0;

  const showSlide = (index) => {
    activeIndex = Math.max(0, Math.min(index, slides.length - 1));
    image.src = slides[activeIndex].src;
    image.alt = slides[activeIndex].alt;
    count.textContent = String(activeIndex + 1).padStart(2, '0');
    segments.forEach((segment, segmentIndex) => {
      segment.classList.toggle('is-active', segmentIndex === activeIndex);
    });
    progressBar.setAttribute('aria-valuenow', String(activeIndex + 1));
    previous.disabled = activeIndex === 0;
    next.disabled = activeIndex === slides.length - 1;
  };

  previous.addEventListener('click', () => showSlide(activeIndex - 1));
  next.addEventListener('click', () => showSlide(activeIndex + 1));

  let pointerStart = null;
  viewport.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') pointerStart = { x: event.clientX, y: event.clientY };
  });
  viewport.addEventListener('pointerup', (event) => {
    if (!pointerStart) return;
    const deltaX = event.clientX - pointerStart.x;
    const deltaY = event.clientY - pointerStart.y;
    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
      showSlide(activeIndex + (deltaX < 0 ? 1 : -1));
    }
    pointerStart = null;
  });
  viewport.addEventListener('pointercancel', () => { pointerStart = null; });
  carousel.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') showSlide(activeIndex - 1);
    if (event.key === 'ArrowRight') showSlide(activeIndex + 1);
  });

  showSlide(0);
};

const cardNewsSlides = [
  { src: './images/card-news/01.png', alt: '밤거리에서 이어폰을 듣는 인물과 음악 플레이어 그래픽을 담은 카드뉴스 표지' },
  { src: './images/card-news/02.png', alt: 'Hump Back의 음악과 친구들의 사진, 가사 메시지를 담은 카드뉴스 2장' },
  { src: './images/card-news/03.png', alt: 'SUPER BEAVER의 곡과 가사 메시지를 담은 카드뉴스 3장' },
  { src: './images/card-news/04.png', alt: '밴드 음악과 공연 사진, 가사 메시지를 담은 카드뉴스 4장' },
  { src: './images/card-news/05.png', alt: 'Mrs. GREEN APPLE의 곡과 음악 이미지를 담은 카드뉴스 5장' }
];

const isaacCardNewsSlides = [
  { src: './images/card-news/isaac/01.png', alt: '4년 차 알바생 순채 PICK, 이삭토스트 메뉴 TOP4 표지' },
  { src: './images/card-news/isaac/02.png', alt: '잠봉 치즈 베이글 메뉴와 재료를 소개하는 카드뉴스' },
  { src: './images/card-news/isaac/03.png', alt: '리얼 칠리 새우 메뉴와 재료를 소개하는 카드뉴스' },
  { src: './images/card-news/isaac/04.png', alt: '리얼 양념 치킨 메뉴와 재료를 소개하는 카드뉴스' },
  { src: './images/card-news/isaac/05.png', alt: '계란후라이 스페셜 메뉴와 재료를 소개하는 카드뉴스' }
];

initPortfolioCarousel(document.querySelector('#artwork .card-news-carousel--music'), cardNewsSlides);
initPortfolioCarousel(document.querySelector('#artwork .card-news-carousel--isaac'), isaacCardNewsSlides);
const initAboutFileCarousel = () => {
  const carousel = document.querySelector('[data-file-carousel]');
  if (!carousel) return;

  const slides = [...carousel.querySelectorAll('[data-file-slide]')];
  const count = carousel.querySelector('[data-file-current]');
  const toggle = carousel.querySelector('[data-file-toggle]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeIndex = 0;
  let autoplayEnabled = !reducedMotion.matches;
  let isInView = true;
  let timer = null;
  let isAnimating = false;
  const animationDuration = 1200;

  const clearTimer = () => {
    if (timer) window.clearTimeout(timer);
    timer = null;
  };

  const syncTimer = () => {
    clearTimer();
    if (!autoplayEnabled || !isInView || document.hidden || reducedMotion.matches || isAnimating) return;
    timer = window.setTimeout(() => {
      showSlide(activeIndex + 1);
    }, 7000);
  };

  const updateToggle = () => {
    const isPlaying = autoplayEnabled;
    toggle.setAttribute('aria-label', isPlaying ? '자동 넘김 일시정지' : '자동 넘김 재생');
    toggle.title = isPlaying ? '자동 넘김 일시정지' : '자동 넘김 재생';
    toggle.querySelector('span').textContent = isPlaying ? 'Ⅱ' : '▶';
  };

  const showSlide = (index) => {
    if (isAnimating) return;

    const previousIndex = activeIndex;
    activeIndex = (index + slides.length) % slides.length;
    const shouldAnimate = !reducedMotion.matches && previousIndex !== activeIndex;
    isAnimating = shouldAnimate;

    slides.forEach((slide, slideIndex) => {
      const depth = (slideIndex - activeIndex + slides.length) % slides.length;
      const isActive = depth === 0;
      const pageTitle = slide.querySelector('.about-file__title')?.textContent.trim() || '소개';
      slide.dataset.stackDepth = String(depth);
      slide.classList.toggle('is-active', isActive);
      slide.classList.toggle('is-sending-back', shouldAnimate && slideIndex === previousIndex);
      slide.setAttribute('role', 'button');
      slide.setAttribute('aria-label', `${pageTitle} 파일. 클릭하면 다음 파일로 넘어갑니다.`);
      slide.setAttribute('aria-hidden', String(!isActive));
      slide.tabIndex = isActive ? 0 : -1;
      slide.inert = !isActive;
    });
    count.textContent = String(activeIndex + 1);
    syncTimer();

    if (shouldAnimate) {
      window.setTimeout(() => {
        slides[previousIndex]?.classList.remove('is-sending-back');
        isAnimating = false;
        syncTimer();
      }, animationDuration);
    }
  };

  slides.forEach((slide) => {
    slide.addEventListener('click', () => {
      if (!slide.classList.contains('is-active')) return;
      showSlide(activeIndex + 1);
    });
    slide.addEventListener('keydown', (event) => {
      if (!slide.classList.contains('is-active') || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      showSlide(activeIndex + 1);
    });
  });

  toggle.addEventListener('click', () => {
    autoplayEnabled = !autoplayEnabled;
    updateToggle();
    syncTimer();
  });

  carousel.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (isAnimating) return;
    autoplayEnabled = false;
    updateToggle();
    showSlide(activeIndex + (event.key === 'ArrowRight' ? 1 : -1));
  });

  let pointerStart = null;
  carousel.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') pointerStart = { x: event.clientX, y: event.clientY };
  });
  carousel.addEventListener('pointerup', (event) => {
    if (!pointerStart) return;
    const deltaX = event.clientX - pointerStart.x;
    const deltaY = event.clientY - pointerStart.y;
    if (!isAnimating && Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
      autoplayEnabled = false;
      updateToggle();
      showSlide(activeIndex + (deltaX < 0 ? 1 : -1));
    }
    pointerStart = null;
  });
  carousel.addEventListener('pointercancel', () => { pointerStart = null; });
  document.addEventListener('visibilitychange', syncTimer);

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      isInView = entry.isIntersecting;
      syncTimer();
    }, { threshold: 0.15 });
    observer.observe(carousel);
  }

  updateToggle();
  showSlide(0);
};

initAboutFileCarousel();

const shortsCards = document.querySelectorAll('.shorts-card');
const hoverPlayback = window.matchMedia('(hover: hover) and (pointer: fine)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

shortsCards.forEach((shortsCard) => {
  const shortsVideo = shortsCard.querySelector('.shorts-video');
  if (!shortsVideo) return;

  if (hoverPlayback.matches && !reducedMotion.matches) {
    const playShortPreview = () => {
      shortsVideo.muted = true;
      const playRequest = shortsVideo.play();
      if (playRequest) playRequest.catch(() => {});
    };
    const resetShortPreview = () => {
      shortsVideo.pause();
      shortsVideo.currentTime = 0;
      shortsVideo.load();
    };

    shortsCard.addEventListener('pointerenter', playShortPreview);
    shortsCard.addEventListener('pointerleave', resetShortPreview);
    shortsVideo.addEventListener('focus', playShortPreview);
    shortsVideo.addEventListener('blur', resetShortPreview);
  } else {
    shortsVideo.controls = true;
    shortsVideo.preload = 'metadata';
  }
});

// Scrub the hero gesture with page scroll and apply a pointer-following refraction effect.
(() => {
  const hero = document.querySelector('.main_banner.hero-scroll');
  const video = hero?.querySelector('.hero-scroll-video');
  const stage = hero?.querySelector('.hero-stage');
  const lens = hero?.querySelector('.hero-pointer-lens');
  if (!hero || !video || !stage) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  video.preload = 'auto';
  video.pause();
  let renderFrame = 0;
  let scrollFrame = 0;
  let seekFrame = 0;
  let targetTime = 0;
  let pointerInside = false;
  let pointerX = 0.5;
  let pointerY = 0.5;
  const context = lens?.getContext('2d', { alpha: true });
  const buffer = context ? document.createElement('canvas') : null;
  const bufferContext = buffer?.getContext('2d', { alpha: false, willReadFrequently: true });
  const sourcePatch = context ? document.createElement('canvas') : null;
  const sourcePatchContext = sourcePatch?.getContext('2d', { alpha: false });
  const warpedPatch = context ? document.createElement('canvas') : null;
  const warpedContext = warpedPatch?.getContext('2d', { alpha: true, willReadFrequently: true });
  const clamp01 = (value) => Math.min(1, Math.max(0, value));

  const resizeLens = () => {
    if (!lens || !context) return;
    const scale = Math.min(window.devicePixelRatio || 1, 1.25);
    lens.width = Math.max(1, Math.round(stage.clientWidth * scale));
    lens.height = Math.max(1, Math.round(stage.clientHeight * scale));
    if (buffer) {
      buffer.width = lens.width;
      buffer.height = lens.height;
    }
    renderLens();
  };

  const renderLens = () => {
    const sourceMedia = video.readyState >= 2 && video.videoWidth ? video : null;
    if (!context || !bufferContext || !sourcePatch || !sourcePatchContext || !warpedPatch || !warpedContext || !lens.width || !pointerInside || !sourceMedia) {
      context?.clearRect(0, 0, lens?.width || 0, lens?.height || 0);
      return;
    }
    const width = lens.width;
    const height = lens.height;
    const sourceWidth = sourceMedia.videoWidth || sourceMedia.naturalWidth;
    const sourceHeight = sourceMedia.videoHeight || sourceMedia.naturalHeight;
    const scale = Math.max(width / sourceWidth, height / sourceHeight);
    const drawnWidth = sourceWidth * scale;
    const drawnHeight = sourceHeight * scale;
    const cropX = (drawnWidth - width) / 2 / scale;
    const cropY = (drawnHeight - height) / 2 / scale;
    const cropWidth = width / scale;
    const cropHeight = height / scale;
    bufferContext.clearRect(0, 0, width, height);
    bufferContext.drawImage(sourceMedia, cropX, cropY, cropWidth, cropHeight, 0, 0, width, height);
    context.clearRect(0, 0, width, height);

    const centerX = pointerX * width;
    const centerY = pointerY * height;
    const radius = Math.min(width, height) * 0.15;
    const diameter = Math.max(2, Math.ceil(radius * 2));
    if (sourcePatch.width !== diameter || sourcePatch.height !== diameter) {
      sourcePatch.width = diameter;
      sourcePatch.height = diameter;
    }
    if (warpedPatch.width !== diameter || warpedPatch.height !== diameter) {
      warpedPatch.width = diameter;
      warpedPatch.height = diameter;
    }

    const left = Math.round(centerX - radius);
    const top = Math.round(centerY - radius);
    sourcePatchContext.clearRect(0, 0, diameter, diameter);
    sourcePatchContext.drawImage(buffer, left, top, diameter, diameter, 0, 0, diameter, diameter);
    const patchCenter = diameter / 2;
    const gridSize = 20;
    const gridStep = diameter / gridSize;

    // Map a cropped patch as a mesh instead of reading pixels back. This keeps
    // the refraction working in file:// previews, where getImageData is blocked.
    const refract = (x, y) => {
      const nx = (x - patchCenter) / radius;
      const ny = (y - patchCenter) / radius;
      const distance = Math.min(1, Math.sqrt(nx * nx + ny * ny));
      const falloff = 1 - distance;
      // Keep the radial map monotonic: stronger sampling toward the center
      // creates a clear glass-lens bend without folding the image into a dark spot.
      const sourceRadius = Math.max(0, distance - 0.3 * Math.sin(Math.PI * distance));
      const angle = Math.atan2(ny, nx) + 0.12 * falloff * falloff;
      return {
        x: patchCenter + Math.cos(angle) * sourceRadius * radius,
        y: patchCenter + Math.sin(angle) * sourceRadius * radius
      };
    };

    const mapTriangle = (a, b, c) => {
      const sourceA = refract(a.x, a.y);
      const sourceB = refract(b.x, b.y);
      const sourceC = refract(c.x, c.y);
      const denominator = (sourceA.x - sourceB.x) * (sourceA.y - sourceC.y)
        - (sourceA.x - sourceC.x) * (sourceA.y - sourceB.y);
      if (Math.abs(denominator) < 0.001) return;

      const affine = (s0, s1, s2, d0, d1, d2) => ({
        first: ((d0 - d1) * (s0.y - s2.y) - (d0 - d2) * (s0.y - s1.y)) / denominator,
        second: ((s0.x - s1.x) * (d0 - d2) - (s0.x - s2.x) * (d0 - d1)) / denominator,
        offset: d0
          - (((d0 - d1) * (s0.y - s2.y) - (d0 - d2) * (s0.y - s1.y)) / denominator) * s0.x
          - (((s0.x - s1.x) * (d0 - d2) - (s0.x - s2.x) * (d0 - d1)) / denominator) * s0.y
      });
      const xMap = affine(sourceA, sourceB, sourceC, a.x, b.x, c.x);
      const yMap = affine(sourceA, sourceB, sourceC, a.y, b.y, c.y);

      warpedContext.save();
      warpedContext.beginPath();
      warpedContext.moveTo(a.x, a.y);
      warpedContext.lineTo(b.x, b.y);
      warpedContext.lineTo(c.x, c.y);
      warpedContext.closePath();
      warpedContext.clip();
      warpedContext.setTransform(xMap.first, yMap.first, xMap.second, yMap.second, xMap.offset, yMap.offset);
      warpedContext.drawImage(sourcePatch, 0, 0);
      warpedContext.restore();
    };

    warpedContext.clearRect(0, 0, diameter, diameter);
    warpedContext.save();
    warpedContext.beginPath();
    warpedContext.arc(patchCenter, patchCenter, radius, 0, Math.PI * 2);
    warpedContext.clip();
    for (let row = 0; row < gridSize; row += 1) {
      for (let column = 0; column < gridSize; column += 1) {
        const x = column * gridStep;
        const y = row * gridStep;
        const a = { x, y };
        const b = { x: x + gridStep, y };
        const c = { x: x + gridStep, y: y + gridStep };
        const d = { x, y: y + gridStep };
        mapTriangle(a, b, c);
        mapTriangle(a, c, d);
      }
    }
    warpedContext.restore();

    // Fade the warped patch into the untouched frame so no cursor ring appears.
    const edgeFade = warpedContext.createRadialGradient(patchCenter, patchCenter, radius * 0.82, patchCenter, patchCenter, radius);
    edgeFade.addColorStop(0, 'rgba(255,255,255,1)');
    edgeFade.addColorStop(1, 'rgba(255,255,255,0)');
    warpedContext.globalCompositeOperation = 'destination-in';
    warpedContext.fillStyle = edgeFade;
    warpedContext.fillRect(0, 0, diameter, diameter);
    warpedContext.globalCompositeOperation = 'source-over';
    context.drawImage(warpedPatch, left, top);
  };

  const requestLens = () => {
    if (!renderFrame) renderFrame = window.requestAnimationFrame(() => {
      renderFrame = 0;
      renderLens();
    });
  };

  // Ease large wheel-driven time jumps toward the latest scroll position.
  // This avoids serially stepping through fixed 0.1s increments while keeping
  // the gesture reversible when the user scrolls back up.
  const requestVideoSeek = () => {
    if (seekFrame || video.seeking) return;
    seekFrame = window.requestAnimationFrame(() => {
      seekFrame = 0;
      if (video.seeking) return;
      const delta = targetTime - video.currentTime;
      if (Math.abs(delta) <= 0.02) return;
      const nextTime = Math.abs(delta) < 0.08
        ? targetTime
        : video.currentTime + delta * 0.32;
      video.currentTime = nextTime;
    });
  };

  const syncVideoToScroll = () => {
    if (!Number.isFinite(video.duration) || video.duration <= 0) return;
    if (reducedMotion.matches) {
      targetTime = 0;
      if (!video.seeking && Math.abs(video.currentTime - targetTime) > 0.02) {
        video.currentTime = targetTime;
      }
      requestLens();
      return;
    }
    const scrollRange = Math.max(1, hero.offsetHeight - window.innerHeight);
    const endHold = Math.min(window.innerHeight * 0.45, scrollRange * 0.18);
    const animationRange = Math.max(1, scrollRange - endHold);
    const progress = clamp01(-hero.getBoundingClientRect().top / animationRange);
    const lastFrameTime = Math.max(0, video.duration - 1 / 30);
    targetTime = progress * lastFrameTime;
    requestVideoSeek();
    requestLens();
  };

  const requestVideoSync = () => {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => {
      scrollFrame = 0;
      syncVideoToScroll();
    });
  };

  video.addEventListener('loadedmetadata', () => {
    video.pause();
    video.currentTime = 0;
    requestVideoSync();
  });
  video.addEventListener('loadeddata', () => {
    video.pause();
    requestLens();
    requestVideoSync();
  });
  video.addEventListener('seeked', () => {
    requestLens();
    if (!reducedMotion.matches && Math.abs(video.currentTime - targetTime) > 0.02) requestVideoSeek();
  });
  video.addEventListener('timeupdate', requestLens);
  window.addEventListener('scroll', requestVideoSync, { passive: true });
  window.addEventListener('resize', () => {
    resizeLens();
    requestVideoSync();
  }, { passive: true });
  stage.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'touch') return;
    pointerInside = true;
    const bounds = stage.getBoundingClientRect();
    pointerX = clamp01((event.clientX - bounds.left) / bounds.width);
    pointerY = clamp01((event.clientY - bounds.top) / bounds.height);
    requestLens();
  });
  stage.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const bounds = stage.getBoundingClientRect();
    pointerX = clamp01((event.clientX - bounds.left) / bounds.width);
    pointerY = clamp01((event.clientY - bounds.top) / bounds.height);
    requestLens();
  });
  stage.addEventListener('pointerleave', () => {
    pointerInside = false;
    requestLens();
  });

  resizeLens();
  requestVideoSync();
})();

// Hold the project intro full-screen, then expand a centered black circle into the MOLLY section.
(() => {
  const intro = document.querySelector('[data-molly-project-intro]');
  const wipe = intro?.querySelector('[data-molly-project-wipe]');
  if (!intro || !wipe) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  const clamp01 = value => Math.max(0, Math.min(1, value));
  const easeInOut = value => {
    const t = clamp01(value);
    return t * t * (3 - 2 * t);
  };

  const renderWipe = () => {
    frame = 0;
    if (reducedMotion.matches) {
      wipe.style.setProperty('--molly-project-radius', '0px');
      intro.style.setProperty('--molly-project-title-opacity', '1');
      intro.style.setProperty('--molly-project-title-shift', '0px');
      intro.style.setProperty('--molly-project-label-opacity', '0');
      return;
    }

    const scrollRange = Math.max(1, intro.offsetHeight - window.innerHeight);
    const progress = clamp01(-intro.getBoundingClientRect().top / scrollRange);
    const expansion = easeInOut((progress - 0.08) / 0.70);
    const height = window.innerHeight;
    const circleCenterY = height * 0.5;
    const radius = Math.hypot(window.innerWidth * 0.5, Math.max(circleCenterY, height - circleCenterY)) + 30;
    const titleFade = easeInOut((progress - 0.04) / 0.20);
    const labelFadeIn = easeInOut((progress - 0.32) / 0.16);
    const labelFadeOut = 1 - easeInOut((progress - 0.88) / 0.12);

    wipe.style.setProperty('--molly-project-radius', `${radius * expansion}px`);
    intro.style.setProperty('--molly-project-title-opacity', String(1 - titleFade));
    intro.style.setProperty('--molly-project-title-shift', `${-14 * titleFade}px`);
    intro.style.setProperty('--molly-project-label-opacity', String(labelFadeIn * labelFadeOut));
  };

  const requestRender = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(renderWipe);
  };

  window.addEventListener('scroll', requestRender, { passive: true });
  window.addEventListener('resize', requestRender, { passive: true });
  reducedMotion.addEventListener?.('change', requestRender);
  renderWipe();
})();

// Reveal the fixed back-to-top control after About enters the viewport.
(() => {
  const button = document.querySelector('[data-back-to-top]');
  const about = document.querySelector('#about');
  if (!button || !about) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  const updateVisibility = () => {
    frame = 0;
    const shouldShow = window.scrollY > 0 && about.getBoundingClientRect().top <= window.innerHeight * 0.82;
    button.classList.toggle('is-visible', shouldShow);
    button.setAttribute('aria-hidden', String(!shouldShow));
    button.tabIndex = shouldShow ? 0 : -1;
  };
  const scheduleUpdate = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(updateVisibility);
  };

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  button.addEventListener('click', () => {
    if (reducedMotion.matches) window.scrollTo(0, 0);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  updateVisibility();
})();

(() => {
  const viewer = document.querySelector('[data-poster-viewer]');
  if (!viewer || typeof viewer.showModal !== 'function') return;

  const image = viewer.querySelector('img');
  document.querySelectorAll('[data-poster-preview]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      image.src = link.href;
      image.alt = link.querySelector('img').alt;
      viewer.showModal();
    });
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
})();

// Show contact details in an in-page popup instead of navigating away.
(() => {
  const dialog = document.querySelector('#contact-hub-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const value = dialog.querySelector('[data-contact-dialog-value]');
  const portfolioLink = dialog.querySelector('[data-contact-portfolio-link]');
  const details = {
    mail: 'ckrgksehdwn@naver.com',
    phone: '010-5161-3161'
  };

  document.querySelectorAll('[data-contact-open]').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const type = trigger.dataset.contactOpen;
      const isPortfolio = type === 'portfolio';
      const content = details[type];
      if (!isPortfolio && !content) return;
      value.hidden = isPortfolio;
      portfolioLink.hidden = !isPortfolio;
      value.textContent = content ?? '';
      dialog.showModal();
    });
  });

  dialog.querySelectorAll('[data-contact-close]').forEach(button => {
    button.addEventListener('click', () => dialog.close());
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
})();
