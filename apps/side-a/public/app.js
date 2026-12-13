(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = selector => document.querySelector(selector);
  const records = [
    {"title":"Aria","artist":"Kimiko Ishizaka","album":"The Open Goldberg Variations","file":"aria-kimiko-ishizaka.mp3","description":"Bach, played by human hands. Kimiko Ishizaka’s beautifully recorded piano performance opens a little space in the day.","mood":"Piano · J. S. Bach · Human performance","source":"https://opengoldbergvariations.org/","licence":"https://creativecommons.org/publicdomain/zero/1.0/"},
    {title:'Basket Case',artist:'Green Day',album:'Dookie',spotifyId:'6L89mwZXSOwYl76YXfX13s',description:'Three minutes of restless guitar energy. Start with the volume low, find your favourite seat, and let the room wake up.',mood:'Rock · Pop-punk · Turn it up',source:'https://open.spotify.com/track/6L89mwZXSOwYl76YXfX13s'},
    {title:'Wake Me Up',artist:'Avicii',album:'True',spotifyId:'0nrRP2bk19rLc0orkWPQk2',description:'A little acoustic warmth, then a wide-open dance floor. A familiar lift for the moment the evening changes gear.',mood:'EDM · Open-hearted · Hands up',source:'https://open.spotify.com/track/0nrRP2bk19rLc0orkWPQk2'},
    {title:'Treasure',artist:'Bruno Mars',album:'Unorthodox Jukebox',spotifyId:'55h7vJchibLdUkxdlX3fK7',description:'Bright, easy-going pop with a generous dose of funk. For the friend who says they came to listen, then starts dancing.',mood:'Pop · Funk · Good company',source:'https://open.spotify.com/track/55h7vJchibLdUkxdlX3fK7'},
  ];
  const audio = $('#record-audio');
  const sleeves = [...document.querySelectorAll('.sleeve')];
  let selected = 0, generation = 0, intent = 'paused', playing = false, loading = false;
  let userVolume = .65, spotifyPosition = 0, spotifyDuration = 0;
  let fadeFrame = 0, finishFade = null, spotifyAPI = null, apiPromise = null, session = null;
  const cancelled = () => new DOMException('Playback request superseded', 'AbortError');
  const currentURI = () => records[selected].spotifyId ? `spotify:track:${records[selected].spotifyId}` : null;
  const isCurrent = token => token === generation;
  const mayPlay = () => intent === 'play' || intent === 'manual';

  const switcher = $('.menu-toggle'), nav = $('#navigation');
  function menu(open) {
    switcher.setAttribute('aria-expanded', String(open));
    switcher.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('open', open);
  }
  switcher.addEventListener('click', () => menu(switcher.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => { if (event.target.closest('a')) menu(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && switcher.getAttribute('aria-expanded') === 'true') { menu(false); switcher.focus(); }
  });
  matchMedia('(min-width: 901px)').addEventListener('change', event => { if (event.matches) menu(false); });

  function paintPlayback() {
    $('.turntable').classList.toggle('playing', playing);
    $('.record-info').classList.toggle('is-playing', playing);
    $('#play').setAttribute('aria-pressed', String(playing));
    $('#play').setAttribute('aria-busy', String(loading));
    $('#play').setAttribute('aria-label', `${loading ? 'Cancel loading' : playing ? 'Pause' : 'Play'} record: ${records[selected].title} by ${records[selected].artist}`);
    $('#play-text').textContent = loading ? 'Cancel loading' : playing ? 'Pause record' : 'Play record';
    $('#room-sound').setAttribute('aria-pressed', String(playing));
    $('#room-sound').setAttribute('aria-busy', String(loading));
    $('#room-sound > span:last-child').textContent = loading ? 'Cancel loading' : playing ? 'The room is listening' : 'Hear the room';
    $('#sound-off').textContent = playing || loading ? 'Turn sound off' : 'Sound is off';
  }
  function cancelFade() {
    cancelAnimationFrame(fadeFrame);
    if (finishFade) { const done = finishFade; finishFade = null; done(false); }
  }
  function fadeVolume(target, ms) {
    cancelFade(); const initial = audio.volume, start = performance.now();
    return new Promise(resolve => {
      finishFade = resolve;
      function frame(now) {
        const progress = Math.min(1, (now - start) / ms);
        audio.volume = initial + (target - initial) * (1 - Math.cos(progress * Math.PI)) / 2;
        if (progress < 1) fadeFrame = requestAnimationFrame(frame);
        else { finishFade = null; resolve(true); }
      }
      fadeFrame = requestAnimationFrame(frame);
    });
  }
  // All provider methods may throw synchronously or return rejected promises.
  function quietCall(controller, method) {
    if (!controller) return;
    try { Promise.resolve(controller[method]()).catch(() => {}); } catch {}
  }
  async function providerPlay(controller) {
    let timer;
    try {
      await Promise.race([
        Promise.resolve().then(() => controller.play()),
        new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Spotify play timed out')), 8000); }),
      ]);
    } finally { clearTimeout(timer); }
  }
  function disposeSession() {
    const old = session; session = null;
    if (!old) return;
    old.cancelled = true; clearTimeout(old.timer); old.reject(cancelled());
    quietCall(old.controller, 'destroy');
    const mount = document.createElement('div'); mount.id = 'spotify-embed';
    $('#spotify-shell').replaceChildren(mount);
  }
  function haltSpotify(target) {
    if (!target?.controller) return;
    const forceSilence = () => {
      if (session === target && !mayPlay()) disposeSession();
    };
    try { Promise.resolve(target.controller.pause()).catch(forceSilence); } catch { forceSilence(); }
  }
  function providerFailure(error, token) {
    if (!isCurrent(token)) return; // Superseded requests are cancellations, not errors.
    intent = 'paused'; loading = playing = false; paintPlayback();
    if (records[selected].spotifyId) {
      $('#spotify-status').textContent = 'Spotify could not start. Retry the player, or open this track in Spotify.';
      $('#load-spotify').hidden = false;
      $('#load-spotify').disabled = false;
      $('#load-spotify').textContent = 'Retry Spotify player';
    } else {
      $('#playback-message').textContent = 'This performance could not start. Try Play again, or visit the recording source.';
      $('#playback-message').hidden = false;
    }
    $('#audio-status').textContent = 'Playback unavailable. You can retry.';
  }
  function loadSpotifyAPI() {
    if (spotifyAPI) return Promise.resolve(spotifyAPI);
    if (apiPromise) return apiPromise;
    apiPromise = new Promise((resolve, reject) => {
      const timer = setTimeout(() => { apiPromise = null; reject(new Error('Spotify API timed out')); }, 20000);
      window.onSpotifyIframeApiReady = api => { clearTimeout(timer); spotifyAPI = api; resolve(api); };
      $('#spotify-api')?.remove();
      const script = document.createElement('script');
      script.id = 'spotify-api'; script.src = 'https://open.spotify.com/embed/iframe-api/v1'; script.async = true;
      script.onerror = () => { clearTimeout(timer); apiPromise = null; reject(new Error('Spotify API unavailable')); };
      document.head.append(script);
    });
    return apiPromise;
  }
  async function ensureSpotify(token) {
    const api = await loadSpotifyAPI();
    if (!isCurrent(token) || !currentURI()) throw cancelled();
    const uri = currentURI();
    if (session?.uri === uri && !session.cancelled) return session.promise;
    disposeSession();
    const mount = document.createElement('div'); mount.id = 'spotify-embed';
    $('#spotify-shell').replaceChildren(mount);
    const next = { uri, controller: null, ready: false, cancelled: false, reject: () => {}, timer: 0, playQueue: Promise.resolve() };
    session = next;
    next.promise = new Promise((resolve, reject) => {
      next.reject = reject;
      next.timer = setTimeout(() => {
        if (session !== next) return;
        next.cancelled = true; session = null; quietCall(next.controller, 'destroy');
        reject(new Error('Spotify player timed out'));
      }, 20000);
      try {
        // Each selected entity gets its own ready event. No loadEntity/play race.
        api.createController(mount, { uri, width: '100%', height: 152 }, controller => {
          if (session !== next || next.cancelled) { quietCall(controller, 'destroy'); return; }
          next.controller = controller;
          const frame = $('#spotify-shell iframe');
          if (frame) { frame.title = 'Official Spotify music player'; frame.setAttribute('allow', 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture'); }
          controller.addListener('ready', () => {
            if (session !== next || next.cancelled) return;
            clearTimeout(next.timer); next.ready = true;
            if (!mayPlay()) haltSpotify(next);
            if (currentURI() === uri) {
              $('#spotify-status').textContent = intent === 'paused' ? 'Paused. Use Play record to resume.' : 'Spotify is ready. Use Play record or the player below.';
              $('#load-spotify').disabled = false;
              $('#load-spotify').textContent = 'Reload Spotify player';
            }
            resolve(next);
          });
          controller.addListener('playback_update', event => {
            if (session !== next || next.cancelled || !next.ready || currentURI() !== uri) return;
            const state = event.data;
            if (state.playingURI && state.playingURI !== uri) return;
            if (!mayPlay()) {
              if (state.isPaused === false) haltSpotify(next);
              return;
            }
            spotifyPosition = (state.position || 0) / 1000; spotifyDuration = (state.duration || 0) / 1000; position();
            const ended = state.duration > 0 && state.position >= state.duration;
            playing = !ended && state.isPaused === false && !state.isBuffering;
            loading = !ended && Boolean(state.isBuffering);
            if (ended) intent = 'manual';
            paintPlayback();
            $('#spotify-status').textContent = ended ? 'The record has finished. Choose another, or play again.' : playing ? 'Playing through Spotify.' : loading ? 'Spotify is buffering…' : 'Paused. Use Play record or the Spotify player.';
          });
        });
      } catch (error) { clearTimeout(next.timer); session = null; next.cancelled = true; reject(error); }
    });
    return next.promise;
  }
  async function startSelected(token) {
    if (!isCurrent(token) || intent !== 'play') return;
    loading = true; playing = false; $('#playback-message').hidden = true; paintPlayback();
    if (records[selected].file) {
      try {
        if (audio.error) audio.load(); if (audio.ended) audio.currentTime = 0;
        cancelFade(); audio.volume = 0;
        await audio.play();
        if (!isCurrent(token) || intent !== 'play') return;
        fadeVolume(userVolume, 800);
      } catch (error) { providerFailure(error, token); }
      return;
    }
    $('#spotify-status').textContent = 'Loading the official Spotify player…'; $('#load-spotify').disabled = true;
    try {
      const target = await ensureSpotify(token);
      if (!isCurrent(token) || intent !== 'play') return;
      $('#load-spotify').disabled = false;
      const operation = target.playQueue.catch(() => {}).then(async () => {
        if (!isCurrent(token) || session !== target || intent !== 'play') return;
        await providerPlay(target.controller);
        if (!isCurrent(token) || intent !== 'play') { haltSpotify(target); return; }
        // The provider event, not the command resolution, turns on the indicators.
        if (!playing) {
          loading = false; paintPlayback();
          $('#spotify-status').textContent = 'Press play in the Spotify player if playback has not started.';
        }
      });
      target.playQueue = operation.catch(() => {});
      await operation;
    } catch (error) { providerFailure(error, token); }
  }
  function play() { const token = ++generation; intent = 'play'; void startSelected(token); }
  function pause() {
    ++generation; intent = 'paused'; cancelFade();
    audio.pause(); if (session?.ready) haltSpotify(session);
    playing = loading = false; paintPlayback();
    $('#load-spotify').disabled = false;
    if (currentURI()) $('#spotify-status').textContent = 'Paused. Use Play record to resume.';
  }
  function toggle() { playing || loading || intent === 'play' ? pause() : play(); }
  $('#play').addEventListener('click', toggle);
  $('#room-sound').addEventListener('click', toggle);
  $('#sound-off').addEventListener('click', pause);
  $('#load-spotify').addEventListener('click', async () => {
    const token = ++generation; intent = 'manual'; loading = playing = false; paintPlayback();
    disposeSession();
    $('#spotify-status').textContent = 'Loading the official Spotify player…'; $('#load-spotify').disabled = true;
    try { await ensureSpotify(token); } catch (error) { providerFailure(error, token); }
  });
  // An intentional focus transfer into the cross-origin player lets its own
  // controls resume after Stop; unsolicited late provider events cannot do so.
  window.addEventListener('blur', () => {
    setTimeout(() => {
      const frame = $('#spotify-shell iframe');
      if (!document.hidden && frame && document.activeElement === frame && session?.ready && currentURI() === session.uri) {
        ++generation; intent = 'manual'; loading = false; paintPlayback();
      }
    }, 0);
  });

  function revealPlayer() {
    // Scroll the actionable controls into the usable viewport, not the tall liner card.
    const controls = $('.player-actions'), sticky = $('.site-header').getBoundingClientRect().height + 16;
    const action = controls.getBoundingClientRect(), usable = innerHeight - sticky - 16;
    const deck = $('.turntable').getBoundingClientRect();
    const top = deck.height <= usable ? deck.top : action.bottom - usable;
    window.scrollTo({ top: scrollY + top - sticky, behavior: reduced.matches ? 'instant' : 'smooth' });
  }
  async function chooseRecord(index) {
    if (index === selected) { revealPlayer(); return; }
    const continuePlaying = intent === 'play' || playing;
    const token = ++generation; cancelFade();
    selected = index; intent = continuePlaying ? 'play' : 'manual'; playing = false; loading = continuePlaying;
    if (session && session.uri !== currentURI()) disposeSession();
    const record = records[index]; spotifyPosition = spotifyDuration = 0;
    sleeves.forEach((sleeve, i) => { sleeve.classList.toggle('selected', i === index); sleeve.setAttribute('aria-pressed', String(i === index)); });
    $('#record-title').textContent = record.title; $('#record-description').textContent = record.description; $('#record-mood').textContent = record.mood;
    $('#record-artist').textContent = record.artist; $('#music-credit').textContent = `From ${record.album}`;
    $('#record-number').textContent = `${String(index + 1).padStart(2, '0')} / 04`;
    $('#spotify-panel').hidden = !record.spotifyId; $('#native-panel').hidden = Boolean(record.spotifyId);
    $('#music-source').textContent = record.file ? 'About this performance ↗' : 'Full track on Spotify ↗'; $('#music-source').href = record.source;
    $('#spotify-status').textContent = 'Load the official player to listen here.'; $('#load-spotify').hidden = false; $('#load-spotify').disabled = false; $('#load-spotify').textContent = 'Load Spotify player'; $('#playback-message').hidden = true;
    $('#volume').disabled = Boolean(record.spotifyId); $('#volume-hint').textContent = record.spotifyId ? 'Seek in the Spotify player; adjust volume on your device.' : 'Your volume, your room.';
    $('#volume-value').textContent = record.spotifyId ? 'Device' : `${Math.round(userVolume * 100)}%`;
    $('#disc-title').textContent = record.title; $('#disc-artist').textContent = record.artist; $('#disc-edition').textContent = `SIDE A / ${String(index + 1).padStart(2, '0')}`;
    position(); paintPlayback();
    if (!reduced.matches) $('.record-notes').animate([{ opacity: .6, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' });
    requestAnimationFrame(revealPlayer);
    if (!audio.paused && audio.volume > 0) {
      const finished = await fadeVolume(0, 500); if (!finished || !isCurrent(token)) return;
    }
    if (!isCurrent(token)) return;
    audio.pause();
    if (continuePlaying) await startSelected(token);
    else if (record.spotifyId && (spotifyAPI || apiPromise)) {
      try { await ensureSpotify(token); } catch (error) { providerFailure(error, token); }
    }
  }
  sleeves.forEach((sleeve, index) => {
    sleeve.addEventListener('click', () => { void chooseRecord(index).catch(error => providerFailure(error, generation)); });
    sleeve.addEventListener('keydown', event => {
      const keys = { ArrowRight: (index + 1) % sleeves.length, ArrowLeft: (index + sleeves.length - 1) % sleeves.length, Home: 0, End: sleeves.length - 1 };
      if (!(event.key in keys)) return;
      event.preventDefault(); const next = keys[event.key];
      void chooseRecord(next).catch(error => providerFailure(error, generation)); sleeves[next].focus({ preventScroll: true });
    });
  });
  audio.addEventListener('playing', () => {
    if (!records[selected].file || intent !== 'play') { audio.pause(); return; }
    playing = true; loading = false; paintPlayback(); $('#audio-status').textContent = 'Playing Aria, performed by Kimiko Ishizaka.';
  });
  audio.addEventListener('pause', () => { if (records[selected].file) { playing = false; paintPlayback(); } });
  audio.addEventListener('ended', () => { cancelFade(); intent = 'paused'; playing = loading = false; paintPlayback(); });
  audio.addEventListener('waiting', () => { if (records[selected].file && intent === 'play' && !audio.paused) { loading = true; playing = false; paintPlayback(); } });
  audio.addEventListener('error', () => { if (records[selected].file && intent === 'play') providerFailure(audio.error, generation); });
  const clock = time => Math.floor((time || 0) / 60) + ':' + String(Math.floor((time || 0) % 60)).padStart(2, '0');
  function position() {
    const native = Boolean(records[selected].file), duration = native ? (Number.isFinite(audio.duration) ? audio.duration : 0) : spotifyDuration;
    const time = native ? audio.currentTime : spotifyPosition;
    $('#audio-elapsed').textContent = clock(time); $('#audio-duration').textContent = duration ? clock(duration) : '–:––';
    for (const id of ['audio-seek', 'rewind', 'forward']) $('#' + id).disabled = !native || !duration;
    $('#audio-seek').value = duration ? time / duration * 100 : 0; $('#audio-seek').setAttribute('aria-valuetext', `${clock(time)} of ${clock(duration)}`);
  }
  audio.addEventListener('timeupdate', () => { if (records[selected].file) position(); }); audio.addEventListener('loadedmetadata', position);
  $('#audio-seek').addEventListener('input', () => { if (records[selected].file && Number.isFinite(audio.duration)) audio.currentTime = Number($('#audio-seek').value) / 100 * audio.duration; position(); });
  function skip(seconds) { if (records[selected].file && Number.isFinite(audio.duration)) { audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + seconds)); position(); } }
  $('#rewind').addEventListener('click', () => skip(-10)); $('#forward').addEventListener('click', () => skip(10));
  $('#volume').addEventListener('input', () => { userVolume = Number($('#volume').value) / 100; cancelFade(); audio.volume = userVolume; $('#volume-value').textContent = `${Math.round(userVolume * 100)}%`; });
  document.addEventListener('side-a:spin-start', pause);
  for (const id of ['play', 'room-sound', 'sound-off']) $('#' + id).addEventListener('click', () => document.dispatchEvent(new Event('side-a:stop-spin')));
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  position();
  const ticketObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)return;if(!reduced.matches)entry.target.animate([{opacity:0,filter:'brightness(1.4)'},{opacity:1,filter:'brightness(1)'}],{duration:700,easing:'cubic-bezier(.2,.8,.2,1)'});ticketObserver.unobserve(entry.target);}),{threshold:.2});
  document.querySelectorAll('.session').forEach(el=>ticketObserver.observe(el));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  const form=$('#seat-form'), gathering=$('#gathering');
  function party(){return form.querySelector('input[name=party]:checked').value;}
  function updateTicket(){const valid=Boolean(gathering.value);$('#ticket-title').textContent=valid?gathering.value:'A little time, well spent.';$('#ticket-party').textContent=valid?`${party()} · Sample listening plan`:'Choose a gathering to get started.';if(valid){gathering.removeAttribute('aria-invalid');gathering.removeAttribute('aria-describedby');$('#gathering-error').hidden=true;}}
  gathering.addEventListener('change',updateTicket);form.addEventListener('change',()=>{updateTicket();if(!reduced.matches)$('.seat-ticket').animate([{opacity:.5,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:400,easing:'ease-out'});});
  document.querySelectorAll('.session-book').forEach(button=>button.addEventListener('click',()=>{gathering.value=button.dataset.session;$('#confirmation').hidden=true;form.hidden=false;updateTicket();$('#visit').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});gathering.focus({preventScroll:true});}));
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(!gathering.value){gathering.setAttribute('aria-invalid','true');gathering.setAttribute('aria-describedby','gathering-error');$('#gathering-error').hidden=false;gathering.focus({preventScroll:true});return;}
    const selection={gathering:gathering.value,party:party()};
    let stored=true;try{localStorage.setItem('side-a-plan',JSON.stringify(selection));}catch{stored=false;}
    $('#confirmation-detail').textContent=`${selection.gathering} · ${selection.party}`;
    $('#confirmation > p:nth-last-of-type(1)').textContent=stored?'A little time set aside for a whole lot of music. This sample plan is saved on this device; no real seat has been reserved.':'A little time set aside for a whole lot of music. Your browser could not save this sample plan; no real seat has been reserved.';
    const paper=$('.visit-paper');paper.style.minHeight='';form.hidden=true;$('#confirmation').hidden=false;$('#confirmation').focus({preventScroll:true});
    if(!reduced.matches)$('#confirmation').animate([{opacity:0,transform:'translateY(15px) rotate(-1deg)'},{opacity:1,transform:'translateY(0) rotate(-1deg)'}],{duration:650,easing:'cubic-bezier(.2,.8,.2,1)'});
  });
  $('#plan-again').addEventListener('click',()=>{$('#confirmation').hidden=true;form.hidden=false;$('.visit-paper').style.minHeight='';gathering.focus({preventScroll:true});});
  try{const saved=JSON.parse(localStorage.getItem('side-a-plan'));if(saved&&[...gathering.options].some(o=>o.value===saved.gathering)){gathering.value=saved.gathering;const radio=[...form.querySelectorAll('input[name=party]')].find(i=>i.value===saved.party);if(radio)radio.checked=true;updateTicket();}}catch{}
  const revealObserver=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');revealObserver.unobserve(entry.target);}});},{threshold:.12});
  document.querySelectorAll('.reveal').forEach(element=>revealObserver.observe(element));
  const requestedRecord = new URL(location.href).searchParams.get('record');
  if (requestedRecord !== null && /^[0-3]$/.test(requestedRecord)) chooseRecord(Number(requestedRecord));
  window.addEventListener('pagehide',()=>{pause();revealObserver.disconnect();});
})();
