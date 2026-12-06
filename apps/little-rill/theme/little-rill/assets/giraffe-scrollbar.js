/* A real page scrollbar. Native document scrolling remains the source of truth. */
(() => {
    const enabled = matchMedia('(min-width:901px) and (pointer:fine)');
    const root = document.documentElement;
    const bar = document.createElement('div');
    bar.className = 'giraffe-scrollbar';
    const assetBase = new URL('./images/', document.currentScript.src).href;
    bar.innerHTML = '<div class="giraffe-scroll-neck" aria-hidden="true"></div>' +
        '<div class="giraffe-scroll-body" aria-hidden="true"><img src="'+assetBase+'giraffe-body.svg" alt="" draggable="false"></div>' +
        '<div class="giraffe-scroll-head" role="scrollbar" tabindex="0" aria-label="Page scroll, drag the giraffe head" aria-controls="main" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><img src="'+assetBase+'giraffe-head.svg" alt="" draggable="false"></div>';
    document.body.append(bar);
    const head = bar.querySelector('[role=scrollbar]');
    const neck = bar.querySelector('.giraffe-scroll-neck');
    const body = bar.querySelector('.giraffe-scroll-body');
    let dragging = null, offset = 0, scheduled = false;
    const maximum = () => Math.max(0, root.scrollHeight - innerHeight);
    const geometry = () => {
        const rect = bar.getBoundingClientRect();
        return { top: rect.top + 10, length: Math.max(1, body.offsetTop - 43 - 8 - 10) };
    };
    function update() {
        scheduled = false;
        const max = maximum(), progress = max ? Math.max(0, Math.min(1, scrollY / max)) : 0;
        const active = enabled.matches && max > 0;
        root.classList.toggle('has-giraffe-scrollbar', active);
        bar.hidden = !active;
        if (!active) return;
        const headTop=10+progress*geometry().length;
        head.style.top=headTop+'px';
        neck.style.top=(headTop+43)+'px';
        neck.style.height=Math.max(8,body.offsetTop+2-headTop-43)+'px';
        head.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
        head.setAttribute('aria-valuetext', Math.round(progress * 100) + '% of page');
    }
    function schedule() {
        if (!scheduled) { scheduled = true; requestAnimationFrame(update); }
    }
    function move(clientY) {
        const g = geometry();
        const progress = Math.max(0, Math.min(1, (clientY - offset - g.top) / g.length));
        scrollTo({ top: progress * maximum(), behavior: 'instant' });
        update();
    }
    bar.addEventListener('pointerdown', event => {
        if (event.button !== 0 || document.body.classList.contains('menu-is-open')) return;
        event.preventDefault();
        dragging = event.pointerId;
        offset = event.target.closest('[role=scrollbar]') ? event.clientY - head.getBoundingClientRect().top : head.offsetHeight / 2;
        bar.setPointerCapture(event.pointerId);
        head.focus({ preventScroll: true });
        bar.classList.add('is-dragging');
        move(event.clientY);
    });
    bar.addEventListener('pointermove', event => { if (event.pointerId === dragging) move(event.clientY); });
    const end = () => { dragging = null; bar.classList.remove('is-dragging'); };
    bar.addEventListener('pointerup', end);
    bar.addEventListener('pointercancel', end);
    bar.addEventListener('lostpointercapture', end);
    head.addEventListener('keydown', event => {
        const destinations = { ArrowDown: scrollY + 48, ArrowUp: scrollY - 48, PageDown: scrollY + innerHeight * .85, PageUp: scrollY - innerHeight * .85, Home: 0, End: maximum() };
        if (!(event.key in destinations)) return;
        event.preventDefault();
        scrollTo({ top: destinations[event.key], behavior: 'instant' });
        update();
    });
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    enabled.addEventListener('change', () => { end(); schedule(); });
    new ResizeObserver(schedule).observe(document.body);
    update();
})();
