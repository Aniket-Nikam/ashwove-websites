import {bikes,sources} from './bikes.js'
import credits from './credits.js'
const ratios={0:1.772,8:1,7:1.523,2:.5625,3:1.333,4:.796,17:1.165,18:1.103,19:1.238,20:1.333,21:1,28:.978}
const $=s=>document.querySelector(s), main=$('main')
const records=bikes.map(([id,img,make,name,market,year,category,trim,engine,cc,power,torque,seat,base,mass,basis,a,x,y,note,b,u,v,more,caveat])=>({id,img,make,name,market,year,category,trim,engine,cc,power,torque,seat,base,mass,basis,caveat,views:[['Full view',50,50,''],[a,x,y,note],[b,u,v,more]]}))
const hooks={
 grom:"A high handlebar above a wheelbase of just 1.2 metres",
 ninja:"Look inside the front rim for the paired brake discs",
 meteor:"Follow the drop from the tank to the rider’s seat",
 trident:"Compare its short fork travel with the Tiger’s longer stroke",
 tiger:"See how the tank fills the gap between screen and saddle",
 cl:"Start with the tall front wheel, then compare it with the Rebel",
 rebel:"Trace the dip from the fuel tank to the low saddle",
 mt:"Look between the fork legs for two front discs",
 interceptor:"Compare the level bench and raised bars with the Continental GT",
 hunter:"Look below the round headlamp for a compact front wheel",
 guerrilla:"Follow the underside of the tank to the single cylinder"
}
const get=id=>records.find(r=>r.id===id)
let saved=[],persistent=true,current=records[0],pair=[],mode
try{saved=JSON.parse(localStorage.stillstand||'[]').filter(get)}catch{persistent=false}
const mark=r=>saved.includes(r.id)
function count(){
 $('#saved').textContent='Saved ('+saved.length+')'
 $('#compare').href='#compare/'+(pair.includes(current)?pair.map(r=>r.id).join('/'):current.id+'/'+(current.id==='gt'?'grom':'gt'))
}
const save=r=>`<button data-save="${r.id}" aria-pressed="${mark(r)}">${mark(r)?'✓ Saved':'＋ Save'}</button>`
const edition=r=>[r.market,r.year||'Year unlisted',r.trim].join(' · ')
const title=r=>r.make+' '+r.name+' · '+edition(r)
const portrait=(r,small=false)=>`<img ${small?'loading="lazy"':''} src="${r.img}${small?'s':''}.webp" alt="${r.make} ${r.name}" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span hidden>Photograph unavailable</span>`
const source=r=>`<a class="source" href="${sources[r.id]}">Manufacturer ↗</a>${r.id==='grom'?` <a href="${sources.manual}">Manual ↗</a>`:''}`
function credit(r){
 const [url,by,lic]=credits[r.img]
 return `<small>Photo · <a href="${url}">${by}</a> / <a href="${lic}">CC ${lic.includes("publicdomain")?"0":lic.split('licenses/').pop().replace('/deed.en','').toUpperCase()}</a> · Resized & cropped</small>`
}
const rows=[['Engine','engine'],['Capacity','cc','cc'],['Power','power','kW'],['Torque','torque','Nm'],['Seat height','seat','mm'],['Wheelbase','base','mm'],['Mass','mass','kg'],['Basis','basis']]
function specs(list){
 return `<div class="specs">${rows.map(([label,k,unit])=>`<div class="row"><span>${label}</span>${list.map(r=>`<b>${r[k]??'Unlisted'} ${unit&&r[k]?unit:''}</b>`).join('')}</div>`).join('')}</div>`
}
function bike(r){
 current=r
 count()
 const next=records[(records.indexOf(r)+1)%records.length]
 const regional=records.find(t=>t!==r&&t.name===r.name)
 main.innerHTML=`<div class="crumb"><a href="#collection">← &nbsp; Collection</a><span>${r.category}</span><a href="#${next.id}">Next bike &nbsp; →</a></div>
 <article><section class="intro"><label>${r.make}</label><h1>${r.name.replace(' GT 650',' <br>GT 650')}</h1>
 <strong>${edition(r)}</strong><p>${r.id==="gt"||r.id==="uk"?"Start at the back wheel. Follow the line from the axle to the saddle, then look across the tank to the low bars.":r.engine+" · "+r.cc+" cc. "+hooks[r.id]+"."}</p>
 <div class="actions"><button class="primary" id="inspect">Inspect bike &nbsp; ↗</button>${save(r)}</div>
 <a class="under" href="${$('#compare').hash}">Compare bikes ⇄</a>
 ${regional?`<a class="under" href="#compare/${r.id}/${regional.id}">Compare markets</a>`:''}</section>
 <section class="lens"><div class="frame" style="--ratio:${ratios[r.img]}"><div class="mount">${portrait(r)}<button class="pin" aria-label="Inspect ${r.views[1][0]}" style="left:${r.views[1][1]}%;top:${r.views[1][2]}%">+</button></div></div>
 <div class="strip">${r.views.map(([name,x,y],i)=>`<button data-view="${i}" aria-pressed="${!i}"><i style="background-image:url(${r.img}s.webp);background-position:${x}% ${y}%;background-size:${i?'230%':'cover'}"></i>${name}</button>`).join('')}</div>
 <div role="status" id="caption">Fixed photograph · ${r.caveat}</div></section></article>
 <div class="facts">${[r.engine,r.cc+' cc',r.seat+' mm',r.base+' mm'].map((s,i)=>`<div><label>${['Powertrain','Displacement','Seat height','Wheelbase'][i]}</label><em>${s}</em></div>`).join('')}</div>
 <section class="details"><div><h2>Specifications</h2>${source(r)}<p>Checked 21 Dec 2026 · ${edition(r)}</p>${credit(r)}</div>${specs([r])}</section>`
}
function inspect(i){
 const [,x,y,note]=current.views[i]
 const frame=$('.frame'), photo=frame.querySelector('img')
 frame.classList.toggle('zoom',!!i)
 photo.style.transform=`translate(${i?Math.max(-47,Math.min(47,(50-x)*.95)):0}%,${i?Math.max(-47,Math.min(47,(50-y)*.95)):0}%) scale(${i?1.95:1})`
 photo.style.transformOrigin="center"
 $('#inspect').textContent=i?'Full view ↙':'Inspect bike ↗'
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.view===i)))
 $('#caption').textContent=photo.hidden?'Image unavailable. '+note:note||'Fixed photograph · '+current.caveat
 $('#caption').className=''
 if(i){void $('#caption').offsetWidth;$('#caption').className='reveal'}
 if(i&&innerWidth<850){if(!frame.dataset.return)frame.dataset.return=String(scrollY);frame.scrollIntoView({block:'start'})}
 if(!i&&frame.dataset.return){scrollTo(0,+frame.dataset.return);delete frame.dataset.return}
}
const filterStore={collection:{q:""},saved:{q:""}}
function collection(reset=false){
 if(reset)filterStore[mode]={q:""}
 let filters=filterStore[mode]
 const list=mode==='saved'?records.filter(mark):records
 main.innerHTML=`<h1>${mode==='saved'?'Saved bikes':'Collection'}</h1>
 <form><input aria-label="Search" placeholder="Search motorcycles" name="q">
 ${['market','make','category'].map(k=>`<select aria-label="${k}" name="${k}"><option value="">All ${k==="category"?"categories":k==="make"?"makes":"markets"}</option>${[...new Set(records.map(r=>r[k]))].map(v=>`<option>${v}</option>`).join('')}</select>`).join('')}<button type="button" id="reset">Reset</button></form>
 <p role="status"></p><section class="grid"></section>`
 const form=$('form')
 for(const k in filters)form.elements[k].value=filters[k]
 form.onsubmit=e=>e.preventDefault()
 form.oninput=()=>{
 filterStore[mode]=filters=Object.fromEntries(new FormData(form))
 const matches=list.filter(r=>Object.entries(filters).every(([k,v])=>k==='q'?title(r).toLowerCase().includes(v.trim().toLowerCase()):!v||v===r[k]))
 $('[role=status]').textContent=matches.length+' editions'+(!persistent?' · Saves last for this tab only':'')
 $('.grid').innerHTML=matches.map(r=>`<div><a id="card-${r.id}" href="#${r.id}"><div class="thumb">${portrait(r,true)}</div><label>${r.make} / ${r.category}</label><h2>${r.name}</h2>${edition(r)}</a>${save(r)}${credit(r)}</div>`).join('')||`<p>${!list.length?'Your shortlist is empty. <a href="#collection">Browse collection ↗</a>':'No matching motorcycles. Reset or try another market.'}</p>`
 }
 form.oninput()
}
function compare(a,b){
 pair=[a,b];current=a;count()
 const delta=(k,label)=>Math.abs(a[k]-b[k])+' mm '+label
 main.innerHTML=`<h2>Compare</h2><div class="duo sticky">${pair.map((r,i)=>`<div><a href="#${r.id}">${r.make} · ${r.name} ↗</a><small>${edition(r)}</small>
 <select aria-label="Replace bike ${i+1}" data-slot="${i}"><option value="" selected disabled>Replace bike…</option>${records.map(t=>`<option value="${t.id}" ${pair.includes(t)?'disabled':''}>${title(t)}</option>`).join('')}</select></div>`).join('')}</div>
 <div class="duo">${pair.map(r=>`<div><div class="thumb">${portrait(r)}</div><small>${r.caveat}</small></div>`).join('')}</div>
 <p>Independent photos at different scales. Each diagram shows wheelbase × seat height at the same scale.</p>
 <div class="duo">${pair.map(r=>`<div><svg viewBox="0 0 1700 950" aria-label="${r.base} mm wheelbase, ${r.seat} mm seat height" role="img"><path d="M0 890H1700" stroke="currentColor" stroke-width="7"/><path d="M100 890h${r.base}v-100M100 890V${890-r.seat}h240" stroke="#bd4422" stroke-width="18" fill="none"/><circle cx="100" cy="890" r="38"/><circle cx="${100+r.base}" cy="890" r="38"/></svg>${r.base} × ${r.seat} mm</div>`).join('')}</div>
 <p>Absolute difference · ${delta('base','wheelbase')} / ${delta('seat','seat height')}. Vertical marks show height only. Reach and fit are unknown.</p>
 ${a.name===b.name?"<p>These sheets may cover different model years. The figures alone cannot establish a market-specific change.</p>":""}
 <p>Mass definitions and fuel loads vary. Compare only like bases.</p>${specs(pair)}
 <div class="duo">${pair.map(r=>`<div>${source(r)}${credit(r)}</div>`).join('')}</div>`
}
const positions={}
let restoreSlot
history.scrollRestoration='manual'
let cleanGallery
async function route(){
 cleanGallery?.()
 cleanGallery=undefined
 main.querySelectorAll("img").forEach(img=>{if(!img.complete){img.onerror=null;img.removeAttribute("src")}})
 const [id,a,b,...rest]=(location.hash.slice(1)||'showroom').split('/')
 mode=id
 document.body.classList.toggle('exhibit',id==='showroom')
 if(id==='showroom'){
   main.innerHTML='<p role="status">Preparing the showroom…</p>'
   document.title='Stillstand · 3D Showroom'
   scrollTo(0,0)
   const key=location.hash
   try{
     const {gallery}=await import('./gallery.js')
     if(location.hash===key&&!cleanGallery)cleanGallery=gallery(main,a)
   }catch(error){
     console.error(error)
     if(location.hash===key)main.innerHTML='<p>Showroom unavailable. <a href="#collection">Explore the photo collection</a></p>'
   }
   return
 }
 if((id==='collection'||id==='saved')&&a===undefined)collection()
 else if(id==='compare'&&get(a)&&get(b)&&a!==b&&!rest.length)compare(get(a),get(b))
 else if(get(id)&&a===undefined)bike(get(id))
 else main.innerHTML='<h2>Edition unavailable</h2><a href="#collection">Choose another bike or market ↗</a>'

 document.title=(get(id)?title(get(id)):id)+' | Stillstand'
 const pos=positions[id]
 const el=(restoreSlot!==undefined&&document.querySelector(`[data-slot="${restoreSlot}"]`))||document.getElementById(pos?.id)||$('h1,h2')
 restoreSlot=undefined
 if(el.matches('h1,h2'))el.tabIndex=-1
 el.focus({preventScroll:true});scrollTo(0,pos?.y||0)
}
document.addEventListener('click',e=>{
 const t=e.target.closest('button,a')
 if(!t)return
 if(t.matches('a')&&['saved','collection'].includes(mode))positions[mode]={y:scrollY,id:t.id}
 if(t.dataset.save){
 const id=t.dataset.save
 saved=mark(get(id))?saved.filter(k=>k!==id):[...saved,id]
 try{localStorage.stillstand=JSON.stringify(saved)}catch{persistent=false}
 count()
 if(!persistent)main.insertAdjacentHTML("afterbegin","<p role=status>Storage unavailable. Saved for this tab only.</p>")
 if(mode==='saved'){collection();($('#reset')).focus({preventScroll:true})}
 else{t.outerHTML=save(get(id));$('[data-save="'+id+'"]').focus({preventScroll:true})}
 }else if(t.id==='reset'){collection(true);$('input').focus()}
 else if(t.dataset.view!==undefined)inspect(+t.dataset.view)
 else if(t.id==='inspect'||t.matches('.pin')){if(t.matches('.pin'))$('[data-view="1"]').focus({preventScroll:true});inspect($('.zoom')?0:1)}
})
document.onchange=e=>{
 if(e.target.dataset.slot!==undefined){
 restoreSlot=e.target.dataset.slot
 const ids=pair.map(r=>r.id);ids[e.target.dataset.slot]=e.target.value
 location.hash='compare/'+ids.join('/')
 }
}
document.onkeydown=e=>{if(e.key==='Escape'&&$('.zoom')){inspect(0);$('#inspect').focus({preventScroll:true})}}
window.onhashchange=route
count();route()
