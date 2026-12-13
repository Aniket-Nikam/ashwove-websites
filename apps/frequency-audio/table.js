const $=s=>document.querySelector(s)
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const machine=$('.machine'),slot=$('.slot'),flight=$('.flight'),desk=$('.desk')
const sleeves=[...document.querySelectorAll('[data-id]')]
const songs=[
  {
    "title": "Night Owl",
    "artist": "Broke For Free",
    "file": "night-owl.mp3",
    "color": "#e44410",
    "light": "#ff5422",
    "duration": 194
  },
  {
    "title": "Divider",
    "artist": "Chris Zabriskie",
    "file": "divider.mp3",
    "color": "#254bc3",
    "light": "#92b9ff",
    "duration": 202
  },
  {
    "title": "Something Elated",
    "artist": "Broke For Free",
    "file": "something-elated.mp3",
    "color": "#a83164",
    "light": "#efa5cb",
    "duration": 235
  },
  {
    "title": "Cylinder Five",
    "artist": "Chris Zabriskie",
    "file": "cylinder-five.mp3",
    "color": "#336c57",
    "light": "#acdabd",
    "duration": 174
  }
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
 $('.liner h2').textContent=song.title
 $('.liner p').textContent=song.artist
 $('.liner-title').textContent=name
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
  // Keep the initial lift responsive. The tape takes longer to turn and settle.
  const liftDelay=370, travel=1170, seated=liftDelay+travel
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
    put(el,loading?[a,show]:[show,a],330,loading?seated-370:0)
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
  const pull=motion(flight,loading?frames:frames.slice().reverse().map(f=>({...f,offset:1-f.offset})),loading?travel:690,loading?liftDelay:0)
  pull.effect.updateTiming({easing:'cubic-bezier(.35,.07,.35,1)'})
  animations.push(pull)
  put(sleeve.querySelector('.case'),[
   {boxShadow:'0 6px 8px #25180938'},
   {boxShadow:'-9px 25px 27px #25180955',offset:.38},
   {boxShadow:'0 6px 8px #25180938'}],loading?590:520,loading?0:530)


  put($('.well'),loading?[{opacity:0},{opacity:1,offset:.25},{opacity:1,offset:.98},{opacity:0}]:[{opacity:1},{opacity:1,offset:.78},{opacity:0}],loading?seated:920)
  animations.at(-1).effect.updateTiming({easing:'linear'})
  if(loading)put(slot,[{opacity:0},{opacity:1}],55,seated-55)
  put(machine.querySelectorAll('.hub')[0],[{opacity:0},{opacity:0}],loading?seated:920)
  put(machine.querySelectorAll('.hub')[1],[{opacity:0},{opacity:0}],loading?seated:920)
  await Promise.allSettled(animations.map(a=>a.finished))
  animations.forEach(a=>a.cancel())
  sleeve.classList.remove('travelling')
 }
 flight.replaceChildren(); $('.key').disabled=!loading
 delete desk.dataset.moving
 $('.loaded').inert=!loading
 busy=false
 refresh()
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
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!desk.closest('[hidden]')&&!busy&&desk.classList.contains('session'))change(sleeves[selected],false)})
$('#eject').onclick=()=>change(sleeves[selected],false)
const device=$('.device')
function fallback(){
  device.src='f01.svg'
  document.querySelectorAll('.hub').forEach(h=>h.style.backgroundImage='url(f01.svg)')
}
if(device.complete&&!device.naturalWidth)fallback()
else device.addEventListener('error',fallback,{once:true})



$('.key').onclick=()=>$('#play').click()


// A single media element belongs to this desk. Selecting a sleeve does not fetch audio.
const media=$('#recording'), play=$('#play'), seek=$('#seek'), volume=$('#volume')
const scope=$('canvas'), pen=scope.getContext('2d'), hubs=[...machine.querySelectorAll('.hub')]
const bars=[...document.querySelectorAll('header .wave rect')]
let context,output,analyser,source,samples,frame=0,pendingTime=0,sessionId=0
const formatTime=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
const length=()=>Number.isFinite(media.duration)?media.duration:songs[selected].duration
const positionNow=()=>media.readyState?media.currentTime:pendingTime
function indicate(state){
 const active=state==='Playing'||state==='Loading'
 $('#state').textContent=state
 $('#play span').textContent=active?'Pause':state==='Ended'?'Replay':state==='Paused'?'Resume':'Play'
 play.classList.toggle('on',active)
 $('.key').setAttribute('aria-pressed',String(active))
 desk.classList.toggle('running',state==='Playing')
}
function clockFace(){
 const t=positionNow(),duration=length(),part=t/duration
 if(Number(seek.max)!==duration)seek.max=duration
 seek.value=t
 const elapsed=formatTime(t)
 if($('#elapsed').textContent!==elapsed)$('#elapsed').textContent=elapsed
 const total=formatTime(Math.round(duration)),label=elapsed+' of '+total
 if($('#duration').textContent!==total)$('#duration').textContent=total
 if(seek.getAttribute('aria-valuetext')!==label)seek.setAttribute('aria-valuetext',label)
 if(!reduce.matches){
  // The take-up reel slows as the pack grows, while the supply reel accelerates.
  hubs[0].style.rotate=(t*(85+24*part))+'deg'
  hubs[1].style.rotate=(t*(133-24*part))+'deg'
 }else hubs.forEach(h=>h.style.removeProperty('rotate'))
}
function renderSignal(){
 const w=scope.width,h=scope.height
 pen.clearRect(0,0,w,h)
 const live=analyser&&!media.paused&&!media.ended&&!reduce.matches
 pen.strokeStyle='#302a2140'
 pen.lineWidth=1
 pen.beginPath()
 for(let x=0;x<=w;x+=Math.max(1,w/40)){
  pen.moveTo(x,h*.38);pen.lineTo(x,h*.62)
 }
 pen.stroke()
 if(!live){
  pen.fillStyle='#28231d';pen.fillRect(0,h*.5,w,1.5)
  bars.forEach(bar=>bar.style.removeProperty('transform'))
  return
 }
 analyser.getFloatTimeDomainData(samples)
 const n=samples.length
 pen.strokeStyle=songs[selected].color
 pen.lineJoin='round'
 pen.lineWidth=Math.max(1.6,w/340)
 pen.beginPath()
 for(let i=0;i<n;i++){
  const y=h*(.5-.48*Math.tanh(samples[i]*2.6))
  pen.lineTo(i*w/(n-1),y)
 }
 pen.stroke()
 bars.forEach((bar,i)=>{
  let power=0
  const count=Math.floor(n/bars.length)
  for(let j=i*count;j<(i+1)*count;j++)power+=samples[j]**2
  bar.style.transform='scaleY('+Math.min(1.3,.24+Math.sqrt(power/count)*3.7)+')'
 })
}
function tick(){
 cancelAnimationFrame(frame)
 clockFace()
 renderSignal()
 if(!media.paused&&!media.ended&&!reduce.matches)frame=requestAnimationFrame(tick)
}
new ResizeObserver(()=>{
 const ratio=Math.min(2,window.devicePixelRatio)
 scope.width=Math.round(scope.clientWidth*ratio)
 scope.height=Math.round(scope.clientHeight*ratio)
 renderSignal()
}).observe(scope)
reduce.addEventListener('change',tick)
function level(){
 const value=volume.valueAsNumber/100
 try{media.volume=value}catch{}
 // Mobile browsers may reserve element volume for hardware controls.
 if(output)output.gain.setTargetAtTime(media.volume===value?1:value,context.currentTime,.008)
 const label=volume.value+'%'
 $('.volume span').textContent=label
 volume.setAttribute('aria-valuetext',label)
}
volume.oninput=level
level()
function jump(target){
 if(busy)return
 pendingTime=Math.min(length(),Math.max(0,target))
 if(media.readyState)media.currentTime=pendingTime
 clockFace()
}
seek.oninput=()=>jump(seek.valueAsNumber)
$('#rewind').onclick=()=>jump(positionNow()-10)
$('#forward').onclick=()=>jump(positionNow()+10)
scope.onpointerdown=e=>{
 if(e.button!==0)return
 scope.setPointerCapture(e.pointerId)
 scrub(e)
}
function scrub(e){
 const rect=scope.getBoundingClientRect()
 jump((e.clientX-rect.left)*length()/rect.width)
}
scope.onpointermove=e=>{if(scope.hasPointerCapture(e.pointerId))scrub(e)}
function connect(){
 if(context||!window.AudioContext)return
 context=new AudioContext()
 analyser=context.createAnalyser()
 analyser.fftSize=1024
 samples=new Float32Array(analyser.fftSize)
 source=context.createMediaElementSource(media)
 output=context.createGain()
 source.connect(analyser).connect(output).connect(context.destination)
 level()
}
function failure(){
 if(!media.hasAttribute('src'))return
 indicate('Unavailable')
 $('#hint').textContent='Could not play this track. Press play to retry.'
 tick()
}
play.onclick=async()=>{
 if(busy||!desk.classList.contains('session'))return
 if(!media.paused){media.pause();return}
 const id=sessionId
 $('#hint').textContent=''
 try{
  connect()
  if(!media.hasAttribute('src')||media.error)media.src=songs[selected].file
  if(media.ended)jump(0)
  indicate('Loading')
  await Promise.all([context?.resume(),media.play()])
 }catch(e){
  if(id===sessionId&&e.name!=='AbortError'){media.pause();failure()}
 }
}
media.onloadedmetadata=()=>{
 if(pendingTime)media.currentTime=Math.min(pendingTime,length())
 clockFace()
}
media.ontimeupdate=clockFace
media.onplaying=()=>{if(!media.paused){indicate('Playing');tick()}}
media.onwaiting=()=>{if(!media.paused)indicate('Loading')}
media.onpause=()=>{
 if(media.paused&&media.hasAttribute('src')&&!media.error)indicate(media.ended?'Ended':'Paused')
 tick()
}
media.onended=()=>{indicate('Ended');tick()}
media.onerror=failure
function pauseIfPlaying(){if(!media.paused)media.pause()}
addEventListener('pagehide',pauseIfPlaying)
// Keep Listen as a link and use a separate native play key beside it.
const listenLink=$('header .listen'), mini=document.createElement('button')
const label=document.createElement('span')
label.className='now-playing'
mini.className='mini-play'
mini.hidden=true
listenLink.prepend(label)
listenLink.before(mini)
mini.onclick=()=>play.click()
function refresh(){
 const loaded=desk.classList.contains('session')
 const bounds=desk.getBoundingClientRect()
 const away=desk.closest('[hidden]')||bounds.top>innerHeight*.4||bounds.bottom<innerHeight*.27
 const show=loaded&&!!away
 if(show===!mini.hidden&&mini.disabled===busy&&label.textContent===songs[selected].title&&mini.classList.contains('playing')===!media.paused)return
 mini.hidden=!show
 listenLink.classList.toggle('has-track',show)
 const title=songs[selected].title
 if(show){
  if(label.textContent!==title)label.textContent=title
  listenLink.setAttribute('aria-label','Listen — return to '+title)
  mini.disabled=busy
  mini.classList.toggle('playing',!media.paused)
  mini.setAttribute('aria-label',(media.paused?'Play ':'Pause ')+title)
 }else listenLink.removeAttribute('aria-label')
}
for(const type of ['play','pause','ended'])media.addEventListener(type,refresh)
window.deck={refresh,async choose(value,active){
 if(!/^[0-3]$/.test(value))return
 if(desk.classList.contains('session')){
  if(selected===+value)return
  await change(sleeves[selected],false)
 }
 if(active()&&location.hash==='#listen'&&!desk.closest('[hidden]'))await change(sleeves[+value],true)
}}
refresh()

resetSound=()=>{
 sessionId++
 pendingTime=0
 media.pause()
 if(media.hasAttribute('src')){media.removeAttribute('src');media.load()}
 $('#hint').textContent=''
 indicate('Loaded')
 tick()
}
tick()

// Match the paper label to the sleeve before the listener commits to a tape.
const prompt=$('.opening p'), preview=document.createElement('p')
preview.className='preview'
preview.hidden=true
prompt.after(preview)
for(const sleeve of sleeves){
 const song=songs[Number(sleeve.dataset.id)]
 const show=()=>{
  if(busy||drag||desk.classList.contains('session'))return
  preview.textContent=song.title+' · '+song.artist
  preview.hidden=false;prompt.hidden=true
 }
 const clear=()=>{preview.hidden=true;prompt.hidden=false}
 sleeve.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show()})
 sleeve.addEventListener('focus',()=>{if(sleeve.matches(':focus-visible'))show()})
 for(const type of ['blur','pointerleave','pointerdown','click'])sleeve.addEventListener(type,clear)
}

const requested=new URLSearchParams(location.search).get('tape')
if(!document.currentScript?.dataset.dynamic&&location.hash==='#listen'&&/^[0-3]$/.test(requested)){
 document.querySelector('#listen').scrollIntoView({behavior:'instant'})
 const loadRequested=()=>change(sleeves[+requested],true)
 requestAnimationFrame(()=>{
  if(window.arrivingTape)window.arrivingTape.then(loadRequested)
  else loadRequested()
 })
}
