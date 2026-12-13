const find=s=>document.querySelector(s)
const all=s=>Array.from(document.querySelectorAll(s))
const still=matchMedia('(prefers-reduced-motion: reduce)')
function mountPage(){
 const lifecycle=new AbortController(),signal=lifecycle.signal
 let resize,mutations
 const box=find('.unbox'),deskSection=find('#listen:not([hidden])')
 const fan=all('.samples,.leaf')
 const trace=find('.trace')
 // Track one piece of hardware from the fitted tray into the printed drawing.
 const lift=find('.lift'),skin=find('.skin')
 const header=find('header'),needle=document.createElement('span')
 needle.className='cue'
 needle.setAttribute('aria-hidden','true')
 header.append(needle)
 let lastPosition=''
 function placeNeedle(){
  const active=find('header [aria-current]')
  if(!active)return
  const rect=active.getBoundingClientRect()
  const x=rect.left+rect.width/2
  if(lastPosition!==x){needle.style.left=x+'px';lastPosition=x}
 }
 function transferPlayer(){
  const end=trace.getBoundingClientRect()
  const h=innerHeight
  const allowed=!still.matches&&innerWidth>1100&&h>=660&&innerWidth/h<2.1
  const bottom=box.getBoundingClientRect().bottom
  const progress=allowed?clamp((h-bottom)/Math.max(1,end.top+h*.38-bottom)):1
  const moving=progress>0&&progress<1
  lift.style.visibility=moving||allowed&&progress===1?'hidden':''
  skin.style.visibility=allowed&&progress===0?'hidden':''
  if(moving){
   const start=lift.getBoundingClientRect()
   const m=new DOMMatrix(getComputedStyle(lift).transform)
   const angle=Math.atan2(m.b,m.a)*180/Math.PI
   const width=lift.offsetWidth*Math.hypot(m.a,m.b)
   const t=progress*progress*(3-2*progress)
   const x=(start.left+start.width/2-end.left-end.width/2)*Math.pow(1-progress,2.6)
   const y=(start.top+start.height/2-end.top-end.height/2)*(1-t)
   skin.style.transform='translate('+x+'px,'+y+'px) rotate('+(angle*(1-t))+'deg) scale('+(1+(width/end.width-1)*(1-t))+')'
  }else skin.style.transform=''
  const scan=still.matches?1:clamp(((allowed ? .62 : .88)*h-end.top)/Math.min(h*.38,end.height*.78))
  trace.style.setProperty('--scan',scan)
  trace.style.setProperty('--ink',moving||allowed&&progress===0?0:1)
  trace.closest('.leaf').style.setProperty('--lines',clamp((scan-.53)*2.2))
 }
 function setActive(){
  window.deck?.refresh()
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
  if(trace)transferPlayer()
  if(deskSection&&!still.matches){
   const top=deskSection.getBoundingClientRect().top
   deskSection.style.setProperty("--deal",clamp((top-innerHeight*.12)/(innerHeight*.78)))
  }
  setActive()
  placeNeedle()
 }
 let queued=false
 addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;if(!signal.aborted)paint()})}},{passive:true,signal})
 addEventListener('resize',paint,{signal})
 addEventListener('pageshow',paint,{signal})
 still.addEventListener('change',paint,{signal})
 paint()
 function selectFeature(i){
  const lens=find('.lens')
  const [zoom,x,y]=[[1.36,49,47],[2.45,52,5],[5.2,94.4,32],[2.7,80,92]][i]
  lens.firstElementChild.style.transform='scale('+zoom+') translate(-'+x+'%,-'+y+'%)'
  all('[data-feature]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.feature)===i))
  find('.book').dataset.active=i
  lens.setAttribute('aria-label',all('.point')[i].getAttribute('aria-label')+' detail')
 }
 all('[data-feature]').forEach(el=>el.onclick=()=>{
  selectFeature(+el.dataset.feature)
  const rect=find('.lens').getBoundingClientRect()
  const drawing=find('.drawing').getBoundingClientRect()
  const safeTop=header.offsetHeight+26
  if(drawing.top<safeTop||rect.bottom>innerHeight-10){
   const fits=rect.bottom-drawing.top<=innerHeight-safeTop-10
   const shift=fits?drawing.top-safeTop:rect.bottom-innerHeight+10
   scrollBy({top:shift,behavior:still.matches?'instant':'smooth'})
  }})
 if(find('.lens'))selectFeature(0)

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
    const end=tx-bounds.left,ey=ty-bounds.top
    const corner=(left?art.left:art.right)-bounds.left+(guide?(left?-22:22):0)
    // Keep paths clear of the printed badge, reels and volume scale.
    const bend=guide&&i===0
     ?' L'+(corner+36)+' '+(ey+art.height*.104)+' H'+(end-art.width*.075)+' L'+end+' '+ey
     :guide&&i!==2?' L'+(corner+(left?1:-1)*Math.min(64,Math.abs(y-ey)))+' '+ey+' H'+end:' L'+end+' '+ey
    return '<path pathLength="1" data-line="'+i+'" d="M'+x+' '+y+' H'+corner+bend+'"/>'+(guide?'':'<circle cx="'+end+'" cy="'+ey+'" r="5"/>')
   }).join('')
  }
  resize=new ResizeObserver(annotate)
  resize.observe(spread)
  addEventListener('resize',annotate,{signal})
  addEventListener('load',annotate,{signal})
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
    control.addEventListener(type,event=>{
     if(event.pointerType==='touch')return
     const linked=related.some(el=>el.matches(':focus-visible')||matchMedia('(hover:hover)').matches&&el.matches(':hover'))
     for(const el of [...related,find('[data-line="'+id+'"]')])el?.classList.toggle('linked',linked)
    })
   }
  })
  mutations=new MutationObserver(mark)
  mutations.observe(find('.leaders'),{childList:true})
  mark()
 }
 return {paint,dispose(){
  lifecycle.abort()
  resize?.disconnect()
  mutations?.disconnect()
  needle.remove()
 }}
}

// Native document navigation only. Keep each page inside its own clip,
// including the oversized cover, header and the restored listening desk.
addEventListener('pagereveal',event=>{
 const transition=event.viewTransition
 if(!transition)return
 // A second navigation or a motion preference can cancel capture.
 transition.ready.catch(()=>{})
 if(still.matches){transition.skipTransition();return}
 const route=window.navigation?.activation
 document.documentElement.classList.toggle('rewind',route?.navigationType==='traverse'&&route.entry.index<route.from?.index)
 const tape=new URLSearchParams(location.search).get('tape')
 if(location.hash==='#listen'&&route?.navigationType!=='traverse'){
  find('#listen')?.scrollIntoView({behavior:'instant'})
  if(/^[0-3]$/.test(tape))window.arrivingTape=transition.finished
 }
 page.paint()
})

// Preserve the mounted desk, its audio graph and its controls. Only the pages
// either side of it change. Real hrefs still work on first load and without JS.
let page=mountPage()
const main=find('main')
const routeKey=url=>url.pathname.replace(/index\.html$/,'')
let current=new URL(location.href), sequence=0, transition, pending
let entry=history.state?.frequency??0
const positions=new Map()
history.replaceState({...history.state,frequency:entry},'')
history.scrollRestoration='manual'
function remember(){
 positions.set(entry,scrollY)
}
addEventListener('scroll',remember,{passive:true})
function showDestination(url,restore,local){
 const behavior=local&&!still.matches?'smooth':'instant'
 const target=document.getElementById(url.hash.slice(1))||main
 if(restore!==undefined)scrollTo({top:restore,behavior:'instant'})
 else if(target===main||target===document.body)scrollTo({top:0,behavior})
 else target.scrollIntoView({behavior})
 const focus=target===document.body?main:target
 focus.tabIndex=-1
 focus.focus({preventScroll:true})
 page.paint()
 window.deck?.refresh()
}
function replacePrint(next){
 const incoming=next.querySelector('main')
 const desk=find('#listen')
 page.dispose()
 for(const child of [...main.children])if(!child.matches('#listen,.music'))child.remove()
 for(const child of [...incoming.children]){
  if(desk&&child.matches('#listen,.music'))continue
  main.insertBefore(child,desk)
 }
 const design=next.body.classList.contains('design')
 for(const el of all('#listen,.music'))el.hidden=design
 document.body.className=next.body.className
 document.title=next.title
 for(const meta of next.querySelectorAll('meta[property],meta[name="description"],meta[name^="twitter:"]')){
  const key=meta.hasAttribute('property')?'property':'name'
  find('meta['+key+'="'+meta.getAttribute(key)+'"]')?.setAttribute('content',meta.content)
 }
 find('footer').replaceWith(next.querySelector('footer'))
 find('header .listen').href=next.querySelector('header .listen').getAttribute('href')
 find('header [aria-current]')?.removeAttribute('aria-current')
 find(design?'nav a[href="design.html"]':find('.unbox')?'header .logo':'nav a').setAttribute('aria-current','page')
 page=mountPage()
}
let initializing
function ensureDeck(){
 if(!find('#listen')||window.deck)return
 if(!initializing)initializing=new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.dataset.dynamic='true'
  script.src='table.js'
  script.onload=resolve
  script.onerror=reject
  document.body.append(script)
 })
 return initializing
}
async function navigate(url,backEntry,choose=false){
 const id=++sequence
 pending?.abort()
 transition?.skipTransition()
 const request=pending=new AbortController()
 const traverse=backEntry!==undefined
 const restored=traverse?positions.get(backEntry):undefined
 const cross=routeKey(current)!==routeKey(url)
 let next
 try{
  if(cross){
   const response=await fetch(url.pathname,{signal:request.signal})
   if(!response.ok)throw new Error('Page unavailable')
   next=new DOMParser().parseFromString(await response.text(),'text/html')
   if(!next.querySelector('main')||!next.querySelector('footer'))throw new Error('Incomplete page')
   const image=next.querySelector('.lift img,.drawing img,.cover img')
   if(image){
    const preload=new Image()
    preload.src=image.getAttribute('src')
    await preload.decode().catch(()=>{})
   }
  }
  if(sequence!==id)return
  const reverse=traverse&&backEntry<entry
  document.documentElement.classList.toggle('rewind',reverse)
  const swap=()=>{
   if(id!==sequence)return
   remember()
   if(traverse)entry=backEntry
   else if(current.href!==url.href)history.pushState({frequency:++entry},'',url)
   current=url
   if(next)replacePrint(next)
   showDestination(url,restored,!cross&&!traverse)
  }
  if(cross&&document.startViewTransition&&!still.matches){
   transition=document.startViewTransition(swap)
   transition.ready.catch(()=>{})
   await transition.finished
   if(sequence===id)transition=null
  }else swap()
  if(sequence!==id)return
  await ensureDeck()
  if(sequence===id&&choose)await window.deck?.choose(url.searchParams.get('tape'),()=>sequence===id)
 }catch(error){
  if(id===sequence){
   if(location.href===url.href)location.reload()
   else location.assign(url.href)
  }
 }
}
document.addEventListener('click',event=>{
 const link=event.target.closest('a[href]')
 if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.target||link.hasAttribute('download'))return
 const url=new URL(link.href)
 if(url.origin!==location.origin||!['/','/index.html','/design.html','/player.html'].includes(url.pathname))return
 if(url.hash&&!['#top','#main','#inside','#listen'].includes(url.hash))return
 event.preventDefault()
 navigate(url,undefined,link.matches('.edition'))
})
addEventListener('popstate',event=>{
 const url=new URL(location.href)
 if(event.state?.frequency===undefined){
  history.replaceState({frequency:entry+1},'')
 }
 navigate(url,history.state.frequency)
})
