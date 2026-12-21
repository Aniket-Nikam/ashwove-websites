import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
const types = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
}
createServer(async (req, res) => {
  const url = req.url.split('?')[0]
  const name = url === '/' ? '/index.html' : url
  const lib = ['/three.module.min.js', '/three.core.min.js'].includes(name)
  try {
    if (
      !/^\/[\w./-]+$/.test(name) ||
      name.includes('..') ||
      !types[extname(name)]
    )
      throw Error()
    const file =
      name === '/geometry.js'
        ? './node_modules/three/examples/jsm/utils/BufferGeometryUtils.js'
        : (lib ? './node_modules/three/build' : './public') + name
    const data = await readFile(new URL(file, import.meta.url))
    res.writeHead(200, {
      'Content-Type': types[extname(name)],
      'X-Content-Type-Options': 'nosniff',
    })
    res.end(data)
  } catch {
    res.writeHead(404)
    res.end('Not found')
  }
}).listen(8099, '127.0.0.1', () => console.log('http://127.0.0.1:8099'))
