(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = selector => document.querySelector(selector);
  const records = [
    {"title":"Aria","artist":"Kimiko Ishizaka","album":"The Open Goldberg Variations","file":"aria-kimiko-ishizaka.ogg","art":"blue","description":"Bach, played by human hands. Kimiko Ishizaka’s beautifully recorded piano performance opens a little space in the day.","mood":"Piano · J. S. Bach · Human performance","source":"https://opengoldbergvariations.org/","licence":"https://creativecommons.org/publicdomain/zero/1.0/"},
    {title:'Basket Case',artist:'Green Day',album:'Dookie',spotifyId:'6L89mwZXSOwYl76YXfX13s',art:'blue',duration:'Spotify',description:'Three minutes of restless guitar energy. Start with the volume low, find your favourite seat, and let the room wake up.',mood:'Rock · Pop-punk · Turn it up',source:'https://open.spotify.com/track/6L89mwZXSOwYl76YXfX13s'},
    {title:'Wake Me Up',artist:'Avicii',album:'True',spotifyId:'0nrRP2bk19rLc0orkWPQk2',art:'orange',duration:'Spotify',description:'A little acoustic warmth, then a wide-open dance floor. A familiar lift for the moment the evening changes gear.',mood:'EDM · Open-hearted · Hands up',source:'https://open.spotify.com/track/0nrRP2bk19rLc0orkWPQk2'},
    {title:'Treasure',artist:'Bruno Mars',album:'Unorthodox Jukebox',spotifyId:'55h7vJchibLdUkxdlX3fK7',art:'green',duration:'Spotify',description:'Bright, easy-going pop with a generous dose of funk. For the friend who says they came to listen, then starts dancing.',mood:'Pop · Funk · Good company',source:'https://open.spotify.com/track/55h7vJchibLdUkxdlX3fK7'},
  ];
  const audio=$('#record-audio');
  let userVolume=.65, spotifyPosition=0, spotifyDuration=0;
  let selectionRequest=0, fadeFrame=0, fadeDone=null, switching=false;
  function cancelFade(){cancelAnimationFrame(fadeFrame);if(fadeDone){const done=fadeDone;fadeDone=null;done(false);}}
  function fadeVolume(target,ms){cancelFade();const initial=audio.volume,start=performance.now();return new Promise(resolve=>{fadeDone=resolve;function frame(now){const p=Math.min(1,(now-start)/ms),e=(1-Math.cos(p*Math.PI))/2;audio.volume=initial+(target-initial)*e;if(p<1)fadeFrame=requestAnimationFrame(frame);else{fadeDone=null;resolve(true);}}fadeFrame=requestAnimationFrame(frame);});}
  let selected = 0, playing = false, loading = false, playRequest = 0;
  let spotifyController=null, spotifyPromise=null, spotifyEntity=null, spotifyReady=false;
  const sleeves = [...document.querySelectorAll('.sleeve')];
  const switcher = $('.menu-toggle'), nav = $('#navigation');
  function menu(open){switcher.setAttribute('aria-expanded',String(open));switcher.setAttribute('aria-label',open?'Close menu':'Open menu');nav.classList.toggle('open',open);}
  switcher.addEventListener('click',()=>menu(switcher.getAttribute('aria-expanded')!=='true'));
  nav.addEventListener('click',event=>{if(event.target.closest('a'))menu(false);});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&switcher.getAttribute('aria-expanded')==='true'){menu(false);switcher.focus();}});
  matchMedia('(min-width: 901px)').addEventListener('change',event=>{if(event.matches)menu(false);});
  function paintPlayback(){
    $('.turntable').classList.toggle('playing',playing);
    $('.record-info').classList.toggle('is-playing',playing);
    $('#play').setAttribute('aria-pressed',String(playing));
    $('#play').setAttribute('aria-label',`${loading?'Loading':playing?'Pause':'Play'} record: ${records[selected].title} by ${records[selected].artist}`);
    $('#play').setAttribute('aria-busy',String(loading));
    $('#play-text').textContent=loading?'Loading record':playing?'Pause record':'Play record';
    $('#room-sound').setAttribute('aria-pressed',String(playing));
    $('#room-sound > span:last-child').textContent=playing?'The room is listening':'Hear the room';
    $('#sound-off').textContent=playing?'Turn sound off':'Sound is off';
  }
  function spotifyUnavailable(){if(!records[selected].spotifyId)return;loading=false;playing=false;paintPlayback();$('#spotify-status').textContent='The Spotify player could not load. Try again, or use “Open in Spotify” above.';$('#load-spotify').hidden=false;}
  function ensureSpotify(){
    if(spotifyController&&spotifyReady)return Promise.resolve(spotifyController);
    if(spotifyPromise)return spotifyPromise;
    if(!$('#spotify-embed')){try{spotifyController?.destroy();}catch{}spotifyController=null;const mount=document.createElement('div');mount.id='spotify-embed';$('#spotify-shell').replaceChildren(mount);}
    $('#spotify-status').textContent='Loading the official Spotify player…';$('#load-spotify').hidden=true;
    spotifyPromise=new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>{spotifyPromise=null;reject(new Error('Spotify timed out'));},20000);
      window.onSpotifyIframeApiReady=api=>{
        const uri=`spotify:track:${records[selected].spotifyId||records[1].spotifyId}`;
        api.createController($('#spotify-embed'),{uri,width:Math.max(240,Math.floor($('#spotify-shell').clientWidth)),height:152},controller=>{
          spotifyController=controller;spotifyEntity=uri;
          const frame=$('#spotify-shell iframe');if(frame){frame.title='Official Spotify music player';frame.setAttribute('allow','autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture');}
          controller.addListener('ready',()=>{clearTimeout(timeout);spotifyReady=true;$('#spotify-status').textContent='Spotify is ready. Use Play record or the player below.';resolve(controller);});
          controller.addListener('playback_update',event=>{
            if(switching)return;
            const current=records[selected];if(!current.spotifyId)return;
            const state=event.data;if(state.playingURI&&state.playingURI!==`spotify:track:${current.spotifyId}`)return;
            spotifyPosition=(state.position||0)/1000;spotifyDuration=(state.duration||0)/1000;position();
            if(state.duration>0&&state.position>=state.duration){
              playing=false;loading=false;paintPlayback();
              $('#spotify-status').textContent='The record has finished. Choose another, or play it again.';
              return;
            }
            loading=Boolean(state.isBuffering);playing=state.isPaused===false&&!loading;paintPlayback();
            if(playing){$('#spotify-status').textContent='Playing through Spotify.';$('#audio-status').textContent=`Playing ${current.title} by ${current.artist} through Spotify.`;}
            else if(!loading)$('#spotify-status').textContent='Use Spotify’s play button if playback has not started.';
          });
        });
      };
      const old=$('#spotify-api');if(old)old.remove();
      const script=document.createElement('script');script.id='spotify-api';script.src='https://open.spotify.com/embed/iframe-api/v1';script.async=true;
      script.onerror=()=>{clearTimeout(timeout);spotifyPromise=null;reject(new Error('Spotify is unavailable'));};document.head.append(script);
    });
    return spotifyPromise;
  }
  $('#load-spotify').addEventListener('click',async()=>{try{await ensureSpotify();}catch{spotifyUnavailable();}});
  async function play(){
    const token=++playRequest;
    loading=true;$('#playback-message').hidden=true;paintPlayback();
    if(records[selected].file){
      if(audio.error)audio.load();if(audio.ended)audio.currentTime=0;
      cancelFade();audio.volume=0;
      try{await audio.play();if(token!==playRequest)return;fadeVolume(userVolume,800);}
      catch{if(token!==playRequest)return;loading=false;playing=false;paintPlayback();$('#playback-message').textContent='This performance could not load. Try Play again, or visit the recording source.';$('#playback-message').hidden=false;}
      return;
    }
    try{
      const controller=await ensureSpotify();if(token!==playRequest)return;
      const uri=`spotify:track:${records[selected].spotifyId}`;
      if(spotifyEntity!==uri){controller.loadEntity(uri);spotifyEntity=uri;}
      controller.play();loading=false;paintPlayback();
      $('#spotify-status').textContent='Use Spotify’s play button below if sound has not started.';
    }catch{if(token===playRequest)spotifyUnavailable();}
  }
  function pause(){++playRequest;++selectionRequest;switching=false;cancelFade();audio.pause();try{spotifyController?.pause();}catch{}loading=false;playing=false;paintPlayback();}
  function toggle(){playing||loading||switching?pause():play();}
  $('#play').addEventListener('click',toggle);
  $('#room-sound').addEventListener('click',toggle);
  $('#sound-off').addEventListener('click',()=>{if($('#ritual-disc').dataset.spinning==='true')pause();else toggle();});
  async function chooseRecord(index){
    if(index===selected){$('.deck-grid').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});return;}
    const wasPlaying=playing||loading,token=++selectionRequest;
    ++playRequest;cancelFade();switching=true;selected=index;playing=false;loading=wasPlaying;paintPlayback();
    try{spotifyController?.pause();}catch{}
    sleeves.forEach((sleeve,i)=>{sleeve.classList.toggle('selected',i===index);sleeve.setAttribute('aria-pressed',String(i===index));});
    const record=records[index];spotifyPosition=0;spotifyDuration=0;
    if(record.spotifyId&&spotifyController){const uri=`spotify:track:${record.spotifyId}`;spotifyController.loadEntity(uri);spotifyEntity=uri;}
    $('#record-title').textContent=record.title;$('#record-description').textContent=record.description;$('#record-mood').textContent=record.mood;
    $('#record-artist').textContent=record.artist;
    $('#music-credit').textContent=`From ${record.album}`;
    $('#record-number').textContent=`${String(index+1).padStart(2,'0')} / 04`;
    $('#spotify-panel').hidden=!record.spotifyId;$('#native-panel').hidden=!!record.spotifyId;$('#music-source').textContent=record.file?'About this performance ↗':'Full track on Spotify ↗';
    $('#music-source').href=record.source;
    $('#spotify-status').textContent=spotifyReady?'Spotify is ready. Use Play record or the player below.':'Load the official player to listen here.';
    $('#playback-message').hidden=true;
    position();$('#volume').disabled=!!record.spotifyId;$('#volume-hint').textContent=record.spotifyId?'Seek in the Spotify player; adjust volume on your device.':'Your volume, your room.';$('#volume-value').textContent=record.spotifyId?'Device':Math.round(userVolume*100)+'%';
    $('#disc-cover').src=`assets/${record.art}-thumb.webp`;$('#disc-title').textContent=record.title.toUpperCase();paintPlayback();
    if(!reduced.matches){$('.record-notes').animate([{opacity:.2,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:450,easing:'cubic-bezier(.2,.8,.2,1)'});$('.platter').animate([{transform:'scale(.95)',opacity:.6},{transform:'scale(1)',opacity:1}],{duration:650,easing:'cubic-bezier(.2,.8,.2,1)'});}
    $('.deck-grid').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
    if(!audio.paused&&audio.volume>0){const finished=await fadeVolume(0,650);if(!finished||token!==selectionRequest)return;}
    if(token!==selectionRequest)return;audio.pause();switching=false;loading=false;paintPlayback();
    if(wasPlaying)play();
  }
  sleeves.forEach((sleeve,index)=>{
    sleeve.addEventListener('click',()=>chooseRecord(index));
    sleeve.addEventListener('keydown',event=>{const visible=sleeves.map((el,i)=>el.hidden?null:i).filter(i=>i!==null),position=visible.indexOf(index);let next=index;if(event.key==='ArrowRight')next=visible[(position+1)%visible.length];else if(event.key==='ArrowLeft')next=visible[(position+visible.length-1)%visible.length];else if(event.key==='Home')next=visible[0];else if(event.key==='End')next=visible.at(-1);else return;event.preventDefault();chooseRecord(next);sleeves[next].focus({preventScroll:true});if(innerWidth<=760){const wall=$('.sleeve-wall');wall.scrollTo({left:sleeves[next].offsetLeft-wall.offsetLeft-35,behavior:reduced.matches?'instant':'smooth'});}});
  });
  audio.addEventListener('playing',()=>{if(!records[selected].file)return;playing=true;loading=false;paintPlayback();$('#audio-status').textContent='Playing Aria, performed by Kimiko Ishizaka.';});
  audio.addEventListener('pause',()=>{if(!records[selected].file)return;playing=false;paintPlayback();});
  audio.addEventListener('ended',()=>{cancelFade();playing=false;loading=false;paintPlayback();$('#audio-status').textContent='The performance has finished.';});
  audio.addEventListener('waiting',()=>{if(!records[selected].file||audio.paused)return;loading=true;playing=false;paintPlayback();});
  audio.addEventListener('error',()=>{if(!records[selected].file)return;loading=false;playing=false;paintPlayback();$('#playback-message').textContent='This performance could not load. Try Play again, or visit the recording source.';$('#playback-message').hidden=false;});
  const clock=t=>Math.floor((t||0)/60)+':'+String(Math.floor((t||0)%60)).padStart(2,'0');
  function position(){
    const native=Boolean(records[selected].file),duration=native?(Number.isFinite(audio.duration)?audio.duration:0):spotifyDuration,time=native?audio.currentTime:spotifyPosition;
    $('#audio-elapsed').textContent=clock(time);$('#audio-duration').textContent=duration?clock(duration):'–:––';
    // Spotify documents seek for podcast episodes, not these music tracks.
    $('#audio-seek').disabled=!native||!duration;$('#rewind').disabled=!native||!duration;$('#forward').disabled=!native||!duration;
    $('#audio-seek').value=duration?time/duration*100:0;$('#audio-seek').setAttribute('aria-valuetext',clock(time)+' of '+clock(duration));
  }
  audio.addEventListener('timeupdate',()=>{if(records[selected].file)position();});audio.addEventListener('loadedmetadata',position);
  $('#audio-seek').addEventListener('input',()=>{if(records[selected].file&&Number.isFinite(audio.duration))audio.currentTime=Number($('#audio-seek').value)/100*audio.duration;position();});
  function skip(seconds){if(records[selected].file&&Number.isFinite(audio.duration)){audio.currentTime=Math.max(0,Math.min(audio.duration,audio.currentTime+seconds));position();}}
  $('#rewind').addEventListener('click',()=>skip(-10));$('#forward').addEventListener('click',()=>skip(10));
  $('#volume').addEventListener('input',()=>{userVolume=Number($('#volume').value)/100;cancelFade();audio.volume=userVolume;$('#volume-value').textContent=Math.round(userVolume*100)+'%';});
  document.addEventListener('side-a:spin-start',pause);
  for(const id of ['play','room-sound','sound-off'])$('#'+id).addEventListener('click',()=>document.dispatchEvent(new Event('side-a:stop-spin')));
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
    const paper=$('.visit-paper');paper.style.minHeight=`${paper.offsetHeight}px`;form.hidden=true;$('#confirmation').hidden=false;$('#confirmation').focus({preventScroll:true});
    if(!reduced.matches)$('#confirmation').animate([{opacity:0,transform:'translateY(15px) rotate(-1deg)'},{opacity:1,transform:'translateY(0) rotate(-1deg)'}],{duration:650,easing:'cubic-bezier(.2,.8,.2,1)'});
  });
  $('#plan-again').addEventListener('click',()=>{$('#confirmation').hidden=true;form.hidden=false;$('.visit-paper').style.minHeight='';gathering.focus({preventScroll:true});});
  try{const saved=JSON.parse(localStorage.getItem('side-a-plan'));if(saved&&[...gathering.options].some(o=>o.value===saved.gathering)){gathering.value=saved.gathering;const radio=[...form.querySelectorAll('input[name=party]')].find(i=>i.value===saved.party);if(radio)radio.checked=true;updateTicket();}}catch{}
  const revealObserver=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');revealObserver.unobserve(entry.target);}});},{threshold:.12});
  document.querySelectorAll('.reveal').forEach(element=>revealObserver.observe(element));
  window.addEventListener('pagehide',()=>{pause();revealObserver.disconnect();});
})();
