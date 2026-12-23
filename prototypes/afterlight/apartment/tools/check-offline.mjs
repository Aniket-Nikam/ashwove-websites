import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},offline:true})
 page.on('pageerror',e=>console.log(e.message.slice(0,180)))
 page.on('requestfailed',r=>console.log('Missing',r.url().slice(0,75)))
 await page.goto(pathToFileURL('evidence/edition/Afterlight.html').href)
 for(const n of [0,136,266,360]){
  await page.evaluate(n=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*n/360),n)
  await page.waitForFunction(n=>document.querySelector('#stage').dataset.frame===String(n),n,{timeout:5000})
  console.log(n,await page.evaluate(()=>document.fonts.check('400 60px "Bodoni Moda"')))
 }
 await page.click('#paper',{timeout:5000})
 await page.waitForSelector('#brief')
 console.log('Offline brief opened')
}finally{await browser.close()}
