/* Cross-document snapshots stay native, including history and modifier clicks. */
(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let current;
    addEventListener('pageswap', event => {
        current?.skipTransition();

    });
    addEventListener('pagereveal', event => {
        const transition = event.viewTransition;
        if (!transition) return;
        const stage = document.querySelector('.paper-theatre');
        transition.ready.catch(() => {});
        if (reduced.matches && (!stage || stage.dataset.ready)) return transition.skipTransition();
        if (stage && !stage.dataset.ready) {
            // Release native navigation even if the enhancement script failed to load.
            const fallback = setTimeout(() => transition.skipTransition(), 4500);
            document.addEventListener('gardenready', () => {
                clearTimeout(fallback);
                if (reduced.matches) transition.skipTransition();
            }, {once:true});
        }
        current = transition;
        const release = () => {
            if (current === transition) current = null;
        };
        transition.finished.then(release, release);
        transition.ready.catch(release);
        // Prioritise the destination's first visible artwork while the old page lifts.
        // Keep the browser in charge of navigation, even on a failed asset.
        for (const image of document.querySelectorAll('main img')) {
            const rect = image.getBoundingClientRect();
            if (!rect.width || rect.bottom <= 0 || rect.top >= innerHeight) continue;
            image.loading = 'eager';
            image.fetchPriority = 'high';
            image.decode().catch(() => {});
        }
    });
    addEventListener('pointerdown', () => current?.skipTransition(), {passive:true});
    addEventListener('keydown', () => current?.skipTransition());
    reduced.addEventListener('change', () => {
        if (reduced.matches) current?.skipTransition();
    });
})();
