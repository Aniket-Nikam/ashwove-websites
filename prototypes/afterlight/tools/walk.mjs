import {preview} from 'vite'
import {launch,monitor,url} from './browser.mjs'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
const s=await preview({preview:{port:5189,strictPort:true,host:'127.0.0.1'}})
const browser=await launch()
try{
for(const [name,width,height] of [['desktop',1440,900],['portrait',390,844],['fallback',1024,768]]){
const size={width,height},fallback=name==='fallback'
const ctx=await browser.newContext({viewport:size,hasTouch:width<500,recordVideo:{dir:'evidence/raw',size}})
const p=await ctx.newPage();monitor(p)
if(fallback)await p.route('**/study.glb',r=>r.abort())
await p.goto(url.replace('5188','5189'))
await p.waitForSelector(fallback?'body[data-mode=still]':'canvas:visible',{timeout:10000})
const pause=ms=>p.waitForTimeout(ms)
const click=async(sel,delay=1100)=>{if(width<500)await p.tap(sel);else await p.click(sel);await pause(delay)}
await pause(1300)
await click('#time',1650)
await click('[data-finish=bronze]')
await click('[data-room=reading]',1500)
await click('#explore',1650)
await click('#explore',1650)
await click('[data-finish=brass]',1150)
await click('#explore',1700)
await click('#time',1300)
await click('#use',1700)
await p.keyboard.press('Escape')
await click('[data-room=dining]',1000)
await ctx.close()
const src=await p.video().path()
execFileSync('ffmpeg',['-v','error','-y','-i',src,'-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart','evidence/'+name+'.mp4'])
console.log(name,fs.statSync('evidence/'+name+'.mp4').size)
}
}finally{await browser.close();await s.close()}
