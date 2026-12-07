(() => {
    const reader = document.querySelector('.molly-ebook__reader');
    if (!reader) return;

    const editions = {
        brand: {
            pages: [
                'MOLLY 브랜드 프로젝트 메인 표지', '프로젝트 백그라운드', 'SWOT 분석', '페르소나', '로고 가이드',
                '멜론 케이크와 패키지', '에코백과 지갑 목업', '파우치 목업', '크록스 목업', '반팔 티셔츠 목업',
                '후드 목업', '머그컵 목업', '요정 접시 목업', '키보드 목업'
            ],
            url: index => './images/molly-ebook/page-' + String(index + 1).padStart(2, '0') + '.png'
        },
        guide: {
            pages: [
                'MOLLY 웹사이트 메뉴를 보여주는 노트북 표지',
                'MOLLY 웹사이트 메인 페이지: 헤더, 메인 영상, 메인 배너',
                '추천 메뉴와 디저트·음료 메뉴 슬라이더',
                '요정 프로필과 굿즈 영역',
                '팝업 스토어 안내와 푸터',
                'About Us와 멜론 농가 이야기',
                '디저트 제작 과정과 브랜드 편지',
                '카페 매장 배치도와 고객 동선',
                '매장 인테리어와 찾아오는 길',
                '네 요정의 이야기와 멜론 숲',
                '지구로 떠나는 여정과 네 요정의 일상'
            ],
            url: index => index === 0
                ? './images/molly-guide-cover.png'
                : index === 1
                    ? './guide/assets/group-25-cover.png'
                    : './guide/assets/a4-' + String(index).padStart(2, '0') + '.png'
        }
    };
    const edition = editions[reader.dataset.ebookEdition] || editions.brand;
    const pages = edition.pages;
    const book = reader.querySelector('.molly-ebook__book');
    const page = reader.querySelector('[data-ebook-page]');
    const sheet = reader.querySelector('[data-ebook-sheet]');
    const sheetImage = sheet.querySelector('img');
    const previous = reader.querySelectorAll('[data-ebook-previous]');
    const next = reader.querySelectorAll('[data-ebook-next]');
    const counter = reader.querySelector('[data-ebook-count]');
    const total = reader.querySelector('[data-ebook-total]');
    const fullscreen = reader.querySelector('[data-ebook-fullscreen]');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let current = 0;
    let busy = false;
    let touch = null;
    let lastSwipe = -Infinity;
    sheet.hidden = true;

    const pageNumber = index => String(index + 1).padStart(2, '0');
    const pageUrl = index => edition.url(index);
    const show = index => {
        page.src = pageUrl(index);
        page.alt = pages[index];
        page.classList.toggle('molly-ebook__page--cover', reader.dataset.ebookEdition === 'guide' && index === 0);
    };
    const update = () => {
        const focused = document.activeElement;
        previous.forEach(button => { button.disabled = current === 0; });
        next.forEach(button => { button.disabled = current === pages.length - 1; });
        if (focused.disabled && reader.contains(focused)) {
            const available = current === 0 ? next : previous;
            available[available.length - 1].focus({ preventScroll: true });
        }
        counter.textContent = pageNumber(current);
        total.textContent = String(pages.length);
        for (const index of [current - 1, current + 1]) {
            if (index >= 0 && index < pages.length) new Image().src = pageUrl(index);
        }
    };

    const turn = async direction => {
        const target = current + direction;
        if (busy || target < 0 || target >= pages.length) return;
        busy = true;
        try {
            const incoming = new Image();
            incoming.src = pageUrl(target);
            await incoming.decode();
            if (!reducedMotion.matches && typeof sheet.animate === 'function') {
                const forward = direction > 0;
                sheetImage.src = forward ? pageUrl(current) : incoming.src;
                if (forward) show(target);
                sheet.hidden = false;
                const flat = { transform: 'rotateY(0)', filter: 'brightness(1)' };
                const turned = { transform: 'rotateY(-180deg)', filter: 'brightness(.85)' };
                await sheet.animate(forward ? [flat, turned] : [turned, flat], {
                    duration: 1050,
                    easing: 'cubic-bezier(.48,.04,.24,1)',
                    fill: 'both'
                }).finished.catch(() => {});
            }
            current = target;
            show(current);
            update();
        } catch {
            counter.setAttribute('aria-label', '이미지를 불러오지 못했습니다. 다시 시도해 주세요.');
            return;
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
