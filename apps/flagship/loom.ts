// Closed cubic spline. Each control point describes x, y, depth, roll and half-width.
const knots = [
  [0, 0, 0.14, 1.08, 0.043],
  [0.1, 0.228, 0.14, 1.96, 0.068],
  [0.286, 0.196, -0.18, 2.75, 0.078],
  [0.288, -0.056, -0.17, 3.34, 0.082],
  [0.29, -0.308, -0.16, 3.93, 0.086],
  [0.11, -0.32, -0.12, 5.1, 0.107],
  [0, 0, -0.12, 5.85, 0.078],
  [-0.11, 0.32, -0.12, 6.6, 0.049],
  [-0.29, 0.308, -0.14, 7.38, 0.088],
  [-0.288, 0.056, -0.14, 8.94, 0.074],
  [-0.286, -0.196, -0.14, 10.5, 0.06],
  [-0.1, -0.228, 0.14, 12.76637, 0.018],
  [0, 0, 0.14, 13.64637, 0.043],
];
const vertex = `#version 300 es
layout(location=0) in vec4 pt;
layout(location=1) in vec4 frame;
uniform vec4 motion;
uniform vec2 size;
uniform float typeHeight;
uniform bool typePass;
out vec2 uv;
out vec3 pos;
void main(){
 float t=pt.w, v=frame.w;
 float progress=motion.z;
 float phase=t*6.283185+motion.w;
 float roll=frame.z+.12*sin(phase*2.)+.32*motion.x+progress*3.1;
 vec3 p=pt.xyz;
 vec3 axis=normalize(vec3(-frame.yx*vec2(1.,-1.)*cos(roll),sin(roll)));
 p+=axis*v*(1.+.04*sin(phase*3.));
 p.z+=.012*cos(v*34.)+.018*sin(phase*3.);
 p.xy+=p.z*vec2(motion.x,motion.y)*.34;
 p.y+=.009*sin(phase*2.);
 float ang=progress*1.5;
 p.xy=mat2(cos(ang),sin(ang),-sin(ang),cos(ang))*p.xy;
 p.xy*=1.+progress*1.7;
 p.y+=.25*progress;
 pos=p;
 uv=vec2(t, v);
 gl_Position=vec4(p.xy*size*vec2(2.,-2.)/(1.-p.z*.57),-p.z,1.);
 if(typePass){
   vec2 strip=pt.xy*vec2(1.,typeHeight);
   gl_Position=vec4(strip+vec2(0.,max(0.,motion.z-.08)*2.8),0.,1.);
   uv=strip*vec2(.5,-.5)+.5;
 }
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 pos;
in vec2 uv;
uniform bool typePass;
uniform sampler2D label;
out vec4 color;
void main(){
 if(typePass){color=texture(label,uv);if(color.a<.02)discard;return;}
 vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
 n*=sign(n.z);
 float lines=uv.y*235.;
 float groove=sin(lines*6.283185)*max(0.,1.-fwidth(lines));
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 vec3 light=normalize(vec3(-.55,-.85,.67));
 float diffuse=.5+.5*dot(n,light);
 float gloss=pow(max(0.,dot(n,normalize(vec3(.15,-.52,1.)))),15.);
 float edge=pow(1.-n.z,3.);
 float ao=smoothstep(-.21,.16,pos.z);
 float l=clamp((.23+.85*diffuse)*(.74+.38*ao)+groove*.06,0.,1.);
 vec3 red=mix(vec3(.48,.003,.032),vec3(1.07,.055,.038),l*l*1.14);
 red+=vec3(1.,.45,.36)*(gloss*.43+edge*.34)*(.45+ao);
 red+=(grain-.5)*.065+groove*.036;
 color=vec4(red,1.);
}`;
function mesh() {
  const data: number[] = [],
    indices: number[] = [];
  for (let i = 0; i <= 384; i++) {
    const u = (i / 384) * 4,
      k = Math.min(3, Math.floor(u)) * 3,
      t = u - k / 3,
      s = 1 - t;
    const [a, b, c, d] = knots.slice(k, k + 4);
    const [x, y, z, roll, w] = a.map(
      (v, j) =>
        v * s ** 3 +
        3 * b[j] * s * s * t +
        3 * c[j] * s * t * t +
        d[j] * t ** 3,
    );
    const [dx, dy] = a.map(
      (v, j) =>
        s * s * (b[j] - v) + 2 * s * t * (c[j] - b[j]) + t * t * (d[j] - c[j]),
    );
    for (let j = 0; j <= 32; j++) {
      data.push(
        x,
        y,
        z,
        i / 384,
        dx / Math.hypot(dx, dy),
        dy / Math.hypot(dx, dy),
        roll,
        w * (j / 16 - 1),
      );
      const p = i * 33 + j;
      if (i && j) indices.push(p - 34, p - 33, p, p - 34, p, p - 1);
    }
  }
  const end = data.length / 8;
  for (const [x, y] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ])
    data.push(x, y, 0, 0, 0, 0, 0, 0);
  indices.push(end, end + 1, end + 2, end + 1, end + 2, end + 3);
  return { data: new Float32Array(data), indices: new Uint16Array(indices) };
}
export function loom(canvas: HTMLCanvasElement, paused: boolean) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) {
    document.documentElement.classList.add("fallback");
    return;
  }
  const g = gl,
    program = g.createProgram()!;
  for (const [kind, source] of [
    [g.VERTEX_SHADER, vertex],
    [g.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = g.createShader(kind)!;
    g.shaderSource(shader, source);
    g.compileShader(shader);
    g.attachShader(program, shader);
    g.deleteShader(shader);
  }
  g.linkProgram(program);
  if (!g.getProgramParameter(program, g.LINK_STATUS)) {
    console.warn(g.getProgramInfoLog(program));
    g.deleteProgram(program);
    document.documentElement.classList.add("fallback");
    return;
  }
  g.useProgram(program);
  const { data, indices } = mesh(),
    vb = g.createBuffer(),
    ib = g.createBuffer(),
    tex = g.createTexture();
  g.bindBuffer(g.ARRAY_BUFFER, vb);
  g.bufferData(g.ARRAY_BUFFER, data, g.STATIC_DRAW);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ib);
  g.bufferData(g.ELEMENT_ARRAY_BUFFER, indices, g.STATIC_DRAW);
  for (let i = 0; i < 2; i++) {
    g.enableVertexAttribArray(i);
    g.vertexAttribPointer(i, 4, g.FLOAT, false, 32, 16 * i);
  }
  g.enable(g.DEPTH_TEST);
  g.enable(g.BLEND);
  g.blendFuncSeparate(
    g.SRC_ALPHA,
    g.ONE_MINUS_SRC_ALPHA,
    g.ONE,
    g.ONE_MINUS_SRC_ALPHA,
  );
  const loc = (s: string) => g.getUniformLocation(program, s);
  const typeHeight = loc("typeHeight");
  const size = loc("size"),
    motion = loc("motion"),
    type = loc("typePass");
  let id = 0,
    x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    start = performance.now(),
    alive = true,
    dirty = true;
  let sized = false;
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(
      devicePixelRatio,
      1.75,
      Math.sqrt(2300000 / (w * h)),
    );
    if (
      canvas.width === Math.round(w * ratio) &&
      canvas.height === Math.round(h * ratio) &&
      sized
    ) {
      dirty = true;
      wake();
      return;
    }
    sized = true;
    if (canvas.width !== Math.round(w * ratio))
      canvas.width = Math.round(w * ratio);
    if (canvas.height !== Math.round(h * ratio))
      canvas.height = Math.round(h * ratio);
    g.viewport(0, 0, canvas.width, canvas.height);
    const mobile = w / h < 0.87;
    g.uniform2f(
      size,
      mobile ? 1.28 : Math.min(1.13, (h / w) * 1.89),
      mobile ? 1.04 : 1.24,
    );
    const sheet = document.createElement("canvas");
    sheet.width = canvas.width;
    sheet.height = canvas.height;
    const c = sheet.getContext("2d")!;
    c.font = "800 300px Manrope";
    c.letterSpacing = "-21px";
    c.fillStyle = "#101114";
    const m = c.measureText("Ashwove"),
      scale =
        (sheet.width * 0.91) /
        (m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
    // Limit the transparent type pass to the actual glyph band.
    g.uniform1f(
      typeHeight,
      Math.min(
        1,
        ((m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) * scale + 8) /
          sheet.height,
      ),
    );
    c.translate(sheet.width * 0.045, sheet.height * 0.5);
    c.scale(scale, scale);
    c.fillText(
      "Ashwove",
      m.actualBoundingBoxLeft,
      (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2,
    );
    g.bindTexture(g.TEXTURE_2D, tex);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, sheet);
    dirty = true;
    // Prewarm both branches while the static cover still fills the stage.
    g.uniform4f(motion, 0, 0, 0, 0);
    for (const pass of [0, 1]) {
      g.uniform1i(type, pass);
      g.drawElements(
        g.TRIANGLES,
        pass ? 6 : indices.length - 6,
        g.UNSIGNED_SHORT,
        pass ? (indices.length - 6) * 2 : 0,
      );
    }
    g.flush();
    wake();
  }
  function draw(now: number) {
    id = 0;
    if (
      !alive ||
      !canvas.clientWidth ||
      scrollY > canvas.clientHeight * 1.65 ||
      document.hidden
    )
      return;
    x += (tx - x) * 0.085;
    y += (ty - y) * 0.085;
    const time = paused ? 2 : Math.max(0, (now - start) * 0.001);
    const p = paused ? 0 : Math.min(1, scrollY / canvas.clientHeight);
    const entry = paused ? 0 : Math.pow(Math.max(0, 1 - time / 1.4), 3);
    g.uniform4f(motion, x, y, p * 0.92 - entry * 0.25, time * 0.56);
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    g.uniform1i(type, 0);
    g.drawElements(g.TRIANGLES, indices.length - 6, g.UNSIGNED_SHORT, 0);
    g.uniform1i(type, 1);
    g.drawElements(g.TRIANGLES, 6, g.UNSIGNED_SHORT, (indices.length - 6) * 2);
    if (dirty) {
      canvas.style.opacity = "1";
      dirty = false;
    }
    if (!paused) wake();
  }
  function wake() {
    if (!id && alive && (!paused || dirty)) id = requestAnimationFrame(draw);
  }
  function move(e: PointerEvent) {
    tx = e.clientX / innerWidth - 0.5;
    ty = e.clientY / innerHeight - 0.5;
  }
  function lost() {
    canvas.style.opacity = "0";
    document.documentElement.classList.add("fallback");
    alive = false;
  }
  const ro = new ResizeObserver(resize);
  document.fonts
    .load("800 300px Manrope")
    .then(() => {
      if (alive) ro.observe(canvas);
    })
    .catch(() => {
      if (alive) lost();
    });
  canvas.addEventListener("webglcontextlost", lost);
  if (!paused) window.addEventListener("pointermove", move);
  window.addEventListener("scroll", wake);
  document.addEventListener("visibilitychange", wake);
  return () => {
    alive = false;
    ro.disconnect();
    cancelAnimationFrame(id);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("scroll", wake);
    document.removeEventListener("visibilitychange", wake);
    canvas.removeEventListener("webglcontextlost", lost);
    g.deleteTexture(tex);
    g.deleteBuffer(vb);
    g.deleteBuffer(ib);
    g.deleteProgram(program);
  };
}
