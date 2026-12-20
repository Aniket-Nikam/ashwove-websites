import {preview} from 'vite'
import {launch} from '../../tools/browser.mjs'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const video=process.argv.includes('--video'),port=video?5237:5235
const server=await preview({preview:{host:'127.0.0.1',port,strictPort:true}})
const browser=await launch(),base='http://127.0.0.1:'+port+'/',errors=[]
const report={chrome:browser.version(),tests:[],lab:[]}
fs.mkdirSync('evidence',{recursive:true})
function test(s){report.tests.push(s);console.log(s)}
function watch(p){
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('Failed to load'))errors.push(m.text().slice(0,300))})
}
async function motion(p,to,ms){
 return p.evaluate(async([to,ms])=>{
 const start=performance.now(),y=scrollY,end=(document.documentElement.scrollHeight-innerHeight)*to
 let last=start,t=0;const dt=[]
 while(t<1){
 const now=await new Promise(requestAnimationFrame)
 t=Math.min(1,Math.max(0,(now-start)/ms));scrollTo(0,y+(end-y)*(.5-.5*Math.cos(Math.PI*t)))
 if(now>last)dt.push(now-last)
 last=now
 }
 dt.sort((a,b)=>a-b)
 return {frames:dt.length,p50:dt[Math.floor(dt.length*.5)],p95:dt[Math.floor(dt.length*.95)]}
 },[to,ms])
}
try{
if(video){
 for(const [name,width,height] of [['desktop',1440,900],['portrait',390,844],['fallback',1024,768]]){
 const size={width,height},ctx=await browser.newContext({viewport:size,hasTouch:width<500,recordVideo:{dir:'evidence/raw',size}})
 const p=await ctx.newPage();watch(p)
 if(name==='fallback')await p.route('**/floor.webp',r=>r.abort())
 await p.goto(base);await p.waitForSelector(name==='fallback'?'#mode:disabled':'canvas:visible',{state:'attached',timeout:10000})
 const pause=ms=>p.waitForTimeout(ms)
 await pause(1150)
 await motion(p,1,6900);await pause(1100)
 await motion(p,0,3500);await pause(750)
 await p.click('#read');await pause(2000)
 await motion(p,.73,1950);await pause(650)
 await p.click('#spec');await pause(560);await p.click('[data-f="1"]');await pause(900);await p.keyboard.press('Escape')
 await pause(850);await p.click('#home');await pause(1800)
 await ctx.close()
 execFileSync('ffmpeg',['-v','error','-y','-i',await p.video().path(),'-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart','evidence/'+name+'.mp4'])
 test('Recorded '+name)
 }
}else{
 for(const [width,height] of [[1440,900],[390,844]]){
 for(let run=0;run<3;run++){
 const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:width===390?2:1,hasTouch:width===390})
 const p=await ctx.newPage();watch(p)
 for(const cache of ['cold','warm']){
 await p.goto(base)
 await p.waitForSelector('canvas:visible',{timeout:10000})
 const metrics=await p.evaluate(()=>{
 const c=document.querySelector('canvas'),gl=c.getContext('webgl2'),dbg=gl.getExtension('WEBGL_debug_renderer_info')
 return {observedMs:Math.round(performance.now()),transfer:performance.getEntriesByType('resource').reduce((v,e)=>v+e.transferSize,0),gpu:dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):null,scene:JSON.parse(c.dataset.info)}})
 report.lab.push({width,run,cache,...metrics,...await motion(p,1,1550)})
 }
 await ctx.close()
 }
 test('Three fresh contexts and repeat visits at '+width)
 }
 const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
 watch(p);p.setDefaultTimeout(9000)
 for(const room of ['reading','dining'])for(const finish of ['brass','bronze'])for(const light of ['day','dusk']){
 await p.goto(base+'?'+new URLSearchParams({room,finish,light}))
 await p.waitForSelector('canvas:visible')
 await p.click('#spec')
 const state=(await p.locator('output').innerText()).toLowerCase()
 for(const key of [room,finish,light])assert(state.includes(key))
 assert((await p.locator('dialog a').getAttribute('href')).includes(encodeURIComponent(p.url())))
 await p.keyboard.press('Escape')
 await p.click('#time');await p.click('#time')
 assert.equal(new URL(p.url()).searchParams.get('light'),light)
 test(state)
 }
 await p.emulateMedia({reducedMotion:'no-preference'})
 await p.goto(base)
 await p.waitForSelector('canvas:visible')
 for(const [width,height] of [[1440,900],[1024,768],[844,390],[390,844],[320,844],[720,450]]){
 await p.setViewportSize({width,height})
 for(const i of [0,25,42,50,57,71,75,100,0]){
 await p.evaluate(i=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*i/100),i)
 await p.waitForTimeout(795)
 const name='evidence/view-'+width+'-'+i
 const shot=await p.screenshot({path:name+'.png'})
 await sharp(shot).resize(width<500?250:610).jpeg().toFile(name+'.jpg')
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 test('Forward / reverse '+width+'x'+height)
 }
 await p.click('#read');await p.waitForTimeout(1700)
 assert(p.url().includes('reading'))
 await p.click('#spec');await p.click('#mode');await p.keyboard.press('Escape')
 await p.waitForSelector('#still:visible')
 await p.locator('#still').evaluate(el=>el.decode())
 test('Still mode, reading, Escape')
 await p.route('**/floor.webp',r=>r.abort())
 await p.goto(base)
 await p.waitForSelector('#mode:disabled',{state:'attached'})
 await p.locator('#still').evaluate(el=>el.decode())
 test('Interrupted floor texture falls back')
 const offline=await browser.newPage({viewport:{width:390,height:844}})
 await offline.addInitScript(()=>{
 const original=HTMLCanvasElement.prototype.getContext
 HTMLCanvasElement.prototype.getContext=function(key,...args){
 return key.startsWith('webgl')?null:original.call(this,key,...args)
 }
 })
 await offline.goto(base)
 await offline.waitForSelector('#mode:disabled',{state:'attached',timeout:8000})
 await offline.locator('#still').evaluate(el=>el.decode())
 await offline.click('#time')
 await offline.waitForFunction(()=>document.querySelector('#still').src.includes('tall0010'))
 await offline.locator('#still').evaluate(el=>el.decode())
 test('No WebGL context, portrait dusk still')
 await offline.close()
 fs.writeFileSync('evidence/check.json',JSON.stringify({...report,errors},null,2))
}
assert.deepEqual(errors,[])
}finally{await browser.close();await server.close()}
