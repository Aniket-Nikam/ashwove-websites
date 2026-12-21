import fs from 'node:fs'
import {bikes,sources} from './bikes.js'
import credits from './credits.js'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
const out='dist/'
fs.mkdirSync(out,{recursive:true})
const copy=(a,b=a)=>fs.copyFileSync(a,out+b)
await build({entryPoints:['gallery.js'],bundle:true,format:'esm',minify:true,outfile:out+'gallery.js'})
for(const file of ['gallery.css','ducati.glb','kawasaki.glb','honda.glb','studio.hdr','credits.txt'])copy(file)
copy('node_modules/three/LICENSE','three.txt')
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
for(const [index,min] of [[1,12],[2,4],[4,3]]){
 assert(new Set(bikes.map(row=>row[index])).size>=min)
}
for(const row of bikes){
 const [id,img]=row
 assert(/^[a-z0-9-]+$/.test(id))
 assert(credits[img][0].startsWith('https://commons.wikimedia.org/wiki/File:'))
 assert(credits[img][2].startsWith('https://creativecommons.org/'))
 for(const key of [9,12,13,14])assert(Number.isFinite(row[key])&&row[key]>0,id)
 for(const key of [17,18,21,22])assert(row[key]>=0&&row[key]<=100,id)
}
