import * as T from './three.module.min.js'
import { mergeGeometries } from './geometry.js'
const canvas = document.querySelector('canvas'),
  hero = document.querySelector('.hero'),
  tour = window.tour
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const { sin, cos, PI, max, min } = Math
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
  const fill = new T.HemisphereLight(0xfff6ed, 0xffc399, 1.95)
  scene.add(fill)
  function light(c, i, x, y, z) {
    const l = new T.DirectionalLight(c, i)
    l.position.set(x, y, z)
    scene.add(l)
  }
  light(0xfff9eb, 1.85, -3, 5, 4)
  light(0xffefcc, 1.18, 2, 2, -3)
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

  for (let i = 2; i <= 8; i++) dish()
  const legend = document.querySelector('.legend'),
    notes = [],
    cubes = []
  // The photograph only captured patches of the paper container. Fit the
  // scanned food inside a closed, turned diner bowl, including its underside.
  function serveFries(pile) {
    const { geometry, material } = pile
    const pos = geometry.attributes.position
    const tint = new Float32Array(pos.count * 3)
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) + 0.105,
        z = pos.getZ(i)
      const r = Math.hypot(x, z)
      const y = pos.getY(i) + 0.042 * z
      // Tuck the irregular scanned edge below the glaze without flattening
      // the chips which project above it. The original rim is slightly tilted.
      const wall =
        T.MathUtils.smoothstep(r, 0.76, 0.91) *
        (1 - T.MathUtils.smoothstep(y, 0.035, 0.115))
      const h = y + 0.052 - 0.14 * wall
      const limit =
        0.86 + 0.68 * min(0, h) + 0.24 * T.MathUtils.smoothstep(h, 0.035, 0.14)
      const k = min(1, limit / max(r, 0.001))
      pos.setXYZ(i, x * k, max(-0.41, h), z * k)
      const ao = 0.47 + 0.53 * T.MathUtils.smoothstep(h, -0.13, 0.19)
      tint.set([ao, ao * 0.87, ao * 0.68], i * 3)
    }
    geometry.setAttribute('color', new T.BufferAttribute(tint, 3))
    material.vertexColors = true
    finishStack([pile], true)
    material.roughness = 0.54
    // Neutral paper and blue-black capture gaps appear between fry ends.
    // Bring only those pixels into the warm shadow cast by the food.
    const crust = material.onBeforeCompile
    material.onBeforeCompile = (shader) => {
      crust(shader)
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
        float warmth = (diffuseColor.r-diffuseColor.b)/max(.025,diffuseColor.r);
        float paper = (1.-smoothstep(.12,.49,warmth)) *
          (1.-smoothstep(.08,.24,localPoint.y)) * smoothstep(.48,.76,length(localPoint.xz));
        vec3 shadow = vec3(.34,.161,.061)*(.57+diffuseColor.r+pores);
        diffuseColor.rgb=mix(diffuseColor.rgb,shadow,paper);
        #include <color_fragment>
        `,
      )
    }

    // Radii ascend from the recessed bottom across the foot, up the outer
    // wall and over a rolled lip before returning along the inner surface.
    const profile = [
      [0, -0.518],
      [0.39, -0.518],
      [0.41, -0.527],
      [0.42, -0.55],
      [0.43, -0.556],
      [0.477, -0.556],
      [0.488, -0.55],
      [0.494, -0.53],
      [0.502, -0.519],
      [0.555, -0.507],
      [0.611, -0.48],
      [0.68, -0.43],
      [0.748, -0.36],
      [0.808, -0.28],
      [0.866, -0.19],
      [0.91, -0.104],
      [0.914, -0.095],
      [0.92, -0.082],
      [0.924, -0.073],
      [0.934, -0.048],
      [0.937, -0.041],
      [0.958, 0.015],
      [0.96, 0.027],
      [0.955, 0.039],
      [0.945, 0.046],
      [0.931, 0.048],
      [0.917, 0.043],
      [0.907, 0.032],
      [0.898, 0.011],
      [0.885, -0.018],
      [0.86, -0.08],
      [0.8, -0.2],
      [0.72, -0.308],
      [0.62, -0.39],
      [0.51, -0.449],
      [0.4, -0.46],
      [0, -0.46],
    ]
    serveCeramic(pile.parent, profile, true)
  }
  function serveCeramic(parent, profile, bowl) {
    const shell = new T.LatheGeometry(
      profile.map(([r, y]) => new T.Vector2(r, y)),
      128,
    )
    const colors = new Float32Array(shell.attributes.position.count * 3)
    const color = new T.Color()
    for (let i = 0; i < colors.length / 3; i++) {
      const j = i % profile.length
      const band = j === 16 || j === 17 || (bowl && j >= 20 && j <= 23)
      const shade =
        bowl && j >= 27 ? max(0.12, 1 + 4 * profile[j][1]) : j < 8 ? 0.68 : 1
      color
        .set(band ? 0xc42817 : 0xfff2d8)
        .multiplyScalar(shade)
        .toArray(colors, i * 3)
    }
    shell.setAttribute('color', new T.BufferAttribute(colors, 3))
    parent.add(
      new T.Mesh(
        shell,
        new T.MeshStandardMaterial({
          vertexColors: true,
          roughness: 0.24,
        }),
      ),
    )
  }
  function chickenPlate(pile) {
    // The scan ends in a ragged skirt. Sink that skirt behind a glazed rim.
    const pos = pile.geometry.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        z = pos.getZ(i),
        y = pos.getY(i)
      const r = Math.hypot(x, z)
      const edge = T.MathUtils.smoothstep(r, 0.78, 0.96)
      const amount =
        T.MathUtils.smoothstep(r, 0.68, 0.84) *
        (1 - T.MathUtils.smoothstep(y, -0.26, -0.18))
      pos.setXYZ(
        i,
        x * (1 - 0.07 * amount),
        max(y - 0.055 * amount, -0.39 + 0.066 * edge),
        z * (1 - 0.07 * amount),
      )
    }
    serveCeramic(
      pile.parent,
      [
        [0, -0.413],
        [0.54, -0.413],
        [0.56, -0.434],
        [0.61, -0.434],
        [0.63, -0.418],
        [0.72, -0.407],
        [0.8, -0.387],
        [0.89, -0.352],
        [0.982, -0.314],
        [1.005, -0.297],
        [1.011, -0.282],
        [1.005, -0.27],
        [0.99, -0.264],
        [0.965, -0.265],
        [0.95, -0.267],
        [0.928, -0.271],
        [0.92, -0.273],
        [0.909, -0.276],
        [0.902, -0.278],
        [0.88, -0.284],
        [0.824, -0.305],
        [0.756, -0.34],
        [0.68, -0.36],
        [0, -0.36],
      ],
      false,
    )
  }

  function servingBoard(parts) {
    // Keep the photographed top, flatten just its perimeter and add edge grain.
    for (const part of parts) {
      const pos = part.geometry.attributes.position
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i),
          y = pos.getY(i),
          z = pos.getZ(i)
        const edge = max(Math.abs(x), Math.abs(z) / 0.706)
        const blend =
          T.MathUtils.smoothstep(edge, 0.9, 0.995) *
          (1 - T.MathUtils.smoothstep(y, -0.3, -0.27))
        pos.setY(i, mix(y, -0.313, blend))
      }
    }
    const wood = new T.BoxGeometry(2.026, 0.094, 1.438, 64, 6, 46)
    const a = wood.attributes.position
    const core = new T.Vector3(0.994, 0.028, 0.7)
    const lower = core.clone().negate()
    const corner = new T.Vector3(),
      v = new T.Vector3()
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i)
      corner.copy(v).clamp(lower, core)
      v.sub(corner).setLength(0.019).add(corner)
      a.setXYZ(i, v.x, v.y, v.z)
    }
    wood.computeVertexNormals()
    const maple = new T.MeshStandardMaterial({
      color: 0xe7ae70,
      roughness: 0.53,
    })
    maple.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying vec3 boardPoint;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nboardPoint=position;',
        )
      shader.fragmentShader =
        'varying vec3 boardPoint;\n' +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `
        #include <color_fragment>
        vec3 p = boardPoint;
        float grain = p.z*120. + p.y*245. + 1.4*sin(p.x*6.+p.z*20.) + sin(p.x*16.+p.y*40.)*.4;
        float stripe = pow(.5+.5*sin(grain), 4.);
        diffuseColor.rgb *= .94 - stripe*.23 + .055*sin(2.3*grain) + .06*sin(46.*p.z);
        `,
        )
    }
    const base = new T.Mesh(wood, maple)
    base.position.y = -0.365
    parts[0].parent.add(base)
  }

  function studioGlass(mesh) {
    const mat = mesh.material
    mat.transparent = true
    mat.depthWrite = false
    mat.roughness = 0.14
    mat.side = T.FrontSide
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        vec3 reflected=reflect(-normalize(vViewPosition),normal);
        float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
        float windowLight=smoothstep(.92,.97,dot(reflected,normalize(vec3(-.8,.26,.54))));
        float strip=1.-smoothstep(.018,.057,abs(reflected.x-.82));
        float gloss=windowLight*.48 + strip*.33 + edge*.64;
        outgoingLight=vec3(.87,.92,1.)*(.62+gloss);
        diffuseColor.a=clamp(.055+gloss,0.,.87);
        #include <opaque_fragment>
      `,
      )
    }
  }
  // Shared volume in ingredient space keeps the sear attached during rotation.
  function createGrain() {
    const noise = new Uint8Array(64 ** 3)
    let seed = 9021
    for (let i = 0; i < noise.length; i++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      noise[i] = seed >>> 24
    }
    const grain = new T.Data3DTexture(noise, 64, 64, 64)
    grain.format = T.RedFormat
    grain.magFilter = T.LinearFilter
    grain.minFilter = T.LinearMipmapLinearFilter
    grain.generateMipmaps = true
    grain.wrapS = grain.wrapT = grain.wrapR = T.RepeatWrapping
    grain.needsUpdate = true
    return grain
  }
  const grain = createGrain()
  function finishStack(parts, soft = false) {
    parts.forEach(({ material }, i) => {
      const beef = i === 7 || i === 8,
        bread = i === 6 || i === 0
      if (material.roughnessMap || i >= 10) return
      material.roughness = beef
        ? 0.57
        : bread
          ? 0.65
          : i === 5
            ? 0.41
            : i === 9
              ? 0.58
              : 0.34
      const strength = soft
        ? 0.16
        : beef
          ? 0.33
          : bread
            ? 0.46
            : i === 9
              ? 0.33
              : 0.2
      material.onBeforeCompile = (shader) => {
        shader.uniforms.grainVolume = { value: grain }
        shader.uniforms.relief = { value: strength }
        shader.vertexShader =
          'varying vec3 localPoint;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\nlocalPoint=position;',
          )
        shader.fragmentShader =
          'varying vec3 localPoint; uniform highp sampler3D grainVolume; uniform float relief;\n' +
          shader.fragmentShader
            .replace(
              '#include <map_fragment>',
              `
          #include <map_fragment>
          float fine=texture(grainVolume,localPoint*3.2).r-.5;
          float crust=texture(grainVolume,localPoint*.88).r-.5;
          float pores=(fine*.72+crust*.68)*relief;
          diffuseColor.rgb*=clamp(1.+pores*1.5,.26,1.84);
        `,
            )
            .replace(
              '#include <normal_fragment_maps>',
              `
          #include <normal_fragment_maps>
          vec3 dx=dFdx(-vViewPosition), dy=dFdy(-vViewPosition);
          vec3 a=cross(dy,normal), b=cross(normal,dx);
          float det=dot(dx,a);
          vec3 slope=dFdx(pores)*a+dFdy(pores)*b;
          normal=normalize(normal-.003*sign(det)*slope/max(abs(det),1e-9));
        `,
            )
      }
    })
  }
  const contact = { value: 1 }
  function stack(parts) {
    finishStack(parts)
    // Centre each pivot on the ingredient, with a second seared layer below.
    function slice(ids, original, y, open, height, label, turn = 0, width = 1) {
      const g = layer(y, open),
        pivot = group(g)
      pivot.rotation.y = turn
      pivot.scale.set(width, height, width)
      for (const id of ids) {
        const o = parts[id].clone()
        o.position.y = -original
        pivot.add(o)
      }
      if (label) {
        notes.push([g, label])
        const b = document.createElement('b')
        b.textContent = label
        legend.append(b)
      }
    }
    for (const n of [7, 8]) parts[n].material.color.setRGB(0.93, 0.8, 0.7)
    parts[9].material.color.setRGB(0.75, 0.86, 0.49)
    for (const i of [0, 6]) {
      parts[i].material.color.setRGB(1.07, 0.71, 0.46)
      parts[i].material.normalScale.setScalar(0.85)
    }
    parts[5].material.color.setRGB(1, 0.78, 0.52)
    // Bake soft edge shading into the shared vertices once.
    parts.forEach(({ geometry, material }, i) => {
      const a = geometry.attributes.position
      const shade = new Float32Array(a.count * 3)
      for (let k = 0; k < a.count; k++) {
        const y = a.getY(k),
          r = Math.hypot(a.getX(k), a.getZ(k))
        let value = 0.52 + 0.48 * T.MathUtils.smoothstep(r, 0.38, 0.86)
        if (i === 6) value = 0.51 + 0.55 * T.MathUtils.smoothstep(y, 0.08, 0.43)
        if (i === 0) value = 1 - 0.55 * T.MathUtils.smoothstep(y, -0.57, -0.35)
        if (i === 7 || i === 8)
          value *= 0.93 + 0.05 * Math.sin(72 * y + 4 * Math.cos(64 * r))
        if (i === 5)
          value *= 0.74 + 0.35 * T.MathUtils.smoothstep(r, 0.65, 0.98)
        shade.fill(value, k * 3, k * 3 + 3)
      }
      // Fade occlusion as neighbouring ingredients lift away from one another.
      if (i >= 1 && i <= 4) {
        material.normalScale.setScalar(0.45)
        material.color.setRGB(0.87, 0.74, 0.61)
        const addTexture = material.onBeforeCompile
        material.onBeforeCompile = (shader, gl) => {
          addTexture(shader, gl)
          shader.vertexShader =
            'varying float cut;\n' +
            shader.vertexShader.replace(
              '#include <begin_vertex>',
              '#include <begin_vertex>\ncut=abs(normal.y);',
            )
          shader.fragmentShader =
            'varying float cut;\n' +
            shader.fragmentShader.replace(
              '#include <roughnessmap_fragment>',
              `
            diffuseColor.rgb=mix(vec3(.63,.014,.006)*(.98+pores*.3),diffuseColor.rgb,smoothstep(.64,.98,cut));
            #include <roughnessmap_fragment>
          `,
            )
        }
      }
      const setup = material.onBeforeCompile
      material.customProgramCacheKey = () => 'stack-' + setup.toString()
      material.onBeforeCompile = (shader, gl) => {
        setup.call(material, shader, gl)
        shader.uniforms.stackContact = contact
        shader.vertexShader =
          'attribute float cover; varying float vCover;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\nvCover=cover;',
          )
        shader.fragmentShader =
          'uniform float stackContact; varying float vCover;\n' +
          shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            'outgoingLight*=1.-stackContact*vCover;\n#include <opaque_fragment>',
          )
      }
      const cover = new Float32Array(a.count)
      for (let n = 0; n < a.count; n++) {
        const r = Math.hypot(a.getX(n), a.getZ(n)),
          y = a.getY(n)
        const inset = 1 - T.MathUtils.smoothstep(r, 0.63, 1.01)
        if (i === 0 || i === 6 || i === 12) cover[n] = 0
        else if (i >= 10) cover[n] = 0.42 + 0.5 * inset
        else if (i === 7 || i === 8)
          cover[n] =
            inset * (0.25 + 0.51 * T.MathUtils.smoothstep(y, -0.28, -0.15))
        else if (i === 5) cover[n] = inset * 0.69
        else cover[n] = 0.1 + 0.58 * inset
      }
      geometry.setAttribute('cover', new T.BufferAttribute(cover, 1))
      material.vertexColors = true
      geometry.setAttribute('color', new T.BufferAttribute(shade, 3))
    })
    slice([0, 10], -0.57, -0.65, -1.91, 0.82, 'Toasted heel', 0, 0.994)
    slice([7], -0.25, -0.43, -1.32, 0.8, 'Beef', 1.4, 1.05)
    slice([5], -0.18, -0.35, -0.89, 0.84, 'Cheddar', 1.06, 1.06)
    slice([8], -0.25, -0.19, -0.36, 0.8, 'Beef', 0, 1.07)
    slice([5], -0.18, -0.105, 0.08, 0.95, 'Cheddar', 0, 1.08)
    slice([1, 2, 3, 4], 0, 0.059, 0.59, 0.83, 'Tomato', 0, 1.13)
    slice([9], -0.03, 0.172, 1.13, 1.06, 'Greens', 0, 1.07)
    slice([6, 11, 12], 0.43, 0.551, 1.87, 0.81, 'Golden bun', 0.42, 1.055)
  }
  const files = [
    'double',
    null,
    'bird',
    'bacon',
    'fries',
    'board',
    'shake',
    'cola',
    'cake',
  ]
  const pending = new Map()
  async function load(id) {
    const key = files[id]
    const data =
      window.dishes?.[key] ?? (await import('./models/' + key + '.js')).default
    const parts = await unpack(
      Uint8Array.fromBase64
        ? Uint8Array.fromBase64(data).buffer
        : Uint8Array.from(atob(data), (x) => x.charCodeAt(0)).buffer,
    )
    // Schedule background uploads in separate frames, before the first close-up.
    if (id && !disabled) {
      const maps = new Set(
        parts.flatMap(({ material: m }) => [
          m.map,
          m.normalMap,
          m.roughnessMap,
        ]),
      )
      for (const map of maps) {
        if (!map) continue
        if (Math.abs(position - id) > 1)
          await new Promise(requestAnimationFrame)
        if (disabled) return
        renderer.initTexture(map)
      }
    }
    if (!id) stack(parts)
    else {
      const pivot = group(all[id])
      pivot.add(...parts)
      if (id === 2) chickenPlate(parts[0])
      if (id === 4) serveFries(parts[0])
      if (id === 5) servingBoard(parts)
      if (id === 6) {
        pivot.remove(...parts.slice(9))
        const axis = new T.Vector3(0.41, 1, -0.25).normalize()
        const upright = new T.Quaternion().setFromUnitVectors(
          axis,
          new T.Vector3(0, 1, 0),
        )
        const offset = new T.Vector3(0.23, 0, 0.01).applyQuaternion(upright)
        for (const mesh of pivot.children) {
          mesh.quaternion.copy(upright)
          mesh.position.copy(offset)
        }
        pivot.rotation.y = 2.18
        pivot.position.y = -0.035
        studioGlass(parts[0])
        parts[5].position.add(new T.Vector3(-0.048, -0.11, 0.145))
        // Fit the scoop inside the tapered glass below the fill line.
        const scoop = parts[5]
        scoop.updateMatrix()
        const local = scoop.matrix.clone().invert()
        const xyz = scoop.geometry.attributes.position
        const point = new T.Vector3()
        for (let n = 0; n < xyz.count; n++) {
          point.fromBufferAttribute(xyz, n).applyMatrix4(scoop.matrix)
          const radius = max(0.04, 0.264 + 0.28 * min(0.13, point.y))
          const scale = min(
            1,
            radius / max(0.001, Math.hypot(point.x, point.z)),
          )
          point.x *= scale
          point.z *= scale
          point.applyMatrix4(local)
          xyz.setXYZ(n, point.x, point.y, point.z)
        }
        parts[5].material.color.setHex(0xffadbb)
        finishStack([parts[5], parts[6], parts[7]], true)
        const berry = parts[5].material
        const textured = berry.onBeforeCompile
        berry.onBeforeCompile = (shader) => {
          textured(shader)
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <roughnessmap_fragment>',
            `
            diffuseColor.rgb*=mix(vec3(1.),vec3(.54,.04,.085),smoothstep(.3,.46,fine));
            #include <roughnessmap_fragment>
          `,
          )
        }
        parts[7].position.y -= 0.095
        parts[8].position.y -= 0.095
        const cream = new T.Mesh(
          new T.CylinderGeometry(0.306, 0.115, 0.68, 64),
          parts[5].material,
        )
        cream.position.y = -0.178
        pivot.add(cream)
      }
      if (id === 7) {
        pivot.position.x = 0.17
        studioGlass(parts[0])
        cubes.push(parts[1], parts[4])
      }
    }
    if (!disabled) {
      if (id && Math.abs(position - id) > 1)
        await renderer.compileAsync(all[id], camera, scene)
      if (all[Math.round(position)] === all[id] || Math.abs(id - position) < 1)
        draw()
    }
  }
  function prepare(id) {
    if (id === 1) id = 0
    if (id === 9) return
    if (!pending.has(id))
      pending.set(
        id,
        load(id).catch((e) => console.warn('Using menu image', files[id], e)),
      )
    return pending.get(id)
  }
  async function warm() {
    for (const id of [0, 2, 3, 4, 5, 6, 7, 8]) {
      await prepare(id)
      await new Promise((resolve) => setTimeout(resolve, 70))
    }
  }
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

  const angles = [0.53, 3.95, 6.7, 7, 6.13, 5.91, 6.62, 6.39, 7.52, 5.83]
  const radii = [4.52, 10.62, 4.25, 4.2, 4.35, 4.55, 4.86, 4.98, 4.35, 9.15]
  const tilt = [0.135, 0.12, 0.61, 0.15, 0.61, 0.61, 0.25, 0.21, 0.53, 0.24]
  const banks = [0.17, 0, -0.12, 0.15, 0.17, -0.13, 0.07, -0.09, 0.13, 0]
  const turns = new Float32Array(10)
  let frame = 0,
    moving = false,
    settleTimer,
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
      j = min(9, i + 1),
      u = p - i,
      v = ease(u),
      travel = sin(v * PI)
    const blend = (a) => mix(a[i], a[j], v)
    const apart =
      ease(clamp((p - 0.05) / 0.81)) * (1 - ease(clamp((p - 1.16) / 0.31)))
    contact.value = 1 - ease(clamp(apart * 3))
    for (const [n, g] of layers.entries()) {
      const { y, open } = g.userData
      g.position.y = mix(y, open, apart)
      g.position.x = 0.08 * apart * sin(n * 2 + p * 4)
      g.rotation.z = 0.034 * apart * cos(n * 3) + 0.053 * travel * sin(n * 1.9)

      g.rotation.y = 0.51 * apart * cos(n * 3)
    }
    const angle = blend(angles),
      elevation =
        blend(tilt) + travel * (i === 0 ? 0.135 : i === 2 ? 0.43 : 0.088)
    const distance =
      blend(radii) *
      (1 - (i === 0 ? -0.012 : i === 2 ? 0.13 : 0.06) * travel) *
      max(1, (1.19 - 0.38 * apart) / camera.aspect)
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
        (id === 2 || id === 8 ? 0.095 : 0.017) * radius,
      )
      g.scale.setScalar(1)
      g.rotation.set(0, turns[id === 1 ? 0 : id] + 0.27 * offset, 0)
    }
    if (i === 0 || i === 9) place(i, 0)
    else {
      const q = ease(
        clamp((u - (i === 1 ? 0.28 : 0.08)) / (i === 1 ? 0.65 : 0.84)),
      )
      function sweep(id, f, sign) {
        if (f >= 1) return
        // Two arcs share the focal plane. Shrink in perspective before crossing its edge.
        const hand = i % 2 ? 1 : -1
        const orbit = sign * hand * sin(f * PI * 0.66)
        place(id, orbit * 0.57)
        const g = all[id]
        g.rotation.y += sin(f * PI) * 0.62
        g.rotation.z = sign * f * 0.45
        g.position.addScaledVector(up, radius * orbit * (i === 4 ? 0.52 : 0.31))
        const scale =
          ((distance / radii[id]) * (1 - f * f)) /
          max(1, (1.19 - 0.38 * apart) / camera.aspect)
        if (id === 1) {
          const close = ease(clamp((u - 0.13) / 0.31))
          g.scale.setScalar(
            ((distance / mix(radii[1], radii[0], close)) * (1 - f * f)) /
              max(1, (1.19 - 0.38 * apart) / camera.aspect),
          )
        } else g.scale.setScalar(scale)
        g.position.addScaledVector(camera.position, -0.58 * f)
        if (id === 9) {
          g.rotation.y += f * 1.3
          g.position.addScaledVector(up, -radius * f)
        }
      }
      sweep(i, q, -1)
      sweep(j, 1 - q, 1)
    }
    for (let n = 0; n < cubes.length; n++) {
      const f = clamp((6.94 - p) * 2.6 + n * 0.12)
      cubes[n].position.y = f * f * 1.25
    }
    const active = Math.round(p)
    prepare(active)
    if (p >= 3) prepare(8)
    if (!all[active].children.length) {
      hero.classList.remove('ready')
      legend.hidden = true
      return
    }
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
    // Supersample still frames, including on 1x desktop displays.
    const limit = moving ? 880000 : 3200000
    const ratio = min(
      moving ? 1.4 : 2.5,
      max(moving ? 1 : 2, devicePixelRatio),
      Math.sqrt(limit / (w * h)),
    )
    if (
      canvas.width !== Math.floor(w * ratio) ||
      canvas.height !== Math.floor(h * ratio)
    )
      renderer.setDrawingBufferSize(w, h, ratio)
    draw()
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
  function motion() {
    if (reduce.matches || disabled) return
    if (!moving) {
      moving = true
      resize()
    }
    clearTimeout(settleTimer)
    settleTimer = setTimeout(() => {
      moving = false
      if (!disabled) resize()
    }, 150)
  }
  tour.render = (p) => {
    if (position !== p) motion()
    position = p
    if (frame) cancelAnimationFrame(frame)
    pose()
  }
  canvas.addEventListener('webglcontextlost', () => {
    disabled = true
  })
  function rotate(delta) {
    motion()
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
  warm()
  position = reduce.matches ? Math.round(tour.position) : tour.position
}

async function unpack(buffer) {
  const bytes = new Uint8Array(buffer)
  const end = 4 + new DataView(buffer).getUint32(0, true)
  const { meta, images } = JSON.parse(
    new TextDecoder().decode(bytes.subarray(4, end)),
  )
  let off = end + (end % 2)
  const chunks = meta.map((part) => {
    const geo = new T.BufferGeometry()
    const raw = new Int16Array(buffer, off, part.len * 8)
    off += part.len * 16
    const floats = Float32Array.from(
      raw,
      (v, i) => v / (i % 8 < 6 ? 32000 : 8192),
    )
    const stream = new T.InterleavedBuffer(floats, 8)
    for (const [name, n, start] of [
      ['position', 3, 0],
      ['normal', 3, 3],
      ['uv', 2, 6],
    ])
      geo.setAttribute(name, new T.InterleavedBufferAttribute(stream, n, start))
    geo.setIndex(
      new T.BufferAttribute(new Uint16Array(buffer, off, part.count), 1),
    )
    off += part.count * 2
    return geo
  })
  const textures = await Promise.all(
    images.map(async (len) => {
      const blob = new Blob([bytes.subarray(off, off + len)], {
        type: 'image/webp',
      })
      off += len
      // Keep the 4K source on desktop. Limit oversized maps on constrained GPUs.
      let bitmap = await createImageBitmap(blob)
      const budget = min(
        renderer.capabilities.maxTextureSize,
        navigator.deviceMemory <= 4 || matchMedia('(max-width:760px)').matches
          ? 2048
          : 4096,
      )
      const scale = budget / max(bitmap.width, bitmap.height)
      if (scale < 1) {
        const source = bitmap
        bitmap = await createImageBitmap(source, {
          resizeWidth: Math.round(source.width * scale),
          resizeHeight: Math.round(source.height * scale),
          resizeQuality: 'high',
        })
        source.close()
      }
      const tex = new T.Texture(bitmap)
      tex.onUpdate = () => {
        bitmap.close()
        tex.onUpdate = null
      }
      tex.wrapS = tex.wrapT = T.RepeatWrapping
      tex.flipY = false
      tex.needsUpdate = true
      tex.anisotropy = min(8, renderer.capabilities.getMaxAnisotropy())
      return tex
    }),
  )
  return meta.map(({ name, color, map, normal, arm }, i) => {
    const tex = textures[map]
    if (tex) tex.colorSpace = T.SRGBColorSpace
    const m = new T.MeshStandardMaterial({
      map: tex || null,
      normalMap: textures[normal] || null,
      color: new T.Color().fromArray(color),
      roughnessMap: textures[arm] || null,
      aoMap: textures[arm] || null,
      aoMapIntensity: 0.67,
      roughness: textures[arm] ? 1 : 0.72,
      side: T.DoubleSide,
    })
    if (color[3] < 1) {
      m.transparent = true
      m.opacity = color[3]
    }
    const o = new T.Mesh(chunks[i], m)
    o.name = name
    return o
  })
}
