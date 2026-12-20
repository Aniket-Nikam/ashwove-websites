import {launch} from '../../tools/browser.mjs'
import {createServer} from 'vite'
import fs from 'node:fs'
const s=await createServer({server:{host:'127.0.0.1',port:5234,strictPort:true}})
await s.listen()
const b=await launch()
try{
 const p=await b.newPage({viewport:{width:1440,height:900}})
 p.on('console',m=>{if(m.text().includes('Shader Error'))throw Error(m.text())})
 await p.goto('http://127.0.0.1:5234/')
 await p.waitForSelector('canvas:visible')
 await p.evaluate(async()=>{const canvas=document.createElement('canvas')
 const {scene}=await import('/scene.js')
 const draw=await scene(canvas)
 window.capture=(...a)=>{draw(...a);return canvas.toDataURL('image/webp',.88).split(',')[1]}})
 for(const [prefix,width,height] of [['wide',1440,900],['tall',600,1298]]){
 await p.setViewportSize({width,height})
 for(let i=0;i<32;i++){
 const [r,f,d,k]=[i>>4,i>>3&1,i>>2&1,i&3]
 const buf=await p.evaluate(a=>window.capture(...a),[[0,.42,.65,1][k],r,d,f])
 fs.writeFileSync('public/'+prefix+r+f+d+k+'.webp',Buffer.from(buf,'base64'))
 }
 }
}finally{await b.close();await s.close()}
