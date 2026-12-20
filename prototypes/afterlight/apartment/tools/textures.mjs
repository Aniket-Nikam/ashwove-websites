import sharp from 'sharp'
let s=34871
const rnd=()=> (s=Math.imul(s,16807)>>>0)/4294967296
const field=Float32Array.from({length:65536},()=>rnd()-.5)
const mix=(a,b,t)=>a+(b-a)*t
function n(u,v,w,h=w){
 u*=w;v*=h
 const x=Math.floor(u),y=Math.floor(v)
 const f=(i,j)=>field[(((i%w+w)%w)&255)+256*(((j%h+h)%h)&255)]
 return mix(mix(f(x,y),f(x+1,y),u-x),mix(f(x,y+1),f(x+1,y+1),u-x),v-y)
}
function oak(u,v){
 const a=v+.052*n(u,v,3,4)+.019*n(u,v,7,10)+.007*n(u,v,12,24)
 return 151+57*n(u,a,3,14)+47*n(u,a,4,69)+28*n(u,a,14,212)+13*Math.sin(560*a+8*n(u,a,4,24))+25*(rnd()-.5)-33*Math.pow(Math.max(0,Math.sin(860*a)),12)
}
for(const [name,size] of [['oak',1024],['plaster',1024],['floor',1536],['cloth',512]]){
 const buf=Buffer.alloc(size*size)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
 let u=x/size,v=y/size,c
 if(name==='oak')c=oak(u,v)
 if(name==='plaster')c=188+24*n(u,v,5)+18*n(u,v,16)+19*n(u,v,57)+22*n(u,v,183)+32*(rnd()-.5)-(rnd()<.01?60:0)
 if(name==='cloth')c=158+52*(rnd()-.5)+27*Math.cos(u*2*Math.PI*128)+22*Math.sin(v*2*Math.PI*128)+50*n(u,v,78)
 if(name==='floor'){
 const a=(u+v)*16,b=(v-u)*16,i=Math.floor(a),j=Math.floor(b),k=((i-j)%8+8)%8
 const row=k<4,px=row?(k+a-i)/4:(7-k+b-j)/4,py=row?b-j:a-i
 const seed=row?j:i-4,r=field[(seed+64)%16+(row?0:16)]
 c=oak(px+r,py*.35+r)+r*68+13
 const d=Math.min(px*4,4-4*px,py,1-py)
 if(d<.009)c*=.46
 else if(d<.019)c+=27
 }
 buf[y*size+x]=Math.min(255,Math.max(0,c))
 }
 await sharp(buf,{raw:{width:size,height:size,channels:1}}).webp({quality:89}).toFile('public/'+name+'.webp')
}
