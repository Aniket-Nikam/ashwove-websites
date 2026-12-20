import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {apartment} from './model.js'

const V=T.Vector3,mix=T.MathUtils.lerp,S=(a,b,t)=>T.MathUtils.smoothstep(t,a,b)
export async function scene(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 const world=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.025,90)
 const env=new RoomEnvironment(),pm=new T.PMREMGenerator(renderer)
 world.environment=pm.fromScene(env,.04).texture
 env.dispose();pm.dispose()
 const {room,lamp,shell,windowMat,glow}=await apartment(world)
 const uniforms={dusk:{value:0},at:{value:lamp.position}}
 // Local indirect approximation on the receiving surfaces, with a soft slit projection.
 for(const item of room.children){
 const m=item.material
 if(!m.isMeshStandardMaterial||m.transparent)continue
 m.onBeforeCompile=shader=>{
 Object.assign(shader.uniforms,uniforms)
 shader.vertexShader='varying vec3 wp;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nwp=(modelMatrix*vec4(transformed,1.)).xyz;')
 shader.fragmentShader='varying vec3 wp; uniform float dusk; uniform vec3 at;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 v=wp-at;
 float radial=length(v.xz);
 float edge=min(abs(wp.z+2.49),abs(wp.x+2.92));
 float foot=mix(.48,1.,smoothstep(0.,.36,wp.y+edge));
 float reach=exp(-radial*radial*1.45);
 outgoingLight*=foot*mix(1.,.29+reach*.72,dusk);
 if(wp.z< -2.47&&wp.z> -2.6&&at.x>0.){
   float h=v.y+.38-.24*v.x-.26*v.x*v.x;
   float spill=exp(-2.1*v.x*v.x-5.*h*h);
   float slit=exp(-2.9*v.x*v.x-92.*h*h);
   outgoingLight+=diffuseColor.rgb*vec3(1.,.39,.091)*(.19*spill+.34*slit)*(.46+dusk);
 }
 // Two softened highlights under the water glasses on the tabletop.
 if(abs(wp.y-.773)<.004&&at.x>0.){
 vec2 local=mat2(.831,.556,-.556,.831)*v.xz;
 vec2 offset=local-sign(local.x)*vec2(.453,.171);
 float ring=length(offset*vec2(1.,1.4));
 outgoingLight+=vec3(1.,.57,.2)*.3*exp(-22000.*pow(abs(ring-.071),2.))*smoothstep(-.06,.08,offset.x);
 }
 outgoingLight+=diffuseColor.rgb*vec3(1.,.42,.13)*.09*reach*exp(-abs(v.y+.9)*2.);
 #include <opaque_fragment>`)
 }
 }
 // Frosted glass with a distant, softly lit town silhouette at blue hour.
 windowMat.onBeforeCompile=shader=>{
 shader.uniforms.dusk=uniforms.dusk
 shader.vertexShader='varying vec3 wp;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nwp=(modelMatrix*vec4(transformed,1.)).xyz;')
 shader.fragmentShader='uniform float dusk;varying vec3 wp;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 a=vec2(wp.z,wp.y);
 float id=floor(a.x*3.5);
 float h=.94+.55*fract(sin(id*63.3)*448.12);
 vec2 cell=fract(a*vec2(18.,8.))-.5;
 float lamp=(1.-smoothstep(.0,.22,length(cell*vec2(1.,.7))))*step(.82,fract(sin(dot(floor(a*vec2(18.,8.)),vec2(53.,4.)))*82.));
 vec3 city=mix(vec3(.012,.023,.041)+lamp*vec3(1.65,.7,.21),vec3(.053,.15,.315)*(.6+.5*cos(a.y*2.8-4.)),smoothstep(h-.025,h+.025,a.y));
 outgoingLight=mix(vec3(1.3,1.23,1.1),city,dusk);
 #include <opaque_fragment>`)
 }
 const ground=new T.Mesh(new T.PlaneGeometry(90,90),new T.ShadowMaterial({opacity:.19}))
 ground.rotation.x=-Math.PI/2;ground.position.y=-.29;ground.receiveShadow=true
 const sky=new T.HemisphereLight(0xfff4df,0xead1b0,1)
 const sun=new T.DirectionalLight(0xffe5c1,3)
 sun.position.set(-7,6,3)
 const spot=new T.SpotLight(0xffb455,5,5,.96,.92,2)
 const bounce=new T.PointLight(0xffa447,.95,2.45,2)
 world.add(ground,sky,sun,spot,bounce,spot.target)
 for(const l of [sun,spot]){
 l.castShadow=true
 const size=innerWidth<650?1024:l===sun?2048:1024
 l.shadow.mapSize.set(size,size);l.shadow.normalBias=.009;l.shadow.bias=-.0002;l.shadow.radius=3
 }
 Object.assign(sun.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:.1,far:24})
 sun.shadow.camera.updateProjectionMatrix()
 spot.shadow.camera.near=.045
 const day=new T.Color(0xfffbed),blue=new T.Color(0x285884)
 const warm=new T.Color(0xf3ba69),bronze=new T.Color(0x855137)
 let reading,lastW,lastH,lastD
 function draw(t,r,d,f){
 const W=innerWidth,H=innerHeight,aspect=W/H,narrow=aspect<.91
 const density=Math.min(devicePixelRatio,narrow?1.5:1.15,Math.sqrt(2150000/(W*H)))
 if(W!==lastW||H!==lastH||density!==lastD){
 renderer.setPixelRatio(density);renderer.setSize(W,H,false);camera.aspect=aspect;lastW=W;lastH=H;lastD=density
 }
 if(reading!==r){
 reading=r
 lamp.position.set(...(r?[-1.46,1.76,1.18]:[1.14,1.76,-.92]))
 spot.position.copy(lamp.position);spot.position.y-=.124
 spot.target.position.copy(spot.position);spot.target.position.y=0
 bounce.position.copy(lamp.position);bounce.position.y-=.18
 renderer.shadowMap.needsUpdate=true
 }
 uniforms.dusk.value=d
 const close=S(.05,.44,t)
 const q=S(.04,.4,t)
 const night=d
 sky.intensity=mix(.96,.08,night)
 sky.color.set(0xfff6e8).lerp(blue,night)
 sun.intensity=mix(4.4,.35,night)
 sun.color.set(0xffe3bb).lerp(blue,night)
 world.environmentIntensity=mix(.38,.047,night)
 spot.intensity=mix(3.6,4.9,night)
 bounce.intensity=mix(.54,.77,night)
 shell.color.copy(warm).lerp(bronze,f)
 shell.roughness=mix(.32,.42,f)
 windowMat.color.copy(day).multiplyScalar(2.1).lerp(blue,night)
 renderer.toneMappingExposure=mix(1.12,.99,night)
 ground.material.opacity=.165*(1-close)
 const initial=new V(10.4,10.25,11.7),origin=new V(0,1.1,0)
 const startFov=T.MathUtils.radToDeg(2*Math.atan(Math.max(4.09,(narrow?4.41:5.32)/aspect)/initial.distanceTo(origin)))
 // Target and radius travel on separate curves to avoid clipping through a wall.
 const points=r?[
 [0,0,1.1,0,.727,.53,initial.distanceTo(origin),startFov],
 [.21,-.64,1.1,.52,1,.39,6.3,43],
 [.42,-1.49,1.2,1.04,1.14,.11,2.85,43],
 [.6,-1.53,.84,1.14,.68,.43,1.54,48],
 [.81,-1.5,1.53,1.12,1.18,-.035,1.62,44],
 [1,-1.49,1.76,1.17,1.65,-.21,1.32,37]]:
 [[0,0,1.1,0,.727,.53,initial.distanceTo(origin),startFov],
 [.21,.54,1.14,-.52,.45,.42,6.9,42],
 [.42,1.12,1.23,-.88,.37,.088,3.14,40],
 [.57,1.1,.91,-.86,.38,.355,1.89,44],
 [.71,1.06,1.28,-.94,.98,.08,2.36,42],
 [.81,1.13,1.51,-.91,1.18,-.044,1.94,41],
 [1,1.13,1.76,-.92,.53,-.072,1.34,36]]
 const i=Math.max(0,points.findLastIndex(p=>p[0]<t)),a=points[i],b=points[i+1],u=(t-a[0])/(b[0]-a[0])
 const sample=k=>{
 const prev=points[i-1]||a,next=points[i+2]||b
 const x=a[k],y=b[k],m=(y-prev[k])*.46,n=(next[k]-x)*.46
 return x+(m+u*(3*(y-x)-2*m-n+u*(2*(x-y)+m+n)))*u
 }
 const target=new V(sample(1),sample(2),sample(3))
 const dist=sample(6),yaw=sample(4),elev=sample(5)
 camera.position.setFromSphericalCoords(dist,Math.PI/2-elev,yaw).add(target)
 camera.fov=Math.min(86,sample(7)+q*Math.max(0,1-aspect)*32)
 camera.updateProjectionMatrix();camera.lookAt(target)
 renderer.render(world,camera)
 const project=(...p)=>{const v=new V(...p).project(camera);return [(1+v.x)*W/2,(1-v.y)*H/2]}
 return {chair:project(-1.65,.65,1.03),table:project(1.46,.78,-.81),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
 }
 return draw
}
