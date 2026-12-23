import {chromium} from 'playwright'
import fs from 'node:fs/promises'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const dir='evidence/edition'
await fs.mkdir(dir,{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:4298,strictPort:true}})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const errors=[],metrics=[]
try{
 for(const [width,height] of [[1440,900],[390,844],[1024,768],[320,844],[1600,900]]){
  const record=width===1440||width===390
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<500,isMobile:width<500,...(record?{recordVideo:{dir,size:{width,height}}}:{})})
  const page=await ctx.newPage()
  page.on('pageerror',e=>errors.push(String(e)))
  await page.goto('http://127.0.0.1:4298')
  const grab=async tag=>page.screenshot({path:dir+'/'+width+'-'+tag+'.jpg',quality:96})
  const wait=n=>page.waitForFunction(n=>Number(document.querySelector('#stage').dataset.frame)===n,n,{timeout:7000})
  const go=async n=>{
    await page.evaluate(n=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*n/360),n)
    await wait(n)
  }
  await wait(0);await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(400);await grab(0)
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  if(record){
   const stats=await page.evaluate(async()=>{
    let last=0,changed=0,frames=[],times=[],maxJump=0
    const stage=document.querySelector('#stage')
    const observe=new MutationObserver(()=>{
      const i=Number(stage.dataset.frame)
      if(i!==last){
        maxJump=Math.max(maxJump,i-last);frames.push(performance.now());last=i;changed++
      }
    })
    observe.observe(stage,{attributes:true,attributeFilter:['data-frame']})
    const duration=16500,start=performance.now(),range=document.documentElement.scrollHeight-innerHeight
    await new Promise(resolve=>{
     function step(now){
      const t=Math.min(1,Math.max(0,(now-start)/duration));times.push(now)
      scrollTo(0,range*(t-.28*Math.sin(2*Math.PI*t)/(2*Math.PI)))
      if(t<1)requestAnimationFrame(step);else resolve()
     }
     requestAnimationFrame(step)
    })
    await new Promise(r=>setTimeout(r,800))
    observe.disconnect()
    const p95=a=>a.slice(1).map((n,j)=>n-a[j]).sort((a,b)=>a-b)[Math.floor(.95*(a.length-1))]
    return {duration,changed,last,maxJump,rafP95:p95(times),imageIntervalP95:p95(frames),transfer:performance.getEntriesByType('resource').reduce((a,r)=>a+r.transferSize,0)}
   })
   metrics.push({width,...stats});console.log(stats)
   await wait(360)
  }else{
   for(const n of [136,266,335,360]){await go(n);await grab(n)}
  }
  await page.waitForSelector('#paper',{timeout:6000});await grab('book')
  const rect=await page.locator('#paper').boundingBox()
  assert(rect.x>=0&&rect.x+rect.width<=width&&rect.y>0&&rect.y+rect.height<height)
  if(width<500)await page.tap('#paper');else await page.click('#paper')
  await page.waitForTimeout(290);await grab('turn')
  await page.waitForTimeout(570);await grab('brief')
  await page.fill('[name=space]','Dining room')
  await page.fill('[name=surface]','Walnut table, 180 × 90 cm')
  await page.fill('[name=height]','2.8 m')
  await page.fill('[name=notes]','A warm pool of light for supper and reading.')
  await page.waitForTimeout(350)
  const [download]=await Promise.all([page.waitForEvent('download'),page.click('#save')])
  assert((await fs.readFile(await download.path(),'utf8')).includes('Walnut table'))
  await page.waitForTimeout(550)
  await page.keyboard.press('Escape');await page.waitForTimeout(850)
  await grab('returned')
  if(record){
    await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight*.68,behavior:'smooth'}))
    await page.waitForTimeout(1500)
  }
  await go(266);await grab('reverse')
  await page.click('#contents');await page.waitForTimeout(300)
  await page.click('#motion');await page.waitForTimeout(350)
  await page.keyboard.press('Home');await wait(0);await page.waitForTimeout(100)
  await page.keyboard.press('End');await wait(360);await page.waitForTimeout(100)
  await page.keyboard.press('Home');await wait(0);await page.waitForTimeout(100)
  await ctx.close()
  if(record)await fs.rename(await page.video().path(),dir+'/walk-'+width+'.webm')
  console.log(width,'passed')
 }
 for(const failure of ['motion','packs','webgl']){
  const page=await browser.newPage({reducedMotion:failure==='motion'?'reduce':'no-preference'})
  if(failure==='packs')await page.route('**/*.seq',route=>route.abort())
  if(failure==='webgl')await page.addInitScript(()=>{
   const get=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(type,...a){return type.startsWith('webgl')?null:get.call(this,type,...a)}
  })
  await page.goto('http://127.0.0.1:4298')
  await page.waitForTimeout(650)
  await page.keyboard.press('End')
  await page.waitForSelector(failure==='webgl'?'#alternate':'#paper',{timeout:7000})
  await page.click(failure==='webgl'?'#alternate':'#paper')
  assert(await page.locator('#brief').isVisible())
  await page.close()
 }
 assert.deepEqual(errors,[])
}finally{
 await fs.writeFile(dir+'/results.json',JSON.stringify({metrics,errors},null,2))
 await browser.close();await server.close()
}
