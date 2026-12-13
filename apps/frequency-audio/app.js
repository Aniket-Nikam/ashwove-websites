const find=s=>document.querySelector(s)
const all=s=>Array.from(document.querySelectorAll(s))
const still=matchMedia('(prefers-reduced-motion: reduce)')
const box=find('.unbox'),deskSection=find('#listen')
const fan=all('.samples,.bundle')
function setActive(){
 if(!deskSection)return
 const r=deskSection.getBoundingClientRect()
 const listening=r.top<innerHeight*.4&&r.bottom>innerHeight*.27
 const current=find(listening?'.listen':'nav a')
 if(!current.hasAttribute('aria-current')){
  find('header [aria-current]')?.removeAttribute('aria-current')
  current.setAttribute('aria-current',listening?'location':'page')
 }
}
const clamp=x=>Math.max(0,Math.min(1,x))
function paint(){
 if(box){
  const top=box.getBoundingClientRect().top
  const k=still.matches?0:clamp((find('header').offsetHeight-top)/Math.max(1,box.offsetHeight-find('.hero').offsetHeight))
  box.style.setProperty('--flow',k*k*(3-2*k))
 }
 fan.forEach(el=>{
  const y=el.getBoundingClientRect().top
  const percent=still.matches?1:clamp((innerHeight-y)/(innerHeight*.6))
  el.style.setProperty('--spread',.65+.35*percent)
 })
 setActive()
}
addEventListener('scroll',paint,{passive:true})
addEventListener('resize',paint)
addEventListener('pageshow',paint)
still.addEventListener('change',paint)
paint()
const reveal=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries)if(isIntersecting){
  target.classList.add('reveal')
  reveal.unobserve(target)
 }
})
all('.storycopy h2,.printcopy h2,.next h2').forEach(el=>reveal.observe(el))
function selectFeature(i){
 const lens=find('.lens')
 const [size,pos]=[['136%','50% 46%'],['153%','64% 1%'],['215%','100% 29%'],['160%','10% 98%']][i]
 lens.style.backgroundSize=size+' auto'
 lens.style.backgroundPosition=pos
 all('[data-feature]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.feature)===i))
 all('.manual article').forEach((el,j)=>{el.hidden=i!==j})
}
all('[data-feature]').forEach(el=>el.onclick=()=>selectFeature(+el.dataset.feature))
if(find('.lens'))selectFeature(0)
function selectArt(i,play){
 const art=find('.printart')
 art.style.backgroundImage='url(print'+i+'.webp)'
 all('[data-print]').forEach((el,j)=>el.setAttribute('aria-pressed',i===j))
 all('.spec article').forEach((el,j)=>{el.hidden=i!==j})
 if(play&&!still.matches)art.animate([{clipPath:'inset(0 83% 0 0)'},{clipPath:'inset(0)'}],{duration:420,easing:'cubic-bezier(.16,1,.3,1)'})
}
all('[data-print]').forEach((el,i)=>el.onclick=()=>selectArt(i,true))
if(find('.printart'))selectArt(0)
for(const image of document.images){
 if(image.complete&&image.naturalWidth)image.classList.add('ready')
 else image.addEventListener('load',()=>image.classList.add('ready'),{once:true})
}
