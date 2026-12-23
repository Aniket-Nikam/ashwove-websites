import {chromium} from 'playwright'
import fs from 'node:fs/promises'
await fs.mkdir('evidence/edition',{recursive:true})
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:4297,strictPort:true}})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage()
page.on('pageerror',e=>console.log(e.message))
page.on('console',m=>{if(m.type()==='error')console.log(m.text())})
await page.goto('http://127.0.0.1:4297')
await page.waitForTimeout(700)
for(const arg of process.argv.slice(2)){
 const [w,h,...views]=arg.split(',').map(Number)
 await page.setViewportSize({width:w,height:h})
 for(const i of views){
  await page.evaluate(i=>window.scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*i/360),i)
  try{await page.waitForFunction(i=>Number(document.querySelector('main div').dataset.frame)===i,i,{timeout:4300})}catch{}
  await page.waitForTimeout(180)
  console.log(w,i,await page.evaluate(()=>[document.querySelector('#stage').dataset.frame,document.querySelector('#ink').hidden,document.querySelector('#paper').getBoundingClientRect().toJSON().x]))
  await page.screenshot({path:'evidence/edition/'+w+'-'+i+'.jpg',quality:95})
 }
}
}finally{await browser.close();await server.close()}
