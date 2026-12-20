import {launch,monitor,url} from './browser.mjs'
import {preview} from 'vite'
import sharp from 'sharp'
const server=await preview({preview:{port:5188,strictPort:true,host:'127.0.0.1'}})
const browser=await launch()
try{
 const p=await browser.newPage()
 monitor(p)
 for(const [width,height] of [[1440,900],[390,844],[320,844],[768,1024],[844,390],[1024,800],[720,450]]){
 await p.setViewportSize({width,height})
 await p.goto(url)
 await p.waitForSelector('canvas:visible',{timeout:8000})
 for(let i=0;i<((width===1440||width===390)?4:1);i++){
 if(i===1)await p.click('#time')
 if(i===2)await p.click('[data-room=reading]')
 if(i===3)await p.evaluate(()=>scrollTo(0,innerHeight))
 await p.waitForTimeout(i?850:140)
 console.log(width,i,await p.evaluate(()=>[document.body.scrollWidth,document.body.dataset.mode,document.querySelector('canvas').dataset.render]))
 await sharp(await p.screenshot()).resize(Math.min(width,820)).png().toFile('evidence/look'+width+i+'.png')
 }
 }
}finally{await browser.close();await server.close()}
