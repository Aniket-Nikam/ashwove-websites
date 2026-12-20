import {preview} from 'vite'
import {launch,monitor,url} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const s=await preview({preview:{port:5188,strictPort:true,host:'127.0.0.1'}})
const browser=await launch(),checks=[]
const log=msg=>{checks.push(msg);console.log(msg);fs.writeFileSync('evidence/checks.json',JSON.stringify(checks,null,2))}
try{
const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
monitor(p)
p.setDefaultTimeout(6000)
const ready=()=>p.waitForSelector('canvas:visible')
const read=()=>p.evaluate(()=>JSON.parse(document.querySelector('canvas').dataset.render))
await p.goto(url+'?room=bogus&finish=x&light=no')
await ready()
assert.equal(p.url(),url+'?room=dining&finish=brass&light=day')
const hashes=new Set()
for(const room of ['reading','dining'])for(const finish of ['bronze','brass'])for(const light of ['dusk','day']){
 await p.click('[data-room='+room+']')
 await p.click('[data-finish='+finish+']')
 if((await read()).d!==Number(light==='dusk'))await p.click('#time')
 const expected=url+'?room='+room+'&finish='+finish+'&light='+light
 assert.equal(p.url(),expected)
 await p.reload();await ready()
 await p.waitForTimeout(120)
 const info=await read()
 assert.equal(info.d,Number(light==='dusk'));assert.equal(info.b,Number(finish==='bronze'))
 assert.equal(info.pose[0],room==='reading'?.39:0)
 assert.equal(await p.locator('[data-room='+room+']').getAttribute('aria-pressed'),'true')
 assert.equal(await p.locator('[data-finish='+finish+']').getAttribute('aria-pressed'),'true')
 assert.equal(await p.locator('#time').innerText(),light==='day'?'See it at dusk':'See it by day')
 const hash=createHash('sha256').update(await p.locator('canvas').screenshot()).digest('hex')
 hashes.add(hash)
 await p.click('#use')
 const text=(await p.locator('#brief').innerText()).toLowerCase()
 assert(text.includes(room)&&text.includes(finish)&&text.includes(light))
 assert.equal(await p.inputValue('input'),expected)
 await p.keyboard.press('Escape')
 log({room,finish,light,hash})
}
assert.equal(hashes.size,8)
await p.click('#time');await p.goBack();await p.waitForTimeout(80);assert.equal((await read()).d,0)
await p.goForward();await p.waitForTimeout(80);assert.equal((await read()).d,1)
await p.focus('#spec');await p.keyboard.press('Enter');await p.waitForSelector('#details[open]')
await p.keyboard.press('Escape');assert(await p.locator('#spec').evaluate(el=>el===document.activeElement))
await p.keyboard.press('End');await p.waitForTimeout(650);assert.equal((await read()).progress,1)
await p.keyboard.press('Home');await p.waitForTimeout(650);assert.equal((await read()).progress,0)
log('Validated query, reduced motion, back/forward, keyboard and modal focus')
await p.emulateMedia({reducedMotion:'no-preference'})
for(const [width,height] of [[1440,900],[390,844],[768,1024],[320,844],[844,390],[720,450],[1024,800]]){
 await p.setViewportSize({width,height})
 for(const step of [0,25,50,75,100,'return']){
 await p.evaluate(t=>scrollTo(0,innerHeight*2*t/100),step==='return'?0:step)
 await p.waitForTimeout(540)
 const info=await read()
 assert.equal(info.progress,step==='return'?0:step/100)
 assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 await p.screenshot({path:'evidence/'+width+'-'+step+'.png'})
 }
 log(width+' x '+height+' forward and reverse')
}
await p.click('#time');await p.waitForTimeout(190);const mid=await read()
assert(mid.d>0&&mid.d<1);await p.click('#time');await p.waitForTimeout(750);assert.equal((await read()).d,1)
await p.click('#mode');await p.click('[data-room=reading]');await p.waitForSelector('canvas',{state:'hidden'})
await p.waitForFunction(()=>document.querySelector('img').currentSrc.includes('wide101-0'))
await p.click('#mode');await ready()
log('Reversal and manual still switch')
await p.evaluate(()=>{window.loss=document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context');loss.loseContext()})
await p.waitForSelector('body[data-mode=still]')
await p.waitForTimeout(250);await p.evaluate(()=>loss.restoreContext())
await ready()
await p.waitForTimeout(160)
assert.equal(await p.evaluate(()=>document.querySelector('canvas').getContext('webgl2').getError()),0)
log('WebGL context lost and restored')
await p.route('**/study.glb',async route=>{await new Promise(r=>setTimeout(r,1300));await route.continue()})
await p.goto(url);await p.click('#time');await p.click('[data-room=reading]');await p.click('[data-finish=bronze]');await ready()
assert.equal((await read()).b,1);assert.equal((await read()).d,1);assert.equal((await read()).pose[0],.39)
log('Late model preserved all choices')
await p.unroute('**/study.glb')
for(const failure of ['abort','partial','disabled','lite']){
 const test=await browser.newPage({viewport:{width:390,height:844}})
 if(failure==='disabled')await test.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null})
 else if(failure==='lite')await test.addInitScript(()=>Object.defineProperty(navigator,'hardwareConcurrency',{value:2}))
 else await test.route('**/study.glb',r=>failure==='abort'?r.abort():r.fulfill({body:fs.readFileSync('public/study.glb').subarray(0,400)}))
 await test.goto(url)
 await test.waitForSelector('body[data-mode='+(failure==='lite'?'lite':'still')+']',{timeout:6000})
 await test.click('#time');await test.click('[data-room=reading]');await test.click('#use')
 assert((await test.locator('#brief').innerText()).includes('Reading chair'))
 await test.close();log(failure)
}
const no=await browser.newPage({javaScriptEnabled:false});await no.goto(url);assert(await no.locator('noscript').isVisible());log('no script')
}finally{await browser.close();await s.close()}
