import * as T from './three.module.min.js'
import { mergeGeometries } from './geometry.js'
const canvas = document.querySelector('canvas'),
  hero = document.querySelector('.hero'),
  btn = document.querySelector('#explode')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
let seed = 87231
function rand() {
  seed = (1664525 * seed + 1013904223) >>> 0
  return seed / 4294967296
}
const { sin, cos, PI, pow, abs, max, min } = Math,
  tau = PI * 2
const scene = new T.Scene(),
  root = new T.Group(),
  camera = new T.PerspectiveCamera(29, 1, 0.1, 60)
let renderer
try {
  renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
} catch {
  fallback()
}
function fallback() {
  hero.classList.remove('ready', 'split')
  document.querySelector('.legend').hidden =
    canvas.hidden =
    btn.parentElement.hidden =
    document.querySelector('.hint').hidden =
      true
}
canvas.addEventListener('webglcontextlost', fallback)
if (renderer) start()
function start() {
  scene.add(root)
  const fill = new T.HemisphereLight(0xfff6ed, 0xffc399, 1.68)
  scene.add(fill)
  function light(c, i, x, y, z) {
    const l = new T.DirectionalLight(c, i)
    l.position.set(x, y, z)
    scene.add(l)
  }
  light(0xfff9eb, 2.25, -3, 5, 4)
  light(0xffefcc, 2.65, 2, 2, -3)
  light(0xfff9e9, 0.48, 3, 1, 3)
  const layers = []
  function layer(y, open) {
    const g = new T.Group()
    root.add(g)
    g.userData = { y, open }
    layers.push(g)
    return g
  }
  // A periodic rough surface shared by the bun and seared meat.
  const data = new Uint8Array(256 * 256 * 4)
  for (let i = 0; i < data.length; i += 4) {
    const a = rand() * 255
    data.set([a, a, a, 255], i)
  }
  const noise = new T.DataTexture(data, 256, 256)
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.needsUpdate = true
  noise.generateMipmaps = true
  noise.minFilter = T.LinearMipmapLinearFilter
  noise.magFilter = T.LinearFilter
  const mat = (rough, bump = 0) =>
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: rough,
      side: T.DoubleSide,
      ...(bump ? { bumpMap: noise, bumpScale: bump } : {}),
    })
  const bread = mat(0.52, 0.0035),
    meat = mat(0.75, 0.013),
    dairy = mat(0.36, 0.001),
    leaf = mat(0.51, 0.004)
  // Sweep a profile around the vertical axis, varying height, radius and colour.
  function sweep(group, m, n, k, fn) {
    const xyz = [],
      colors = [],
      uv = [],
      indices = []
    for (let j = 0; j <= k; j++)
      for (let i = 0; i <= n; i++) {
        const [x, y, z, c] = fn(i === n ? 0 : (tau * i) / n, j / k, j)
        xyz.push(x, y, z)
        colors.push(c.r, c.g, c.b)
        uv.push(i / n, j / k)
        if (i < n && j < k) {
          const a = j * (n + 1) + i,
            b = a + n + 1
          indices.push(a, b, a + 1, b, b + 1, a + 1)
        }
      }
    const geo = new T.BufferGeometry()
    for (const [name, arr, size] of [
      ['position', xyz, 3],
      ['color', colors, 3],
      ['uv', uv, 2],
    ])
      geo.setAttribute(name, new T.Float32BufferAttribute(arr, size))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const obj = new T.Mesh(geo, m)
    group.add(obj)
    return obj
  }
  const col = (hex, v = 1) => new T.Color(hex).multiplyScalar(v)
  const top = layer(0.53, 2.65),
    base = layer(-0.698, -2.64)
  function wobble(a) {
    return 0.009 * sin(a * 5) + 0.007 * cos(a * 3) + 0.005 * sin(a * 9)
  }
  function crown(r) {
    return 0.635 * pow(max(0, 1 - r * r), 0.54)
  }
  function bun(g, isTop) {
    sweep(g, bread, 168, 52, (a, t) => {
      const u = (t - 0.25) / 0.75
      let r, y, c
      if (t < 0.25) {
        r = sin(t * 2 * PI)
        y = -0.11 * cos(t * 2 * PI)
        c = col(0x8b390b).lerp(col(0xe68a29), r * r)
      } else {
        r = cos((u * PI) / 2)
        y = isTop ? crown(r) : 0.287 * pow(1 - r ** 5, 0.44)
        c = col(0xffb744).lerp(
          col(isTop ? 0xc2530b : 0xd46b14),
          min(1, u * 3.5),
        )
        if (isTop) c.lerp(col(0x9f3406), u * 0.76)
      }
      const grain =
        0.015 * sin(19 * a + u * 4) +
        0.02 * sin(8 * a - u * 13) +
        0.024 * cos(4 * a + u * 9)
      const radius =
        r * (1 + wobble(a) + 0.004 * sin(34 * a + 6 * u) + rand() * 0.003)
      y += (grain * 0.38 + rand() * 0.004) * r
      return [
        radius * cos(a),
        isTop ? y : -y,
        radius * sin(a),
        c.multiplyScalar(0.93 + grain * 2 + rand() * 0.11),
      ]
    })
  }
  bun(top, true)
  bun(base, false)
  // Actual seed geometry lies along the local tangent of the bun.
  const seeds = [],
    used = []
  for (let i = 0; i < 185; i++) {
    const a = rand() * tau,
      r = Math.sqrt(rand()) * 0.93,
      x = r * cos(a),
      z = r * sin(a)
    if (used.some((p) => (p[0] - x) ** 2 + (p[1] - z) ** 2 < 0.009)) continue
    used.push([x, z])
    const s = new T.SphereGeometry(1, 9, 6)
    s.scale(0.022 + rand() * 0.005, 0.014, 0.045 + rand() * 0.014)
    s.rotateY(rand() * PI)
    s.rotateX(Math.atan(0.69 * r * pow(1 - r * r, -0.46)))
    s.rotateY(PI / 2 - a)
    s.translate(x, crown(r) + 0.009, z)
    seeds.push(s)
  }
  top.add(
    new T.Mesh(
      mergeGeometries(seeds),
      new T.MeshStandardMaterial({ color: 0xffdda1, roughness: 0.65 }),
    ),
  )
  function patty(y, open, offset) {
    const g = layer(y, open)
    g.rotation.y = offset
    sweep(g, meat, 230, 42, (a, t) => {
      const f = PI * (t - 0.5),
        r = pow(max(0, cos(f)), 0.19),
        v = Math.sign(f) * pow(abs(sin(f)), 0.57)
      const crust =
        0.018 * sin(a * 25 + v * 3) +
        0.012 * sin(a * 65 - v * 5) +
        0.013 * cos(a * 39 + v * 8) +
        0.017 * cos(9 * a) +
        0.012 * sin(15 * a + v)
      const radius = r * (1.003 + crust + rand() * 0.027)
      const height =
        0.15 * v +
        (0.012 * sin(a * 10) +
          0.008 * sin(a * 31 + v) +
          0.022 * (rand() - 0.5)) *
          r
      const tone = rand()
      const c = col(0x341608)
        .lerp(col(0xb35120), tone * tone * 0.94)
        .multiplyScalar(0.54 + crust * 5 + 0.4 * (1 - abs(v)))
      return [radius * cos(a), height, radius * sin(a), c]
    })
  }
  patty(-0.505, -1.81, 1.4)
  patty(-0.112, -0.48, 0)
  function cheese(y, open, rot) {
    const g = layer(y, open)
    g.rotation.y = rot
    sweep(g, dairy, 160, 30, (a, t) => {
      const q = sin(PI * t),
        r =
          q *
          (0.963 / pow(abs(cos(a)) ** 7 + abs(sin(a)) ** 7, 1 / 7) +
            0.016 * sin(7 * a))
      const over = max(0, r - 1.01)
      const h =
        -5.6 * over ** 1.88 +
        0.011 * sin(6 * a) * q -
        0.043 * cos(PI * t) -
        0.012 * q
      const radial = r + 0.014 * cos(PI * t) * q
      return [
        radial * cos(a),
        h,
        radial * sin(a),
        col(0xffa408, 0.74 + 0.22 * q),
      ]
    })
  }
  cheese(-0.313, -1.15, -0.52)
  cheese(0.078, 0.16, 0.4)
  const upperCheese = layers.at(-1),
    lowerPatty = layers[2]
  const greens = layer(0.325, 1.58)
  for (let l = 0; l < 3; l++) {
    const o = sweep(greens, leaf, 220, 22, (a, t) => {
      const edge = t ** 3,
        r =
          t *
          (1.04 +
            0.062 * sin(7 * a) +
            0.036 * sin(19 * a) +
            0.015 * cos(35 * a))
      const y =
        0.045 * sin(a * 6) * t +
        0.04 * cos(a * 13) * t * t +
        edge * (0.046 * sin(31 * a) + 0.018 * cos(54 * a)) -
        0.065 * edge
      return [
        r * cos(a),
        y,
        r * sin(a),
        col(0x417005)
          .lerp(col(0xa5ca22), t ** 2)
          .multiplyScalar(0.76 + 0.22 * cos(a * 13) + rand() * 0.12),
      ]
    })
    o.rotation.y = l * 2.3
    o.position.y = (l - 1) * 0.057
  }
  const pickles = layer(0.207, 0.86)
  for (let j = 0; j < 7; j++) {
    const a = (j * tau) / 7
    const p = sweep(pickles, leaf, 64, 12, (u, t) => {
      const r = (0.32 + 0.012 * sin(u * 16)) * pow(sin(PI * t), 0.26)
      return [
        r * cos(u),
        -0.056 * cos(PI * t) + 0.007 * sin(22 * r * cos(u)),
        r * sin(u),
        col(r > 0.294 ? 0x557107 : 0xb0be36),
      ]
    })
    p.position.set(0.697 * cos(a), 0.02 * sin(3 * a), 0.697 * sin(a))
    p.rotation.z = 0.11 * sin(a)
    p.rotation.x = 0.12 * cos(a)
  }
  const sauce = layer(0.437, 2.04)
  sweep(sauce, dairy, 140, 14, (a, t) => {
    const r = (0.942 + 0.048 * sin(a * 8)) * pow(sin(t * PI), 0.3)
    return [
      r * cos(a),
      -0.064 * cos(t * PI) - 0.085 * pow(max(0, sin(9 * a)), 12) * r,
      r * sin(a),
      col(0xffae55),
    ]
  })
  const legend = document.querySelector('.legend')
  const notes = [
    [top, 'Sesame brioche'],
    [sauce, 'House sauce'],
    [greens, 'Leaf lettuce'],
    [pickles, 'Pickles'],
    [upperCheese, 'American cheese'],
    [lowerPatty, 'Smash patties'],
    [base, 'Toasted base'],
  ]
  legend.replaceChildren(
    ...notes.map(([, name]) => {
      const item = document.createElement('b')
      item.textContent = name
      return item
    }),
  )
  let target = 0,
    progress = 0,
    turn = 0,
    raf = 0,
    stamp = 0,
    scrollAngle = 0
  function render(now) {
    raf = 0
    const elapsed = min(55, now - stamp)
    stamp = now
    progress = reduce.matches
      ? target
      : progress +
        Math.sign(target - progress) *
          min(abs(target - progress), elapsed / 760)
    const t = progress * progress * (3 - 2 * progress)
    for (const g of layers)
      g.position.y = T.MathUtils.lerp(g.userData.y, g.userData.open, t)
    root.rotation.set(
      0.13 + 0.05 * t + 0.045 * scrollAngle,
      0.4 + turn + scrollAngle,
      0.155 * (1 - t),
      'ZXY',
    )
    root.scale.y = 0.88 + 0.12 * t
    root.position.y = -0.082 * (1 - t)
    camera.position.z = T.MathUtils.lerp(
      max(5.06, 4.92 / camera.aspect),
      13.6,
      t,
    )
    renderer.render(scene, camera)
    legend.hidden = progress < 0.96
    if (!legend.hidden)
      notes.forEach(([g], i) => {
        const pos = g.getWorldPosition(new T.Vector3()).project(camera)
        legend.children[i].style.top = (1 - pos.y) * 50 + '%'
      })
    hero.classList.add('ready')
    if (progress !== target) draw()
  }
  function draw() {
    if (!raf) raf = requestAnimationFrame(render)
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(min(devicePixelRatio, 1.6))
    renderer.setSize(w, h, false)
    draw()
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
  btn.onclick = () => {
    target = 1 - target
    stamp = performance.now()
    hero.classList.toggle('split', !!target)
    btn.setAttribute('aria-pressed', !!target)
    btn.querySelector('span').textContent = target ? 'Rebuild' : 'Pull apart'
    draw()
  }
  let x
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    x = e.clientX
  }
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) {
      turn += (e.clientX - x) * 0.012
      x = e.clientX
      draw()
    }
  }
  canvas.onkeydown = (e) => {
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault()
      turn += e.key === 'ArrowLeft' ? -0.32 : 0.32
      draw()
    }
    if (e.key === 'Enter') btn.click()
  }
  addEventListener(
    'scroll',
    () => {
      if (!reduce.matches && scrollY < innerHeight * 1.5) {
        scrollAngle = (scrollY / innerHeight) * 1.6
        draw()
      }
    },
    { passive: true },
  )
}
