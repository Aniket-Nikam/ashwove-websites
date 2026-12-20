const el=<T extends HTMLElement=HTMLButtonElement>(id:string)=>document.getElementById(id) as T
const canvas=document.querySelector('canvas')!, image=el<HTMLImageElement>('still')
const stage=el<HTMLElement>('stage'), motion=matchMedia('(prefers-reduced-motion: reduce)')
const summary=el<HTMLDialogElement>('brief'), link=document.querySelector('input')!
const title=document.querySelector('h1')!, note=el<HTMLElement>('note')
const next=el('explore'),toggle=el('time'),mode=el('mode')
const options=document.querySelectorAll<HTMLButtonElement>('[data-room],[data-finish]')
function read(){
 const q=new URLSearchParams(location.search)
 return {room:q.get('room')==='reading'?'reading':'dining',finish:q.get('finish')==='bronze'?'bronze':'brass',light:q.get('light')==='dusk'?'dusk':'day'}
}
let state=read()
const href=()=>location.pathname+'?'+new URLSearchParams(state)
let api:Awaited<ReturnType<typeof import('./scene').scene>>|undefined
let quiet=false,failed=false,frame=0,last=0,visible=true,slow=0
let lite=navigator.hardwareConcurrency<=4||(navigator as Navigator & {connection?:{saveData:boolean}}).connection?.saveData===true
let ratio=Math.min(devicePixelRatio,lite?1:innerWidth<800?1.75:1.5)
let progress=0,target=0,d=+(state.light==='dusk'),b=+(state.finish==='bronze'),step=-1
const reduced=()=>motion.matches||quiet||lite||failed
const dist=()=>Math.max(1,document.documentElement.scrollHeight-innerHeight)
function updatePoster(){
 const key=(matchMedia('(orientation:portrait),(max-width:640px)').matches?'tall':'wide')+Number(state.room==='reading')+Number(state.finish==='bronze')+Number(state.light==='dusk')+'-'+step
 const path='/'+key+'.webp'
 document.querySelector('source')?.remove()
 if(image.getAttribute('src')!==path)image.src=path
}
function caption(n:number){
 step=n
 title.hidden=n!==0;note.hidden=!n
 note.querySelector('h2')!.textContent=n===1?'The fold':'The joint'
 note.querySelector('p')!.textContent=n===1?'Three curved leaves part to draw a crescent on the wall.':'A brass collar holds the folded stack on one spindle.'
 next.textContent=['Explore the fixture ↓','Inspect the joint ↓','Back to the room ↑'][step]
 if(!api||quiet||failed)updatePoster()
}
function sync(){
 const night=state.light==='dusk'
 document.body.classList.toggle('night',night)
 toggle.textContent=night?'See it by day':'See it at dusk'
 for(const btn of options)btn.setAttribute('aria-pressed',String(btn.dataset.room===state.room||btn.dataset.finish===state.finish))
 el('room').textContent=state.room==='reading'?'Reading chair':'Dining table'
 el('finish').textContent=state.finish==='brass'?'Brushed brass':'Blackened bronze'
 el('light').textContent=night?'Dusk':'Daylight'
 image.alt=[el('finish').textContent+' pendant',el('room').textContent,el('light').textContent].join(', ')
 stage.setAttribute('aria-label',image.alt)
 link.value=location.origin+href()
 if(step<0)caption(0)
 if(!api||quiet||failed)updatePoster()
 request()
}
function choose(patch:Partial<typeof state>){
 state={...state,...patch}
 if(location.pathname+location.search!==href())history.pushState(null,'',href())
 sync()
}
for(const btn of options)btn.onclick=()=>choose({...btn.dataset})
toggle.onclick=()=>choose({light:state.light==='day'?'dusk':'day'})
next.onclick=()=>{
 const top=(step+1)%3/2*dist()
 if(dist()===1){target=(step+1)%3/2;request();return}
 scrollTo({top,behavior:reduced()?'instant':'smooth'})
}
el('spec').onclick=()=>el<HTMLDialogElement>('details').showModal()
el('use').onclick=()=>{summary.querySelector('[role=status]')!.textContent='';summary.showModal()}
el('copy').onclick=async()=>{
 let message='Link copied'
 try{await navigator.clipboard.writeText(link.value)}catch{link.select();message='Select Copy to save the highlighted link.'}
 summary.querySelector('[role=status]')!.textContent=message
}
addEventListener('popstate',()=>{state=read();sync()})
function request(){
 if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick)
}
function approach(v:number,to:number,delta:number){return v+Math.sign(to-v)*Math.min(delta,Math.abs(to-v))}
function tick(now:number){
 frame=0
 const dt=last?now-last:16
 const cut=reduced()||!api
 const goal=cut?Math.round(target*2)/2:target
 progress=cut?goal:progress+(goal-progress)*(1-Math.exp(-dt/58))
 if(Math.abs(progress-goal)<.0003)progress=goal
 const night=+(state.light==='dusk'),bronze=+(state.finish==='bronze')
 d=cut?night:approach(d,night,dt/650)
 b=cut?bronze:approach(b,bronze,dt/270)
 const n=Math.round(progress*2)
 if(n!==step)caption(n)
 if(api&&!quiet&&!failed){
 if(last&&dt>29)slow++;else slow=Math.max(0,slow-1)
 if(slow>=14){
 if(ratio>.86)ratio=Math.max(.85,ratio*.76)
 else lite=true
 slow=0
 }
 const info=api.draw(progress,d,b,state.room==='reading',ratio)
 canvas.dataset.render=JSON.stringify({...info,d,b,progress})
 if(canvas.hidden){canvas.hidden=false;performance.mark('usable-3d')}
 document.body.dataset.mode=lite?'lite':'full'
 }
 last=now
 if(progress!==goal||d!==night||b!==bronze)request()
 else last=0
}
function fallback(){
 canvas.hidden=true;document.body.dataset.mode='still'
 mode.textContent='Use live 3D';updatePoster();request()
}
mode.onclick=()=>{
 if(quiet||failed){quiet=failed=false;mode.textContent='Use still images';if(!api)void start();else request()}
 else{quiet=true;fallback()}
}
let loading=false
async function start(){
 if(loading||quiet)return
 loading=true
 try{
 const {scene}=await import('./scene')
 api=await scene(canvas,lite)
 request()
 }catch{failed=true;fallback()}
 finally{loading=false}
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;fallback()})
canvas.addEventListener('webglcontextrestored',()=>{failed=false;if(!quiet){mode.textContent='Use still images';if(api)request();else void start()}})
function measure(){
 target=Math.max(0,Math.min(1,scrollY/dist()))
 request()
}
addEventListener('scroll',measure,{passive:true})
new ResizeObserver(()=>{measure();if(!api||quiet||failed)updatePoster()}).observe(stage)
motion.addEventListener('change',request)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)request()}).observe(stage)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)request()})
addEventListener('pagehide',e=>{if(!e.persisted)api?.dispose()})
if(location.search)history.replaceState(null,'',href())
measure();sync()
if(document.readyState==='complete')void start()
else addEventListener('load',start,{once:true})
