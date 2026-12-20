import {chromium} from 'playwright'
export const launch=()=>chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
export function monitor(p){
 p.on('pageerror',e=>console.error(e))
 p.on('console',m=>{if(['error','warning'].includes(m.type())) console.log(m.text().slice(0,900))})
}
export const url='http://127.0.0.1:5188/'
import {createServer} from "vite"
export const dev=async()=>{const s=await createServer({server:{host:"127.0.0.1",port:5188,strictPort:true}});await s.listen();return s}
