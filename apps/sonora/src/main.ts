import './style.css'
import {warm,play,nameOf,hz} from './audio'
import {ribbon} from './ribbon'
const study=location.search.slice(1)||'fold'
document.body.className=study
const names=['Find your<br><i>own sound.</i>','A circle of sound','Strings in tension']
const index=['fold','orbit','strings'].indexOf(study)
document.querySelector('main')!.innerHTML=`<header><strong>Sonora</strong><span>School of Music</span><nav>Music room　　 Programmes　　 Our approach</nav><b>Trial lesson ↗</b></header><section><h1>${names[index]}</h1><p>Learn piano, guitar and drums through hands-on lessons for every level.</p><button>Play a note　↗</button></section><div id="art"></div><output> C4　261.63 Hz </output>`
const art=document.querySelector<HTMLElement>('#art')!
warm(index===2?1:0)
function hit(n:number){play(index===2?1:0,n);document.querySelector('output')!.textContent=nameOf(n)+'　'+hz(n).toFixed(2)+' Hz'}
document.querySelector('button')!.onclick=()=>hit(60)
if(!index)ribbon(art,hit)
else{
const canvas=document.createElement('canvas');art.append(canvas)
const c=canvas.getContext('2d')!
let n=0,t=0
function paint(){
const w=canvas.width=art.clientWidth*2,h=canvas.height=art.clientHeight*2
c.translate(w/2,h/2)
const r=Math.min(w,h)*.38
if(index===1){
for(let j=0;j<84;j++){
c.beginPath()
for(let k=0;k<=1000;k++){
const a=k*Math.PI/500,d=r*(.99+.16*Math.sin(a*(n+3)+j*.052+t)+.13*Math.cos(2*a-j*.043))
c.lineTo(Math.cos(a)*d,Math.sin(a)*d)
}
c.strokeStyle='rgba(205,255,219,.59)';c.stroke()
}
}else{
for(let i=0;i<6;i++){
const y=(i-2.5)*h/6
for(let k=0;k<w;k+=3){
const x=k-w/2
c.fillStyle=k%2?'#afb4a9':'#faf6ea'
c.fillRect(x,y+Math.sin(k/w*Math.PI)*Math.sin(t)*Number(i===n)*h*.068,2,(i+1)*3)
}
for(const x of [-w*.41,w*.41]){
c.beginPath();c.arc(x,y,27,0,7);c.fillStyle='#cefc4e';c.fill();c.fillStyle='#222';c.fillRect(x-17,y-3,34,6)
}
}
}
if(t>.1){t-=.18;requestAnimationFrame(paint)}
}
window.onresize=paint;paint()
canvas.onpointerdown=e=>{n=index===1?Math.floor((Math.atan2(e.offsetY-art.clientHeight/2,e.offsetX-art.clientWidth/2)+Math.PI)*6/Math.PI):Math.min(5,Math.floor(6*e.offsetY/art.clientHeight));hit(index===1?60+n:[64,59,55,50,45,40][n]);t=9;paint()}
}
