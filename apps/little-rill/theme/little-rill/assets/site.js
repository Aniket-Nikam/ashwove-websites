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

    const illustrationEffects = new WeakMap();
    function animateIllustration(scene) {
        const image = scene.querySelector('figure img');
        if (!image) return;
        illustrationEffects.get(scene)?.cancel();
        const middle = {
            outdoors: 'scale(1.055) translate(-1%, -.5%)',
            making: 'scale(1.055) translate(.6%, -.4%) rotate(.5deg)',
            stories: 'scale(1.045) translate(-.6%, .4%)',
        }[scene.id] || 'scale(1.04)';
        const effect = animate(image, [
            { transform: 'scale(1) translate(0,0)' },
            { transform: middle, offset: .55 },
            { transform: 'scale(1) translate(0,0)' },
        ], { duration: 4600, easing: 'cubic-bezier(.35,0,.35,1)' });
        if (effect) illustrationEffects.set(scene, effect);
    }

    const sparkleLayer = document.createElement('div');
    sparkleLayer.className = 'sparkle-layer';
    sparkleLayer.setAttribute('aria-hidden', 'true');
    document.body.append(sparkleLayer);
    const sparkleColours = ['#f4d476', '#e99078', '#7ea565', '#79b6cb'];

    function sparkleAt(x, y, count = 8) {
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
    document.addEventListener('click', event => {
        const control = event.target.closest('button, a[href], summary');
        if (!control || control.disabled || control.getAttribute('aria-disabled') === 'true') return;
        const bounds = control.getBoundingClientRect();
        const x = event.detail ? event.clientX : bounds.left + bounds.width / 2;
        const y = event.detail ? event.clientY : bounds.top + bounds.height / 2;
        sparkleAt(x, y);
        petReaction('pressed');
        if (control.tagName !== 'SUMMARY') {
            animate(control, [
                { transform: 'scale(1) rotate(0deg)' },
                { transform: 'scale(.96) rotate(-1deg)', offset: .3 },
                { transform: 'scale(1.025) rotate(.6deg)', offset: .65 },
                { transform: 'scale(1) rotate(0deg)' },
            ], { duration: 420, easing: 'ease-out' });
        }
    });

    const menuButton = document.querySelector('.menu-toggle');
    const navigation = document.querySelector('.primary-navigation');
    const smallScreen = window.matchMedia('(max-width: 900px)');

    let menuOpen = false;
    let menuEffect = null;
    function setMenu(open) {
        menuEffect?.cancel();
        menuOpen = open;
        document.body.classList.toggle('menu-is-open',open);
        for(const el of document.querySelectorAll('main,.site-footer'))el.inert=open;
        if(open)setTimeout(()=>navigation.querySelector('a')?.focus(),50);
        menuButton.setAttribute('aria-expanded', String(open));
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
        menuOpen = false;
        document.body.classList.remove('menu-is-open');
        for(const el of document.querySelectorAll('main,.site-footer'))el.inert=false;
        menuButton.setAttribute('aria-expanded', 'false');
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
            if(event.key==='Tab'&&menuOpen){const items=[menuButton,...navigation.querySelectorAll('a')],first=items[0],last=items.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}
            if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
                closeMenu();
                menuButton.focus();
            }
        });
    }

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

        let activeIndex = -1;
        let departingPage = null;
        const pageEffects = new Set();
        function activate(index, moveFocus = false) {
            if (index === activeIndex) {
                animateIllustration(scenes[index]);
                if (moveFocus) tabs.children[index].focus();
                return;
            }
            for (const effect of pageEffects) effect.cancel();
            pageEffects.clear();
            departingPage?.remove();
            const previous = scenes[activeIndex];
            if (previous) illustrationEffects.get(previous)?.cancel();
            const ghost = previous && motionAllowed() ? previous.cloneNode(true) : null;
            scenes.forEach((scene, sceneIndex) => {
                const selected = index === sceneIndex;
                scene.hidden = !selected;
                const tab = tabs.children[sceneIndex];
                tab.setAttribute('aria-selected', String(selected));
                tab.tabIndex = selected ? 0 : -1;
                tab.querySelector('.day-marker').textContent = selected ? '−' : '+';
            });
            activeIndex = index;
            if (previous) animateIllustration(scenes[index]);
            if (ghost) {
                ghost.removeAttribute('id');
                ghost.removeAttribute('role');
                ghost.removeAttribute('tabindex');
                ghost.setAttribute('aria-hidden', 'true');
                ghost.inert = true;
                ghost.classList.add('scene-ghost');
                for (const element of ghost.querySelectorAll('[id]')) element.removeAttribute('id');
                day.querySelector('.day-experience').append(ghost);
                departingPage = ghost;
                const turn = animate(ghost, [
                    { opacity: 1, transform: 'rotateY(0deg) translateX(0)' },
                    { opacity: .6, transform: 'rotateY(-38deg) translateX(-12px)', offset: .55 },
                    { opacity: 0, transform: 'rotateY(-82deg) translateX(-22px)' },
                ], { duration: 860, easing: 'cubic-bezier(.25,.65,.25,1)' });
                const arrival = animate(scenes[index].querySelector('figure'), [
                    { opacity: .1, transform: 'rotateY(14deg) scale(.96)' },
                    { opacity: 1, transform: 'rotateY(0deg) scale(1)' },
                ], { duration: 1000, delay: 120, fill: 'backwards', easing: 'cubic-bezier(.2,.65,.2,1)' });
                const caption = animate(scenes[index].querySelector('.scene-copy'), [
                    { opacity: 0, transform: 'translateY(18px)' },
                    { opacity: 1, transform: 'translateY(0)' },
                ], { duration: 620, delay: 280, fill: 'backwards', easing: 'ease-out' });
                scenes[index].querySelectorAll('.scene-notes p').forEach((note, noteIndex) => {
                    const tilt = noteIndex % 2 ? 3 : -3;
                    const effect = animate(note, [
                        { opacity: 0, transform: `translateY(12px) rotate(${tilt * 3}deg)` },
                        { opacity: 1, transform: `translateY(0) rotate(${tilt}deg)` },
                    ], { duration: 540, delay: 460 + noteIndex * 100, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' });
                    if (effect) pageEffects.add(effect);
                });
                for (const effect of [turn, arrival, caption]) {
                    if (effect) pageEffects.add(effect);
                }
                if (turn) turn.finished.catch(() => {}).finally(() => ghost.remove());
                else ghost.remove();
            }
            if (moveFocus) {
                tabs.children[index].focus();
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
        day.querySelector('.day-heading').append(tabs);
        activate(0);
    }

    const hero = document.querySelector('.hero');
    if (hero) {
        const copy = hero.querySelector('.hero-copy');
        [...copy.children].forEach((element, index) => {
            animate(element, [
                { opacity: 0, transform: 'translateY(24px)' },
                { opacity: 1, transform: 'translateY(0)' },
            ], { duration: 780, delay: 100 + index * 100, fill: 'backwards', easing: 'cubic-bezier(.2,.7,.2,1)' });
        });
        animate(hero.querySelector('.hero-art'), [
            { opacity: 0 },
            { opacity: 1 },
        ], { duration: 1200, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                if (entry.target.matches('.day-experience')) {
                    const current = entry.target.querySelector('.day-scene:not([hidden])');
                    if (current) animateIllustration(current);
                }
                const isPaperNote = entry.target.matches('.spaces-copy');
                const restingTilt = window.matchMedia('(max-width: 650px)').matches ? 0 : 1;
                animate(entry.target, [
                    { opacity: 0, transform: isPaperNote ? 'translateY(24px) rotate(4deg)' : 'translateY(28px)' },
                    { opacity: 1, transform: isPaperNote ? `translateY(0) rotate(${restingTilt}deg)` : 'translateY(0)' },
                ], { duration: isPaperNote ? 900 : 750, easing: 'cubic-bezier(.2,.7,.2,1)' });
                observer.unobserve(entry.target);
            }
        }, { threshold: .18 });
        for (const section of document.querySelectorAll('.philosophy, .day-experience, .programme-heading, .spaces-copy, .parent-heading, .visit-copy')) {
            observer.observe(section);
        }
    }

    for (const disclosure of document.querySelectorAll('.wp-block-details')) {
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
            ], { duration: 520, easing: 'cubic-bezier(.22,.8,.22,1)' });
            disclosureEffect = effect;
            if (requestedOpen) {
                for (const content of disclosure.querySelectorAll(':scope > :not(summary)')) {
                    animate(content, [
                        { opacity: 0, transform: 'translateY(-10px) rotate(-.4deg)' },
                        { opacity: 1, transform: 'translateY(0) rotate(0deg)' },
                    ], { duration: 420, delay: 90, fill: 'backwards', easing: 'ease-out' });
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
        for (const link of document.querySelectorAll('.programme-choose a[href="#plan-a-visit"]')) {
            link.addEventListener('click', event => {
                if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                if (!programmeSelect) return;
                const value = link.closest('.choose-explorers') ? 'Little explorers (ages 3–4)' : 'Growing together (ages 4–5)';
                if (!Array.from(programmeSelect.options).some(option => option.value === value)) return;
                clearOutcome();
                programmeSelect.value = value;
                fieldError('programme');
                updateVisitPreview();
                event.preventDefault();
                history.pushState(null, '', link.hash);
                document.getElementById('plan-a-visit').scrollIntoView({ behavior: motionAllowed() ? 'smooth' : 'instant', block: 'start' });
                programmeSelect.focus({ preventScroll: true });
            });
        }
        visitForm.addEventListener('change', event => {
            clearOutcome();
            if (event.target.name === 'programme') fieldError('programme');
            if (event.target.name === 'visit_preference') fieldError('visit_preference');
            updateVisitPreview();
            const choice = event.target.closest('.radio-choice') || event.target;
            sparkleAround(choice, 6);
            petReaction('celebrating', 650);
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
            programmeSelect?.focus({ preventScroll: true });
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
                (programmeMissing ? programmeSelect : visitForm.querySelector('[name="visit_preference"]')).focus({ preventScroll: true });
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
                feedback.focus({ preventScroll: true });
            } catch {
                feedback.textContent = 'We couldn’t complete the sample request. Your choices are still here. Please try again.';
                feedback.className = 'form-result error';
                feedback.hidden = false;
                feedback.focus({ preventScroll: true });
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
        result.focus({ preventScroll: true });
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

(()=>{const track=document.createElement('div');track.className='giraffe-track';track.setAttribute('aria-hidden','true');track.innerHTML='<span class="giraffe-body"></span><span class="giraffe-neck"><span class="giraffe-head"></span></span>';document.body.append(track);let scheduled=false;const update=()=>{scheduled=false;const max=document.documentElement.scrollHeight-innerHeight,p=max>0?Math.max(0,Math.min(1,scrollY/max)):0;track.style.setProperty('--neck',(24+p*140)+'px');track.dataset.progress=p.toFixed(3);};const queue=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update);}};addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);new ResizeObserver(queue).observe(document.body);update();const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){if(!matchMedia('(prefers-reduced-motion: reduce)').matches)e.target.animate([{opacity:.3,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:700,easing:'ease-out'});observer.unobserve(e.target);}}));document.querySelectorAll('.spaces-art,.day-scene figure').forEach(el=>observer.observe(el));})();
