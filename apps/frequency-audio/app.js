const $ = s => document.querySelector(s)
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const story = $('.story')

if (story) {
  const scrollScene = () => {
    const t = reduce.matches ? 0 : Math.min(1, Math.max(0, -story.getBoundingClientRect().top / Math.max(1,story.offsetHeight-innerHeight)))
    story.style.setProperty('--t', t)
    story.querySelectorAll('.hub').forEach(h => h.style.rotate = t*320+'deg')
  }
  for (const e of ['scroll','resize']) addEventListener(e,scrollScene,{passive:true})
  reduce.addEventListener('change',scrollScene)
  scrollScene()
}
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
  const ctx = canvas.getContext('2d'), fader = $('input'), play = $('#play')
  let audio, pulse, bells, master, timer, next, step, frame, playing=false, start
  const mix = () => fader.valueAsNumber/100
  function draw(){
    const w=canvas.width,h=canvas.height,m=mix()
    const time=playing && !reduce.matches ? audio.currentTime-start : 0
    const beat=Math.exp(-6*(Math.max(0,time)%0.4))
    ctx.clearRect(0,0,w,h)
    ctx.lineWidth=Math.max(1,w/1700)
    for(let j=0;j<44;j++){
      const k=j/43
      ctx.beginPath()
      ctx.strokeStyle=j===43?'#fff2dc':'rgba(255,'+Math.round(66+k*80)+',30,'+(.36+.4*k)+')'
      for(let x=0;x<=w;x+=2){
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
    if(audio){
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
  blend()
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
  function stop(){
    if(!playing)return
    playing=false
    clearInterval(timer)
    const old=audio
    master.gain.setTargetAtTime(0,old.currentTime,.012)
    setTimeout(()=>old.close().catch(()=>{}),100)
    audio=null
    play.classList.remove('on')
    $('#play span').textContent='Play loop'
    redraw()
  }
  play.onclick=async()=>{
    if(playing)return stop()
    play.disabled=true
    try{
      audio=new AudioContext()
      await audio.resume()
      master=audio.createGain()
      master.gain.value=.36
      master.connect(audio.destination)
      pulse=audio.createGain();bells=audio.createGain()
      pulse.connect(master);bells.connect(master)
      start=next=audio.currentTime+.03
      step=0;playing=true
      blend();sequence();timer=setInterval(sequence,45)
      play.classList.add('on')
      $('#play span').textContent='Stop loop'
    }catch{
      stop()
      audio?.close().catch(()=>{})
      audio=null
      $('#hint').textContent='Audio unavailable. You can still shape the waveform with the fader.'
    }finally{play.disabled=false}
  }
  addEventListener('pagehide',stop)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  addEventListener('keydown',e=>{if(e.key==='Escape')stop()})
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
