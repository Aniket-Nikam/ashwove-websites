/* Pointer-driven inertia. Piano uses the existing human CC0 performance;
   electro is an explicitly selected synthesized interaction sound, not a song. */
(() => {
  'use strict';
  const disc=document.querySelector('#ritual-disc'),rotor=disc.querySelector('.visit-disc-rotor'),mode=document.querySelector('#spin-sound'),status=document.querySelector('#spin-status'),rpm=document.querySelector('#spin-rpm');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const piano=new Audio('assets/aria-kimiko-ishizaka.ogg');piano.preload='none';piano.loop=true;piano.volume=0;
  let angle=0,velocity=0,dragging=false,pointer=null,lastAngle=0,lastTime=0,lastMove=0,frame=0,lastFrame=0,context=null,bus=null,noteTime=0,note=0,soundAllowed=false,renderTime=0;
  const gain=()=>Number(document.querySelector('#volume').value)/100;
  function paint(now){rotor.style.transform=`rotate(${angle%360}deg)`;if(now-renderTime>100){rpm.textContent=`${Math.round(Math.abs(velocity)/6)} RPM`;renderTime=now;}}
  function silence(){piano.pause();piano.volume=0;soundAllowed=false;if(bus&&context)bus.gain.setTargetAtTime(0,context.currentTime,.04);}
  function stop(){cancelAnimationFrame(frame);frame=0;velocity=0;dragging=false;if(pointer!==null&&disc.hasPointerCapture(pointer))disc.releasePointerCapture(pointer);pointer=null;silence();disc.dataset.spinning='false';rpm.textContent='0 RPM';status.textContent='At rest. Give it another turn.';}
  function unlock(){
    document.dispatchEvent(new Event('side-a:spin-start'));
    soundAllowed=mode.value!=='off'&&!reduced.matches;
    if(!soundAllowed)return;
    if(mode.value==='piano'){
      piano.volume=0;
      piano.play().then(()=>{if(!soundAllowed||mode.value!=='piano'){piano.pause();return;}if(piano.currentTime<1)piano.currentTime=42;}).catch(()=>{soundAllowed=false;status.textContent='Sound could not start. You can still spin the record.';});
    }else{
      const AudioContext=window.AudioContext||window.webkitAudioContext;
      if(!AudioContext){soundAllowed=false;status.textContent='Electro tones are unavailable in this browser.';return;}
      context??=new AudioContext();if(!bus){bus=context.createGain();bus.gain.value=0;bus.connect(context.destination);}context.resume().catch(()=>{soundAllowed=false;});
    }
  }
  function sound(now){
    if(!soundAllowed||reduced.matches)return;
    const energy=Math.min(1,Math.abs(velocity)/240),volume=gain();
    if(mode.value==='piano'){piano.volume=energy*volume*.65;return;}
    if(mode.value!=='electro'||!context||!bus)return;
    bus.gain.setTargetAtTime(volume*.16,context.currentTime,.05);
    if(energy>.03&&now-noteTime>Math.max(110,450-energy*320)){
      noteTime=now;const oscillator=context.createOscillator(),envelope=context.createGain(),time=context.currentTime;
      const notes=[261.63,329.63,392,523.25,587.33,659.25];oscillator.type='triangle';oscillator.frequency.value=notes[note++%notes.length];
      envelope.gain.setValueAtTime(0,time);envelope.gain.linearRampToValueAtTime(energy,time+.008);envelope.gain.exponentialRampToValueAtTime(.001,time+.28);
      oscillator.connect(envelope);envelope.connect(bus);oscillator.start(time);oscillator.stop(time+.3);oscillator.onended=()=>{oscillator.disconnect();envelope.disconnect();};
    }
  }
  function tick(now){
    const dt=Math.min(.04,(now-lastFrame)/1000||.016);lastFrame=now;
    if(!dragging){velocity*=Math.exp(-dt*.8);angle+=velocity*dt;}
    else if(now-lastMove>100)velocity*=Math.exp(-dt*10);
    paint(now);sound(now);
    if(!dragging&&Math.abs(velocity)<3){stop();return;}
    frame=requestAnimationFrame(tick);
  }
  function start(){disc.dataset.spinning='true';if(!frame){lastFrame=performance.now();frame=requestAnimationFrame(tick);}}
  function bearing(event){const r=disc.getBoundingClientRect(),x=event.clientX-r.left-r.width/2,y=event.clientY-r.top-r.height/2;return Math.hypot(x,y)<r.width*.16?null:Math.atan2(y,x)*180/Math.PI;}
  disc.addEventListener('pointerdown',event=>{if(event.button!==0||pointer!==null)return;const a=bearing(event);if(a===null)return;event.preventDefault();pointer=event.pointerId;dragging=true;velocity=0;lastAngle=a;lastTime=lastMove=performance.now();disc.setPointerCapture(pointer);unlock();start();status.textContent='Follow the groove. Release to let it coast.';});
  disc.addEventListener('pointermove',event=>{if(!dragging||event.pointerId!==pointer)return;const a=bearing(event);if(a===null)return;const now=performance.now(),dt=Math.max(.008,(now-lastTime)/1000),delta=((a-lastAngle+540)%360)-180;angle+=delta;velocity=velocity*.25+Math.max(-900,Math.min(900,delta/dt))*.75;lastAngle=a;lastTime=lastMove=now;paint(now);});
  function release(event){if(event.pointerId!==pointer)return;dragging=false;if(performance.now()-lastMove>120)velocity=0;pointer=null;if(reduced.matches)stop();else status.textContent='Coasting. Music follows your momentum.';}
  disc.addEventListener('pointerup',release);disc.addEventListener('lostpointercapture',release);disc.addEventListener('pointercancel',stop);
  function flick(direction=1){unlock();angle+=direction*12;if(reduced.matches){velocity=0;paint(performance.now());silence();return;}velocity=direction*420;status.textContent='Coasting. Music follows your momentum.';start();}
  disc.addEventListener('click',event=>{if(event.detail===0)flick();});
  disc.addEventListener('keydown',event=>{if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();flick(event.key==='ArrowRight'?1:-1);}else if(event.key==='Escape'){event.preventDefault();stop();}});
  document.querySelector('#stop-disc').addEventListener('click',stop);
  mode.addEventListener('change',()=>{stop();status.textContent=mode.value==='off'?'Silent spin. Give it a turn.':'Sound starts with your next spin.';});
  document.addEventListener('side-a:stop-spin',stop);
  reduced.addEventListener('change',stop);window.addEventListener('pagehide',()=>{stop();context?.close();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
})();
