import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
// Lathed optical insert and a drilled conversion kit. Dimensions in model space.
export function kit(scene){
const metal=(color,roughness=.32)=>new T.MeshStandardMaterial({color,metalness:.78,roughness,side:T.DoubleSide})
const steel=metal(0xbcbab3),oxide=metal(0x39383a),copper=metal(0xd98035)
function add(g,m,x,y,z){
let o=new T.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o}
const cup=add(new T.LatheGeometry([[.027,0],[.05,.005],[.08,.017],[.11,.035],[.13,.06],[.135,.06],[.135,.056],[.11,.03],[.08,.012],[.027,-.005]].map(p=>new T.Vector2(...p)),96),steel,-.036,.527,-.745)
cup.rotation.x=-Math.PI/2
const bulb=add(new T.SphereGeometry(.026,32,24),new T.MeshStandardMaterial({color:0xffefc9,emissive:0xffc583}),-.036,.527,-.784)
bulb.scale.z=1.45
const seal=add(new T.TorusGeometry(.14,.006,12,96),oxide,-.036,.527,-.807)
function plate(x,y,z,r,bore,holes,depth,mat){
let shape=new T.Shape()
shape.absarc(0,0,r,0,Math.PI*2,false)
function hole(u,w,size){let p=new T.Path();p.absarc(u,w,size,0,Math.PI*2,true);shape.holes.push(p)}
hole(0,0,bore)
for(let [n,radius,size] of holes)for(let i=0;i<n;i++){let a=i*Math.PI*2/n;hole(radius*Math.cos(a),radius*Math.sin(a),size)}
let geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:12})
geo.rotateY(Math.PI/2)
return add(geo,mat,x,y,z)}
const rotor=plate(.159,-.26,-1.06,.237,.112,[[24,.218,.008],[24,.198,.007],[10,.15,.023]],.009,steel)
const carrier=plate(.155,-.26,-1.06,.143,.06,[[6,.099,.02]],.013,oxide)
const bolts=[]
for(let i=0;i<10;i++){let a=(i+.5)*Math.PI/5;bolts.push(new T.CylinderGeometry(.011,.011,.022,8).rotateZ(Math.PI/2).translate(.164,Math.sin(a)*.136-.26,Math.cos(a)*.136-1.06))}
const studs=add(mergeGeometries(bolts),copper,0,0,0)
let outline=new T.Shape()
outline.moveTo(-.06,-.03);for(let [x,y] of [[-.044,-.054],[.044,-.054],[.06,-.03],[.055,.018],[.032,.039],[-.032,.039],[-.055,.018]])outline.lineTo(x,y)
let jaw=add(new T.ExtrudeGeometry(outline,{depth:.045,bevelSegments:4,bevelSize:.009,bevelThickness:.008}).rotateY(Math.PI/2),metal(0xc93c14),.14,-.082,-.931)
jaw.rotation.x=.61
for(let i of [-1,1])add(new T.CylinderGeometry(.021,.021,.014,24).rotateZ(Math.PI/2),oxide,.192,-.082+i*.018,-.931-i*.026)
const sprocket=plate(-.16,-.26,1.015,.182,.067,[[8,.123,.029]],.014,steel)
plate(-.16,-.26,.285,.104,.035,[[6,.074,.014]],.014,oxide)
const chain=[]
for(let i=0;i<32;i++){
for(let s of [-1,1]) chain.push([.285+i*.73/32,-.26+s*(.104+i*.078/32),s*.106])}
for(let [n,z,r,start] of [[25,1.015,.182,0],[14,.285,.104,Math.PI]])for(let i=0;i<n;i++){let a=start+i*Math.PI/n;chain.push([z+r*Math.sin(a),-.26+r*Math.cos(a),-a])}
const links=add(mergeGeometries(chain.map(([z,y,a])=>new T.BoxGeometry(.018,.021,.024).rotateX(-a).translate(-.153,y,z))),oxide,0,0,0)
const pins=add(mergeGeometries(chain.map(([z,y])=>new T.CylinderGeometry(.007,.007,.025,10).rotateZ(Math.PI/2).translate(-.153,y,z))),copper,0,0,0)
return {cup,bulb,seal,rotor,carrier,studs,sprocket,links,pins}
}
