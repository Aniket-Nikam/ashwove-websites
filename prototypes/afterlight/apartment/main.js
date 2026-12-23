import {sequence,stops} from './sequence.js'
const $=s=>document.querySelector(s)
const room=$('#room'), ink=$('#ink'), stage=$('#stage'), paper=$('#paper')
const context=room.getContext('2d',{alpha:false})
const intro=$('#intro'),story=$('#story'),brief=$('#brief'),index=$('#index')
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
let quiet=reduced.matches||!!navigator.connection?.saveData, unavailable=false
let frame=-1,photo=null,book,bookFailed=false,turn=0,turnRequest,box
let request=0,position=0,target=0,last=0
const clamp=x=>Math.max(0,Math.min(1,x))
const fade=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
const cues=[
 [63,114,'Fold 01','A pendant for a shared table. The bronze shade sits low enough to catch the afternoon sun.'],
 [114,158,'After supper','An opal lens spreads light across both places. The rest of the room falls into shadow.'],
 [158,187,'On the walnut','The grain catches the light between two plates.'],
 [187,226,'Inside the shade','Three curved leaves overlap. Their satin brass lining reflects light back towards the table.'],
 [237,282,'By the window','A second lamp on the sill directs a smaller pool of light onto the page.'],
 [282,317,'The reading copy','Our studio notes begin with a drawing of Fold 01.']
]
function crop(i,w,h){
 const mobile=w/h<=1,aspect=1.6
 const enter=fade(8,77,i),page=fade(301,356,i)
 const anchors=[[0,.5],[51,.51],[95,.56],[138,.556],[171,.51],[203,.55],[234,.5],[259,.399],[282,.45],[306,.5],[335,.5],[360,.493]]
 const j=Math.max(0,anchors.findLastIndex(k=>i>k[0]))
 const [t,a]=anchors[j],[t2,b]=anchors[j+1]
 const x=a+(b-a)*fade(t,t2,i)
 const wide=Math.max(w,h*aspect)
 const initial=mobile?Math.min(w*1.4,h*.98):Math.min(w*.92,h*1.61)
 const inside=mobile?Math.max(w,Math.min(w*2.04,h*1.14)):wide
 const final=mobile?Math.min(w*2.19,h*1.2):Math.max(w,Math.min(w*1.16,h*1.6))
 const width=initial*(1-enter)+enter*((1-page)*inside+page*final)
 const sw=mobile?width:Math.min(width+enter*Math.max(0,w/(2*Math.min(x,1-x))-width+2),h*(4.5-2.8*page))
 const sh=sw/aspect
 let left=(mobile?.5:.664)*(1-enter)*w+enter*.5*w-sw*x
 let top=((mobile?.563:.51)*(1-enter)+enter*(mobile?.467+.033*page:.5))*h-sh/2
 if(!mobile&&i>5){left=sw<w&&page>.7?(w-sw)/2:Math.min(Math.max(w-sw,left),Math.max(0,(1-fade(5,49,i))*.21*w));top=Math.max(Math.min(0,h-sh),Math.min(Math.max(0,h-sh),top))}
 return {x:left,y:top,w:sw,h:sh}
}
function paintBook(){
 const show=frame>239&&book&&!bookFailed
 ink.hidden=!show
 paper.hidden=true
 $('#fallback').hidden=!(frame>=349&&(!book||bookFailed))
 if(!show)return
 const points=book(frame,box,innerWidth,innerHeight,turn)
 if(frame>=342&&turn===0){
  const [x,y]=points(.083,.18),[x2,y2]=points(.92,.078)
  const height=Math.max(44,y2-y)
  Object.assign(paper.style,{left:x+'px',top:(y+y2-height)/2+'px',width:(x2-x)+'px',height:height+'px'})
  paper.hidden=false
 }
}
function paint(i,img){
 if(!img)return
 frame=i;photo=img
 const w=innerWidth,h=innerHeight,ratio=Math.min(2,devicePixelRatio,2100/w)
 if(room.width!==Math.round(w*ratio)||room.height!==Math.round(h*ratio)){
  room.width=Math.round(w*ratio);room.height=Math.round(h*ratio)
 }
 box=crop(i,w,h)
 context.setTransform(ratio,0,0,ratio,0,0)
 const ambient=w<=h?fade(20,69,i):fade(54,77,i),end=fade(301,343,i)
 const dark=[27+21*end,18-13*end,14-14*end].map(Math.round)
 context.fillStyle='rgb('+[220,218,216].map((v,k)=>Math.round(v+(dark[k]-v)*ambient)).join(',')+')'
 context.fillRect(0,0,w,h)
 context.drawImage(img,box.x,box.y,box.w,box.h)
 $('#poster').hidden=true
 const mobile=w<=h
 if(mobile&&ambient>0){
   const y=box.y,low=y+box.h
   const base=dark.join(',')
   const g=context.createLinearGradient(0,0,0,h)
   for(const [p,o] of [[0,1],[y,1],[y+box.h*.21,0],[low-box.h*.17,0],[low,1],[h,1]])g.addColorStop(clamp(p/h),'rgba('+base+','+ambient*o+')')
   context.fillStyle=g;context.fillRect(0,0,w,h)
 }
 $('#scrim').style.opacity=(mobile?ambient:fade(41,59,i))*(1-.48*fade(312,338,i))
 stage.classList.toggle('dark',i>(mobile?42:51))
 intro.hidden=i>=29
 intro.style.opacity=1-fade(0,29,i)
 const cue=cues.find(([a,b])=>i>=a&&i<b)
 story.hidden=!cue
 if(cue){
  const [a,b,title,desc]=cue
  if(story.firstElementChild.textContent!==title){
   story.firstElementChild.textContent=title;story.lastElementChild.textContent=desc
  }
  story.style.opacity=quiet?1:Math.min(fade(a,a+6,i),1-fade(b-6,b,i))
 }
 stage.dataset.frame=i
 paintBook()
}
function pageTurn(goal){
 cancelAnimationFrame(turnRequest)
 const from=turn,start=performance.now()
 function tick(now){
  const p=quiet||!book?1:clamp((now-start)/730)
  turn=from+(goal-from)*fade(0,1,p);paintBook()
  if(p<1)turnRequest=requestAnimationFrame(tick)
 }
 tick(start)
}
function motionLabel(){
 $('#motion').textContent=unavailable?'Still views active':quiet?'Use continuous motion':'Use still views'
 $('#motion').disabled=unavailable
}
function failure(permanent){
 if(permanent){
  player.stop();$('#fallback').hidden=false;$('#project').focus()
  return
 }
 unavailable=true;quiet=true;motionLabel();scrollUpdate()
}
const player=sequence(paint,failure)
function run(now){
 request=0
 const dt=Math.min(50,Math.max(8,now-last));last=now
 position=quiet?target:position+(target-position)*(1-Math.exp(-dt/87))
 if(Math.abs(target-position)<.15)position=target
 const n=quiet?stops.reduce((a,b)=>Math.abs(a-position)<Math.abs(b-position)?a:b):Math.round(position)
 player.select(n,quiet)
 if(position!==target)request=requestAnimationFrame(run)
}
function extent(){return Math.max(1,document.documentElement.scrollHeight-innerHeight)}
function scrollUpdate(){
 target=360*clamp(scrollY/extent())
 if(!request)request=requestAnimationFrame(run)
}
function go(to){
 index.close()
 scrollTo({top:extent()*to/360,behavior:quiet?'instant':'smooth'})
}
function openBrief(){
 brief.showModal()
 if(frame>=342)pageTurn(1)
}
brief.addEventListener('close',()=>pageTurn(0))
$('#project').onclick=paper.onclick=$('#alternate').onclick=openBrief
$('#contents').onclick=()=>index.showModal()
$('#home').onclick=()=>go(0)
$('#enter').onclick=()=>go(96)
document.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>go(+b.dataset.to))
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
$('#motion').onclick=()=>{quiet=!quiet;motionLabel();index.close();scrollUpdate()}
reduced.onchange=()=>{quiet=unavailable||reduced.matches;motionLabel();scrollUpdate()}
addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey)return
 if(e.key==='Home'||e.key==='End'){
  e.preventDefault()
  scrollTo({top:e.key==='End'?extent():0,behavior:'instant'})
  scrollUpdate()
 }
})
addEventListener('scroll',scrollUpdate,{passive:true})
addEventListener('resize',()=>{paint(frame,photo);scrollUpdate()})
$('#briefForm').onsubmit=e=>{
 e.preventDefault()
 const fields=new FormData(e.currentTarget)
 const contents=['Afterlight   /   Fold 01','Project brief','',
 'Room: '+fields.get('space'),'Surface: '+fields.get('surface'),'Ceiling: '+(fields.get('height')||'To measure'),
 'Lighting priorities: '+(fields.get('notes')||'To discuss'),'','Concept reference: bronze outer leaves, satin brass lining, opal lens.'].join('\n')
 const url=URL.createObjectURL(new Blob([contents],{type:'text/plain'}))
 const a=document.createElement('a');a.href=url;a.download='Afterlight-brief.txt';a.click()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
 $('#status').textContent='Download prepared. Your details stay on this device.'
}
$('#briefForm').oninput=()=>$('#status').textContent='A text file for your records. Nothing is sent.'
ink.addEventListener('webglcontextlost',()=>{bookFailed=true;paintBook()})
motionLabel()
scrollUpdate()
Promise.all([import('./book.js'),fetch('./reading/poses.json').then(r=>r.json()),
 document.fonts.load('italic 400 80px "Bodoni Moda"'),document.fonts.load('400 80px "Bodoni Moda"'),document.fonts.load('500 48px "DM Sans"'),document.fonts.load('700 48px "DM Sans"')])
 .then(([module,poses])=>{book=module.bindBook(ink,poses);paintBook()})
 .catch(()=>{bookFailed=true;paintBook()})
