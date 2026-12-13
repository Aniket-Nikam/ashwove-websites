const $=s=>document.querySelector(s)
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const machine=$('.machine'),slot=$('.slot'),flight=$('.flight'),desk=$('.desk')
const sleeves=[...document.querySelectorAll('[data-id]')]
const songs=[
 {color:'#ff5422',light:'#ff5422',speed:.16,bass:[41,38,34,36],bells:[69,76,77,81,84,79,76,72,74,77,81,84,79,76,74,72],note:'Press the orange key. Follow the beat on the reels, then bring up Shimmer.'},
 {color:'#254bc3',light:'#92b9ff',speed:.20,bass:[38,34,41,36],bells:[74,81,77,84,81,74,72,77,69,76,81,77,79,72,76,81],note:'Press the orange key and watch the reels through the smoked window.'},
 {color:'#efa5cb',light:'#efa5cb',speed:.235,bass:[36,40,38,41],bells:[72,79,83,84,76,83,88,86,81,77,74,81,84,79,77,72],note:'The orange key starts the tape. Blend in the bells with the fader below.'},
 {color:'#477d6a',light:'#acdabd',speed:.27,bass:[31,36,33,38],bells:[67,74,71,79,72,76,79,76,69,76,72,81,74,81,78,74],note:'Press the orange key. Watch the hubs turn as a low pulse rolls in.'}
]
let selected=0,resetSound,drag=null,busy=false
const easing='cubic-bezier(.25,.7,.18,1)'
const motion=(el,frames,ms,delay=0)=>el.animate(frames,{duration:ms,delay,easing,fill:'both'})
function position(el){
 const r=el.getBoundingClientRect()
 return {x:r.left+r.width/2,y:r.top+r.height/2,w:el.offsetWidth,a:Math.atan2(...['b','a'].map(k=>new DOMMatrix(getComputedStyle(el).transform)[k]))*180/Math.PI}
}
function relative(from,to){
 return 'translate('+(from.x-to.x)+'px,'+(from.y-to.y)+'px) rotate('+(from.a-to.a)+'deg) scale('+from.w/to.w+')'
}
function printTape(sleeve){
 const song=songs[selected],name=sleeve.querySelector('img').alt
 document.documentElement.style.setProperty('--accent',song.color)
 $('#number').textContent='Tape 0'+(selected+1)
 $('.liner h2').textContent=name
 $('.liner p').textContent=song.note
 slot.querySelector('[fill="url(#tape)"]').setAttribute('style','fill:'+song.light)
 slot.querySelectorAll('[fill="#f94b0b"]').forEach(e=>e.style.fill=song.light)
 slot.querySelectorAll('text')[1].textContent=name.toUpperCase()
 flight.innerHTML=slot.innerHTML
}
function flip(el,from,to,ms){
 const end=getComputedStyle(el).transform
 const center='translate(-50%,-50%)'
 const start=center+' '+relative(from,to)+' rotate('+to.a+'deg)'
 const a=motion(el,[{transform:start},{transform:center+' translateY(-2px) rotate('+(to.a+.65)+'deg) scale(1.008)',offset:.86},{transform:end}],ms)
 a.effect.updateTiming({easing:'cubic-bezier(.23,.66,.32,1)'})
 return a
}
async function change(sleeve,loading){
 if(busy)return
 busy=true; $('.key').disabled=true
 desk.dataset.moving=''
 $('.catalog').textContent=''
 $('.loaded').inert=true
 const moving=!reduce.matches&&!!Element.prototype.animate
 const before=position(sleeve),start=position(machine)
 const startSlot=position(slot)
 sleeve.style.translate=''
 sleeve.classList.remove('drag')
 if(loading){
  selected=Number(sleeve.dataset.id)
  printTape(sleeve)
  resetSound()
  const offset=desk.getBoundingClientRect().top-document.querySelector("header").offsetHeight
  if(Math.abs(offset)>12)desk.parentElement.scrollIntoView({behavior:reduce.matches?"instant":"smooth"})
 }else{
  flight.innerHTML=slot.innerHTML
  resetSound()
 }
 $('.choice').inert=loading

 desk.classList.toggle('session',loading)
 sleeve.classList.toggle('picked',loading)
 const after=position(sleeve),end=position(machine)
 const dest=position(slot)
 const animations=[]
 slot.style.opacity=loading?1:0
 machine.style.setProperty('--turn','0deg')
 if(moving){
  const put=(...a)=>animations.push(motion(...a))
  // Keep the sleeve above the deck and slide the tape out of the case.
  sleeve.classList.add('travelling')
  animations.push(flip(machine,start,end,loading?680:790),flip(sleeve,before,after,loading?590:520))
  if(!loading){animations[0].effect.updateTiming({delay:435,duration:565});animations[1].effect.updateTiming({delay:530})}
  const show={opacity:1,visibility:'visible',translate:'0 0'},hide={opacity:0,visibility:'visible',translate:'0 -18px'}
  for(const el of [$('.opening'),$('.catalog'),...sleeves.filter(s=>s!==sleeve)]){
    put(el,loading?[show,hide]:[hide,show],loading?275:400,loading?0:650)
  }
  for(const el of [$('.console'),$('.liner')]){
    const a={...hide,translate:el.matches('.liner')?'-12% 0':'0 25px'}
    put(el,loading?[a,show]:[show,a],330,loading?820:0)
  }
  const origin=loading?after:before,target=loading?dest:startSlot
  const table=desk.getBoundingClientRect()
  flight.style.width=target.w+'px'
  flight.style.left=target.x-table.left+'px'
  flight.style.top=target.y-table.top+'px'
  const at=(x,y,r,a)=>'translate(-50%,-50%) translate('+x+'px,'+y+'px) scale('+r+') rotate('+a+'deg)'
  const dx=origin.x-target.x,dy=origin.y-target.y
  const angle=loading?end.a:start.a
  const ratio=origin.w*1.42/target.w
  // The case turns on its short edge. The tape clears the rim before it seats.
  const frame=(offset,x,y,scale,turn,depth,cut=0,opacity=1)=>({
    offset,opacity,transform:at(x,y,scale,turn),clipPath:'inset(0 '+cut+'% 0 0 round 4%)',
    filter:'drop-shadow(0 '+depth+'px '+(depth*.75)+'px #100b0566)'
  })
  const frames=[
   frame(0,dx,dy,ratio,origin.a-90,2,100,0),
   frame(.21,dx*.88,dy*.86-22,ratio,origin.a-78,10,29),
   frame(.42,dx*.57,dy*.51-47,ratio*.5+.55,angle-38,24),
   frame(.72,dx*.045,dy*.04-17,1.056,angle-2,15),
   frame(.86,0,-4,1.014,angle,5),
   frame(.94,0,1,.997,angle,1),
   frame(1,0,0,1,angle,0)]
  const pull=motion(flight,loading?frames:frames.slice().reverse().map(f=>({...f,offset:1-f.offset})),loading?820:690,loading?370:0)
  pull.effect.updateTiming({easing:'cubic-bezier(.35,.07,.35,1)'})
  animations.push(pull)
  put(sleeve.querySelector('.case'),[
   {boxShadow:'0 6px 8px #25180938'},
   {boxShadow:'-9px 25px 27px #25180955',offset:.38},
   {boxShadow:'0 6px 8px #25180938'}],loading?590:520,loading?0:530)


  put($('.well'),loading?[{opacity:0},{opacity:1,offset:.25},{opacity:1,offset:.98},{opacity:0}]:[{opacity:1},{opacity:1,offset:.78},{opacity:0}],loading?1190:920)
  animations.at(-1).effect.updateTiming({easing:'linear'})
  if(loading)put(slot,[{opacity:0},{opacity:1}],55,1135)
  put(machine.querySelectorAll('.hub')[0],[{opacity:0},{opacity:0}],loading?1190:920)
  put(machine.querySelectorAll('.hub')[1],[{opacity:0},{opacity:0}],loading?1190:920)
  await Promise.allSettled(animations.map(a=>a.finished))
  animations.forEach(a=>a.cancel())
  sleeve.classList.remove('travelling')
 }
 flight.replaceChildren(); $('.key').disabled=!loading
 delete desk.dataset.moving
 $('.loaded').inert=!loading
 busy=false
 if(loading)$('#state').textContent='Loaded'
 if(desk.getBoundingClientRect().bottom>0&&desk.getBoundingClientRect().top<innerHeight)
 (loading?$('#play'):sleeve).focus({preventScroll:true,focusVisible:false})
}
for(const sleeve of sleeves){
 let ignoreClick=false
 sleeve.onclick=e=>{if(ignoreClick&&e.detail)return;if(!drag&&!desk.classList.contains('session'))change(sleeve,true)}
 sleeve.onpointerdown=e=>{
   if(busy||drag||e.button!==0)return
   ignoreClick=false
   sleeve.setPointerCapture(e.pointerId)
   drag={sleeve,id:e.pointerId,x:e.clientX,y:e.clientY}
 }
 sleeve.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return
   if(e.pointerType==="touch")return
   const x=e.clientX-drag.x,y=e.clientY-drag.y
   if(Math.hypot(x,y)<6&&!drag.moved)return
   drag.moved=true
   sleeve.classList.add('drag')
   sleeve.style.translate=x+'px '+y+'px'
   const r=machine.getBoundingClientRect()
   drag.inside=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom
   desk.classList.toggle('target',drag.inside)
   $('.catalog').textContent=drag.inside?'Release to load':'Drop on the player'
 }
 sleeve.onpointerup=sleeve.onpointercancel=e=>{
   if(drag?.id!==e.pointerId)return
   const d=drag
   drag=null
   desk.classList.remove('target')
   $('.catalog').textContent=''
   if(!d.moved)return
   ignoreClick=true
   if(e.type==='pointerup'&&d.inside)change(sleeve,true)
   else{
    const old=sleeve.style.translate
    sleeve.classList.remove('drag')
    sleeve.style.translate=''
    if(!reduce.matches&&sleeve.animate)sleeve.animate([{translate:old},{translate:'0 0'}],{duration:380,easing})
   }
 }
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!busy&&desk.classList.contains('session'))change(sleeves[selected],false)})
$('#eject').onclick=()=>change(sleeves[selected],false)
const device=$('.device')
function fallback(){
  device.src='f01.svg'
  document.querySelectorAll('.hub').forEach(h=>h.style.backgroundImage='url(f01.svg)')
}
if(device.complete&&!device.naturalWidth)fallback()
else device.addEventListener('error',fallback,{once:true})



$('.key').onclick=()=>$('#play').click()


const canvas = $('canvas')
if (canvas) {
  const ctx = canvas.getContext('2d'), fader = $('#blend'), play = $('#play')
  let audio, pulse, bells, master, timer, next, step, frame, playing=false, start
  const mix = () => fader.valueAsNumber/100
  function draw(){
    const w=canvas.width,h=canvas.height,m=mix()
    const time=(playing||paused) && !reduce.matches ? audio.currentTime-start : 0
    const beat=Math.exp(-6*(Math.max(0,time)%(2*songs[selected].speed)))
    if(playing&&!reduce.matches){
      machine.querySelector('.left').style.rotate=(time*92)+'deg'
      machine.querySelector('.right').style.rotate=(time*116)+'deg'
    }
    const sec=audio?Math.floor(Math.max(0,audio.currentTime-start)):0
    const elapsed=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')
    if($('#elapsed').textContent!==elapsed)$('#elapsed').textContent=elapsed
    ctx.clearRect(0,0,w,h)
    ctx.lineWidth=Math.max(1,w/1700)
    for(let j=0;j<32;j++){
      const k=j/31
      ctx.beginPath()
      ctx.strokeStyle=j===31?'#171715':songs[selected].color
      ctx.globalAlpha=.28+.62*k
      for(let x=0;x<=w;x+=Math.max(2,w/800)){
        const u=x/w, a=u*6.283
        const low=Math.sin(a*2.5-time*3+k*2.6)*(.8+.2*beat)
        const high=Math.cos(a*7+time*2+k*4)*Math.sin(a*1.5-time+k)
        const y=h*(.5+.47*Math.pow(Math.sin(u*Math.PI),.65)*(low*(1-m)+high*m))
        ctx.lineTo(x,y)
      }
      ctx.stroke()
    }
    ctx.globalAlpha=1
    const x=Math.max(5,Math.min(w-5,w*m))
    ctx.fillStyle='#171715'
    ctx.fillRect(x-1,0,2,h)
    ctx.fillRect(x-5,0,10,10)
    ctx.fillRect(x-5,h-10,10,10)
    if(playing && !reduce.matches) frame=requestAnimationFrame(draw)
  }
  function redraw(){cancelAnimationFrame(frame);draw()}
  new ResizeObserver(()=>{
    const d=Math.min(devicePixelRatio,1.5)
    canvas.width=canvas.clientWidth*d
    canvas.height=canvas.clientHeight*d
    redraw()
  }).observe(canvas)
  reduce.addEventListener('change',redraw)
  function blend(){
    const value=(100-fader.value)+' / '+fader.value
    $('output').textContent=value
    fader.setAttribute('aria-valuetext',(100-fader.value)+' percent pulse, '+fader.value+' percent shimmer')
    if(audio&&master){
      pulse.gain.setTargetAtTime(Math.cos(mix()*Math.PI/2),audio.currentTime,.025)
      bells.gain.setTargetAtTime(Math.sin(mix()*Math.PI/2),audio.currentTime,.025)
    }
    redraw()
  }
  function scrub(event){
    const rect=canvas.getBoundingClientRect()
    fader.value=Math.round(100*(event.clientX-rect.left)/rect.width)
    blend()
  }
  canvas.onpointerdown=event=>{
    if(event.button!==0)return
    canvas.setPointerCapture(event.pointerId)
    scrub(event)
  }
  canvas.onpointermove=event=>{
    if(canvas.hasPointerCapture(event.pointerId))scrub(event)
  }
  fader.oninput=blend
  function note(bus,midi,when,duration,level,type='sine'){
    const osc=audio.createOscillator(), env=audio.createGain()
    osc.type=type
    osc.frequency.value=440*2**((midi-69)/12)
    env.gain.setValueAtTime(0,when)
    env.gain.linearRampToValueAtTime(level,when+.014)
    env.gain.exponentialRampToValueAtTime(.0001,when+duration)
    osc.connect(env).connect(bus)
    osc.start(when)
    osc.stop(when+duration+.01)
  }
  function sequence(){
    if(reduce.matches&&Math.floor(audio.currentTime-start)%60!==Number($('#elapsed').textContent.split(':')[1]))redraw()
    if(next<audio.currentTime-.1)next=audio.currentTime+.02
    while(next<audio.currentTime+.14){
      const base=songs[selected].bass[Math.floor(step/8)%4]
      const top=songs[selected].bells[Math.floor(step/2)%16]
      if(step%2===0){
        note(pulse,base+(step%8===6?12:0),next,.64,.44)
        note(pulse,base+12,next,.25,.11,'triangle')
        note(bells,top,next,2.2,.19)
        note(bells,top+19,next,.48,.035)
      }else if(step%4===3)note(bells,top+7,next,1.1,.085)
      step++;next+=songs[selected].speed
    }
  }
  const volume=$('#volume')
  let pending=false, paused=false
  function level(){
    $('.volume span').textContent=volume.value+'%'
    volume.setAttribute('aria-valuetext',volume.value+' percent')
    if(master)master.gain.setTargetAtTime(.38*volume.valueAsNumber/100,audio.currentTime,.018)
  }
  volume.oninput=level
  level()
  function status(text){
    $('.key').setAttribute('aria-pressed',String(playing))
    $('#state').textContent=playing?'Playing':paused?'Paused':'Loaded'
    $('.liner p').textContent=playing?'Move the fader between the bass pulse and the shimmer of bells.':paused?'Press the orange key to resume, or eject to pick another tape.':songs[selected].note
    play.classList.toggle('on',playing)
    play.setAttribute('aria-pressed',String(playing))
    $('#play span').textContent=text
    redraw()
  }
  function stop(){
    clearInterval(timer)
    const old=audio
    if(master)master.gain.setTargetAtTime(0,old.currentTime,.008)
    audio=master=null
    if(old)setTimeout(()=>old.close().catch(()=>{}),65)
    playing=paused=false
    status('Play tape')
  }
  play.onclick=async()=>{
    if(pending||busy)return
    pending=true
    try{
      if(playing){
        clearInterval(timer)
        playing=false
        paused=true
        const current=audio
        await current.suspend()
        if(current===audio)status('Resume')
        return
      }
      const fresh=!audio
      const current=audio ||= new AudioContext()
      await current.resume()
      if(current!==audio)return
      if(fresh){
        master=audio.createGain()
        master.gain.value=0
        master.connect(audio.destination)
        pulse=audio.createGain();bells=audio.createGain()
        pulse.connect(master);bells.connect(master)
        start=next=audio.currentTime+.03
        step=0
      }
      paused=false
      playing=true
      level();blend();sequence()
      timer=setInterval(sequence,40)
      status('Pause')
      $('#hint').textContent=''
    }catch{
      stop()
      $('#hint').textContent='Audio unavailable. You can still shape the waveform with the fader.'
    }finally{pending=false}
  }
  addEventListener('pagehide',stop)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting&&audio)stop()}).observe(desk)
  addEventListener('hashchange',()=>{if(location.hash!=='#listen')stop()})
  resetSound=()=>{stop();machine.querySelectorAll('.hub').forEach(h=>h.style.rotate='');fader.value=38;blend()}
  blend()
}


const requested=new URLSearchParams(location.search).get('tape')
if(location.hash==='#listen'&&/^[0-3]$/.test(requested)){
 document.querySelector('#listen').scrollIntoView({behavior:'instant'})
 const loadRequested=()=>change(sleeves[+requested],true)
 requestAnimationFrame(()=>{
  if(window.arrivingTape)window.arrivingTape.then(loadRequested)
  else loadRequested()
 })
}
