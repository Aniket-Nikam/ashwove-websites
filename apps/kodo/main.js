import '@fontsource/anton/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import './style.css'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
const canvas=document.querySelector('canvas'),scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.02,50),v=T.Vector3
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
renderer.toneMapping=T.ACESFilmicToneMapping
const [hdr,{scene:bike}]=await Promise.all([new HDRLoader().loadAsync('/studio.hdr'),new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/bike.glb')])
hdr.mapping=T.EquirectangularReflectionMapping
scene.environment=hdr
scene.environmentIntensity=1.6
scene.add(bike)
const part=k=>bike.getObjectByName(k)
console.log(bike.children.map(o=>o.name).join(','))
const key=new T.DirectionalLight(0xfff2df,3),rim=new T.DirectionalLight(0xd4eaff,5)
key.position.set(3,5,-2);rim.position.set(-4,2,2);scene.add(key,rim)
const paint=new T.MeshStandardMaterial({color:0xe53b11,metalness:.42,roughness:.24})
part('paint').traverse(o=>{if(o.isMesh)o.material=paint})
function shade(z,w,d,alpha){
const c=document.createElement('canvas');c.width=c.height=128
const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'black');g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
const s=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,opacity:alpha,depthWrite:false}));s.rotation.x=-Math.PI/2;s.position.set(0,-.789,z);scene.add(s)}
shade(0,2,4.6,.94);shade(1.01,.6,1,1);shade(-1.055,.6,1,1)
import {kit} from './assembly'
const parts=kit(scene)
bike.traverse(o=>{if(o.isMesh){
let m=o.material
if(m.name==='SoftBlack'||m.name==='Glossy_Black'){m.color.set(0x474849);m.map=null;m.metalness=.67;m.roughness=.37}
if(m.name==='Chrome'){m.metalness=.82;m.roughness=.26}
if(m.name==='Front_Lamp'){m.transparent=true;m.opacity=.6;m.side=T.DoubleSide}
}})
for(const k of ['fin','ring','fork'])part(k).traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.set(0x999997)}})
const lensZ=part('lens').position.z,ringZ=part('ring').position.z
let view=location.search.slice(1),open=0,t=0
document.body.className=view
pin.onclick=()=>open=1-open
function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}
onresize=resize;resize()
function tick(){
t+=(open-t)*.24
title.style.opacity=1-t;let a=view==='stock'?0:view==='red'?1.05:.48
let r=Math.max(4.95,6.25/cam.aspect)
cam.position.lerpVectors(new v(Math.cos(a)*r,r*.095,-Math.sin(a)*r),new v(1.68,.27,-.65).multiplyScalar(Math.max(1,1.15/cam.aspect)).add(new v(0,.51,-1.13)),t)
cam.lookAt(0,.11+t*.4,-1.13*t)
part('lens').position.z=lensZ-.68*t;parts.cup.position.z=-.745-.28*t;parts.bulb.position.z=-.784-.15*t;parts.seal.position.z=-.807-.54*t
part('ring').position.z=ringZ-.43*t
renderer.render(scene,cam)
let p=new v(-.036,.527,-.85-.68*t).project(cam)
pin.style.left=(1+p.x)*50+'%';pin.style.top=(1-p.y)*50+'%'
document.body.dataset.ready='yes'
requestAnimationFrame(tick)}
tick()


