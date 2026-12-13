const http=require('node:http'), fs=require('node:fs'), path=require('node:path')
const types={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',svg:'image/svg+xml',webp:'image/webp'}
http.createServer((req,res)=>{
 const name=req.url.split('?')[0].slice(1)||'index.html'
 const type=types[name.split('.').pop()]
 if(!type||!/^[-a-z0-9]+\.(html|css|js|svg|webp)$/.test(name))return res.writeHead(404).end()
 fs.readFile(path.join(__dirname,name),(err,data)=>err?res.writeHead(404).end():res.writeHead(200,{'Content-Type':type}).end(data))
}).listen(Number(process.argv[2]||8176),'127.0.0.1')

