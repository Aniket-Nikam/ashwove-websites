import {launch,url,dev} from './browser.mjs'
import fs from 'node:fs'
const s=await dev(),browser=await launch()
try{
const data={}
for(const name of ['study','draco','mesh']){
 const p=await browser.newPage()
 await p.route(url,r=>r.fulfill({contentType:'text/html',body:'<body></body>'}))
 await p.goto(url)
 const base='node_modules/three/examples/jsm/libs/'
 const path=(name==='study'?'public/':'evidence/')+name+'.glb'
 const file=fs.readFileSync(path)
 await p.route('**/codec/**',r=>r.fulfill({path:base+'draco/gltf/'+r.request().url().split('/').at(-1)}))
 await p.route('**/mesh.js',r=>r.fulfill({path:base+'meshopt_decoder.module.js',contentType:'text/javascript'}))
 await p.route('**/sample.glb',r=>r.fulfill({body:file}))
 const times=await p.evaluate(async name=>{
 const {GLTFLoader}=await import('/node_modules/three/examples/jsm/loaders/GLTFLoader.js')
 const {DRACOLoader}=await import('/node_modules/three/examples/jsm/loaders/DRACOLoader.js')
 const data=await (await fetch('/sample.glb')).arrayBuffer()
 const loader=new GLTFLoader(),times=[]
 for(let j=0;j<3;j++){
 const t=performance.now()
 if(!j&&name==='draco')loader.setDRACOLoader(new DRACOLoader().setDecoderPath('/codec/'))
 if(!j&&name==='mesh')loader.setMeshoptDecoder((await import('/mesh.js')).MeshoptDecoder)
 await loader.parseAsync(data.slice(0),'')
 times.push(Math.round(performance.now()-t))
 }
 return times
 },name)
 data[name]={bytes:file.length,times}
 console.log(name,data[name]);await p.close()
}
fs.writeFileSync('evidence/codecs.json',JSON.stringify(data,null,2))
}finally{await browser.close();await s.close()}
