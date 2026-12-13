const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const types = {
  html:'text/html; charset=utf-8', css:'text/css', js:'text/javascript', svg:'image/svg+xml',
  webp:'image/webp', png:'image/png', ico:'image/x-icon', jpg:'image/jpeg', mp3:'audio/mpeg'
}
http.createServer((req,res)=>{
  const name=req.url.split('?')[0].slice(1)||'index.html'
  const type=types[path.extname(name).slice(1)]
  if(!type || !/^[a-z0-9-]+\.[a-z0-9]+$/.test(name))return res.writeHead(404).end()
  const file=path.join(__dirname,name)
  fs.stat(file,(err,stat)=>{
    if(err||!stat.isFile())return res.writeHead(404).end()
    const size=stat.size
    let start=0,end=size-1
    const headers={'Content-Type':type,'Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff'}
    const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'')
    if(range){
      if(range[1]){
        start=Number(range[1])
        if(range[2])end=Math.min(Number(range[2]),end)
      }else start=Math.max(0,size-Number(range[2]))
      if(start>end)return res.writeHead(416,{'Content-Range':'bytes */'+size}).end()
      headers['Content-Range']='bytes '+start+'-'+end+'/'+size
    }
    res.writeHead(range?206:200,{...headers,'Content-Length':end-start+1})
    if(req.method==='HEAD')return res.end()
    const stream=fs.createReadStream(file,{start,end})
    res.on('close',()=>stream.destroy())
    stream.on('error',()=>res.destroy())
    stream.pipe(res)
  })
}).listen(Number(process.argv[2]||8176),'127.0.0.1')
