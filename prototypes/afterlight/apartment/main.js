const $=q=>document.querySelector(q),canvas=$('canvas'),image=$('#still'),params=new URLSearchParams(location.search)
let r=+(params.get('room')==='reading'),f=+(params.get('finish')==='bronze'),d=({day:0,dusk:1})[params.get('light')]??'auto'
let draw,frame,failed=false,stills=params.has('still'),last=0,t=0,n=0,metal=f
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=x=>Math.max(0,Math.min(1,x))
function update(){
 const p=new URLSearchParams({room:r?'reading':'dining',finish:f?'bronze':'brass',light:d==='auto'?'auto':d?'dusk':'day'})
 if(stills)p.set('still','1')
 history.replaceState(null,'','?'+p)
 for(const k of ['r','f','d'])document.querySelectorAll('[data-'+k+']').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[k]===String(({r,f,d})[k]))))
 $('#mode').textContent=stills?'Use 3D':'Use stills'
 $('#mode').disabled=failed
 request()
}
function request(){if(!frame)frame=requestAnimationFrame(render)}
function render(ms){
 frame=0
 const width=innerWidth,height=innerHeight,ratio=width/height
 let target=clamp(scrollY/(document.documentElement.scrollHeight-height))
 if(reduced.matches||stills)target=[0,.42,.65,1][Math.round(target*3)]
 const alpha=reduced.matches||stills?1:1-Math.exp(-Math.min(ms-last,45)/89)
 last=ms
 t+=(target-t)*alpha
 const light=d==='auto'?clamp((t-.12)/.34):d
 n+=(light-n)*alpha;metal+=(f-metal)*alpha
 const fade=clamp(1-t*8),inside=t>.14
 document.body.classList.toggle('inside',inside)
 for(const el of [$('#places'),$('#enter')]){
 el.style.opacity=fade;el.hidden=!fade
 }
 const minScale=Math.max(.23,Math.min(.52,88/$('#home').offsetWidth))
 $('#home').style.transform='scale('+(minScale+(1-minScale)*fade)+')'
 $('#time').textContent=light>=.5?'See it by day':'See it at dusk'
 const active=draw&&!stills&&!failed
 if(!active){image.src='./'+(ratio<.9?'tall':'wide')+r+f+Math.round(light)+Math.round(t*3)+'.webp';$('svg').style.visibility='hidden'}
 else{
 $('svg').style.visibility='visible';const stats=draw(t,r,n,metal)
 if(!canvas.dataset.info)canvas.dataset.info=JSON.stringify(stats)
 if(fade){
 const lines=document.querySelectorAll('path')
 for(const [j,key] of ['chair','table'].entries()){
 const [x,y]=stats[key],rect=$(j?'#dine':'#read').getBoundingClientRect()
 lines[j].setAttribute('d','M'+(j?rect.left-8:rect.right+8)+' '+(rect.top+rect.height/2)+' L'+x+' '+y+' m-5 0a5 5 0 1 0 10 0a5 5 0 1 0 -10 0')
 }
 }
 }
 image.hidden=!!active;canvas.hidden=!active
 const label=[r?'Reading':'Dining',f?'Blackened bronze':'Brushed brass',light>=.5?'Dusk':'Daylight'].join(' · ')
 $('output').textContent=label
 $('#read span').textContent=r?'●':'+'
 $('#dine span').textContent=r?'+':'●'
 const a=$('dialog a')
 a.href='data:text/plain;charset=utf-8,'+encodeURIComponent('Afterlight / The pendant\n'+label+'\nIllustrative lighting study\n'+location.href.split('?')[0]+'?room='+(r?'reading':'dining')+'&finish='+(f?'bronze':'brass')+'&light='+(light>=.5?'dusk':'day'))
 if(Math.max(Math.abs(t-target),Math.abs(n-light),Math.abs(f-metal))>.0002)request()
}
function go(x){$('dialog').close();scrollTo({top:x*(document.documentElement.scrollHeight-innerHeight),behavior:reduced.matches?'instant':'smooth'})}
$('#home').onclick=()=>go(0)
$('#enter').onclick=()=>go(.42)
$('#read').onclick=()=>{r=1;update();go(.42)}
$('#dine').onclick=()=>{r=0;update();go(.42)}
$('#inspect').onclick=()=>go(1)
$('#time').onclick=()=>{d=+(d==='auto'?t<.29:!d);update()}
$('#spec').onclick=()=>$('dialog').showModal()
$('#mode').onclick=()=>{stills=!stills;update()}
$('dialog').onclick=e=>{
 const b=e.target.dataset
 if('d'in b)d=b.d==='auto'?'auto':+b.d
 if('f'in b)f=+b.f
 if('r'in b)r=+b.r
 update()
}
addEventListener('scroll',request,{passive:true});addEventListener('resize',request);reduced.onchange=request
function fallback(){failed=true;stills=true;update()}
canvas.addEventListener('webglcontextlost',fallback)
update()
import('./scene.js').then(m=>m.scene(canvas)).then(fn=>{draw=fn;request()}).catch(e=>{if(e instanceof Event)console.warn('Material unavailable, switching to local stills')
 else if(e.message?.includes('WebGL'))console.warn('WebGL unavailable, using stills')
 else console.error(e)
 fallback()})
