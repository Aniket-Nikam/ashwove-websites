// Export the production build to a single file for offline creative review.
import fs from 'node:fs'
const read=name=>fs.readFileSync('dist/'+name)
const files=fs.readdirSync('dist/assets')
const asset=re=>'assets/'+files.find(n=>re.test(n))
const embedded=(file,mime)=>'data:'+mime+';base64,'+read(file).toString('base64')
const font=m=>embedded(m,'font/'+m.split('.').pop())
const css=read(asset(/\.css$/)).toString().replace(/\.\/[\w-]+\.woff2?/g,m=>font("assets/"+m.slice(2)))
const book=asset(/^book-.*js$/)
const code=read(asset(/^index-.*js$/)).toString()
 .replace('./'+book.split('/')[1],embedded(book,'text/javascript'))
 .replace(/fetch\(([^)]*?\x60\.seq\x60|\x60\.\/reading\/poses\.json\x60)\)/g,'fetch(localAsset($1))')
 .replace(/\.src=([\w$]+\+[\w$]+\+\x60\.webp\x60)/g,'.src=localAsset($1)')
if(!code.includes('fetch(localAsset(')||!code.includes('.src=localAsset(')||css.includes('url(./'))throw Error('Review generated paths before exporting')
const entries=fs.readdirSync('dist/reading').map(file=>{
 const type=file.endsWith('.json')?'application/json':file.endsWith('.webp')?'image/webp':'application/octet-stream'
 return ['./reading/'+file,embedded('reading/'+file,type)]
})
const assets=Object.fromEntries(entries)
const licenses=['Bodoni.txt','DM.txt','Three.txt'].map(f=>read(f).toString()).join('\n')
const html=read('index.html').toString()
 .replace(/<link rel="stylesheet"[^>]*>/,()=>'<style>'+css+'</style>')
 .replace(/<script type="module"[^>]*><\/script>/,()=>'<script type="module">const embeddedFiles='+JSON.stringify(assets)+';function localAsset(k){return embeddedFiles[k]}\n'+code.replaceAll('</script','<\\/script')+'</script>')
 .replace('src="./reading/0.webp"',()=> 'src="'+assets['./reading/0.webp']+'"')
fs.mkdirSync('evidence/edition',{recursive:true})
fs.writeFileSync('evidence/edition/Afterlight.html',html+'\n<!--\n'+licenses+'\n-->')
