import * as T from './three.module.min.js'
import { mergeGeometries } from './geometry.js'
const canvas = document.querySelector('canvas'),
  hero = document.querySelector('.hero'),
  tour = window.tour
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
  renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: 'high-performance',
  })
} catch {
  fallback()
}
function fallback() {
  hero.classList.remove('ready')
  document.querySelector('.legend').hidden =
    canvas.hidden =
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
  const mat = () =>
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  const bread = new T.MeshPhongMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      shininess: 45,
      specular: 0x352416,
    }),
    meat = mat(),
    dairy = mat(),
    leaf = mat()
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
  const top = layer(0.51, 2.65),
    base = layer(-0.698, -2.64)
  function wobble(a) {
    return 0.009 * sin(a * 5) + 0.007 * cos(a * 3) + 0.005 * sin(a * 9)
  }
  function crown(r) {
    return 0.635 * pow(max(0, 1 - r * r), 0.54)
  }
  function bun(g, isTop) {
    sweep(g, bread, 80, 20, (a, t) => {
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
    const s = new T.SphereGeometry(1, 6, 4)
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
      new T.MeshLambertMaterial({ color: 0xffdda1 }),
    ),
  )
  function patty(y, open, offset) {
    const g = layer(y, open)
    g.rotation.y = offset
    sweep(g, meat, 144, 20, (a, t) => {
      const f = PI * (t - 0.5),
        r = pow(max(0, cos(f)), 0.19),
        v = Math.sign(f) * pow(abs(sin(f)), 0.57)
      const crust =
        0.018 * sin(a * 25 + v * 3) +
        0.012 * sin(a * 65 - v * 5) +
        0.013 * cos(a * 39 + v * 8) +
        0.017 * cos(9 * a) +
        0.012 * sin(15 * a + v)
      const radius = r * (0.997 + crust + rand() * 0.033)
      const height =
        0.15 * v +
        (0.012 * sin(a * 10) +
          0.008 * sin(a * 31 + v) +
          0.022 * (rand() - 0.5)) *
          r
      const tone = rand()
      const c = col(0x371407)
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
    sweep(g, dairy, 80, 16, (a, t) => {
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
    const o = sweep(greens, leaf, 112, 10, (a, t) => {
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
    const p = sweep(pickles, leaf, 28, 8, (u, t) => {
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
  // Keep the visible relief while submitting the pickles and lettuce in two draws.
  for (const group of [pickles, greens]) {
    const meshes = group.children.map((piece) => {
      piece.updateMatrix()
      return piece.geometry.applyMatrix4(piece.matrix)
    })
    group.clear()
    group.add(new T.Mesh(mergeGeometries(meshes), leaf))
  }
  const sauce = layer(0.437, 2.04)
  sweep(sauce, dairy, 72, 10, (a, t) => {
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
  // Shared topology and merged colour batches keep each shot small.
  const all = [root, root]
  function group(parent, x = 0, y = 0, z = 0) {
    const g = new T.Group()
    parent.add(g)
    g.position.set(x, y, z)
    return g
  }
  function dish() {
    const g = group(scene)
    all.push(g)
    return g
  }
  const box = new T.BoxGeometry(),
    ball = new T.SphereGeometry(1, 10, 7),
    palette = new Map()
  function solid(
    parent,
    shape,
    color,
    x = 0,
    y = 0,
    z = 0,
    sx = 1,
    sy = 1,
    sz = 1,
  ) {
    if (!palette.has(color))
      palette.set(
        color,
        new T.MeshPhongMaterial({ color, shininess: 34, specular: 0x382515 }),
      )
    const m = new T.Mesh(shape, palette.get(color))
    parent.add(m)
    m.position.set(x, y, z)
    m.scale.set(sx, sy, sz)
    return m
  }
  const brick = (p, c, x, y, z, w, h, d) => solid(p, box, c, x, y, z, w, h, d)
  const cyl = (p, c, r, R, h, y) =>
    solid(p, new T.CylinderGeometry(r, R, h, 52), c, 0, y)
  const hoop = (p, c, r, w, y) => {
    const m = solid(p, new T.TorusGeometry(r, w, 9, 56), c, 0, y)
    m.rotation.x = PI / 2
    return m
  }
  const cream = 0xffefc9,
    red = 0xc5210c,
    gold = 0xffb518,
    black = 0x241917
  function batch(parent) {
    // Merge static solid pieces with vertex colours in local coordinates.
    const parts = []
    for (const child of [...parent.children]) {
      if (!child.isMesh || child.material.vertexColors || child.material.map)
        continue
      child.updateMatrix()
      const copy = child.geometry.clone().applyMatrix4(child.matrix)
      const colors = new Float32Array(copy.attributes.position.count * 3)
      for (let j = 0; j < colors.length; j += 3)
        child.material.color.toArray(colors, j)
      copy.setAttribute('color', new T.BufferAttribute(colors, 3))
      parts.push(copy)
      parent.remove(child)
    }
    if (parts.length) parent.add(new T.Mesh(mergeGeometries(parts), mat()))
  }
  function printed(parent, title, ink, x, y, z, w, h) {
    const surface = document.createElement('canvas')
    surface.width = 512
    surface.height = 160
    const ctx = surface.getContext('2d')
    ctx.fillStyle = ink
    ctx.textAlign = 'center'
    ctx.font = '900 95px Arial'
    ctx.fillText(title, 256, 114, 498)
    const tex = new T.CanvasTexture(surface)
    tex.colorSpace = T.SRGBColorSpace
    const label = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: tex, transparent: true }),
    )
    label.position.set(x, y, z)
    parent.add(label)
    return label
  }
  function sandwich(chicken) {
    const g = dish(),
      crown = top.clone(),
      heel = base.clone()
    g.add(crown, heel)
    crown.position.y = chicken ? 0.35 : 0.42
    heel.position.y = -0.66
    const filling = group(g, 0, -0.29)
    sweep(filling, meat, 104, 18, (a, t) => {
      const f = PI * (t - 0.5),
        s = sin(f),
        v = rand(),
        r =
          cos(f) ** 0.28 *
          (1 + 0.033 * sin(13 * a + f) + v * (chicken ? 0.122 : 0.045))
      const tint = chicken
        ? col(0xa84206).lerp(col(0xffb022), v)
        : col(0x311313).lerp(col(0x753d21), v)
      return [
        r * cos(a),
        0.22 * Math.sign(s) * abs(s) ** 0.55 + 0.064 * v,
        r * sin(a),
        tint,
      ]
    })
    if (chicken) {
      const sauce2 = sauce.clone()
      sauce2.position.y = -0.49
      g.add(sauce2)
      for (let i = 0; i < 94; i++) {
        const a = i * 2.4,
          r = 1.01 + rand() * 0.06
        solid(
          filling,
          ball,
          [0xf79211, 0xd56904, 0xc45005][i % 3],
          r * sin(a),
          rand() * 0.26 - 0.12,
          r * cos(a),
          0.069,
          0.074,
          0.064,
        )
      }
      const slaw = group(g, 0, 0.117)
      for (let i = 0; i < 110; i++) {
        const a = i * 2.4,
          r = Math.sqrt(rand()) * 0.96
        brick(
          slaw,
          [0xe5ee82, 0xf3ecb9, 0xacc747, 0x852350][i % 4],
          sin(a) * r,
          rand() * 0.18,
          cos(a) * r,
          0.39,
          0.043,
          0.095,
        ).rotation.set(rand(), a, rand() - 0.5)
      }
      cyl(slaw, 0xc8d573, 0.86, 0.84, 0.218, -0.046)
      batch(slaw)
    } else {
      const l = greens.clone()
      l.position.y = -0.49
      g.add(l)
      cyl(g, 0xc82010, 0.974, 0.976, 0.137, 0.034)
      for (let i = 0; i < 4; i++) {
        const o = hoop(g, 0x921957, 0.49, 0.061, 0.165)
        o.position.x = 0.42 * cos((i * PI) / 2)
        o.position.z = 0.42 * sin((i * PI) / 2)
        o.rotation.y = 0.075 * i
      }
      for (let i = -3; i <= 3; i++) {
        solid(
          g,
          ball,
          0x94bb24,
          i * 0.247,
          0.305,
          0,
          0.22,
          0.133,
          1 - 0.035 * i * i,
        ).rotation.z = 0.43
      }
    }
    batch(filling)
    batch(g)
  }
  sandwich(true)
  sandwich(false)
  const fries = dish(),
    carton = group(fries)
  const sticks = []
  for (let i = 0; i < 19; i++) {
    const a = i * 2.4,
      r = Math.sqrt((i + 0.5) / 19),
      x = sin(a) * r * 0.6,
      z = cos(a) * r * 0.32
    const height = 1.13 + rand() * 0.48
    const stick = sweep(fries, bread, 12, 29, (angle, t) => {
      const d =
        ((t === 0 || t === 1 ? 0 : 0.088) * (0.92 + 0.12 * cos(t * PI * 23))) /
        Math.max(abs(sin(angle)), abs(cos(angle)))
      return [
        d * cos(angle),
        (t === 0 ? 0.034 : t === 1 ? 0.966 : t) * height,
        d * sin(angle),
        col(0xffab12).lerp(col(0xffdc5e), rand() * 0.76),
      ]
    })
    sticks.push({ stick, x, z, height })
  }
  sweep(carton, dairy, 56, 9, (a, t) => {
    const f = 1 / max(abs(sin(a)), abs(cos(a))),
      x = f * cos(a)
    return [
      x * (0.57 + 0.22 * t),
      -1.24 + 1.26 * t - 0.22 * (1 - x * x) * t * max(0, sin(a)),
      f * sin(a) * (0.32 + 0.15 * t),
      col(0xd3200b, 0.7 + 0.3 * t),
    ]
  })
  brick(carton, red, 0, -1.23, 0, 1.14, 0.035, 0.64)
  solid(carton, ball, gold, 0, -0.69, 0.403, 0.32, 0.314, 0.045)
  for (const x of [-0.09, 0.09])
    solid(carton, ball, black, x, -0.616, 0.453, 0.029, 0.06, 0.021)
  solid(
    carton,
    new T.TorusGeometry(0.14, 0.019, 6, 24, PI),
    black,
    0,
    -0.705,
    0.45,
  ).rotation.z = PI
  batch(carton)
  const rings = dish(),
    loops = []
  for (let i = 0; i < 5; i++) {
    const g = group(rings)
    const ring = new T.TorusGeometry(
      0.765 + rand() * 0.085,
      0.16 + rand() * 0.035,
      17,
      72,
    )
    const points = ring.attributes.position,
      colors = []
    for (let j = 0; j < points.count; j++) {
      const r = rand(),
        v = new T.Vector3().fromBufferAttribute(points, j)
      v.addScaledVector(
        new T.Vector3().fromBufferAttribute(ring.attributes.normal, j),
        r * 0.039,
      )
      points.setXYZ(j, v.x, v.y, v.z)
      colors.push(...col(0xb24a04).lerp(col(0xffb52a), r).toArray())
    }
    ring.computeVertexNormals()
    ring.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    g.add(new T.Mesh(ring, bread))
    loops.push(g)
  }
  const shake = dish(),
    cola = dish(),
    iceCubes = [],
    fruit = group(shake)
  function glass(g, berry) {
    const c = berry ? 0xff8096 : 0x4a1207
    cyl(g, c, 0.66, 0.443, 1.72, -0.28)
    cyl(g, 0xffe4cc, 0.454, 0.418, 0.094, -1.18)
    hoop(g, 0xffe6ca, 0.65, 0.03, 0.58)
    for (let i = 0; i < 22; i++) {
      const a = (tau * i) / 22
      const stripe = solid(
        g,
        ball,
        berry ? 0xffb2be : 0x812a0d,
        sin(a) * 0.54,
        -0.39,
        cos(a) * 0.54,
        0.05,
        0.764,
        0.047,
      )
      stripe.rotation.set(0, a, -0.125, 'YXZ')
      stripe.rotateZ(0.125)
      stripe.rotateX(0.125)
    }
    const straw = group(g, 0.26, 0.49, -0.12)
    straw.rotation.z = -0.27
    for (let i = 0; i < 12; i++)
      cyl(straw, i % 2 ? red : cream, 0.054, 0.054, 0.103, i * 0.1)
    cyl(straw, black, 0.036, 0.036, 0.006, 1.154)
    batch(straw)
    if (berry) {
      const pts = []
      for (let i = 0; i <= 99; i++) {
        const t = i / 99,
          r = 0.538 * (1 - t)
        pts.push(
          new T.Vector3(r * sin(t * 22), 0.598 + 0.696 * t, r * cos(t * 22)),
        )
      }
      solid(
        g,
        new T.TubeGeometry(new T.CatmullRomCurve3(pts), 118, 0.146, 10, false),
        cream,
      )
      cyl(g, cream, 0.11, 0.63, 0.71, 0.916)
      solid(fruit, ball, 0xbe0911, -0.095, 1.441, 0, 0.194, 0.182, 0.195)
      solid(
        fruit,
        new T.TubeGeometry(
          new T.QuadraticBezierCurve3(
            new T.Vector3(-0.09, 1.54, 0),
            new T.Vector3(-0.05, 1.86, 0),
            new T.Vector3(-0.32, 1.88, 0.035),
          ),
          12,
          0.014,
          5,
        ),
        0x4f3011,
      )
      for (let i = 0; i < 55; i++) {
        const t = rand(),
          a = t * 22,
          r = 0.66 - 0.54 * t
        brick(
          g,
          [red, gold, 0x00a999][i % 3],
          r * sin(a),
          0.648 + t * 0.696,
          r * cos(a),
          0.07,
          0.025,
          0.026,
        ).rotation.set(0, a, rand() * 3)
      }
    } else {
      for (let i = 0; i < 11; i++) {
        const a = i * 2.4,
          r = 0.39 * Math.sqrt(i / 10)
        const ice = group(g, sin(a) * r, 0.6 + 0.16 * rand(), cos(a) * r)
        ice.userData.y = ice.position.y
        iceCubes.push(ice)
        brick(ice, 0xf7c382, 0, 0, 0, 0.273, 0.23, 0.256).rotation.set(
          a,
          0.56,
          a * 0.5,
        )
      }
      const lemon = group(g, -0.47, 0.69, 0.27)
      lemon.rotation.y = -0.46
      const slice = cyl(lemon, gold, 0.38, 0.38, 0.094, 0)
      slice.rotation.x = PI / 2
      for (let i = 0; i < 10; i++)
        solid(
          lemon,
          new T.CircleGeometry(0.328, 8, (i * tau) / 10, 0.57),
          0xffed87,
          0,
          0,
          0.051,
        )
      batch(lemon)
      for (let i = 0; i < 64; i++) {
        const a = rand() * tau,
          y = rand() * 1.54 - 1,
          r = 0.56 + y * 0.124 + 0.04,
          s = 0.009 + rand() * 0.024
        solid(g, ball, 0xed9d43, r * sin(a), y, r * cos(a), s, s, s)
      }
    }
    batch(g)
  }
  glass(shake, true)
  glass(cola, false)
  const diner = dish()
  brick(diner, cream, 0, -0.28, 0, 2.95, 1.77, 1.79)
  brick(diner, red, 0, -1.12, 0, 3.27, 0.21, 2.15)
  brick(diner, red, 0, 0.58, 0, 3.1, 0.18, 2.01)
  brick(diner, black, 0, -0.45, 0.91, 2.69, 1.18, 0.04)
  for (let i = 0; i < 7; i++)
    brick(diner, 0x385663, -1.14 + i * 0.38, -0.4, 0.949, 0.336, 0.91, 0.03)
  for (let i = 0; i < 14; i++) {
    const x = -1.43 + i * 0.22
    brick(
      diner,
      i % 2 ? cream : red,
      x,
      0.25,
      1.12,
      0.222,
      0.079,
      0.69,
    ).rotation.x = 0.55
    solid(diner, ball, i % 2 ? cream : red, x, 0.05, 1.41, 0.111, 0.116, 0.043)
  }
  brick(diner, cream, 0, -0.72, 1, 2.87, 0.1, 0.34)
  for (let i = -1; i <= 1; i++) {
    const p = group(diner, i * 0.84, 0, 1.37)
    cyl(p, black, 0.042, 0.061, 0.48, -0.962)
    cyl(p, red, 0.221, 0.21, 0.114, -0.709)
    batch(p)
  }
  // Recessed window lights, chrome stools, roof trim and an open sign.
  for (let n = -1; n <= 1; n++) {
    brick(diner, gold, n * 0.84, 0.025, 0.992, 0.22, 0.04, 0.04)
    brick(diner, cream, n * 0.84, -1.19, 1.37, 0.33, 0.052, 0.25)
    brick(diner, cream, n * 0.84, -0.67, 1.38, 0.342, 0.023, 0.26)
  }
  for (let n = 0; n < 7; n++) {
    const reflection = brick(
      diner,
      0x7499a4,
      -1.17 + n * 0.38,
      -0.364,
      0.976,
      0.041,
      0.442,
      0.01,
    )
    reflection.rotation.z = -0.37
  }
  brick(diner, cream, 0, 0.585, 0, 3.16, 0.041, 2.1)
  brick(diner, black, 0.78, -0.36, 1, 0.71, 0.32, 0.055)
  printed(diner, 'OPEN', '#ffb861', 0.78, -0.372, 1.031, 0.62, 0.217)
  for (let s of [-1, 1]) {
    brick(diner, red, s * 1.46, -0.675, 0, 0.043, 0.123, 1.87)
    brick(diner, black, s * 1.487, -0.05, 0, 0.04, 0.77, 1.29)
    for (let n = -1; n <= 1; n++)
      brick(diner, 0x375766, s * 1.51, -0.058, n * 0.41, 0.021, 0.69, 0.37)
  }
  brick(diner, red, 0, 1.05, 0.14, 2.9, 0.72, 0.22)
  printed(diner, 'BURGER THEORY', '#fff1cb', 0, 1.05, 0.255, 2.66, 0.72)
  // Checker-tiled pavement grounds the miniature counter.
  brick(diner, black, 0, -1.29, 0.24, 3.65, 0.105, 3.04)
  for (let row = 0; row < 3; row++)
    for (let k = 0; k < 14; k++) {
      brick(
        diner,
        (row + k) % 2 ? cream : black,
        -1.69 + k * 0.26,
        -1.231,
        1.09 + row * 0.259,
        0.26,
        0.02,
        0.26,
      )
    }
  batch(diner)
  const mix = T.MathUtils.lerp
  const ease = (t) => t * t * (3 - 2 * t)
  const clamp = (t) => min(1, max(0, t))
  const angles = [0.44, 2.76, 5.7, 7.36, 6.25, 7.84, 6.1, 6.59, 5.83]
  const radii = [5.36, 14.1, 5.65, 5.66, 6.95, 6.88, 7.8, 7.55, 9.65]
  const tilt = [0.145, 0.12, 0.185, 0.2, 0.18, 0.37, 0.15, 0.21, 0.24]
  const banks = [0.16, 0, -0.19, 0.12, 0.18, -0.09, 0.125, -0.13, 0]
  const turns = new Float32Array(9)
  let frame = 0,
    quality = 1,
    last = 0,
    slow = 0,
    position = 0,
    disabled = false
  const shadow = document.querySelector('#shadow'),
    sparks = document.querySelector('.sparks')
  const mobile = matchMedia('(max-width:760px)')
  function pose() {
    frame = 0
    if (disabled) return
    const p = position,
      i = Math.floor(p),
      j = min(8, i + 1),
      u = p - i,
      v = ease(u),
      travel = sin(v * PI)
    const blend = (a) => mix(a[i], a[j], v)
    const apart =
      ease(clamp((p - 0.05) / 0.81)) * (1 - ease(clamp((p - 1.16) / 0.47)))
    for (const [n, g] of layers.entries()) {
      const { y, open } = g.userData
      g.position.y = mix(y, open, apart)
      g.position.x = 0.12 * apart * sin(n * 2 + p * 4)
      g.rotation.z = 0.055 * apart * cos(n * 3) + 0.16 * travel * sin(n * 1.9)
      g.rotation.y =
        ([0, 0, 1.4, 0, -0.52, 0.4, 0, 0, 0][n] || 0) +
        0.42 * apart * cos(n * 3)
    }

    const angle = blend(angles),
      elevation =
        blend(tilt) + travel * (i === 0 ? 0.18 : i === 2 ? 0.43 : 0.088)
    const distance =
      blend(radii) *
      (1 - (i === 0 ? -0.035 : i === 2 ? 0.08 : 0.04) * travel) *
      max(1, 1.1 / camera.aspect)
    camera.position
      .set(
        sin(angle) * cos(elevation),
        sin(elevation),
        cos(angle) * cos(elevation),
      )
      .multiplyScalar(distance)
    camera.lookAt(0, 0, 0)
    camera.rotateZ(-blend(banks))
    camera.updateMatrixWorld()
    const side = new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 0)
    const up = new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 1)
    const radius = distance * Math.tan(T.MathUtils.degToRad(camera.fov / 2))
    const mobileShift = mobile.matches ? -0.25 * apart : -0.12 * apart
    for (const obj of all) obj.visible = false
    function place(id, offset) {
      const g = all[id]
      g.visible = true
      g.position
        .copy(side)
        .multiplyScalar((offset + mobileShift) * radius * camera.aspect)
      g.position.addScaledVector(
        up,
        [-0.068, -0.068, -0.04, -0.04, -0.02, 0, -0.26, -0.16, -0.032][id] +
          0.18 * sin(PI * offset),
      )
      g.scale.set(1, id < 2 ? 0.88 + 0.12 * apart : 1, 1)
      g.rotation.y = turns[id === 1 ? 0 : id] + 0.27 * offset
      g.rotation.x = 0.13 * offset
      g.rotation.z = 0
      if (id === 8) g.rotation.y = turns[8]
    }
    if (i === 0 || i === 8) place(i, 0)
    else {
      // Hand the frame from one object to the next on a common camera plane.
      const q = ease(clamp((u - 0.23) / 0.54)),
        dir = i % 2 ? 1 : -1
      // Stage a two-object exchange inside the lens, with one receding in depth.
      function exchange(id, f, sign) {
        place(id, 0)
        const obj = all[id],
          depth = 0.78 * f
        obj.position.addScaledVector(
          side,
          sign * 0.615 * sin(PI * f) * camera.aspect * radius,
        )
        obj.position.addScaledVector(
          up,
          radius * (id % 2 ? -0.25 : 0.25) * sin(PI * f),
        )
        obj.position.addScaledVector(camera.position, -depth)
        obj.scale.multiplyScalar(1 - f * f)
        obj.rotation.z = sign * f * 0.56
      }
      if (i === 5) {
        // Move through the centre of a real onion ring, revealing the shake beyond it.
        if (q < 0.99) {
          place(i, 0)
          rings.quaternion
            .copy(camera.quaternion)
            .slerp(
              new T.Quaternion().setFromEuler(new T.Euler(0, turns[5], 0)),
              1 - ease(clamp(q * 2)),
            )
          rings.position.lerp(camera.position, q * 0.94)
        }
        if (q > 0) {
          place(j, 0)
          shake.scale.setScalar(q ** 1.35)
          shake.position.addScaledVector(up, -0.45 * (1 - q))
        }
      } else if (i === 7) {
        if (q < 1) {
          exchange(i, q, -1)
          cola.rotation.z = q * 0.63
        } else cola.rotation.z = 0
        if (q > 0) {
          place(j, 0)
          diner.scale.setScalar(q)
          diner.rotation.y += (1 - q) * PI
          diner.position.addScaledVector(up, -radius * (1 - q))
        }
      } else if (i === 3) {
        if (q < 1) {
          exchange(i, q, -1)
          all[i].rotation.z = -q * 0.45
        }
        if (q > 0) {
          exchange(j, 1 - q, 1)
        }
      } else {
        if (q < 1) exchange(i, q, -dir)
        if (q > 0) exchange(j, 1 - q, dir)
      }
    }
    if (fries.visible) {
      const spread = sin(clamp((p - 3.32) / 1.32) * PI)
      sticks.forEach(({ stick, x, z }, n) => {
        stick.position.set(
          x * (1 + spread * 0.17),
          -0.33 +
            spread * (0.13 + 0.085 * cos(n * 2)) +
            1.01 * (1 - ease(clamp((p - 3.46 - 0.014 * n) * 3.85))),
          z,
        )
        stick.rotation.z = -x * (0.55 + 0.51 * spread)
        stick.rotation.x = z * 1.2
      })
    }
    if (rings.visible) {
      const unfold = ease(clamp((p - 4.51) * 2.15)),
        portal = ease(clamp((p - 5.23) / 0.25))
      loops.forEach((g, n) => {
        g.position.y = (n - 2) * (0.39 + 0.14 * (1 - unfold) + portal * 2.98)
        g.position.x = 0.12 * sin(n * 3 + 0.4) * (1 - portal)
        g.rotation.set(
          (PI * 0.5 * unfold + 0.1 * sin(n * 3.5 + p)) * (1 - portal),
          0.33 * (1 - unfold) * n,
          0.3 * n,
        )
      })
    }
    if (shake.visible) {
      const drop = clamp((6 - p) * 2.52)
      fruit.position.y = drop * drop * 1.55
      fruit.position.x = -0.4 * drop
    }
    if (cola.visible)
      iceCubes.forEach((cube, n) => {
        const fall = clamp((6.78 - p) * 3 + n * 0.059)
        cube.position.y = cube.userData.y + fall * fall * (0.88 + n * 0.086)
        cube.rotation.y = fall * PI
      })
    renderer.render(scene, camera)
    legend.hidden = apart < 0.93
    if (!legend.hidden) {
      for (let n = 0; n < notes.length; n++) {
        const pos = notes[n][0]
          .getWorldPosition(new T.Vector3())
          .project(camera)
        legend.children[n].style.top = (1 - pos.y) * 50 + '%'
      }
    }
    shadow.style.transform =
      'scaleX(' + (1 - 0.59 * apart - 0.25 * travel) + ')'
    sparks.style.opacity = (1 - apart) * (1 - travel)
    hero.classList.add('ready')
  }
  function draw() {
    if (!frame) frame = requestAnimationFrame(pose)
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(
      min(devicePixelRatio, 1.45, Math.sqrt(410000 / (w * h))) * quality,
    )
    renderer.setSize(w, h, false)
    draw()
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
  tour.render = (p) => {
    position = p
    const now = performance.now(),
      delay = now - last
    last = now
    if (delay < 110 && delay > 26) slow++
    else if (delay < 22) slow = max(0, slow - 1)
    if (slow > 9 && quality > 0.75) {
      quality = 0.74
      resize()
    }
    if (frame) cancelAnimationFrame(frame)
    pose()
  }
  canvas.addEventListener('webglcontextlost', () => {
    disabled = true
  })
  function rotate(delta) {
    const k = Math.round(position)
    turns[k === 1 ? 0 : k] += delta
    draw()
  }
  let x
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    x = e.clientX
  }
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) {
      rotate((e.clientX - x) * 0.011)
      x = e.clientX
    }
  }
  canvas.onkeydown = (e) => {
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault()
      rotate(e.key === 'ArrowLeft' ? -0.32 : 0.32)
    }
    if (e.key === 'Enter')
      tour.go(
        Math.round(position) === 0
          ? 1
          : Math.round(position) === 1
            ? 0
            : Math.round(position) + 1,
      )
  }
  position = reduce.matches ? Math.round(tour.position) : tour.position
}
