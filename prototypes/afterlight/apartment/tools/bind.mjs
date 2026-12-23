import fs from 'node:fs/promises'
import sharp from 'sharp'
import {setTimeout as delay} from 'node:timers/promises'
const dir='edition/reading'
await fs.mkdir(dir,{recursive:true})
const path=i=>'frames/'+i+'.jpg'
const exists=p=>fs.access(p).then(()=>true,()=>false)
for(const i of [0,360]){
 await sharp(path(i)).webp({quality:94}).toFile(dir+'/'+i+'.webp')
}
// Little-endian offsets permit jumping directly to a frame, including on reverse scroll.
for(let start=0;start<360;start+=12){
 const name=dir+'/'+start+'.seq'
 if(!process.argv.includes('--force')&&await exists(name))continue
 while(!await exists(path(start+11))){
  if(!process.argv.includes('--follow'))throw Error('Missing render '+(start+11))
  await delay(2400)
 }
 await delay(120)
 const frames=[]
 for(let i=start;i<start+12;i++){
  const a=await sharp(path(i)).webp({quality:87,effort:4,smartSubsample:true}).toBuffer()
  frames.push(a)
  if([48,96,136,168,201,234,266,300,335].includes(i))await fs.writeFile(dir+'/'+i+'.webp',a)
 }
 const index=Buffer.alloc(13*4)
 let offset=index.length
 for(let j=0;j<=12;j++){
  index.writeUInt32LE(offset,j*4)
  offset+=frames[j]?.length||0
 }
 await fs.writeFile(name,Buffer.concat([index,...frames]))
 console.log(start,offset)
}
