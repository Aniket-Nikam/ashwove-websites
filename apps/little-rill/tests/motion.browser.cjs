// Local Chromium regression checks. Keep frame data in memory.
const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const base = 'http://127.0.0.1:8091/';

(async () => {
    const browser = await chromium.launch({executablePath: process.env.BROWSER_EXECUTABLE || undefined});
    try {
        for (const width of [1440, 390]) {
            const page = await browser.newPage({
                viewport: {width, height: width === 390 ? 844 : 900},
                isMobile: width === 390, hasTouch: width === 390
            });
            page.setDefaultTimeout(8000);
            const session = await page.context().newCDPSession(page);
            await session.send('Network.setCacheDisabled', {cacheDisabled: true});
            await page.addInitScript(() => {
                addEventListener('pagereveal', event => {
                    if (!event.viewTransition || location.pathname !== '/') return;
                    const stats = window.reveal = {frames: 0, early: 0, done: false};
                    event.viewTransition.finished.then(() => { stats.done = true; });
                    function sample() {
                        const edge = document.getAnimations().find(a => a.animationName === 'lay-edge');
                        if (edge?.currentTime > 0) {
                            stats.frames++;
                            if (!document.querySelector('.paper-theatre[data-ready]')) stats.early++;
                        }
                        if (!stats.done) requestAnimationFrame(sample);
                    }
                    requestAnimationFrame(sample);
                });
            });
            for (const slug of ['about', 'programmes', 'learning-spaces', 'plan-a-visit', 'privacy']) {
                await page.goto(base + slug + '/');
                await page.locator('.site-header .wordmark').click();
                await page.waitForFunction(() => window.reveal?.done);
                const result = await page.evaluate(() => window.reveal);
                assert.ok(result.frames > 0 && !result.early, slug + ' to Home ' + JSON.stringify(result));
            }
            await page.waitForSelector('[data-day-state="ready"]');
            const result = await page.evaluate(async () => {
                const book = document.querySelector('.day-experience');
                book.scrollIntoView({block:'center', behavior:'instant'});
                const tabs = document.querySelectorAll('.day-tab');
                let frames = 0, failures = 0, running = true;
                function sample() {
                    if (book.classList.contains('in-turn')) {
                        frames++;
                        const layers = [...book.querySelectorAll(':scope > .day-scene:not([hidden])')];
                        const selected = document.querySelector('.day-tab[aria-selected=true]');
                        const current = layers.find(layer => layer.getAttribute('aria-hidden') === 'false');
                        if (layers.length !== 2 || !current || current.id !== selected?.getAttribute('aria-controls') ||
                            layers.some(layer => !layer.querySelector('img').naturalWidth) ||
                            !book.querySelector('.under-page img')?.checkVisibility({visibilityProperty:true})) failures++;
                    }
                    if (running) requestAnimationFrame(sample);
                }
                sample();
                for (const [index, delay] of [[2,750],[0,750],[1,100],[2,90],[0,80],[2,1500]]) {
                    tabs[index].click();
                    await new Promise(resolve => setTimeout(resolve,delay));
                }
                running = false;
                return {frames, failures, settled: !book.classList.contains('in-turn') && tabs[2].ariaSelected === 'true'};
            });
            console.log(width, result);
            assert.ok(result.frames > 0 && !result.failures && result.settled);
            await page.close();
        }
    } finally {
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
