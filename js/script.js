const menuButton = document.getElementById('mobile-menu-btn');
const closeButton = document.getElementById('mobile-close-btn');
const mobileNav = document.getElementById('mobile-nav');

function setMenuOpen(isOpen) {
  if (!menuButton || !mobileNav) return;
  menuButton.classList.toggle('active', isOpen);
  menuButton.setAttribute('aria-expanded', String(isOpen));
  mobileNav.classList.toggle('active', isOpen);
  mobileNav.setAttribute('aria-hidden', String(!isOpen));
  document.body.classList.toggle('menu-open', isOpen);
}

menuButton?.addEventListener('click', () => setMenuOpen(true));
closeButton?.addEventListener('click', () => setMenuOpen(false));
mobileNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setMenuOpen(false));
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

initPortfolioCarousel(document.querySelector('#artwork .card-news-carousel'), cardNewsSlides);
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

const shortsCard = document.querySelector('.shorts-card');
const shortsVideo = shortsCard?.querySelector('.shorts-video');
const hoverPlayback = window.matchMedia('(hover: hover) and (pointer: fine)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (shortsVideo) {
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
}

// Full-bleed slime scene sequence: scroll position blends the three approved frames.
(() => {
  const hero = document.querySelector('.main_banner.hero-scroll');
  const frames = hero ? [...hero.querySelectorAll('.hero-frame')] : [];
  const glow = hero?.querySelector('.hero-pointer-glow');
  if (!hero || frames.length !== 3) return;

  const [startFrame, middleFrame, endFrame] = frames;
  const clamp01 = (value) => Math.min(1, Math.max(0, value));
  const smoothstep = (from, to, value) => {
    const t = clamp01((value - from) / (to - from));
    return t * t * (3 - 2 * t);
  };
  let frameRequest = 0;

  const updateSequence = () => {
    frameRequest = 0;
    const rect = hero.getBoundingClientRect();
    const scrollableDistance = Math.max(1, hero.offsetHeight - window.innerHeight);
    const progress = clamp01(-rect.top / scrollableDistance);
    const startOut = smoothstep(.2, .48, progress);
    const middleIn = smoothstep(.22, .48, progress);
    const middleOut = smoothstep(.6, .91, progress);

    startFrame.style.opacity = String(1 - startOut);
    middleFrame.style.opacity = String(middleIn * (1 - middleOut));
    endFrame.style.opacity = String(smoothstep(.62, .92, progress));
  };

  const requestSequenceUpdate = () => {
    if (!frameRequest) frameRequest = window.requestAnimationFrame(updateSequence);
  };

  window.addEventListener('scroll', requestSequenceUpdate, { passive: true });
  window.addEventListener('resize', requestSequenceUpdate, { passive: true });
  requestSequenceUpdate();

  if (glow && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    hero.addEventListener('pointermove', (event) => {
      const bounds = hero.getBoundingClientRect();
      const x = (event.clientX / window.innerWidth - .5) * 8;
      const y = (event.clientY / window.innerHeight - .5) * 8;
      frames.forEach((frame) => {
        const depth = Number.parseFloat(getComputedStyle(frame).getPropertyValue('--depth')) || 1;
        frame.style.setProperty('--pointer-x', `${-x * depth}px`);
        frame.style.setProperty('--pointer-y', `${-y * depth}px`);
      });
      glow.style.setProperty('--glow-x', `${((event.clientX - bounds.left) / bounds.width) * 100}%`);
      glow.style.setProperty('--glow-y', `${((event.clientY - bounds.top) / bounds.height) * 100}%`);
    }, { passive: true });

    hero.addEventListener('pointerleave', () => {
      frames.forEach((frame) => {
        frame.style.setProperty('--pointer-x', '0px');
        frame.style.setProperty('--pointer-y', '0px');
      });
      glow.style.setProperty('--glow-x', '50%');
      glow.style.setProperty('--glow-y', '48%');
    }, { passive: true });
  }
})();
