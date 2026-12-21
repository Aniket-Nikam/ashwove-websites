// Create a portable preview with inline fonts, textures, modules and licences.
import {
  readFileSync as read,
  writeFileSync as write,
  readdirSync,
} from 'node:fs'
const text = (file) => read(file, 'utf8')
const asset = (file, mime) =>
  'data:' + mime + ';base64,' + read(file).toString('base64')
const moduleURL = (source) =>
  'data:text/javascript;base64,' + Buffer.from(source).toString('base64')
const fonts = 'public/fonts/',
  three = 'node_modules/three/'
let css = text('public/style.css').replace(
  /url\((fonts\/[^)]+)\)/g,
  (_, path) => 'url(' + asset('public/' + path, 'font/woff2') + ')',
)
css = css
  .replace('mark.svg', asset('public/mark.svg', 'image/svg+xml'))
  .replace('grain.svg', asset('public/grain.svg', 'image/svg+xml'))
const art = Object.fromEntries(
  readdirSync('public/art')
    .filter((f) => !['bean.webp', 'rings.webp'].includes(f))
    .map((f) => [f.slice(0, -5), asset('public/art/' + f, 'image/webp')]),
)
const dishes = {}
for (const f of readdirSync('public/models'))
  dishes[f.slice(0, -3)] = JSON.parse(
    text('public/models/' + f).split('export default ')[1],
  )
const imports = {
  core: asset(three + 'build/three.core.min.js', 'text/javascript'),
  three: moduleURL(
    text(three + 'build/three.module.min.js').replaceAll(
      './three.core.min.js',
      'core',
    ),
  ),
  geometry: asset(
    three + 'examples/jsm/utils/BufferGeometryUtils.js',
    'text/javascript',
  ),
}
const shop = text('public/shop.js').replaceAll(
  'art/${art}.webp',
  '${photos[art]}',
)
const model = text('public/burger.js')
  .replace('./three.module.min.js', 'three')
  .replace('./geometry.js', 'geometry')
const licenses = [
  three + 'LICENSE',
  ...readdirSync(fonts)
    .filter((f) => f.endsWith('.txt'))
    .map((f) => fonts + f),
]
  .map(text)
  .join('\n')
const page = text('public/index.html')
  .replaceAll('mark.svg', asset('public/mark.svg', 'image/svg+xml'))
  .replace('art/double.webp', art.double)
  .replace(
    /<link rel="preload"[\s\S]*?<\/head>/,
    () =>
      `<style>${css}</style><script type="importmap">${JSON.stringify({ imports })}</script></head>`,
  )
  .replace(
    '</body>',
    () =>
      `<script type="text/plain" id="licenses">${licenses}</script><script>window.dishes=${JSON.stringify(dishes)};const photos=${JSON.stringify(art)};\n${shop}</script><script type="module">${model}</script></body>`,
  )
write('Burger-Theory.html', page)
