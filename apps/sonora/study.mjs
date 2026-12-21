import {start,url} from './browser.mjs'
import sharp from 'sharp'
const b=await start()
const p=await b.newPage()
p.on('pageerror',console.log)
p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
await p.addInitScript(()=>{
const C=AudioContext
window.AudioContext=class extends C{
constructor(...a){super(...a);const d=this.createMediaStreamDestination(),o=this.createGain();o.connect(super.destination);o.connect(d);Object.defineProperty(this,'destination',{value:o})
const r=new MediaRecorder(d.stream);window.rec=r;r.ondataavailable=async e=>window.data=Array.from(new Uint8Array(await e.data.arrayBuffer()));r.start()}
}
})
for(let s of ['fold','orbit','strings']){
 await p.goto(url+'?'+s)
 for(let width of [1440,390,320]){
 await p.setViewportSize({width,height:width===1440?900:844});await p.waitForTimeout(650)
 let buf=await p.screenshot({path:'evidence/'+s+width+'.png'})
 await sharp(buf).resize(width===1440?660:208).jpeg().toFile('evidence/'+s+width+'.jpg')
 }
 await p.click('button');await p.waitForTimeout(1200)
 await p.evaluate(()=>window.rec.stop());await p.waitForFunction(()=>window.data)
 await (await import('node:fs/promises')).writeFile('evidence/'+s+'.webm',Buffer.from(await p.evaluate(()=>window.data)))
}
await b.close()
