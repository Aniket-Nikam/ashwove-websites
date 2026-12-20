import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { deinterleaveGeometry, mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import fragmentShader from './surface.glsl?raw'

export async function scene(canvas:HTMLCanvasElement,lite:boolean){
 const renderer=new T.WebGLRenderer({canvas,antialias:!lite,alpha:false})
 renderer.setClearColor(0x968471)
 const world=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.006,18)
 const loader=new T.TextureLoader()
 const [asset,grain,studio,lightMapA]=await Promise.all([new GLTFLoader().loadAsync('/study.glb'),...(['grain','studio','light'] as const).map(n=>loader.loadAsync('/'+n+(lite?'-lite':'')+'.png'))] as const).catch(e=>{renderer.dispose();throw e})
 grain.wrapS=grain.wrapT=studio.wrapS=T.RepeatWrapping
 const uniforms={grain:{value:grain},studio:{value:studio},lightMapA:{value:lightMapA},dusk:{value:0},zone:{value:0},bronze:{value:0}}
 const shade=new T.Group()
 world.add(shade)
 const groups=new Map<string,T.BufferGeometry[]>()
 asset.scene.updateMatrixWorld()
 asset.scene.traverse(o=>{
 if(!(o instanceof T.Mesh))return
 const kind=o.name.replace(/[.0-9_]/g,'')
 const fixed=kind==='Cable'&&o.position.x>1
 const key=fixed?'Frame':kind
 const g=o.geometry.clone().applyMatrix4(o.matrixWorld)
 g.deleteAttribute('uv');deinterleaveGeometry(g)
 if(!groups.has(key))groups.set(key,[])
 groups.get(key)!.push(g)
 o.geometry.dispose();o.material.dispose()
 })
 const meshes:T.Mesh<T.BufferGeometry,T.ShaderMaterial>[]=[]
 for(const [key,parts] of groups){
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms,defines:{LITE:Number(lite),[key==='Frame'?'Cable':key]:1},
 vertexShader:`varying vec3 norm,pos;
 void main(){norm=mat3(modelMatrix)*normal;vec4 pt=modelMatrix*vec4(position,1.);pos=pt.xyz;gl_Position=projectionMatrix*viewMatrix*pt;}`,fragmentShader})
 const mesh=new T.Mesh(mergeGeometries(parts),m)
 meshes.push(mesh)
 ;(['Leaf','Cable','Pin','Diffuser'].includes(key)?shade:world).add(mesh)
 }
 let width=0,height=0
 function draw(t:number,d:number,b:number,reading:boolean,ratio:number){
 const box=canvas.closest("section")??canvas, w=box.clientWidth,h=box.clientHeight,a=w/h,portrait=canvas.closest("section")?matchMedia("(orientation:portrait),(max-width:640px)").matches:a<1.11
 if(w*ratio!==width||h*ratio!==height){
 width=w*ratio;height=h*ratio;renderer.setSize(Math.round(width),Math.round(height),false)
 }
 const x=reading?-3.3:0
 shade.position.x=uniforms.zone.value=x
 uniforms.dusk.value=d;uniforms.bronze.value=b
 const far=Math.max(reading?3.59:3.19,portrait?2.42/a:3.85/a)
 const poses=[
 [reading?.39:0,1.48,far,0,reading?1.18:1.32,0,portrait?0:.13,portrait?.045:0],
 [.67,1.90,Math.max(1.54,(portrait?2.08:1.73)/a),0,1.674,0,portrait?0:.122,0],
 [.089,1.921,Math.max(.287,.271/a),0,1.813,0,portrait?0:.09,0]]
 const j=t<.5?0:1,f=t*2-j,u=f*f*(3-2*f)
 const [cx,cy,cz,tx,ty,tz,ox,oy]=poses[j].map((v,i)=>T.MathUtils.lerp(v,poses[j+1][i],u))
 camera.position.set(x+cx,cy,cz);camera.lookAt(x+tx,ty,tz)
 camera.setViewOffset(w,h,-w*ox,-h*oy,w,h)
 renderer.render(world,camera)
 return {...renderer.info.render,ratio,pose:[cx,cy,cz,tx,ty,tz]}
 }
 await renderer.compileAsync(world,camera)
 return {draw,dispose(){
 for(const m of meshes){m.geometry.dispose();m.material.dispose()}
 grain.dispose();studio.dispose();lightMapA.dispose();renderer.dispose()
 }}
}
