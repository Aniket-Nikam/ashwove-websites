const find=s=>document.querySelector(s)
const all=s=>Array.from(document.querySelectorAll(s))
const still=matchMedia('(prefers-reduced-motion: reduce)')
const box=find('.unbox'),deskSection=find('#listen')
const fan=all('.samples,.leaf')
const trace=find('.trace')
function setActive(){
 if(!deskSection)return
 const r=deskSection.getBoundingClientRect()
 const listening=r.top<innerHeight*.4&&r.bottom>innerHeight*.27
 const current=find(listening?'.listen':box?'header .logo':'nav a')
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
 if(trace){
  const area=trace.getBoundingClientRect()
  const amount=still.matches?1:clamp((innerHeight*.89-area.top)/Math.min(innerHeight*.42,area.height*.85))
  trace.style.setProperty('--scan',amount)

 }
 setActive()
}
addEventListener('scroll',paint,{passive:true})
addEventListener('resize',paint)
addEventListener('pageshow',paint)
still.addEventListener('change',paint)
paint()
function selectFeature(i){
 const lens=find('.lens')
 const [size,pos]=[['136%','50% 46%'],['153%','64% 1%'],['215%','100% 29%'],['160%','10% 98%']][i]
 lens.style.backgroundSize=size+' auto'
 lens.style.backgroundPosition=pos
 all('[data-feature]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.feature)===i))
 find('.book').dataset.active=i
 lens.setAttribute('aria-label',all('.point')[i].getAttribute('aria-label')+' detail')
}
all('[data-feature]').forEach(el=>el.onclick=()=>{selectFeature(+el.dataset.feature);const lens=find('.lens');const rect=lens.getBoundingClientRect();if(rect.top<find('header').offsetHeight||rect.bottom>innerHeight)lens.scrollIntoView({block:'nearest'})})
if(find('.lens'))selectFeature(0)

// Only pair artwork visible at both ends of a navigation.
function carry(event){
 if(!event.viewTransition)return
 if(still.matches){event.viewTransition.skipTransition();return}
 const swap=event.type==='pageswap'
 const route=swap?event.activation:window.navigation?.activation
 if(!route?.from?.url||!route.entry?.url)return
 const from=new URL(route.from.url),to=new URL(route.entry.url)
 const tape=to.searchParams.get('tape')
 const design=from.pathname.endsWith('design.html')
 const carryingTape=design&&/^[0-3]$/.test(tape)&&to.hash==='#listen'
 // The oversize cover is cropped by its section. A snapshot escapes that crop.
 if(!carryingTape&&(design||to.pathname.endsWith('design.html'))){
  event.viewTransition.skipTransition()
  return
 }
 if(carryingTape&&!swap){find('#listen')?.scrollIntoView({behavior:'instant'});window.arrivingTape=event.viewTransition.finished}
 let art=carryingTape
   ?find(swap?'.edition:nth-child('+(+tape+1)+') .case':'[data-id="'+tape+'"] .case')
   :find('.cover img,.drawing img,.lift img')
 if(!art)return
 if(!carryingTape&&!swap&&to.hash==='#listen')art=find('.device')||art
 if(art.getBoundingClientRect().bottom<65 && find('.device'))art=find('.device')
 const rect=art.getBoundingClientRect()
 if(rect.bottom<65||rect.top>innerHeight)return
 art.style.viewTransitionName='object'
 event.viewTransition.finished.finally(()=>art.style.removeProperty('view-transition-name'))
}
addEventListener('pageswap',carry)
addEventListener('pagereveal',carry)

// Route the leaders to the actual hardware at the current type size.
const spread=find('.book,.leaf')
if(spread){
 const lines=document.createElementNS('http://www.w3.org/2000/svg','svg')
 lines.classList.add('leaders')
 lines.setAttribute('aria-hidden','true')
 spread.append(lines)
 const guide=!!find('.book')
 function annotate(){
  if(innerWidth<(guide?1000:1101)){lines.replaceChildren();return}
  const bounds=spread.getBoundingClientRect(),art=find(guide?'.drawing':'.trace').getBoundingClientRect()
  lines.innerHTML=all(guide?'.manual button':'.details dt').map((label,i)=>{
   const pos=label.getBoundingClientRect(),left=pos.left<art.left
   const x=(left?pos.right+12:pos.left-12)-bounds.left,y=pos.top+pos.height/2-bounds.top
   const part=guide?all('.point')[i].getBoundingClientRect():null
   const tx=guide?part.left+part.width/2:art.left+art.width*[.51,.955,.67][i]
   const ty=guide?part.top+part.height/2:art.top+art.height*[.042,.29,.64][i]
   const end=tx-bounds.left,ey=ty-bounds.top,corner=(left?art.left:art.right)-bounds.left
   return '<path data-line="'+i+'" d="M'+x+' '+y+' H'+corner+' L'+end+' '+ey+'"/>'+(guide?'':'<circle cx="'+end+'" cy="'+ey+'" r="5"/>')
  }).join('')
 }
 new ResizeObserver(annotate).observe(spread)
 addEventListener('resize',annotate)
 addEventListener('load',annotate)
 annotate()
}

const book=find('.book')
if(book){
 const lens=find('.lens')
 const caption=document.createElement('span')
 caption.className='part-name'
 caption.setAttribute('aria-live','polite')
 lens.after(caption)
 function mark(){
  caption.textContent=all('.manual button')[Number(book.dataset.active)].firstChild.textContent+' detail'
  all('[data-line]').forEach(line=>line.classList.toggle('selected',line.dataset.line===book.dataset.active))
 }
 all('[data-feature]').forEach(control=>{
  control.querySelector('span')?.setAttribute('aria-hidden','true')
  const id=control.dataset.feature
  control.addEventListener('click',mark)
  const related=all('[data-feature="'+id+'"]')
  for(const type of ['pointerenter','focus','pointerleave','blur']){
   control.addEventListener(type,()=>related.forEach(el=>el.classList.toggle('linked',type==='pointerenter'||type==='focus')))
  }
 })
 new MutationObserver(mark).observe(find('.leaders'),{childList:true})
 mark()
}
