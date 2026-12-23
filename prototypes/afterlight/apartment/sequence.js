const root='./reading/'
export const stops=[0,48,96,136,168,201,234,266,300,335,360]
export function sequence(onFrame,onFail){
 const decoded=new Map(), chunks=new Map(), decoding=new Set(), loading=new Set()
 let wanted=0, shown=-1, direction=1, still=false, generation=0
 const limit=matchMedia('(max-width:800px)').matches?12:21
 function display(id){
   if(!decoded.has(id)||shown===id)return
   shown=id
   onFrame(id,decoded.get(id))
 }
 const rank=i=>Math.abs(i-wanted)*(Math.sign(i-wanted)===direction?1:1.6)
 async function chunk(key){
  if(loading.has(key)||chunks.has(key)||loading.size>=3)return
  loading.add(key)
  try{
   const response=await fetch(root+key+'.seq')
   if(!response.ok)throw Error('Reading sequence unavailable')
   const data=await response.arrayBuffer()
   const index=new DataView(data)
   if(index.getUint32(48,true)!==data.byteLength)throw Error('Incomplete frame pack')
   chunks.set(key,Array.from({length:12},(_,j)=>new Blob([data.slice(index.getUint32(j*4,true),index.getUint32(j*4+4,true))],{type:'image/webp'})))
   if(chunks.size>6)chunks.delete([...chunks.keys()].sort((a,b)=>rank(b+6)-rank(a+6))[0])
  }catch{if(!still){still=true;generation++;onFail()}}
  finally{loading.delete(key);pump()}
 }
 async function decode(i,blob){
  decoding.add(i)
  const version=generation
  try{
   const image=blob?await createImageBitmap(blob):await loadImage(i)
   if(version!==generation){image.close?.();return}
   decoded.set(i,image)
   if(i===wanted||(!still&&Math.abs(i-wanted)<Math.abs(shown-wanted)))display(i)
   if(decoded.size>limit+4){
    const away=[...decoded.keys()].filter(v=>v!==shown).sort((a,b)=>rank(b)-rank(a))[0]
    decoded.get(away).close?.();decoded.delete(away)
   }
  }catch{if(!still&&blob){still=true;generation++;onFail()}else if(i===wanted)onFail(true)}
  finally{decoding.delete(i);pump()}
 }
 function loadImage(i){
  const img=new Image();img.src=root+i+'.webp';return img.decode().then(()=>img)
 }
 let blocked=false
 function pump(){
  if(blocked)return
  const key=wanted-wanted%12
  if(!still&&wanted<360){
   chunk(key)
   const ahead=key+12*direction
   if(ahead>=0&&ahead<360)chunk(ahead)
  }
  const order=[wanted]
  if(!still)for(let j=1;j<limit-3;j++){
    order.push(wanted+direction*j)
    if(j<4)order.push(wanted-direction*j)
  }
  for(const i of order){
   if(decoding.size>=3)break
   if(i<0||i>360||decoded.has(i)||decoding.has(i))continue
   const data=chunks.get(i-i%12)?.[i%12]
   if(still||i===360||i===0||data)decode(i,still?null:data)
  }
 }
 return {
  select(n,quiet){
    if(quiet!==still){generation++;still=quiet}
    if(n!==wanted)direction=n>wanted?1:-1
    wanted=n
    if(decoded.has(n))display(n)
    else if(!still&&decoded.size){
      const near=[...decoded.keys()].sort((a,b)=>Math.abs(a-n)-Math.abs(b-n))[0]
      if(Math.abs(n-near)<Math.abs(n-shown))display(near)
    }
    pump()
  },
  stop(){blocked=true}
 }
}
