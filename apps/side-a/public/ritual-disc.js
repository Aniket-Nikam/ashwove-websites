/* Pointer-driven inertia with random passages from the existing human CC0 performance. */
(() => {
  'use strict';
  const disc=document.querySelector('#ritual-disc'),rotor=disc.querySelector('.visit-disc-rotor'),status=document.querySelector('#spin-status'),rpm=document.querySelector('#spin-rpm');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const piano=new Audio('assets/aria-kimiko-ishizaka.ogg');piano.preload='none';piano.loop=true;piano.volume=0;
  let angle=0,velocity=0,dragging=false,pointer=null,lastAngle=0,lastTime=0,lastMove=0,frame=0,lastFrame=0,generation=0,ready=false,lastPassage=-1,soundAllowed=false,renderTime=0;
  const gain=()=>Number(document.querySelector('#volume').value)/100;
  function paint(now){rotor.style.transform=`rotate(${angle%360}deg)`;if(now-renderTime>100){rpm.textContent=`${Math.round(Math.abs(velocity)/6)} RPM`;renderTime=now;}}
  function silence(){piano.pause();piano.volume=0;soundAllowed=false;ready=false;generation++;}
  function stop(){cancelAnimationFrame(frame);frame=0;velocity=0;dragging=false;if(pointer!==null&&disc.hasPointerCapture(pointer))disc.releasePointerCapture(pointer);pointer=null;silence();disc.dataset.spinning='false';rpm.textContent='0 RPM';status.textContent='At rest. Give it another turn.';}
  function unlock(){
    document.dispatchEvent(new Event('side-a:spin-start'));
    const token=++generation;soundAllowed=!reduced.matches;ready=false;piano.volume=0;
    if(!soundAllowed)return;
    piano.play().then(()=>{
      if(token!==generation||!soundAllowed){if(!soundAllowed)piano.pause();return;}
      const duration=Number.isFinite(piano.duration)?piano.duration:299;
      const choices=[12,48,88,128,172,216,260].filter(t=>t<duration-15&&t!==lastPassage);
      const random=new Uint32Array(1);crypto.getRandomValues(random);
      lastPassage=choices[random[0]%choices.length]||0;piano.currentTime=lastPassage;ready=true;
    }).catch(()=>{if(token!==generation)return;soundAllowed=false;status.textContent='Sound could not start. You can still spin the record.';});
  }
  function sound(){
    if(!soundAllowed||!ready||reduced.matches)return;
    piano.volume=Math.min(1,Math.abs(velocity)/240)*gain()*.65;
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
  document.addEventListener('side-a:stop-spin',stop);
  reduced.addEventListener('change',stop);window.addEventListener('pagehide',()=>{stop();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
})();
