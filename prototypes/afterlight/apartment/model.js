import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const V=T.Vector3,pi=Math.PI, tau=2*pi
export async function apartment(scene){
 const [grain,floor,wall,fabric]=await Promise.all(['oak','floor','plaster','cloth'].map(async name=>{
 const t=await new T.TextureLoader().loadAsync('./'+name+'.webp')
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}))
 fabric.repeat.set(4,4)
 const mat=(color,roughness=.7,metalness=0,map=null,bumpScale=.004)=>new T.MeshStandardMaterial({color,roughness,metalness,map,bumpMap:map,bumpScale})
 const plaster=mat(0xffefd9,.93,0,wall,.013),wood=mat(0x795135,.35,0,grain),oak=mat(0xb8875c,.49,0,floor)
 const ink=mat(0x221d18,.4,.42),steel=mat(0xc4bdb3,.24,.92),red=mat(0xcb1007,.9,0,fabric,.012),linen=mat(0xffebcb,.95,0,fabric,.009)
 const black=mat(0x241a15,.48,0,grain),paper=mat(0xfff5df),china=mat(0xffefd8,.22),brass=mat(0xffbf64,.29,.88)
 const group=(parent,x=0,y=0,z=0,rot=0)=>{const g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.y=rot;return g}
 const room=group(scene)
 function put(parent,g,m,x=0,y=0,z=0){
 const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh}
 const box=(p,m,x,y,z,w,h,d,r=0)=>put(p,r?new RoundedBoxGeometry(w,h,d,r>.05?5:2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
 const cyl=(p,m,x,y,z,r,h,top=r)=>put(p,new T.CylinderGeometry(top,r,h,48),m,x,y,z)
 const tube=(p,m,points,r=.012)=>put(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>new V(...q))),points.length*5,r,8),m)
 const lathe=(p,m,x,y,z,pts)=>put(p,new T.LatheGeometry(pts.map(q=>new T.Vector2(...q)),64),m,x,y,z)
 function sheet(p,m,n,k,fn){
 const pos=[],uv=[],idx=[]
 for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
 const a=pos.length/3,u=i/n,v=j/k
 pos.push(...fn(u,v));uv.push(u,v)
 if(i*j)idx.push(a-n-2,a-1,a,a-n-2,a,a-n-1)
 }
 const g=new T.BufferGeometry()
 g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
 m.side=T.DoubleSide;return put(p,g,m)
 }
 const cv=document.createElement('canvas');cv.width=cv.height=128
 const ctx=cv.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'#1a0801');grad.addColorStop(.53,'#1a080179');grad.addColorStop(1,'#1a080100');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
 const soft=new T.CanvasTexture(cv)
 function ao(p,x,y,z,w,d,opacity=.6){
 const a=put(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false,opacity}),x,y+.002,z)
 a.rotation.x=-pi/2;a.castShadow=false;return a}
 // Open building section. Window faces west.
 box(room,plaster,0,-.145,0,6.15,.28,5.3,.018)
 box(room,oak,0,-.008,0,6,.016,5.2)
 box(room,plaster,0,1.55,-2.57,6.15,3.1,.16)
 box(room,plaster,-3,1.55,-2.14,.16,3.1,.76)
 box(room,plaster,-3,1.55,2.35,.16,3.1,.60)
 box(room,plaster,-3,.19,.14,.16,.38,3.82)
 box(room,plaster,-3,3.02,.14,.16,.16,3.82)
 box(room,plaster,0,.04,2.59,6,.08,.1)
 box(room,plaster,3,.04,0,.13,.08,5.2)
 for(const z of [-1.76,-.49,.78,2.05])box(room,ink,-2.99,1.66,z,.08,2.6,.04)
 for(const y of [.4,1.1,2.38,2.93])box(room,ink,-2.99,y,.145,.08,.035,3.83)
 // The cut faces disappear from outside. Their inner surfaces complete the room once entered.
 const inner=plaster.clone();inner.side=T.BackSide
 const enclosure=box(room,inner,0,1.54,0,6.18,3.24,5.34);enclosure.castShadow=false
 const windowMat=new T.MeshBasicMaterial({color:0xfff9e8})
 const pane=box(room,windowMat,-3.064,1.66,.14,.008,2.57,3.82);pane.castShadow=false
 const rib=mat(0xb2c4c0,.21,.62);rib.transparent=true;rib.opacity=.18
 for(let i=0;i<92;i++)box(room,rib,-3.05,1.66,-1.74+i*.0414,.015,2.56,.008).castShadow=false
 // Plaster return with opening
 box(room,plaster,-.68,1.55,-2.17,.16,3.1,.65)
 box(room,plaster,-.68,1.55,-.56,.16,3.1,.62)
 box(room,plaster,-.68,2.68,-1.35,.16,.84,1)
 ao(room,0,0,-2.49,10,.4,.44);ao(room,-2.94,0,0,.38,9,.5)
 ao(room,-.68,0,-.56,.5,1.15);ao(room,-.68,0,-2.17,.5,1.15)
 // Reading chair, cantilevered chrome runners
 box(room,linen,-1.35,.018,1.02,2.48,.035,2.56,.015)
 const chair=group(room,-1.66,.038,1.05,.78)
 chair.scale.set(1.09,1,1.09)
 ao(chair,0,0,0,1.75,1.57,.78)
 for(const x of [-.51,.51]){
 tube(chair,steel,[[x,.48,-.33],[x,.48,.29],[x,.43,.4],[x,.14,.4],[x,.04,.32],[x,.033,-.33],[x,.09,-.42],[x,.64,-.47],[x,.82,-.5]],.024)
 ao(chair,x,0,0,.12,1.23,.86)
 }
 box(chair,red,0,.47,.01,1.27,.34,1.07,.16)
 box(chair,red,0,.89,-.435,1.3,.43,.42,.20).rotation.x=-.19
 box(chair,red,0,.325,-.06,1.045,.115,.76,.055)
 const book=group(chair,.085,.65,.117,-.19)
 ao(book,0,-.009,0,.79,.47,.82)
 const print=mat(0x645646)
 for(const s of [-1,1]){
 box(book,black,.115*s,0,0,.23,.018,.307,.006)
 box(book,paper,.114*s,.019,0,.224,.027,.296,.005)
 const page=(u,v)=>[s*.228*u,.034+.041*Math.sin(u*2.8)+u*.003,.29*(v-.5)]
 sheet(book,paper,24,5,page)
 for(let j=0;j<21;j++)if(j!==8)sheet(book,print,12,1,(u,v)=>{const a=page(.12+u*(j===7?.5:.75),.14+j*.035+v*.004);a[1]+=.0007;return a})
 }
 // Upholstery welt follows the rounded seat rather than the bounding rectangle.
 const welt=mat(0x9c160e,.76)
 const seam=[]
 for(let j=0;j<=96;j++){
 const a=j*tau/96
 const rounded=x=>Math.sign(x)*Math.pow(Math.abs(x),.24)
 seam.push([rounded(Math.cos(a))*.634,.468,.01+rounded(Math.sin(a))*.535])
 }
 tube(chair,welt,seam,.005)
 const stool=group(room,-.64,.037,1.79)
 cyl(stool,black,0,.455,0,.326,.08)
 for(let i=0;i<3;i++){const a=i*tau/3;cyl(stool,black,.182*Math.cos(a),.216,.182*Math.sin(a),.053,.43,.044)}
 ao(stool,0,0,0,1.06,1.06)
 // Walnut oval, turned pedestals, bent tubular dining chairs
 const table=group(room,1.14,0,-.92,.59)
 ao(table,0,0,0,3.9,2.54,.55)
 for(const x of [-.73,.73]){
 lathe(table,wood,x,0,0,[[.206,0],[.22,.02],[.22,.64],[.235,.7],[.24,.72]])
 ao(table,x,0,0,.93,.93,.95)
 }
 const top=cyl(table,wood,0,.737,0,1.25,.072,1.29);top.scale.z=.51
 for(const s of [-1,1]){
 const c=group(table,.19*s,0,s*.94,s>0?pi:0)
 ao(c,0,0,0,.97,.91)
 for(const x of [-.233,.233]){
 tube(c,steel,[[x,.012,.208],[x,.399,.208],[x,.438,.182],[x,.445,-.17],[x,.396,-.21],[x,.01,-.242]],.014)
 tube(c,steel,[[x,.43,-.16],[x,.53,-.22],[x,.85,-.29]])
 }
 box(c,wood,0,.46,0,.51,.043,.48,.02)
 sheet(c,wood,20,6,(u,v)=>[(u-.5)*.51,.665+.238*v,-.26-.062*v+.068*(2*u-1)**2])
 }
 const surface=group(table,0,.776,0)
 const glass=mat(0xe9dfca,.08,.42);glass.transparent=true;glass.opacity=.23;glass.depthWrite=false;glass.side=T.DoubleSide
 const rim=mat(0xf7e6c3,.12,.65)
 for(const s of [-1,1]){
 const place=group(surface,s*.19,0,s*.373,s<0?pi:0)
 ao(place,0,0,0,.49,.49,.8)
 lathe(place,china,0,0,0,[[.001,.002],[.091,.002],[.159,.023],[.162,.029],[.159,.032],[.101,.011],[.001,.009]])
 for(const x of [-.204,.204]){
 box(place,steel,x,.006,0,.018,.01,.203,.005)
 box(place,steel,x-.005,.009,-.081,.028,.006,.08,.003)
 ao(place,x,0,0,.042,.3)
 }
 const cup=group(place,.263,0,-.202)
 lathe(cup,glass,0,0,0,[[0,.002],[.046,.002],[.046,.008],[.006,.012],[.004,.094],[.039,.112],[.055,.148],[.047,.218]]).castShadow=false
 cyl(cup,rim,0,.055,0,.0027,.094)
 for(const [y,r] of [[.218,.047],[.004,.046],[.147,.054]])put(cup,new T.TorusGeometry(r,.0014,5,48),rim,0,y,0).rotation.x=pi/2
 ao(cup,0,0,0,.195,.132,.67)
 }
 const crust=mat(0xad6630,.86)
 for(let i=0;i<17;i++){
 const a=i*2.39996,dist=.097*Math.sqrt(i/17)
 const crumb=put(surface,new T.IcosahedronGeometry(.002+i%4*.00088),crust,.19+dist*Math.cos(a),.014,.373+dist*Math.sin(a))
 crumb.scale.x=1.7
 }
 const fruit=mat(0xf47b0d,.58,0,wall,.012)
 for(const [x,z,r] of [[-.6,.04,.071],[-.72,-.05,.079],[-.77,.1,.064]]){
 put(surface,new T.SphereGeometry(r,30,20),fruit,x,r,z);cyl(surface,black,x,2*r,z,.009,.006);ao(surface,x,0,z,r*4,r*4,.9)}
 const drape=(u,v)=>{
 const x=.59+.375*u+.014*Math.sin(8*v),edge=.655*Math.sqrt(1-(x/1.29)**2)-.015
 const t=v*.94-.16,h=Math.max(t-edge,0)
 return [x,.024+(.008+.006*Math.cos(7*u))*Math.sin(17*u+6*v+2*Math.cos(u*11+v))+.005*Math.sin(43*u-v*3)-h,Math.min(t,edge)+.041*(1-Math.exp(-h*40))+.014*Math.sin(17*u+3*v)*Math.min(1,h*15)]
 }
 sheet(surface,linen,90,55,drape)
 for(const band of [.085,.1,.92])sheet(surface,welt,1,55,(u,v)=>{
 const a=drape(band+.005*u,v);a[1]+=.001;a[2]+=.001;return a
 })
 ao(surface,.77,0,.176,.68,1.03,.7)
 // Three formed, rolled sheets. Curved seam, folded edge and collar.
 const lamp=group(scene),shell=mat(0xe8a958,.32,.88,wall,.001)
 const glow=new T.MeshBasicMaterial({color:0xffe49c})
 cyl(lamp,ink,0,1.96,0,.0065,3.8)
 cyl(lamp,brass,0,.045,0,.052,.235)
 cyl(lamp,ink,0,.158,0,.043,.014)
 lathe(lamp,brass,0,0,0,[[.001,-.069],[.124,-.067],[.155,-.05],[.154,-.024],[.055,.061],[.001,.069]])
 lathe(lamp,glow,0,0,0,[[0,-.085],[.077,-.081],[.137,-.067],[.142,-.056]])
 for(let i=0;i<3;i++){
 const part=group(lamp,0,0,0,i*tau/3+.18)
 const leaf=(u,v)=>{
 const w=2*v-1,t=.006+u*.564,span=.34*Math.pow(Math.max(0,Math.sin(pi*(.16+.84*u))),.62)
 return [t,.092-.191*u+.053*Math.sin(pi*u)-.111*w*Math.sin(pi*(.14+.86*u))**.63-.071*w*w*span/.34,w*span-.226*u*u]}
 sheet(part,shell,48,30,leaf)
 for(const v of [0,1])tube(part,shell,Array.from({length:30},(_,j)=>leaf(j/29,v)),.0038)
 put(part,new T.SphereGeometry(.012,12,8),brass,.093,.088,0)
 }
 // Consolidate equal materials once in local coordinates.
 for(const root of [room,lamp]){
 root.updateMatrixWorld(true)
 const batches=new Map()
 root.traverse(m=>{
 if(!m.isMesh)return
 if(!batches.has(m.material))batches.set(m.material,[])
 const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry
 batches.get(m.material).push(g.applyMatrix4(m.matrixWorld))
 })
 root.clear()
 for(const [m,gs] of batches){
 const mesh=put(root,mergeGeometries(gs),m)
 mesh.castShadow=!m.transparent&&m!==inner&&m!==windowMat&&m!==glow
 }
 }
 return {room,lamp,shell,windowMat,glow}
}
