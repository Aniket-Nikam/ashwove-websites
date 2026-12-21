import fs from 'node:fs'
import {bikes,sources} from './bikes.js'
import credits from './credits.js'
import assert from 'node:assert/strict'
const out='dist/'
fs.mkdirSync(out,{recursive:true})
const copy=(a,b=a)=>fs.copyFileSync(a,out+b)
for(const file of ['index.html','style.css','app.js','bikes.js','credits.js'])copy(file)
const font='node_modules/@fontsource/barlow-condensed/'
copy(font+'files/barlow-condensed-latin-800-normal.woff2','face.woff2')
copy(font+'LICENSE','OFL.txt')
assert.equal(new Set(bikes.map(b=>b[0])).size,bikes.length)
for(const b of bikes){
 assert(b.length===25 && credits[b[1]] && sources[b[0]]?.startsWith('https:') && b[13]>b[12],b[0])
 for(const suffix of ['','s'])copy(b[1]+suffix+'.webp')
}
console.log(bikes.length,'records verified')
