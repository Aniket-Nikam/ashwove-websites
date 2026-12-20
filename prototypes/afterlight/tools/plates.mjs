import {launch,dev,monitor,url} from './browser.mjs'
import sharp from 'sharp'
const server=await dev();const browser=await launch()
try{
const p=await browser.newPage()
monitor(p)
await p.route(url,route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));await p.goto(url)
await p.evaluate(async()=>{
 document.body.innerHTML='<canvas style="width:100vw;height:100vh;position:fixed;inset:0"></canvas>'
 window.api=await (await import('/src/scene.ts')).scene(document.querySelector('canvas'),false)
})
const proof=process.argv.includes('proof')
for(const [prefix,width,height] of [['wide',1440,776],['tall',780,970]]){
 await p.setViewportSize({width,height})
 for(const r of [0,1])for(const b of [0,1])for(const t of [0,1,2])for(const d of (proof?[0,.5,1]:[0,1])){
 if(proof&&(r||b))continue
 const name=prefix+r+b+d+'-'+t
 const info=await p.evaluate(([t,d,b,r])=>api.draw(t/2,d,b,r,1),[t,d,b,r])
 if(!t&&!d)console.log(info)
 const buf=await p.screenshot()
 if(proof)await sharp(buf).resize(prefix==='wide'?760:300).png().toFile('evidence/'+name+'.png')
 else await sharp(buf).webp({quality:88}).toFile('public/'+name+'.webp')
 }
}
}finally{await browser.close();await server.close()}
