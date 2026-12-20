import {launch,monitor} from '../../tools/browser.mjs'
import sharp from 'sharp'
import fs from 'node:fs'
fs.mkdirSync('evidence',{recursive:true})
import {createServer} from 'vite'
const server=await createServer({server:{host:'127.0.0.1',port:5232,strictPort:true}})
await server.listen()
const browser=await launch()
try{
const p=await browser.newPage({viewport:{width:1440,height:900}})
monitor(p)
await p.goto('http://127.0.0.1:5232/')
await p.waitForSelector('canvas:visible',{timeout:12000})
console.log(await p.locator('canvas').getAttribute('data-info'))
for(const arg of process.argv.slice(2)){
 const [w,r,t]=arg.split('-').map(Number)
 await p.setViewportSize({width:w,height:w===1440?900:844})
 await p.evaluate(({r,t})=>{document.querySelector('[data-r="'+r+'"]').click();scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*t/100)},{r,t})
 await p.waitForTimeout(1250)
 const buf=await p.screenshot({path:'evidence/'+arg+'.png'})
 await sharp(buf).resize(w<500?285:695).jpeg({quality:94}).toFile('evidence/'+arg+'.jpg')
}
}finally{await browser.close();await server.close()}
