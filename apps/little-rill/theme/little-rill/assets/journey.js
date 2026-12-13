/* Native links and history own navigation. Hold the old snapshot only
   while the visible destination artwork is being prepared. */
(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const root = document.documentElement;
    let current;
    function interrupt() {
        current?.skipTransition();
        root.removeAttribute('data-paper-wait');
        current = null;
    }
    addEventListener('pageswap', interrupt);
    addEventListener('pagereveal', async event => {
        const transition = event.viewTransition;
        if (!transition) return;
        current = transition;
        root.setAttribute('data-paper-wait','');
        transition.ready.catch(()=>{});
        if (document.readyState === 'loading') {
            await new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, {once:true}));
            if (current !== transition) return;
        }
        const stage = document.querySelector('.paper-theatre');
        const pending = [document.fonts.ready, transition.ready];
        if (stage && !stage.dataset.ready) {
            pending.push(new Promise(resolve => document.addEventListener('gardenready',resolve,{once:true})));
        }
        const visible = [...document.querySelectorAll('main img')].filter(image => {
            if (stage?.contains(image)) return false;
            const box = image.getBoundingClientRect();
            return box.width && box.top < innerHeight && box.bottom > 0;
        });
        for (const image of visible) {
            image.loading = 'eager';
            image.fetchPriority = 'high';
            pending.push(image.decode());
        }
        if (!reduced.matches) {
            for (const file of ['stream.svg','paper-boat.webp','paper-sprig.webp']) {
                const img = new Image();
                img.src = new URL('images/'+file, script);
                pending.push(img.decode());
            }
        }
        const release = () => {
            if (current !== transition) return;
            clearTimeout(timeout);
            root.removeAttribute('data-paper-wait');
            if (reduced.matches) interrupt();
        };
        const timeout = setTimeout(release,4000);
        Promise.allSettled(pending).then(results => {
            if (current !== transition) return;
            if (results.some(result=>result.status==='rejected')) transition.skipTransition();
            requestAnimationFrame(release);
        });
        transition.finished.finally(()=>{
            clearTimeout(timeout);
            if (current === transition) {
                current = null;
                root.removeAttribute('data-paper-wait');
            }
        }).catch(()=>{});
    });
    const script = document.currentScript.src;
    addEventListener('pointerdown', interrupt, {passive:true});
    addEventListener('keydown', interrupt);
    reduced.addEventListener('change', () => { if (reduced.matches) interrupt(); });
})();
