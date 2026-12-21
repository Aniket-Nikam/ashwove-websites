import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'

const entries=[
 ['ducati','Panigale V4','Supersport','ROY','Lighting'],
 ['kawasaki','Z250 / Z300','Naked','Ulfangz','Graphite study'],
 ['honda','CB450','Café racer','dqpb1969','Bronze study']
]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let selectedPose=0
let night=false
function release(root){
 const assets=new Set()
 root.traverse(o=>{
   if(!o.isMesh)return
   assets.add(o.geometry)
   for(const m of [o.material].flat()){
     assets.add(m)
     Object.values(m).forEach(v=>{if(v?.isTexture) assets.add(v)})
   }
 })
 assets.forEach(o=>{o.dispose();o.source?.data?.close?.()})
}

export function gallery(main,slug){
 const index=Math.max(0,entries.findIndex(([key])=>key===slug))
 const [key,title,type,artist,finish]=entries[index]
 const path=i=>'#showroom/'+entries[(i+entries.length)%entries.length][0]
 main.innerHTML=`<section class="hall">
   <div class="heading"><div>${key}</div><h1 tabindex="-1">${title}</h1></div>
   <div class="stage"><canvas tabindex="0" aria-label="${title} 3D model. Drag or use the arrow keys to orbit. Use plus and minus to zoom."></canvas>
   <div class="progress" role="status">Loading ${title}…</div></div>
   <a class="step back" aria-label="Previous motorcycle" href="${path(index-1)}">‹</a>
   <a class="step next" aria-label="Next motorcycle" href="${path(index+1)}">›</a>
   <div class="desk">
   <span class="edition">0${index+1} <span>/ 03</span> &nbsp; ${type}</span>
   <div class="poses">${['Full view','Profile','Front','Cockpit'].map((p,i)=>`<button data-pose="${i}" aria-pressed="${!i}">${p}</button>`).join('')}</div>
   <div class="tools"><button aria-label="Zoom out" data-zoom="1.2">−</button><button aria-label="Zoom in" data-zoom=".83">+</button><button title="Auto rotate" aria-label="Auto rotate" aria-pressed="false" id="spin">360°</button></div>
   </div>
   <div class="lineup">${entries.map(([id,name],i)=>`<a href="${path(i)}" ${i===index?'aria-current="true"':''}><span>${id}</span><b>${name}</b></a>`).join('')}</div>
   <div class="byline"><a href="credits.txt">${finish} by Stillstand · Model by ${artist} · CC BY 4.0</a><span>Drag to orbit</span><a href="#collection">Photo collection ↗</a></div>
 </section>`
 const q=s=>main.querySelector(s)
 const canvas=q('canvas'),info=q('.progress'),stage=q('.stage')
 const spin=q('#spin')
 const light=document.querySelector('#light')
 const showLight=()=>{
   light.setAttribute('aria-pressed',String(night))
   light.textContent=night?'☾  Rim light':'☼  Studio light'
   q('.hall').classList.toggle('night',night)
 }
 showLight()
 main.querySelectorAll('.desk button').forEach(b=>b.disabled=true)
 light.disabled=true
 let stopped=false,renderer,controls,frame,observer,transition,ready=false
 const scene=new T.Scene()
 const camera=new T.PerspectiveCamera(31,1,.015,60)
 const fail=()=>{
   if(stopped)return
   ready=false
   info.hidden=false
   info.innerHTML='3D view unavailable. <a href="#collection">Browse photos</a> · <button>Retry</button>'
   info.querySelector('button').onclick=()=>location.reload()
 }
 function close(){
   stopped=true
   light.onclick=null
   cancelAnimationFrame(frame)
   observer?.disconnect()
   controls?.dispose()
   release(scene)
   scene.environment?.dispose()
   renderer?.dispose()
   renderer?.forceContextLoss()
 }
 async function setup(){
   renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
   renderer.toneMapping=T.ACESFilmicToneMapping
   renderer.toneMappingExposure=1.05
   renderer.shadowMap.enabled=true
   renderer.shadowMap.type=T.PCFShadowMap
   renderer.shadowMap.autoUpdate=false
   controls=new OrbitControls(camera,canvas)
   controls.enablePan=false
   controls.minDistance=.52
   controls.maxDistance=12
   controls.maxPolarAngle=Math.PI*.5
   controls.minPolarAngle=.11
   controls.autoRotateSpeed=1.8
   controls.enableZoom=false
   canvas.addEventListener('webglcontextlost',fail)
   const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
   const hdr=new HDRLoader().loadAsync('studio.hdr').then(tex=>{
     if(stopped)return tex.dispose()
     tex.mapping=T.EquirectangularReflectionMapping
     scene.environment=tex
     scene.environmentIntensity=.85
   }).catch(()=>{scene.add(new T.HemisphereLight(0xffffff,0x998877,1.7))})
   const {scene:model}=await loader.loadAsync(key+'.glb')
   await hdr
   if(stopped){release(model);return}
   const box=new T.Box3().setFromObject(model,true)
   const dims=box.getSize(new T.Vector3())
   const k=2.35/Math.max(dims.x,dims.z)
   const mount=new T.Group()
   mount.add(model)
   mount.scale.setScalar(k)
   model.position.sub(box.getCenter(new T.Vector3()))
   mount.position.y=dims.y*k/2
   mount.rotation.y=(dims.z>dims.x?Math.PI/2:0)+(index===0?Math.PI:0)
   scene.add(mount)
   model.traverse(o=>{
     if(!o.isMesh)return
     o.castShadow=true
     o.receiveShadow=true
   })
   const floor=new T.Mesh(new T.PlaneGeometry(50,50),new T.ShadowMaterial({opacity:.65}))
   floor.rotation.x=-Math.PI/2
   floor.receiveShadow=true
   scene.add(floor)
   // Anchor the display to the contact plane even in flat environment light.
   const shade=document.createElement('canvas')
   shade.width=shade.height=128
   const ctx=shade.getContext('2d')
   const grad=ctx.createRadialGradient(64,64,0,64,64,64)
   grad.addColorStop(0,'#000c')
   grad.addColorStop(.56,'#0008')
   grad.addColorStop(1,'#0000')
   ctx.fillStyle=grad
   ctx.fillRect(0,0,128,128)
   const contact=new T.Mesh(new T.PlaneGeometry(2.94,1.1),new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),depthWrite:false,transparent:true}))
   contact.rotation.x=-Math.PI/2
   contact.position.y=.001
   scene.add(contact)
   const sun=new T.DirectionalLight(0xfff2e4,2)
   sun.position.set(1,7,1)
   sun.castShadow=true
   Object.assign(sun.shadow.camera,{left:-2,right:2,bottom:-2,top:2,near:.1,far:14})
   sun.shadow.mapSize.set(1536,1536)
   sun.shadow.normalBias=.003
   sun.shadow.radius=9
   scene.add(sun)
   const rim=new T.DirectionalLight(0xd5e5ff,3)
   rim.position.set(-2,3,-4)
   scene.add(rim)
   function lighting(){
     showLight()
     scene.environmentIntensity=night?.18:.85
     scene.environmentRotation.y=night?2:0
     sun.intensity=night?.25:2
     rim.intensity=night?7:3
     rim.color.set(night?0xffc07e:0xd5e5ff)
     render()
   }
   light.onclick=()=>{night=!night;lighting()}
   renderer.shadowMap.needsUpdate=true
   const center=mount.position.y
   let distance
   function resize(){
     const {clientWidth:w,clientHeight:h}=stage
     if(!w||!h)return
     renderer.setSize(w,h,false)
     camera.aspect=w/h
     distance=Math.max((center*2+.57)/.555,2.78/(.555*camera.aspect))
     camera.updateProjectionMatrix()
     pose(selectedPose,true)
   }
   function render(){
     if(stopped||!ready)return
     renderer.render(scene,camera)
   }
   function halt(){
     selectedPose=0
     controls.autoRotate=false
     spin.setAttribute('aria-pressed','false')
     transition=null
     cancelAnimationFrame(frame)
     main.querySelectorAll('[data-pose]').forEach(b=>b.setAttribute('aria-pressed','false'))
   }
   function update(time){
     if(!ready||stopped)return
     if(transition){
       const {from,to,origin,target,start}=transition
       const p=Math.min(1,(time-start)/850)
       const t=p*p*(3-2*p)
       const s=new T.Spherical(T.MathUtils.lerp(from.radius,to.radius,t),T.MathUtils.lerp(from.phi,to.phi,t),T.MathUtils.lerp(from.theta,to.theta,t))
       controls.target.lerpVectors(origin,target,t)
       camera.position.setFromSpherical(s).add(controls.target)
       if(p===1)transition=null
     }
     controls.update()
     if(transition||controls.autoRotate)frame=requestAnimationFrame(update)
   }
   function pose(i,instant=false){
     halt()
     selectedPose=i
     const [angle,height,range]=[[.43,.155,distance],[0,.04,distance],[Math.PI/2,.12,Math.max((center*2+.72)/.555,2.35/camera.aspect)],[-Math.PI/2,.65,Math.max(1.32,1.6/camera.aspect)]][i]
     const target=i===3?new T.Vector3(.37,center*1.55,0):new T.Vector3(0,center-.06,0)
     const from=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
     const to=new T.Spherical(range,Math.PI/2-height,from.theta+Math.atan2(Math.sin(angle-from.theta),Math.cos(angle-from.theta)))
     q('[data-pose="'+i+'"]').setAttribute('aria-pressed','true')
     if(instant||reduced.matches){
       controls.target.copy(target)
       camera.position.setFromSpherical(to).add(target)
       controls.update()
       render()
     }else{
       transition={from,to,origin:controls.target.clone(),target,start:performance.now()}
       frame=requestAnimationFrame(update)
     }
   }
   function zoom(factor){
     halt()
     camera.position.sub(controls.target).multiplyScalar(factor).add(controls.target)
     controls.update()
   }
   main.querySelectorAll('[data-pose]').forEach(b=>b.onclick=()=>pose(+b.dataset.pose))
   main.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>zoom(+b.dataset.zoom))
   spin.onclick=()=>{
     const enabled=!controls.autoRotate
     halt()
     controls.autoRotate=enabled
     spin.setAttribute('aria-pressed',String(enabled))
     if(enabled)frame=requestAnimationFrame(update)
   }
   canvas.onkeydown=e=>{
     if(e.key==='+'||e.key==='=')return zoom(.83)
     if(e.key==='-')return zoom(1.2)
     if(e.key==='Home')return pose(0)
     if(!e.key.startsWith('Arrow'))return
     e.preventDefault()
     halt()
     const pos=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
     if(e.key==='ArrowLeft'||e.key==='ArrowRight')pos.theta+=e.key==='ArrowLeft'?-.18:.18
     else pos.phi+=e.key==='ArrowUp'?-.12:.12
     camera.position.setFromSpherical(pos).add(controls.target)
     controls.update()
   }
   controls.addEventListener('start',halt)
   controls.addEventListener('change',render)
   lighting()
   ready=true
   resize()
   observer=new ResizeObserver(resize)
   observer.observe(stage)
   info.hidden=true
   light.disabled=false
   main.querySelectorAll('.desk button').forEach(b=>b.disabled=false)
   canvas.dataset.ready=key
 }
 setup().catch(e=>{console.error(e);fail()})
 return close
}
