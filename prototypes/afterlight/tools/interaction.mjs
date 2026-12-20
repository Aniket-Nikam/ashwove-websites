import {preview} from 'vite'
import {launch,monitor,url} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const server=await preview({preview:{port:5190,strictPort:true,host:'127.0.0.1'}})
const browser=await launch()
try{
 const p=await browser.newPage({viewport:{width:1440,height:900}})
 monitor(p)
 await p.addInitScript(()=>{
 window.trace=[]
 // Test clipboard payload without replacing the user's clipboard.
 Object.defineProperty(navigator,'clipboard',{value:{writeText:async str=>window.copied=str}})
 document.addEventListener('click',e=>{
 const t=performance.now(),id=e.target.id,stamp=e.timeStamp
 requestAnimationFrame(()=>requestAnimationFrame(()=>trace.push({id,stamp,handler:t,afterTwoFrames:performance.now()-stamp})))
 },true)
 })
 await p.goto(url.replace('5188','5190'));await p.waitForSelector('canvas:visible')
 await p.waitForTimeout(250)
 for(const id of ['time','use','copy']){
 await p.click('#'+id);await p.waitForTimeout(900)
 }
 assert.equal(await p.evaluate(()=>copied),p.url())
 await p.keyboard.press('Escape')
 const cdp=await p.context().newCDPSession(p)
 await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor:2})
 await p.waitForTimeout(200)
 await p.screenshot({path:'evidence/pinch.png'})
 const scale=await p.evaluate(()=>visualViewport.scale)
 const trace=await p.evaluate(()=>window.trace)
 console.log(scale,trace)
 fs.writeFileSync('evidence/interaction.json',JSON.stringify({scale,trace},null,2))
 await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor:1})
 const a=await sharp('public/wide001-0.webp').resize(720).png().toBuffer()
 const b=await sharp(await p.screenshot()).extract({left:0,top:0,width:1440,height:776}).resize(720).png().toBuffer()
 await sharp({create:{width:720,height:784,channels:3,background:'#f6f3ec'}}).composite([{input:a,top:0,left:0},{input:b,top:396,left:0}]).png().toFile('evidence/comparison.png')
}finally{await browser.close();await server.close()}
