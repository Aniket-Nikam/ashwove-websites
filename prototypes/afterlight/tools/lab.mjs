import {preview} from 'vite'
import {launch,url} from './browser.mjs'
import fs from 'node:fs'
const s=await preview({preview:{port:5188,strictPort:true,host:'127.0.0.1'}}),browser=await launch()
const out={version:browser.version(),runs:[]}
try{
for(const [width,height,deviceScaleFactor] of [[1440,900,1],[390,844,2]])for(let i=0;i<3;i++){
 const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor,isMobile:width<500,hasTouch:width<500})
 const p=await ctx.newPage()
 await p.addInitScript(()=>{
 window.samples={cls:0,lcp:0,events:[],long:[]}
 for(const type of ['largest-contentful-paint','layout-shift','event','longtask'])new PerformanceObserver(list=>{
 for(const e of list.getEntries()){
 if(type==='largest-contentful-paint')samples.lcp=e.startTime
 if(type==='layout-shift'&&!e.hadRecentInput)samples.cls+=e.value
 if(type==='event'&&e.interactionId)samples.events.push([e.name,e.startTime,e.duration])
 if(type==='longtask')samples.long.push([e.startTime,e.duration])
 }
 }).observe({type,buffered:true,durationThreshold:16})
 })
 for(const cache of ['cold','warm']){
 await p.goto(url);await p.waitForSelector('canvas:visible',{timeout:10000});await p.waitForTimeout(550)
 const meta=await p.evaluate(()=>{
 const gl=document.querySelector('canvas').getContext('webgl2')
 const ext=gl.getExtension('WEBGL_debug_renderer_info')
 const sizes=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].map(e=>[e.name.split('/').pop(),e.transferSize,e.encodedBodySize])
 const critical=sizes.filter(e=>!/^scene|glb$|png$/.test(e[0])).reduce((n,e)=>n+e[1],0)
 return {gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),ready:performance.getEntriesByName('usable-3d')[0].startTime,critical,extra:sizes.reduce((n,e)=>n+e[1],0)-critical,sizes}
 })
 await p.click('#time');await p.waitForTimeout(800)
 const stats=await p.evaluate(async()=>{
 const intervals=[]
 let prev,start
 await new Promise(resolve=>{
 function step(t){
 start??=t
 if(prev)intervals.push(t-prev)
 prev=t
 const phase=(t-start)/2700
 scrollTo(0,innerHeight*(1-Math.cos(Math.PI*2*Math.min(1,phase))))
 if(phase<1)requestAnimationFrame(step);else resolve()
 }
 requestAnimationFrame(step)
 })
 const v=intervals.slice().sort((a,b)=>a-b)
 return {median:v[Math.floor(v.length*.5)],p95:v[Math.floor(v.length*.95)],max:v.at(-1),fps:1000*v.length/(prev-start),intervals,mode:document.body.dataset.mode,render:JSON.parse(document.querySelector('canvas').dataset.render)}
 })
 await p.waitForTimeout(600)
 const run={width,cache,...meta,...stats,...await p.evaluate(()=>samples)}
 out.runs.push(run)
 console.log(width,cache,run.ready,run.lcp,run.cls,run.fps,run.p95,run.max,run.critical,run.extra)
 fs.writeFileSync('evidence/lab.json',JSON.stringify(out,null,2))
 }
 await ctx.close()
}
}finally{await browser.close();await s.close()}
