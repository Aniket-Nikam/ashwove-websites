import http from 'node:http'
import fs from 'node:fs'
http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
 const mime={html:'text/html',css:'text/css',js:'text/javascript',woff2:'font/woff2',webp:'image/webp',txt:'text/plain'}[name.split('.').pop()]
 if(!mime||!/^\w+\.\w+$/.test(name)||!fs.existsSync('dist/'+name))return res.writeHead(404).end()
 res.setHeader('Content-Type',mime)
 fs.createReadStream('dist/'+name).pipe(res)
}).listen(8176,'127.0.0.1')
