(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const runningEffects = new Set();

    function motionAllowed() {
        return !reducedMotion.matches;
    }

    function animate(element, keyframes, options) {
        if (!motionAllowed() || !element?.animate) return null;
        const effect = element.animate(keyframes, options);
        runningEffects.add(effect);
        effect.finished.catch(() => {}).finally(() => runningEffects.delete(effect));
        return effect;
    }

    function updateMotion() {
        document.documentElement.dataset.motion = motionAllowed() ? 'on' : 'paused';
        if (!motionAllowed()) {
            for (const effect of runningEffects) effect.cancel();
        }
    }
    updateMotion();
    reducedMotion.addEventListener('change', updateMotion);

    const sparkleLayer = document.createElement('div');
    sparkleLayer.className = 'sparkle-layer';
    sparkleLayer.setAttribute('aria-hidden', 'true');
    document.body.append(sparkleLayer);
    const sparkleColours = ['#f4d476', '#e99078', '#7ea565', '#79b6cb'];

    function sparkleAt(x, y, count = 8, elapsed = 0) {
        if (!motionAllowed()) return;
        for (let index = 0; index < count; index++) {
            while (sparkleLayer.childElementCount >= 32) {
                const oldest = sparkleLayer.firstElementChild;
                for (const effect of oldest.getAnimations()) effect.cancel();
                oldest.remove();
            }
            const spark = document.createElement('span');
            spark.className = 'click-spark';
            spark.style.left = `${x}px`;
            spark.style.top = `${y}px`;
            spark.style.setProperty('--spark-colour', sparkleColours[index % sparkleColours.length]);
            spark.style.width = spark.style.height = `${8 + (index % 3) * 3}px`;
            sparkleLayer.append(spark);
            const angle = (index / count) * Math.PI * 2 + .15;
            const distance = 30 + (index % 4) * 11;
            const dx = Math.cos(angle) * distance;
            const dy = Math.sin(angle) * distance;
            const effect = animate(spark, [
                { opacity: 0, transform: 'translate(-50%, -50%) scale(.15)' },
                { opacity: 1, transform: `translate(calc(-50% + ${dx * .3}px), calc(-50% + ${dy * .3}px)) rotate(25deg) scale(1.25)`, offset: .22 },
                { opacity: .9, transform: `translate(calc(-50% + ${dx * .7}px), calc(-50% + ${dy * .7}px)) rotate(55deg) scale(.9)`, offset: .6 },
                { opacity: 0, transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 10}px)) rotate(100deg) scale(.2)` },
            ], { duration: 720, delay: (index % 3) * 25, fill: 'backwards', easing: 'ease-out' });
            if (effect && elapsed) effect.currentTime = elapsed;
            if (effect) effect.finished.catch(() => {}).finally(() => spark.remove());
            else spark.remove();
        }
    }

    function sparkleAround(element, count = 8) {
        const bounds = element.getBoundingClientRect();
        sparkleAt(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2, count);
    }

    let petReset = null;
    function petReaction(state, duration = 450) {
        clearTimeout(petReset);
        document.documentElement.dataset.petState = state;
        petReset = setTimeout(() => delete document.documentElement.dataset.petState, duration);
    }

    const playfulControls = 'button, a[href], summary, select, .radio-choice, input[type="radio"]';
    document.addEventListener('pointerdown', event => {
        if (event.pointerType === 'mouse' && event.target.closest(playfulControls)) petReaction('pressed', 350);
    });
    // Reuse the original four paper stars on action buttons and book tabs.
    // Leave text navigation, summaries and the visit receipt to their own feedback.
    const starKey = 'little-rill:button-stars';
    document.addEventListener('click', event => {
        const button = event.target.closest('.button, .wp-block-button__link, .day-tab, .menu-toggle, .footer-return');
        if (!button || !motionAllowed() || button.matches(':disabled,[aria-disabled=true],.visit-reset,[type=submit]')) return;
        const rect = button.getBoundingClientRect();
        const x = event.detail ? event.clientX : rect.left + rect.width / 2;
        const y = event.detail ? event.clientY : rect.top + rect.height / 2;
        sparkleAt(x, y);
        petReaction('pressed');
        if (!button.href || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || button.target) return;
        const target = new URL(button.href);
        if (target.origin !== location.origin || target.pathname === location.pathname) return;
        try {
            sessionStorage.setItem(starKey, JSON.stringify({path:target.pathname,x,y,time:Date.now()}));
        } catch { /* Storage is optional. The originating page already responded. */ }
    });
    // A native navigation replaces the document. Continue only the unspent
    // portion of that same burst on an independent, pointer-transparent layer.
    try {
        const burst = JSON.parse(sessionStorage.getItem(starKey));
        sessionStorage.removeItem(starKey);
        if (burst?.path === location.pathname) {
            const age = Date.now() - burst.time;
            if (age >= 0 && age < 770) sparkleAt(burst.x, burst.y, 8, age);
        }
    } catch { /* Private browsing can disable session storage. */ }

    const menuButton = document.querySelector('.menu-toggle');
    const navigation = document.querySelector('.primary-navigation');
    const smallScreen = window.matchMedia('(max-width: 959px)');
    document.documentElement.classList.add('has-menu');

    let menuOpen = false;
    let menuScroll = 0;
    let menuEffect = null;
    function setMenu(open) {
        menuEffect?.cancel();
        if (open && !menuOpen) menuScroll = scrollY;
        const wasOpen = menuOpen;
        menuOpen = open;
        document.documentElement.classList.toggle('menu-locked', open);
        if (!open && wasOpen) scrollTo({top:menuScroll,behavior:'instant'});
        document.body.classList.toggle('menu-is-open',open);
        for(const el of document.querySelectorAll('main,.site-footer'))el.inert=open;
        if(open)setTimeout(()=>{if(menuOpen)navigation.querySelector('a')?.focus({preventScroll:true});},50);
        menuButton.setAttribute('aria-expanded', String(open));
        menuButton.firstChild.textContent = open ? 'Close ' : 'Menu ';
        menuButton.querySelector('span').textContent = open ? '−' : '+';
        if (!smallScreen.matches) {
            navigation.hidden = false;
            return;
        }
        navigation.hidden = false;
        menuEffect = animate(navigation, open
            ? [{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'translateY(0)' }]
            : [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-10px)' }],
        { duration: open ? 320 : 180, easing: 'ease-out' });
        if (!open) {
            if (menuEffect) {
                menuEffect.finished.catch(() => {}).finally(() => {
                    if (!menuOpen && smallScreen.matches) navigation.hidden = true;
                });
            } else {
                navigation.hidden = true;
            }
        }
    }

    function closeMenu() {
        menuEffect?.cancel();
        const wasOpen = menuOpen;
        menuOpen = false;
        document.documentElement.classList.remove('menu-locked');
        if(wasOpen)scrollTo({top:menuScroll,behavior:'instant'});
        document.body.classList.remove('menu-is-open');
        for(const el of document.querySelectorAll('main,.site-footer'))el.inert=false;
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.firstChild.textContent = 'Menu ';
        menuButton.querySelector('span').textContent = '+';
        navigation.hidden = smallScreen.matches;
    }

    if (menuButton && navigation) {
        menuButton.hidden = !smallScreen.matches;
        closeMenu();
        menuButton.addEventListener('click', () => {
            setMenu(!menuOpen);
        });
        smallScreen.addEventListener('change', () => {
            menuButton.hidden = !smallScreen.matches;
            closeMenu();
        });
        navigation.addEventListener('click', (event) => {
            if (event.target.closest('a') && smallScreen.matches) {
                closeMenu();
            }
        });
        document.addEventListener('keydown', (event) => {
            if(event.key==='Tab'&&menuOpen){const items=[menuButton,...navigation.querySelectorAll('a')],first=items[0],last=items.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus({preventScroll:true});}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus({preventScroll:true});}}
            if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
                closeMenu();
                menuButton.focus({preventScroll:true});
            }
        });
    }

    document.addEventListener('wheel', e => { if(menuOpen && !navigation.contains(e.target))e.preventDefault(); },{passive:false});
    document.addEventListener('touchmove', e => { if(menuOpen && !navigation.contains(e.target))e.preventDefault(); },{passive:false});
    document.addEventListener('keydown', e => { if(menuOpen && ['PageDown','PageUp','Home','End','ArrowDown','ArrowUp',' '].includes(e.key) && !e.target.closest('button,input,select'))e.preventDefault(); });
    const day = document.querySelector('.school-day');
    if (day) {
        const scenes = Array.from(day.querySelectorAll('.day-scene'));
        const labels = ['Outdoors', 'Making', 'Story time'];
        const tabs = document.createElement('div');
        tabs.className = 'day-tabs';
        tabs.setAttribute('role', 'tablist');
        tabs.setAttribute('aria-label', 'Explore a school day');
        function setTabOrientation() {
            tabs.setAttribute('aria-orientation', 'horizontal');
        }
        setTabOrientation();

        const spread = day.querySelector('.day-experience');
        const status = day.querySelector('.day-status') || document.createElement('p');
        status.className = 'day-status';
        status.setAttribute('role', 'status');
        status.setAttribute('aria-live', 'polite');
        status.setAttribute('aria-atomic', 'true');
        const pictures = scenes.map(scene => ({image: scene.querySelector('img'), state: 'idle', promise: null}));
        let activeIndex = -1;
        let requestedIndex = 0;
        let requestVersion = 0;
        let turning = null;
        day.dataset.dayState = 'opening';

        // Decode the actual responsive image element, not a detached image whose
        // cached source may differ. A failed request is retryable on the next press.
        function preparePicture(index, retry = false) {
            const picture = pictures[index];
            if (picture.state === 'ready') return Promise.resolve();
            if (picture.state === 'loading') return picture.promise;
            if (picture.state === 'failed' && !retry) return picture.promise;
            const image = picture.image;
            const failed = picture.state === 'failed';
            picture.state = 'loading';
            image.loading = 'eager';
            image.fetchPriority = index === 0 || index === requestedIndex ? 'high' : 'low';
            picture.promise = new Promise((resolve, reject) => {
                const cleanup = () => {
                    image.removeEventListener('load', loaded);
                    image.removeEventListener('error', broken);
                };
                const broken = () => { cleanup(); reject(new Error('Scene illustration unavailable')); };
                const loaded = () => {
                    cleanup();
                    if (!image.naturalWidth) return reject(new Error('Scene illustration unavailable'));
                    const decoded = image.decode ? image.decode() : Promise.resolve();
                    decoded.then(resolve, reject);
                };
                image.addEventListener('load', loaded, {once: true});
                image.addEventListener('error', broken, {once: true});
                if (failed) {
                    const source = image.getAttribute('src');
                    image.removeAttribute('src');
                    image.setAttribute('src', source);
                } else if (image.complete) {
                    loaded();
                }
            }).then(() => { picture.state = 'ready'; }, error => {
                picture.state = 'failed';
                throw error;
            });
            return picture.promise;
        }

        reducedMotion.addEventListener('change', () => {
            if (!motionAllowed()) turning?.finish();
        });

        function updateTabs(pending = -1) {
            [...tabs.children].forEach((tab, index) => {
                tab.setAttribute('aria-selected', String(index === activeIndex));
                tab.tabIndex = index === requestedIndex ? 0 : -1;
                tab.toggleAttribute('data-pending', index === pending);
                tab.setAttribute('aria-busy', String(index === pending));
                tab.querySelector('.day-marker').textContent = index === pending ? '…' : index === activeIndex ? '−' : '+';
            });
        }

        function showScene(index, pending = -1) {
            scenes.forEach((scene, sceneIndex) => {
                const selected = index === sceneIndex;
                scene.hidden = !selected;
                scene.inert = !selected;
                scene.setAttribute('aria-hidden', String(!selected));
            });
            activeIndex = index;
            day.classList.remove('day-awaiting-picture');
            day.dataset.dayState = 'ready';
            day.dataset.dayScene = scenes[index].id;
            spread.setAttribute('aria-busy', String(pending >= 0));
            updateTabs(pending);

        }

        function turnLeaf(index) {
            const previous = scenes[activeIndex], next = scenes[index];
            const backwards = index < activeIndex;
            // A leaf is the earlier illustration on its front and the later
            // reading page on its back. Its hinge never changes sides.
            const narrow = matchMedia('(max-width: 700px)').matches;
            const earlier = backwards ? next : previous;
            const later = backwards ? previous : next;
            const assembly = document.createElement('div');
            assembly.className = 'leaf-assembly';
            assembly.inert = true;
            assembly.setAttribute('aria-hidden','true');
            const sheet = document.createElement('div');
            sheet.className = 'turning-leaf';
            function surface(parent, scene, name) {
                const panel = document.createElement('div');
                panel.className = 'leaf-face ' + name;
                const copy = scene.cloneNode(true);
                copy.hidden = false;
                copy.removeAttribute('id');
                copy.removeAttribute('role');
                copy.removeAttribute('tabindex');
                copy.removeAttribute('aria-labelledby');
                for (const item of copy.querySelectorAll('[id]')) item.removeAttribute('id');
                copy.querySelector('figure').style.borderRadius = getComputedStyle(scene.querySelector('figure')).borderRadius;
                panel.append(copy);
                parent.append(panel);
            }
            // The unprinted lining prevents the next drawing from appearing
            // beside the old text. On phones each face is a complete activity.
            if (narrow) surface(assembly, later, 'under-left');
            surface(sheet, earlier, 'recto');
            if (!narrow) surface(sheet, later, 'verso');
            assembly.append(sheet);
            spread.append(assembly);
            let resolve, frame;
            const done = new Promise(end => { resolve = end; });
            const start = performance.now();
            const arc = narrow ? 107 : 180;
            function commit() {
                if (activeIndex === index) return;
                showScene(index, requestedIndex === index ? -1 : requestedIndex);
            }
            function finish() {
                cancelAnimationFrame(frame);
                commit();
                assembly.remove();
                turning = null;
                resolve();
            }
            function paint(now) {
                const t = Math.min(1, Math.max(0, (now - start) / 620));
                const progress = .5 - .5 * Math.cos(Math.PI * t);
                const angle = arc * (backwards ? 1 - progress : progress);
                // Update both stationary pages and the selected tab in the same
                // paint as the change of face. Never splice two different turns.
                // A phone turns the entire illustrated page. Its under-page
                // dominates once the projected sheet covers less than half.
                const crossover = narrow ? 65 : 90;
                if (backwards ? angle < crossover : angle >= crossover) commit();
                assembly.classList.toggle('show-verso', angle >= 90);
                sheet.style.transform = 'rotateY(' + angle + 'deg)';
                const curl = Math.sin(Math.PI * progress);
                sheet.style.setProperty('--curl', 11 * curl + '%');
                sheet.style.setProperty('--shade', String(.46 * curl));
                if (t < 1) frame = requestAnimationFrame(paint);
                else finish();
            }
            turning = {done, finish};
            paint(start);
        }

        async function activate(index, moveFocus = false) {
            const version = ++requestVersion;
            requestedIndex = index;
            if (moveFocus) tabs.children[index].focus({preventScroll: true});
            if (turning) {
                updateTabs(index);
                spread.setAttribute('aria-busy', 'true');
                await turning.done;
                if (version !== requestVersion) return;
            }
            if (index === activeIndex) {
                status.textContent = '';
                spread.setAttribute('aria-busy', 'false');
                updateTabs();
                return;
            }
            updateTabs(index);
            status.textContent = `Opening ${labels[index]}…`;
            spread.setAttribute('aria-busy', 'true');
            pictures[index].image.fetchPriority = 'high';
            try {
                if (pictures[index].state !== 'ready') await preparePicture(index, true);
                if (version !== requestVersion) return;
                status.textContent = '';
                if (activeIndex >= 0 && motionAllowed()) turnLeaf(index);
                else showScene(index);
            } catch {
                if (version !== requestVersion) return;
                spread.setAttribute('aria-busy', 'false');
                status.textContent = `${labels[index]} unavailable. Select to retry.`;
                updateTabs();
                // If the very first picture fails, show an available decoded
                // spread instead of an empty frame. Never override a newer request.
                const available = pictures.findIndex(picture => picture.state === 'ready');
                if (activeIndex < 0 && available >= 0) showScene(available);
            }
        }
        scenes.forEach((scene, index) => {
            const tab = document.createElement('button');
            tab.type = 'button';
            tab.id = `day-tab-${index}`;
            tab.textContent = labels[index];
            const marker = document.createElement('span');
            marker.className = 'day-marker';
            marker.setAttribute('aria-hidden', 'true');
            marker.textContent = '+';
            tab.append(marker);
            tab.className = 'day-tab';
            tab.setAttribute('role', 'tab');
            tab.setAttribute('aria-controls', scene.id);
            scene.setAttribute('role', 'tabpanel');
            scene.setAttribute('aria-labelledby', tab.id);
            scene.tabIndex = 0;
            tab.addEventListener('click', () => activate(index));
            tab.addEventListener('keydown', (event) => {
                const nextIndex = {ArrowRight: (index + 1) % scenes.length, ArrowDown: (index + 1) % scenes.length, ArrowLeft: (index + scenes.length - 1) % scenes.length, ArrowUp: (index + scenes.length - 1) % scenes.length, Home: 0, End: scenes.length - 1}[event.key];
                if (nextIndex !== undefined) {
                    event.preventDefault();
                    activate(nextIndex, true);
                }
            });
            tabs.append(tab);
        });
        // Only deliberate horizontal gestures turn a leaf. Preserve vertical scroll and zoom.
        let start;
        spread.addEventListener('pointerdown', event => {
            start = event.pointerType === 'touch' && event.isPrimary ? event : null;
        });
        spread.addEventListener('pointercancel', () => { start = null; });
        spread.addEventListener('pointerup', event => {
            const origin = start;
            start = null;
            if (!origin || origin.pointerId !== event.pointerId || activeIndex < 0) return;
            const dx = origin.clientX - event.clientX;
            if (Math.abs(dx) < Math.max(42, Math.abs(origin.clientY - event.clientY) * 1.6)) return;
            const target = requestedIndex + Math.sign(dx);
            if (scenes[target]) activate(target);
        });
        day.querySelector('.day-heading').append(tabs);
        day.querySelector('.day-heading').append(status);
        scenes.forEach(scene => { scene.hidden = true; scene.inert = true; scene.setAttribute('aria-hidden', 'true'); });
        pictures.forEach((picture, index) => preparePicture(index).then(() => {
            if (activeIndex < 0 && index === 0 && requestedIndex !== 0 && pictures[requestedIndex].state === 'loading') {
                // An early request must not suppress the opening picture when it
                // becomes ready. Show it while retaining the user's pending choice.
                showScene(0, requestedIndex);
            } else if (activeIndex < 0 && pictures[requestedIndex].state === 'failed') showScene(index);
        }).catch(() => {}));
        activate(0);
    }

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                const note = entry.target.matches('.spaces-copy, .chapter-copy, figcaption, .visit-postcard');
                if (entry.boundingClientRect.top > innerHeight * .36) {
                    const tilt = entry.target.closest('.chapter-blue') ? '-2deg' : '2deg';
                    animate(entry.target, [
                        {translate: note ? '0 18px' : '0 12px', rotate: note ? tilt : '0deg'},
                        {translate: '0 0', rotate: '0deg'},
                    ], { duration: note ? 520 : 380, easing: 'cubic-bezier(.2,.7,.2,1)' });
                }
                observer.unobserve(entry.target);
            }
        }, { threshold: .18 });
        for (const section of document.querySelectorAll('.philosophy, .programme-heading, .spaces-copy, .parent-heading, .visit-copy, .chapter-copy, .story-spread figcaption, .visit-postcard')) {
            observer.observe(section);
        }
    }

    for (const disclosure of document.querySelectorAll('.wp-block-details, .admissions-chapter, .garden-prompt')) {
        const summary = disclosure.querySelector('summary');
        let requestedOpen = disclosure.open;
        let disclosureEffect = null;
        disclosure.addEventListener('toggle', () => {
            if (!disclosureEffect) requestedOpen = disclosure.open;
        });
        summary.addEventListener('click', event => {
            if (event.target.closest('a')) return;
            event.preventDefault();
            const initialHeight = disclosure.getBoundingClientRect().height;
            disclosureEffect?.cancel();
            requestedOpen = !requestedOpen;
            if (!motionAllowed()) {
                disclosure.open = requestedOpen;
                disclosure.style.overflow = '';
                summary.removeAttribute('aria-expanded');
                disclosureEffect = null;
                return;
            }
            disclosure.open = true;
            summary.setAttribute('aria-expanded', String(requestedOpen));
            const style = getComputedStyle(disclosure);
            const closedHeight = summary.getBoundingClientRect().height
                + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)
                + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
            const finalHeight = requestedOpen ? disclosure.getBoundingClientRect().height : closedHeight;
            disclosure.style.overflow = 'hidden';
            const effect = animate(disclosure, [
                { height: `${initialHeight}px` },
                { height: `${finalHeight}px` },
            ], { duration: 325, easing: 'cubic-bezier(.22,.8,.22,1)' });
            disclosureEffect = effect;
            if (requestedOpen) {
                for (const content of disclosure.querySelectorAll(':scope > :not(summary)')) {
                    animate(content, [
                        { opacity: 0, transform: 'translateY(-10px) rotate(-.4deg)' },
                        { opacity: 1, transform: 'translateY(0) rotate(0deg)' },
                    ], { duration: 230, delay: 15, fill: 'backwards', easing: 'ease-out' });
                }
            }
            const finishDisclosure = () => {
                if (disclosureEffect !== effect) return;
                disclosure.open = requestedOpen;
                disclosure.style.overflow = '';
                summary.removeAttribute('aria-expanded');
                disclosureEffect = null;
            };
            if (effect) effect.finished.catch(() => {}).finally(finishDisclosure);
            else finishDisclosure();
        });
    }

    const visitForm = document.querySelector('.visit-form');
    if (visitForm) {
        const programmeSelect = visitForm.querySelector('#programme');
        const preview = visitForm.querySelector('.visit-preview');
        const feedback = visitForm.querySelector('#visit-result');
        const submit = visitForm.querySelector('button[type="submit"]');
        let completed = false;
        let submitting = false;
        const reset = document.createElement('button');
        reset.type = 'button';
        reset.className = 'text-link visit-reset';
        reset.textContent = 'Try another sample request';
        reset.hidden = true;
        visitForm.append(reset);
        function clearOutcome() {
            if (submitting) return;
            if (completed && window.crypto?.randomUUID) {
                const request = visitForm.querySelector('[name="request_id"]');
                if (request) request.value = request.defaultValue = crypto.randomUUID();
            }
            completed = false;
            if (submit) {
                submit.disabled = false;
                submit.textContent = 'Try a visit request';
            }
            feedback.hidden = true;
            feedback.textContent = '';
            reset.hidden = true;
        }
        function fieldError(name, message = '') {
            const isProgramme = name === 'programme';
            const error = visitForm.querySelector(isProgramme ? '#programme-error' : '#visit-time-error');
            const controls = isProgramme ? [programmeSelect] : Array.from(visitForm.querySelectorAll('[name="visit_preference"]'));
            if (!error) return;
            error.hidden = !message;
            if (message) error.textContent = message;
            for (const control of controls) {
                if (!control) continue;
                control.toggleAttribute('data-has-error', !!message);
                if (message) control.setAttribute('aria-invalid', 'true');
                else control.removeAttribute('aria-invalid');
                const ids = isProgramme ? ['demo-note'] : [];
                if (message) ids.push(error.id);
                if (ids.length) control.setAttribute('aria-describedby', ids.join(' '));
                else control.removeAttribute('aria-describedby');
            }
        }
        let previewEffect = null;
        function updateVisitPreview(withMotion = true) {
            if (!preview || !programmeSelect) return;
            const preference = visitForm.querySelector('[name="visit_preference"]:checked');
            preview.hidden = false;
            preview.querySelector('.visit-preview-programme').textContent = programmeSelect.value || 'Choose a programme';
            preview.querySelector('.visit-preview-time').textContent = preference?.value || 'Choose a time of day';
            preview.classList.toggle('is-ready', !!programmeSelect.value && !!preference);
            previewEffect?.cancel();
            if (withMotion) previewEffect = animate(preview, [
                { transform: 'translateY(5px) rotate(-.8deg)' },
                { transform: 'translateY(0) rotate(.4deg)', offset: .7 },
                { transform: 'translateY(0) rotate(0deg)' },
            ], { duration: 480, easing: 'ease-out' });
        }
        updateVisitPreview(false);
        visitForm.addEventListener('change', event => {
            clearOutcome();
            if (event.target.name === 'programme') fieldError('programme');
            if (event.target.name === 'visit_preference') fieldError('visit_preference');
            updateVisitPreview();
            const choice = event.target.closest('.radio-choice') || event.target;

            animate(choice, [
                { transform: 'scale(.98)' },
                { transform: 'scale(1.015)', offset: .6 },
                { transform: 'scale(1)' },
            ], { duration: 380, easing: 'ease-out' });
        });
        reset.addEventListener('click', () => {
            clearOutcome();
            visitForm.reset();
            fieldError('programme');
            fieldError('visit_preference');
            updateVisitPreview(false);
            programmeSelect?.focus();
        });
        if (submit && programmeSelect && window.fetch && visitForm.dataset.visitEndpoint) {
          visitForm.noValidate = true;
          visitForm.addEventListener('submit', async event => {
            event.preventDefault();
            if (submitting || completed) return;
            const programmeMissing = !programmeSelect.value;
            const timeMissing = !visitForm.querySelector('[name="visit_preference"]:checked');
            fieldError('programme', programmeMissing ? 'Choose a programme, or select “Help me choose”.' : '');
            fieldError('visit_preference', timeMissing ? 'Choose a morning or afternoon visit.' : '');
            if (programmeMissing || timeMissing) {
                feedback.hidden = true;
                (programmeMissing ? programmeSelect : visitForm.querySelector('[name="visit_preference"]')).focus();
                return;
            }
            const payload = new FormData(visitForm);
            payload.set('action', 'little_rill_visit');
            payload.set('little_rill_visit', '1');
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 15000);
            const controls = Array.from(visitForm.querySelectorAll('select, input[type="radio"]'));
            submitting = true;
            visitForm.setAttribute('aria-busy', 'true');
            submit.disabled = true;
            submit.textContent = 'Planning your visit…';
            feedback.hidden = true;
            controls.forEach(control => { control.disabled = true; });
            try {
                const response = await fetch(visitForm.dataset.visitEndpoint, { method: 'POST', body: payload, credentials: 'same-origin', signal: controller.signal });
                const result = await response.json();
                if (typeof result.ok !== 'boolean' || typeof result.message !== 'string') throw new Error('Unexpected visit response');
                completed = response.ok && result.ok;
                feedback.textContent = result.message;
                feedback.className = `form-result ${completed ? 'success' : 'error'}`;
                feedback.hidden = false;
                for (const [name, message] of Object.entries(result.fields || {})) fieldError(name, message);
                if (completed) {
                    reset.hidden = false;
                    petReaction('celebrating', 1400);
                    sparkleAround(submit, 12);
                    animate(feedback, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 480, easing: 'ease-out' });
                }
                feedback.focus();
            } catch {
                feedback.textContent = 'We couldn’t complete the sample request. Your choices are still here. Please try again.';
                feedback.className = 'form-result error';
                feedback.hidden = false;
                feedback.focus();
            } finally {
                clearTimeout(timeout);
                submitting = false;
                visitForm.removeAttribute('aria-busy');
                controls.forEach(control => { control.disabled = false; });
                submit.disabled = completed;
                submit.textContent = completed ? 'Sample request complete' : 'Try a visit request';
            }
          });
        }
    }

    const result = document.querySelector('#visit-result');
    if (result && !result.hidden && window.location.hash === '#visit-form') {
        result.focus();
        if (result.classList.contains('success')) {
            petReaction('celebrating', 1400);
            animate(result, [
                { opacity: 0, transform: 'translateY(14px) rotate(-1deg) scale(.97)' },
                { opacity: 1, transform: 'translateY(0) rotate(.4deg) scale(1.015)', offset: .7 },
                { opacity: 1, transform: 'translateY(0) rotate(0deg) scale(1)' },
            ], { duration: 650, easing: 'ease-out' });
            requestAnimationFrame(() => sparkleAround(result, 12));
        }
    }
})();

(()=>{
    const preference=matchMedia('(prefers-reduced-motion: reduce)');
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
        entry.target.classList.toggle('is-image-awake',entry.isIntersecting);
        if(entry.isIntersecting&&!entry.target.dataset.revealed){
            entry.target.dataset.revealed='true';
            if(!preference.matches)entry.target.animate([{opacity:.35,translate:'0 18px'},{opacity:1,translate:'0 0'}],{duration:650,easing:'ease-out'});
        }
    }),{threshold:.1});
    document.querySelectorAll('.spaces-art').forEach(el=>observer.observe(el));
})();
