import sharp from 'sharp'
const {abs,exp,sin,cos,hypot,pow}=Math
const sat=x=>Math.min(1,Math.max(0,x))
const soft=x=>sat(x)**2*(3-2*sat(x))
let seed=17
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
async function paint(name,w,h,f){
 const buf=Buffer.alloc(w*h*3)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 const rgb=f(i/w,1-j/h)
 for(let k=0;k<3;k++)buf[(j*w+i)*3+k]=Math.round(255*sat(rgb[k]))
 }
 await sharp(buf,{raw:{width:w,height:h,channels:3}}).png().toFile('public/'+name+'.png')
}
// Projected window, bounce and cutout in a common 6 x 3 metre wall atlas.
await paint('light',768,384,(u,v)=>{
 const x=u*6-3,y=v*3,t=x-1.51*y+2.46
 const beams=soft((t+.54)*7)*soft((1.84-t)*9)*(1-.86*soft((.093-abs(t-.38))*13))*(1-.76*soft((.081-abs(y-.99-.12*x))*15))
 const d=hypot((x-.33)*.82,y-1.33)
 const r=hypot(x-.24,(y-1.59)*1.84)
 const cres=soft((.84-r)*18)*soft((hypot(x-.12,(y-1.70)*1.84)-.844)*19)
 return [.16+.29*soft(.64+x*.19)+.36*beams+.045*y,exp(-3*d*d)*.79,cres]
})
await paint('studio',512,256,(u,v)=>{
 let t=.04+.28*v+.19*cos(6.28*u)
 for(let [c,w,b,h] of [[.17,.066,.8,.31],[.38,.017,.82,.42],[.76,.094,.98,.26],[.88,.012,.96,.35],[.53,.025,.44,.32]]){
 if(abs(u-c)<w&&abs(v-.55)<h)t=b
 }
 if(v<.42)t*=.28
 return [t,t,t]
})
await paint('grain',256,256,()=>[rand(),rand(),rand()])

for (const [name,w] of [['grain',128],['studio',256],['light',384]]) await sharp('public/'+name+'.png').resize(w).png().toFile('public/'+name+'-lite.png')
