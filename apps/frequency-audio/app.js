const $ = s => document.querySelector(s)
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const narrow=matchMedia('(max-width:680px)')
const journey=$('.journey'), hero=$('.hero'), stage=$('.stage'), base=$('.base')
const captions=[...document.querySelectorAll('.chapter')]
const clamp=x=>Math.min(1,Math.max(0,x))
function ease(x,a,b){
  const u=clamp((x-a)/(b-a))
  return u*u*(3-2*u)
}
function css(el,name,value){el.style.setProperty('--'+name,value)}
let rolling=false, size, scheduled=false
function measure(){
  const phone=narrow.matches
  rolling=!!journey&&!reduce.matches&&innerHeight>=(phone?706:730)&&innerWidth/innerHeight<2.15
  document.body.classList.toggle('rolling',rolling)
  if(!journey)return
  if(!rolling){
    captions.forEach(c=>c.removeAttribute('style'))
    base.removeAttribute('aria-hidden')
    journey.removeAttribute('style')
    return
  }
  const w=hero.clientWidth,h=hero.clientHeight
  const firstWidth=phone?Math.min(w*1.66,h*.73):Math.min(w*1.06,h*1.9)
  const lastWidth=phone?Math.min(w*1.93,h*.94):Math.min(w*1.02,h*2.1)
  size={w,h,phone,run:journey.offsetHeight-$('.film').offsetHeight,
    start:[stage.offsetLeft,stage.offsetTop,stage.offsetWidth,-13],
    glass:[w*(phone?.50:.95),h*(phone?.24:.5),firstWidth,phone?5:8],
    key:[w*(phone?.47:.923),h*(phone?.13:.31)+lastWidth*.31,lastWidth,phone?-4:-6]}
}
function pose(t){
  const {w,h,phone,start,glass,key}=size
  const a=ease(t,0,.4),b=ease(t,.52,.89)
  const [x,y,width,angle]=start.map((v,i)=>v+(glass[i]-v)*a+(key[i]-glass[i])*b)
  const set=(k,v)=>css(journey,k,v)
  set('dx',(x-start[0])+'px')
  set('dy',(y-start[1])+'px')
  set('scale',width/start[2])
  set('angle',angle+'deg')
  set('trim',(phone?52*a:0)+'%')
  set('spin',t*640+'deg')
  set('cable',1-ease(t,.04,.24))
  set('dark',ease(t,.08,.31))
  set('tone',t>.195?'#efefeb':'#151513')
  set('opening',1-ease(t,.01,.15))
  set('lift',(-h*.035*ease(t,0,.18))+'px')
  set('drop',(h*.09*ease(t,0,.16))+'px')
  set('progress',t)
  if(t>=.15)base.setAttribute('aria-hidden','true')
  else base.removeAttribute('aria-hidden')
  for(const [i,c] of captions.entries()){
    const enter=i?ease(t,.64,.79):ease(t,.25,.36)
    const leave=i?0:ease(t,.52,.64)
    c.style.clipPath='inset(0 0 -8% 0)'
    c.style.opacity=enter*(1-leave)
    c.style.translate='0 '+((1-enter-leave)*22)+'px'
  }
}
const sections=[...document.querySelectorAll('.mix,.text,.finish,footer')]
function paint(){
  scheduled=false
  if(rolling)pose(clamp(-journey.getBoundingClientRect().top/size.run))
  for(const el of sections){
    const y=el.getBoundingClientRect().top
    const t=reduce.matches?1:ease(innerHeight-y,0,Math.min(400,innerHeight*.46))
    css(el,'cut',t>0?'0%':'100%')
    css(el,'conceal',(100*(1-t))+'%')
    css(el,'pan',(1-t)*-14+'%')
  }
  const scope=$('.scope')
  if(scope){
    const u=reduce.matches?1:ease(innerHeight-scope.getBoundingClientRect().top,0,Math.min(195,innerHeight*.25))
    css(scope,'reveal',100*(1-u)+'%')
    css(scope,'band',1-u)
  }
}
function refresh(){measure();paint()}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(paint)}}
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',refresh)
reduce.addEventListener('change',refresh)
addEventListener('pageshow',refresh)
if(journey&&scrollY===0&&!location.hash&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){
  document.body.classList.add('opening')
  const done=()=>document.body.classList.remove('opening')
  addEventListener('scroll',done,{once:true})
  setTimeout(done,1100)
}
refresh()



const study = $('.study')
document.querySelectorAll('[data-part]').forEach(button => {
  button.onclick = () => {
    const view = study.dataset.view === button.dataset.part ? '' : button.dataset.part
    study.dataset.view = view
    document.querySelectorAll('[data-part]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.part===view))
    document.querySelectorAll('article').forEach((el,i)=>el.hidden=i!==(view?Number(view)+1:0))
  }
})
const canvas = $('canvas')
if (canvas) {
  const ctx = canvas.getContext('2d'), fader = $('#blend'), play = $('#play')
  let audio, pulse, bells, master, timer, next, step, frame, playing=false, start
  const mix = () => fader.valueAsNumber/100
  function draw(){
    const w=canvas.width,h=canvas.height,m=mix()
    const time=(playing||paused) && !reduce.matches ? audio.currentTime-start : 0
    const beat=Math.exp(-6*(Math.max(0,time)%0.4))
    ctx.clearRect(0,0,w,h)
    ctx.lineWidth=Math.max(1,w/1700)
    for(let j=0;j<32;j++){
      const k=j/31
      ctx.beginPath()
      ctx.strokeStyle=j===31?'#fff2dc':'rgba(255,'+Math.round(66+k*80)+',30,'+(.36+.4*k)+')'
      for(let x=0;x<=w;x+=Math.max(2,w/800)){
        const u=x/w, a=u*6.283
        const low=Math.sin(a*2.5-time*3+k*2.6)*(.8+.2*beat)
        const high=Math.cos(a*7+time*2+k*4)*Math.sin(a*1.5-time+k)
        const y=h*(.5+.47*Math.pow(Math.sin(u*Math.PI),.65)*(low*(1-m)+high*m))
        ctx.lineTo(x,y)
      }
      ctx.stroke()
    }
    const x=Math.max(5,Math.min(w-5,w*m))
    ctx.fillStyle='#ff531d'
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
    if(next<audio.currentTime-.1)next=audio.currentTime+.02
    while(next<audio.currentTime+.14){
      const base=[38,34,41,36][Math.floor(step/8)%4]
      const top=[74,81,77,84,81,74,72,77,69,76,81,77,79,72,76,81][Math.floor(step/2)%16]
      if(step%2===0){
        note(pulse,base+(step%8===6?12:0),next,.64,.44)
        note(pulse,base+12,next,.25,.11,'triangle')
        note(bells,top,next,2.2,.19)
        note(bells,top+19,next,.48,.035)
      }else if(step%4===3)note(bells,top+7,next,1.1,.085)
      step++;next+=.2
    }
  }
  const volume=$('#volume')
  let pending=false, paused=false
  function level(){
    $('.volume span').textContent=volume.value+'%'
    if(master)master.gain.setTargetAtTime(.38*volume.valueAsNumber/100,audio.currentTime,.018)
  }
  volume.oninput=level
  function status(text){
    play.classList.toggle('on',playing)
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
    status('Play loop')
  }
  play.onclick=async()=>{
    if(pending)return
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
      $('#hint').textContent='Drag the waveform or use the fader’s arrow keys.'
    }catch{
      stop()
      $('#hint').textContent='Audio unavailable. You can still shape the waveform with the fader.'
    }finally{pending=false}
  }
  addEventListener('pagehide',stop)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  addEventListener('keydown',e=>{if(e.key==='Escape')stop()})
  paused=false
  blend()
}
for(const img of document.querySelectorAll('.player img')){
  function backup(){
    img.parentElement.classList.add('backup')
    img.src='f01.svg'
  }
  if(img.complete && !img.naturalWidth)backup()
  else img.addEventListener('error',backup,{once:true})
}


document.querySelectorAll('.player img').forEach(img=>{
  const ready=()=>img.classList.add('loaded')
  if(img.complete && img.naturalWidth)ready()
  else img.addEventListener('load',ready,{once:true})
})
