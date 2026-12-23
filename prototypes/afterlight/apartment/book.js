import {WebGLRenderer,Scene,OrthographicCamera,CanvasTexture,DoubleSide,PlaneGeometry,ShaderMaterial,Mesh,Matrix4,Vector4} from 'three'

// The printer works in 1052 x 1348 units, matching the 263 x 337 mm curved leaf.
function plate(which){
 const canvas=document.createElement('canvas')
 canvas.width=1578;canvas.height=2022
 const c=canvas.getContext('2d')
 c.scale(1.5,1.5)
 const red='#8b301c', black='#231914'
 function line(x,y,x2,y2,col=black,w=2){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
 }
 function type(text,x,y,size,font='500 $px "DM Sans"',color=black,spacing=0){
  c.font=font.replace('$',String(size));c.fillStyle=color;c.letterSpacing=spacing+'px';c.fillText(text,x,y)
 }
 function mark(x,y,k,style){
  c.save();c.translate(x,y);c.scale(k,k)
  for(let j=0;j<3;j++){
   c.strokeStyle=j===1?red:black
   for(let i=1;i<=26;i++){
    c.lineWidth=i===26?3.1:1.95
    c.beginPath()
    for(let n=0;n<=128;n++){
     const u=.08+.92*i/26,v=n/128,a=(v-.5)*2.62+.37*u+j*Math.PI*2/3+.21
     const r=640*(.064+(.275+.276*Math.sin(Math.PI*v)**.68)*u)
     c.lineTo(Math.cos(a)*r,Math.sin(a)*r)
    }
    c.stroke()
   }
  }
  c.beginPath();c.arc(0,0,97,0,Math.PI*2);c.fillStyle=style;c.fill();c.restore()
 }
 const serif='400 $px "Bodoni Moda"',ital='italic 400 $px "Bodoni Moda"',sans='500 $px "DM Sans"'
 if(which===0){
  type('Fold 01',77,235,157,ital,black,-9)
  type('Pendant',780,113,36,sans,red)
  mark(513,675,1.04,'#9b341a')
  type('Three bronze leaves around an opal lens.',88,1162,43,serif,black,-1.6)
  type('Satin brass on the inside.',88,1224,43,serif,black,-1.4)
 }else if(which===1){
  type('afterlight',103,128,66,'700 $px "DM Sans"',black,-5)
  type('Studio notes',705,124,36,sans,red,-1)
  line(106,175,955,175,'#74482f',1.6)
  type('First, the',95,365,126,serif,black,-7)
  type('surface.',95,508,144,ital,red,-7)
  type('A table for two. An open book.',103,658,55,serif,black,-2)
  type('We start with what you want',103,732,55,serif,black,-2)
  type('to see, then shape the shade.',103,806,55,serif,black,-2)
  type('We design pendant lighting for',106,959,46,sans,black,-1)
  type('homes, restaurants and hotels.',106,1021,46,sans,black,-1)
  type('Plan a light for your room',106,1196,54,sans,red,-1.7)
  line(108,1216,765,1216,red,2.4)
  line(864,1190,928,1126,red,5);line(869,1126,928,1126,red,5);line(928,1126,928,1185,red,5)
 }else{
  c.translate(414,145);c.scale(.585,.78);type('A lighting brief',87,174,91,ital,black,-5)
  // Section through the table, suspension, lens and cone of light.
  line(130,375,920,375)
  line(525,375,525,615)
  for(let i=0;i<11;i++){
   c.beginPath();c.moveTo(291,676-i*2)
   c.bezierCurveTo(435,695-i*6,555,552+i*3,759,656+i*3)
   c.lineWidth=2;c.strokeStyle=black;c.stroke()
  }
  c.fillStyle=red;c.beginPath();c.moveTo(490,682);c.lineTo(560,682);c.lineTo(866,992);c.lineTo(184,992);c.fill()
  line(130,993,920,993,black,8)
  type('Measure from the floor to the ceiling,',81,1160,44,serif,black,-1.7)
  type('then across the surface below.',81,1220,44,serif,black,-1.7)
 }
 return new CanvasTexture(canvas)
}
export function bindBook(el,poses){
 const renderer=new WebGLRenderer({canvas:el,antialias:true,alpha:true,powerPreference:'low-power'})
 const scene=new Scene(),camera=new OrthographicCamera(-1,1,1,-1,0,2)
 const projection=new Matrix4(), tex=[0,1,2].map(plate)
 const pages=[-1,1].map(side=>{
  const material=new ShaderMaterial({
   side:DoubleSide,transparent:true,depthTest:false,
   uniforms:{sheet:{value:tex[side===1?1:0]},back:{value:tex[2]},clip:{value:projection},side:{value:side},turn:{value:0},ink:{value:1}},
   vertexShader:`
    uniform mat4 clip;
    uniform float side,turn;
    varying vec2 paper;
    varying float shade;
    void main(){
     paper=uv;
     float u=side<0.?1.-uv.x:uv.x;
     float z=.045+.016*pow(max(0.,sin(3.14159265*u)),.83)+.006*u*uv.y;
     float a=side>0.?turn*3.14159265:0.;
     float bend=sin(a)*(.4*(1.-u)+.15*uv.y);
     float r=(.003+.263*u);
     vec3 p=vec3(side*r*cos(a+bend),.337*(uv.y-.5),z+r*sin(a+bend));
     shade=.97-.18*sin(a)*u-.13*exp(-23.*u);
     gl_Position=clip*vec4(p,1.);
    }`,
   fragmentShader:`
    uniform sampler2D sheet,back;
    uniform float turn,side,ink;
    varying vec2 paper;
    varying float shade;
    void main(){
     vec4 printColor=gl_FrontFacing?texture2D(sheet,paper):texture2D(back,vec2(1.-paper.x,paper.y));
     vec3 white=vec3(.956,.872,.755)*shade;
     float opacity=side>0.?smoothstep(0.,.06,turn):0.;
     float alpha=mix(printColor.a,1.,opacity);
     vec3 rgb=mix(printColor.rgb,mix(white,printColor.rgb,printColor.a),opacity);
     gl_FragColor=vec4(rgb,alpha*ink);
    }`
  })
  const mesh=new Mesh(new PlaneGeometry(1,1,80,12),material)
  mesh.frustumCulled=false;mesh.renderOrder=side
  scene.add(mesh)
  return material
 })
 return (i,box,w,h,turn)=>{
  const dpr=Math.min(devicePixelRatio,2)
  if(el.width!==Math.floor(w*dpr)||el.height!==Math.floor(h*dpr))renderer.setSize(Math.floor(w*dpr),Math.floor(h*dpr),false)
  const sx=box.w/w,sy=box.h/h
  projection.set(sx,0,0,2*box.x/w+sx-1,0,sy,0,1-sy-2*box.y/h,0,0,1,0,0,0,0,1)
  projection.multiply(new Matrix4().set(...poses[i]))
  for(const m of pages){
   m.uniforms.turn.value=turn
   m.uniforms.ink.value=Math.min(1,(i-238)/18)
  }
  renderer.render(scene,camera)
  return (u,v)=>{
   const p=new Vector4(.003+.263*u,.337*(v-.5),.045+.016*Math.sin(Math.PI*u)**.83+.006*u*v,1).applyMatrix4(projection)
   return [(1+p.x/p.w)*w/2,(1-p.y/p.w)*h/2]
  }
 }
}
