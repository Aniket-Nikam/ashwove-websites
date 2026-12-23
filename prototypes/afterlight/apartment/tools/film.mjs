// Clean cut of the source photography with the same live ink mesh as the site.
import {createServer} from 'vite'
import {chromium} from 'playwright'
import fs from 'node:fs/promises'
const server=await createServer({server:{host:'127.0.0.1',port:4299,strictPort:true}})
await server.listen()
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 await page.goto('http://127.0.0.1:4299')
 await page.evaluate(async()=>{
  const {bindBook}=await import('/book.js')
  const poses=await fetch('/reading/poses.json').then(r=>r.json())
  await document.fonts.ready
  const layer=document.createElement('canvas')
  const draw=bindBook(layer,poses)
  const film=document.createElement('canvas')
  film.width=1440;film.height=900
  const g=film.getContext('2d')
  window.printFrame=async i=>{
    const img=new Image();img.src='/frames/'+i+'.jpg'
    await img.decode()
    draw(i,{x:0,y:0,w:1440,h:900},1440,900,0)
    g.drawImage(img,0,0)
    g.drawImage(layer,0,0)
    return film.toDataURL('image/jpeg',.97).split(',')[1]
  }
 })
 await fs.mkdir('frames/film',{recursive:true})
 for(let i=0;i<361;i++){
  if(i<240)await fs.copyFile('frames/'+i+'.jpg','frames/film/'+i+'.jpg')
  else await fs.writeFile('frames/film/'+i+'.jpg',Buffer.from(await page.evaluate(i=>window.printFrame(i),i),'base64'))
 }
}finally{await browser.close();await server.close()}
