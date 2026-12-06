/* A real page scrollbar. Native document scrolling remains the source of truth. */
(() => {
    const roomForGiraffe = matchMedia('(min-width:651px)');
    const root = document.documentElement;
    const bar = document.createElement('div');
    bar.className = 'giraffe-scrollbar';
    const assetBase = new URL('./images/', document.currentScript.src).href;
    bar.innerHTML = `<svg class="giraffe-scroll-art" aria-hidden="true" focusable="false" fill="none">
        <defs><pattern id="rill-giraffe-spots" width="10" height="28" patternUnits="userSpaceOnUse" x="23"><ellipse cx="5" cy="12" rx="3" ry="7" fill="#b07b37"/></pattern></defs>
        <g class="giraffe-back-legs" stroke="#93602e" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5">
            <path d="M15 44C6 39 9 58 5 63" stroke-width="2"/><path d="m5 60-3 9q5 2 6-4" fill="#795132"/>
            <path d="m22 53-1 25h6l4-24m13-1 2 25h6l-1-27" fill="#d9a34d"/>
            <path d="M23 75h5v6h-7v-6m25 0h6v6h-6" fill="#795132"/>
        </g>
        <path class="giraffe-silhouette" fill="#f1c668" stroke="#93602e" stroke-width="1.2" stroke-linejoin="round"/>
        <path class="giraffe-neck-spots" fill="url(#rill-giraffe-spots)"/>
        <g class="giraffe-front-legs" stroke="#93602e" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5">
            <path d="m18 55-2 28h7l7-26m17 1 1 25h7l-1-30" fill="#f1c668"/>
            <path d="M16 81h7v6h-7m32-6h7v6h-7" fill="#795132"/>
            <path d="m21 40 7-3 4 7-4 7-8-3m20-7 8-3 6 7-4 7-9-2m-8 4 7 3-2 7-7-2" fill="#ad7537" stroke="none"/>
            <path d="M19 50q7 4 14 2" stroke="#ffe2a2" stroke-width="2"/>
        </g>
    </svg><div class="giraffe-scroll-head" role="scrollbar" tabindex="0" aria-label="Page scroll, drag the giraffe head" aria-controls="main" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><img src="${assetBase}giraffe-head.svg" alt="" draggable="false"></div>`;
    document.body.append(bar);
    const head = bar.querySelector('[role=scrollbar]');
    const art = bar.querySelector('.giraffe-scroll-art');
    const silhouette = bar.querySelector('.giraffe-silhouette');
    const spots = bar.querySelector('.giraffe-neck-spots');
    let dragging = null, offset = 0, scheduled = false;
    const maximum = () => Math.max(0, root.scrollHeight - innerHeight);
    const geometry = () => {
        const rect = bar.getBoundingClientRect();
        return { top: rect.top + 10, length: Math.max(1, bar.clientHeight - 72 - 43 - 8 - 10) };
    };
    function update() {
        scheduled = false;
        const max = maximum(), progress = max ? Math.max(0, Math.min(1, scrollY / max)) : 0;
        const active = roomForGiraffe.matches && max > 0;
        root.classList.toggle('has-giraffe-scrollbar', active);
        bar.hidden = !active;
        if (!active) return;
        const headTop=10+progress*geometry().length;
        head.style.top=headTop+'px';
        const height=bar.clientHeight, neckTop=headTop+43, shoulder=height-48;
        art.setAttribute('viewBox', `0 0 ${bar.clientWidth} ${height}`);
        // One closed outline runs from the moving head into the curved shoulders.
        // There is no separate neck rectangle, body image or attachment seam.
        silhouette.setAttribute('d', `M23 ${neckTop}H33V${shoulder}C43 ${shoulder} 49 ${height-43} 47 ${height-35}C46 ${height-26} 39 ${height-23} 28 ${height-23}C17 ${height-23} 10 ${height-28} 11 ${height-36}C11 ${height-43} 16 ${height-47} 23 ${height-47}Z`);
        spots.setAttribute('d', `M24 ${neckTop}H32V${shoulder+4}H24Z`);
        for (const legs of art.querySelectorAll('.giraffe-back-legs,.giraffe-front-legs')) {
            legs.setAttribute('transform', `translate(1 ${height-72}) scale(.78125)`);
        }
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
    addEventListener('resize', () => { end(); schedule(); });
    roomForGiraffe.addEventListener('change', () => { end(); schedule(); });
    new ResizeObserver(schedule).observe(document.body);
    update();
})();
