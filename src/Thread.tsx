import {useEffect,useRef} from 'react'
export function Thread({tension=0}:{tension?:number}){
const ref=useRef<HTMLCanvasElement>(null)
useEffect(()=>{
const c=ref.current!,ctx=c.getContext('2d')
if(!ctx)return
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let frame=0,x=0,y=0,tx=0,ty=0
function paint(){
frame=0
const box=c.getBoundingClientRect()
if(box.bottom<0||box.top>innerHeight)return
const w=box.width,h=box.height,d=Math.min(devicePixelRatio,2)
if(!w||!h)return
if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
const mobile=w/h<1.06
const s=Math.min(w/(mobile?625:1000),h/(mobile?1100:640))
ctx!.setTransform(1,0,0,1,0,0);ctx!.clearRect(0,0,c.width,c.height)
ctx!.setTransform(d*s,0,0,d*s,d*(w*(mobile?.52:.5)-s*(mobile?750:500)),d*(h*(mobile?.69:.5)-320*s))
x+=(tx-x)*.105;y+=(ty-y)*.105
const p=reduced.matches||tension?0:Math.min(1,Math.max(0,scrollY/h/0.69))
c.parentElement!.style.setProperty('--pull',String(p))
const g=ctx!.createLinearGradient(500,100,950,620)
;['#fb593f','#ffb88e','#fff0c6','#fe765a','#c32c53','#ff9663','#ffeca0'].forEach((a,i)=>g.addColorStop(i/6,a))
ctx!.strokeStyle=g
ctx!.globalCompositeOperation='screen'
for(let i=0;i<158;i++){
const t=i/157,u=t-.5,b=Math.sin(t*3.14159),r=Math.sin(18*t+tension)*7
const v=p*p*(3-2*p),z=1-v
const a=(x*54+tension*5)*b, f=y*80*b+r
ctx!.lineWidth=i%13===0?1.1:.57
ctx!.globalAlpha=.27+.41*Math.sin(i*478)**2
ctx!.beginPath()
ctx!.moveTo(-400,560+100*u)
let n=0
function curve(...pts:number[]){
for(let j=0;j<6;j+=2){
const q=++n/18
pts[j]=pts[j]*z+(-400+1800*q)*v
pts[j+1]=pts[j+1]*z+(300+u*180+Math.sin(q*11+t*2)*90)*v
}
ctx!.bezierCurveTo(pts[0],pts[1],pts[2],pts[3],pts[4],pts[5])}
curve(130,700+220*u,390,420+u*135+f,570+u*72,506+u*68)
curve(750+u*80,605+u*27,935+a+u*72,55+u*120,799+a+u*47,106+u*42)
curve(680+a-u*156,150+u*50,651+u*136,671+f,1010,480-u*100)
curve(1212,375-u*200,964,294+f,803,330-u*94)
curve(544,387-u*56,441+u*108,290+f,592,245+u*19)
curve(745-u*100,195+u*90,829,641+f+u*220,1400,458)
ctx!.stroke()
}
if(Math.abs(tx-x)+Math.abs(ty-y)>.003)request()
}
function request(){if(!frame)frame=requestAnimationFrame(paint)}
function move(e:PointerEvent){if(!reduced.matches&&!tension){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5;request()}}
const observer=new ResizeObserver(request);observer.observe(c)
addEventListener('pointermove',move);addEventListener('scroll',request);reduced.addEventListener('change',request);paint()
return ()=>{observer.disconnect();removeEventListener('pointermove',move);removeEventListener('scroll',request);reduced.removeEventListener('change',request);cancelAnimationFrame(frame)}
},[tension])
return <canvas ref={ref} aria-hidden="true"/>
}
