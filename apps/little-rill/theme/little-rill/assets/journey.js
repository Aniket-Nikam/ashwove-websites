/* Native document navigation stays intact: no AJAX router or trapped history. */
(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const routes = ['/', '/about/', '/learning-spaces/', '/programmes/', '/plan-a-visit/'];
    const normalize = path => path.endsWith('/') ? path : path + '/';
    const current = normalize(location.pathname);
    try {
        const trip = JSON.parse(sessionStorage.getItem('rill-journey') || 'null');
        if (trip?.to === current && Date.now() - trip.time < 30000) {
            document.documentElement.dataset.pageDirection = trip.direction;
        }
        sessionStorage.removeItem('rill-journey');
    } catch { /* Storage is optional. */ }

    document.addEventListener('click', event => {
        const link = event.target.closest('a[href]');
        if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
        const next = new URL(link.href);
        if (next.origin !== location.origin || normalize(next.pathname) === current) return;
        const direction = routes.indexOf(normalize(next.pathname)) < routes.indexOf(current) ? 'back' : 'forward';
        try { sessionStorage.setItem('rill-journey', JSON.stringify({to: normalize(next.pathname), direction, time: Date.now()})); } catch {}
        document.documentElement.dataset.pageDirection = direction;
    });

    function reveal() {
        for (const link of document.querySelectorAll('.primary-navigation a')) {
            const url = new URL(link.href);
            if (normalize(url.pathname) === current && !url.hash) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        }
        // Firefox/older browsers get a light arrival rather than a missing transition.
        if (!reduced.matches && !('onpagereveal' in window)) {
            document.querySelector('main')?.animate([
                {opacity: .75, transform: 'translateY(14px)'},
                {opacity: 1, transform: 'translateY(0)'}
            ], {duration: 360, easing: 'cubic-bezier(.2,.7,.2,1)'});
        }
    }
    document.addEventListener('DOMContentLoaded', reveal, {once: true});
    addEventListener('pageshow', event => { if (event.persisted) reveal(); });
    addEventListener('pagereveal', () => {
        const activation = window.navigation?.activation;
        const from = activation?.from?.index;
        const to = window.navigation?.currentEntry?.index;
        if (activation?.navigationType === 'traverse' && Number.isFinite(from) && Number.isFinite(to)) {
            document.documentElement.dataset.pageDirection = from > to ? 'back' : 'forward';
        }
    });
})();
