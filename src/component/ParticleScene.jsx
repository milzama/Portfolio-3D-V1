import { useEffect, useRef } from "react";

/* ------------------------------------------------------------------
   ParticleScene: potret melayang di dalam bingkai wireframe 3D tipis.
   - Wajah = foto asli yang dipasang di mesh 3D (relief dari depth map).
   - Tubuh bagian bawah buyar jadi partikel hitam yang mengalir pelan.
   - Kursor memiringkan objek, dan partikel di dekatnya terdorong mengikuti arah gerak kursor.
   src: foto PNG/WebP berlatar transparan. depthSrc: depth map (opsional) dengan rasio sama.
------------------------------------------------------------------- */

const FOV = 0.61;
const BOX = { x: 1.45, y: 1.05, z: 0.9 };
const PH = 1.9; // tinggi potret (satuan dunia)

const MVERT = `
attribute vec3 aPos; attribute vec2 aUv; uniform mat4 uMVP; uniform vec2 uOffset; varying vec2 vUv;
void main() { vUv = aUv; vec4 c = uMVP * vec4(aPos, 1.0); c.xy += uOffset * c.w; gl_Position = c; }`;
const MFRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uTex; uniform float uIntro, uTime, uWave, uAspect; varying vec2 vUv;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
void main() {
  // tangan peace bergoyang: tekstur diputar di sekitar pergelangan, hanya di area tangan
  vec2 pv = vec2(0.885, 0.64);
  float wgt = (1.0 - smoothstep(0.13, 0.26, length((vUv - vec2(0.86, 0.42)) * vec2(1.0, 1.1)))) * smoothstep(0.66, 0.54, vUv.y);
  vec2 r = (vUv - pv) * vec2(uAspect, 1.0); float an = uWave * wgt, cs = cos(an), sn = sin(an);
  vec2 uv = pv + vec2((cs * r.x - sn * r.y) / uAspect, sn * r.x + cs * r.y);
  vec4 c = texture2D(uTex, uv);
  float n = vn(vUv * vec2(26.0, 30.0)) * 0.7 + vn(vUv * vec2(70.0, 80.0)) * 0.3;
  float line = 0.955 + (n - 0.5) * 0.06 + sin(uTime * 0.5 + vUv.x * 6.0) * 0.008; // garis buyar bergerigi
  float fade = 1.0 - smoothstep(line, line + 0.04, vUv.y);
  float edge = smoothstep(line - 0.04, line + 0.03, vUv.y);
  c.rgb *= 1.0 - 0.45 * edge; // gelapkan tepi bawah supaya memudar halus ke latar gelap
  gl_FragColor = c * fade * uIntro;
}`;
const PVERT = `
attribute vec3 aBase; attribute vec4 aRand;
uniform mat4 uMVP; uniform vec2 uOffset, uMouse, uVel; uniform float uFocal, uTime, uSpeed, uIntro, uMouseOn, uTravel; varying float vA;
void main() {
  float ph = fract(uTime * uSpeed * (0.35 + 0.65 * aRand.x) * 0.10 + aRand.y);
  float side = aBase.x >= 0.0 ? 1.0 : -1.0;
  vec3 p = aBase;
  p.x += side * ph * ph * (0.5 + 1.1 * aRand.z) * uTravel + sin(ph * 6.0 + aRand.w * 6.28) * 0.06 * ph;
  p.y += -ph * (0.25 + 0.9 * aRand.w) * uTravel + sin(ph * 5.0 + aRand.z * 6.28) * 0.08 * ph;
  p.z += (aRand.z - 0.5) * ph * 0.9;
  vec2 d = p.xy - uMouse; float dist = length(d);
  float m = smoothstep(0.38, 0.0, dist) * uMouseOn;
  p.xy += (d / max(dist, 0.001)) * m * 0.16 + uVel * m * 2.0;
  vec4 c = uMVP * vec4(p, 1.0); c.xy += uOffset * c.w; gl_Position = c;
  gl_PointSize = max(1.5, (0.006 + 0.009 * aRand.x) * uFocal / c.w);
  vA = smoothstep(0.0, 0.10, ph) * (1.0 - smoothstep(0.55, 1.0, ph)) * uIntro;
}`;
const PFRAG = `
precision mediump float; varying float vA;
void main() { float a = smoothstep(0.5, 0.35, length(gl_PointCoord - 0.5)) * vA * 0.88; gl_FragColor = vec4(vec3(0.95, 0.92, 0.85) * a, a); }`;
const LVERT = `attribute vec3 aPos; uniform mat4 uMVP; uniform vec2 uOffset;
void main() { vec4 c = uMVP * vec4(aPos, 1.0); c.xy += uOffset * c.w; gl_Position = c; }`;
const LFRAG = `precision mediump float; uniform float uIntro; void main() { float a = 0.22 * uIntro; gl_FragColor = vec4(vec3(0.88, 0.86, 0.80) * a, a); }`; // tipis dan transparan

/* matriks 4x4 (column-major) */
const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; };
const persp = (f, asp, n, fr) => { const t = 1 / Math.tan(f / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (fr + n) / (n - fr), -1, 0, 0, (2 * fr * n) / (n - fr), 0]); };
const rotY = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
const rotX = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
const trans = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
const vx = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0], c * v[1] - s * v[2], s * v[1] + c * v[2]]; };
const vy = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [c * v[0] + s * v[2], v[1], -s * v[0] + c * v[2]]; };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const loadImage = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

async function buildScene(src, depthSrc, cols, particleCount) {
  const [img, dimg] = await Promise.all([loadImage(src), depthSrc ? loadImage(depthSrc).catch(() => null) : null]);
  const aspect = img.naturalWidth / img.naturalHeight, W = PH * aspect;
  const read = (im, w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
  const dw = dimg ? dimg.naturalWidth : 1, dh = dimg ? dimg.naturalHeight : 1, dd = dimg ? read(dimg, dw, dh) : null;
  const Z = (u, v) => (dd ? (dd[(Math.min(dh - 1, Math.floor(v * dh)) * dw + Math.min(dw - 1, Math.floor(u * dw))) * 4] / 255 - 0.35) * 0.3 : 0);

  // mesh foto
  const rows = Math.round(cols / aspect), verts = new Float32Array((cols + 1) * (rows + 1) * 5);
  let k = 0;
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { const u = i / cols, v = j / rows; verts.set([(u - 0.5) * W, (0.5 - v) * PH, Z(u, v), u, v], k); k += 5; }
  const idx = new Uint16Array(cols * rows * 6);
  k = 0;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * (cols + 1) + i, b = a + 1, c = a + cols + 1, d = c + 1; idx.set([a, c, b, b, c, d], k); k += 6; }

  // partikel dari area tubuh bawah (makin ke bawah makin banyak)
  const sc = 170, sr = Math.round(sc / aspect), al = read(img, sc, sr), cand = [];
  for (let j = 0; j < sr; j++) for (let i = 0; i < sc; i++) {
    const v = j / sr, a = al[(j * sc + i) * 4 + 3] / 255;
    if (a < 0.5 || v < 0.88 || Math.random() > smooth(0.88, 0.99, v) * 0.9) continue;
    const u = (i + Math.random()) / sc, vv = (j + Math.random()) / sr;
    cand.push([(u - 0.5) * W, (0.5 - vv) * PH, Z(u, vv), Math.random(), Math.random(), Math.random(), Math.random()]);
  }
  for (let i = cand.length - 1; i > 0; i--) { const r = Math.floor(Math.random() * (i + 1)); [cand[i], cand[r]] = [cand[r], cand[i]]; }
  const parts = new Float32Array(cand.slice(0, particleCount).flat());
  return { img, aspect, verts, idx, parts, pcount: parts.length / 7 };
}

export default function ParticleScene({ src, depthSrc, doodles = [], started = true, label = "Milzam Studio" }) {
  const wrapRef = useRef(null), canvasRef = useRef(null), labelRef = useRef(null), doodleRef = useRef([]), startedRef = useRef(started);
  useEffect(() => { startedRef.current = started; }, [started]);

  useEffect(() => {
    const wrap = wrapRef.current, canvas = canvasRef.current, labelEl = labelRef.current, doodleEls = doodleRef.current;
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });
    if (!gl) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = window.matchMedia("(pointer: coarse)").matches;
    const mobile = window.innerWidth < 768;

    const program = (vs, fs) => {
      const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
      const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); return p;
    };
    const mp = program(MVERT, MFRAG), pp = program(PVERT, PFRAG), lp = program(LVERT, LFRAG);
    const U = (p, n) => gl.getUniformLocation(p, n), A = (p, n) => gl.getAttribLocation(p, n);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const { x, y, z } = BOX;
    const C = [[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z], [-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z]];
    const E = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    const lbuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, lbuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(E.flatMap(([a, b]) => [...C[a], ...C[b]])), gl.STATIC_DRAW);

    let S = null, raf, cancelled = false, visible = true, W = 1, H = 1, dpr = 1;
    const bufs = [], tex = gl.createTexture();
    buildScene(src, depthSrc, mobile ? 64 : 90, mobile ? 1100 : 2200).then((s) => {
      if (cancelled) return;
      S = s;
      const mk = (type, data) => { const b = gl.createBuffer(); gl.bindBuffer(type, b); gl.bufferData(type, data, gl.STATIC_DRAW); bufs.push(b); return b; };
      S.vbuf = mk(gl.ARRAY_BUFFER, s.verts); S.ibuf = mk(gl.ELEMENT_ARRAY_BUFFER, s.idx); S.pbuf = mk(gl.ARRAY_BUFFER, s.parts);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s.img);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([p, v]) => gl.texParameteri(gl.TEXTURE_2D, p, v));
    });

    const ptr = { x: 0, y: 0, tx: 0, ty: 0, nx: 0, ny: 0, on: 0, last: -1e9 };
    const st = { introStart: null, mx: 0, my: 0, vx: 0, vy: 0, speed: 0 };
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
      W = r.width; H = r.height; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const onMove = (e) => {
      ptr.tx = (e.clientX / window.innerWidth) * 2 - 1; ptr.ty = (e.clientY / window.innerHeight) * 2 - 1;
      const r = wrap.getBoundingClientRect();
      ptr.nx = ((e.clientX - r.left) / r.width) * 2 - 1; ptr.ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
      ptr.on = 1; ptr.last = performance.now();
    };
    const onLeave = () => { ptr.on = 0; };

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (!visible || !S) return;
      const t = now / 1000, aspect = W / H, T = Math.tan(FOV / 2);
      const idle = touch || now - ptr.last > 3500;
      if (idle && !reduce) { ptr.tx = Math.sin(t * 0.4) * 0.5; ptr.ty = Math.sin(t * 0.3) * 0.3; }
      ptr.x += (ptr.tx - ptr.x) * 0.06; ptr.y += (ptr.ty - ptr.y) * 0.06;
      // melayang: naik-turun dan sedikit berayun
      const bob = reduce ? 0 : Math.sin(t * 0.8) * 0.05, sway = reduce ? 0 : Math.sin(t * 0.5) * 0.03;
      const yaw = reduce ? 0 : ptr.x * 0.4 + sway, pitch = reduce ? 0 : ptr.y * 0.22 + Math.sin(t * 0.6) * 0.012;

      const wide = aspect >= 1.2;
      const D = wide ? 4.5 : Math.max(3.4, (3.05 * 0.7) / aspect) * 1.72;
      const off = wide ? [0.3, -0.02] : [0, 0.42];
      const mvp = mul(persp(FOV, aspect, 0.1, 50), mul(trans(0, bob, -D), mul(rotX(pitch), rotY(yaw))));

      if (startedRef.current && st.introStart === null) st.introStart = now;
      const intro = reduce ? 1 : st.introStart === null ? 0 : 1 - Math.pow(1 - Math.min(1, (now - st.introStart) / 2200), 3);

      // kursor -> bidang potret (ray casting ke z = 0 di ruang model)
      const dirV = [(ptr.nx - off[0]) * T * aspect, (ptr.ny - off[1]) * T, -1];
      const back = (v) => vy(vx(v, -pitch), -yaw), o = back([0, -bob, D]), dm = back(dirV), tt = -o[2] / dm[2];
      const mx = o[0] + tt * dm[0], my = o[1] + tt * dm[1];
      st.vx += ((mx - st.mx) * 0.6 - st.vx) * 0.2; st.vy += ((my - st.my) * 0.6 - st.vy) * 0.2;
      st.mx = mx; st.my = my;
      const sp = Math.min(0.06, Math.hypot(st.vx, st.vy)), k = sp > 0.06 ? 0.06 / sp : 1;
      st.speed += (sp / 0.06 - st.speed) * 0.05;

      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(lp);
      gl.uniformMatrix4fv(U(lp, "uMVP"), false, mvp); gl.uniform2f(U(lp, "uOffset"), off[0], off[1]); gl.uniform1f(U(lp, "uIntro"), intro);
      gl.bindBuffer(gl.ARRAY_BUFFER, lbuf);
      gl.enableVertexAttribArray(A(lp, "aPos")); gl.vertexAttribPointer(A(lp, "aPos"), 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, 24);

      gl.useProgram(mp);
      const iw = S.img.naturalWidth, ih = S.img.naturalHeight;
      gl.uniform1f(U(mp, "uAspect"), S.aspect);
      gl.uniform1f(U(mp, "uWave"), reduce ? 0 : Math.sin(t * 2.2) * 0.045 + st.speed * Math.sin(t * 9) * 0.05 + ptr.x * 0.02);
      gl.uniformMatrix4fv(U(mp, "uMVP"), false, mvp); gl.uniform2f(U(mp, "uOffset"), off[0], off[1]);
      gl.uniform1f(U(mp, "uIntro"), intro); gl.uniform1f(U(mp, "uTime"), t); gl.uniform1i(U(mp, "uTex"), 0);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.bindBuffer(gl.ARRAY_BUFFER, S.vbuf); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, S.ibuf);
      gl.enableVertexAttribArray(A(mp, "aPos")); gl.vertexAttribPointer(A(mp, "aPos"), 3, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(A(mp, "aUv")); gl.vertexAttribPointer(A(mp, "aUv"), 2, gl.FLOAT, false, 20, 12);
      gl.drawElements(gl.TRIANGLES, S.idx.length, gl.UNSIGNED_SHORT, 0);

      gl.useProgram(pp);
      gl.uniformMatrix4fv(U(pp, "uMVP"), false, mvp); gl.uniform2f(U(pp, "uOffset"), off[0], off[1]);
      gl.uniform1f(U(pp, "uFocal"), canvas.height / 2 / T); gl.uniform1f(U(pp, "uTime"), reduce ? 0 : t);
      gl.uniform1f(U(pp, "uSpeed"), 1 + st.speed * 2.5); gl.uniform1f(U(pp, "uIntro"), intro); gl.uniform1f(U(pp, "uTravel"), wide ? 1 : 0.4);
      gl.uniform2f(U(pp, "uMouse"), mx, my); gl.uniform2f(U(pp, "uVel"), st.vx * k, st.vy * k); gl.uniform1f(U(pp, "uMouseOn"), idle || reduce ? 0 : ptr.on);
      gl.bindBuffer(gl.ARRAY_BUFFER, S.pbuf);
      gl.enableVertexAttribArray(A(pp, "aBase")); gl.vertexAttribPointer(A(pp, "aBase"), 3, gl.FLOAT, false, 28, 0);
      gl.enableVertexAttribArray(A(pp, "aRand")); gl.vertexAttribPointer(A(pp, "aRand"), 4, gl.FLOAT, false, 28, 12);
      gl.drawArrays(gl.POINTS, 0, S.pcount);

      // label menempel di pojok kiri-atas bingkai (dijaga agar tidak terpotong di layar sempit)
      const v = [-x, y, z], w = mvp[3] * v[0] + mvp[7] * v[1] + mvp[11] * v[2] + mvp[15];
      const qx = (mvp[0] * v[0] + mvp[4] * v[1] + mvp[8] * v[2] + mvp[12]) / w + off[0], qy = (mvp[1] * v[0] + mvp[5] * v[1] + mvp[9] * v[2] + mvp[13]) / w + off[1];
      const lx = wide ? ((qx + 1) / 2) * W : Math.max(16, ((qx + 1) / 2) * W);
      const ly = wide ? ((1 - qy) / 2) * H - 18 : Math.max(66, ((1 - qy) / 2) * H - 18);
      labelEl.style.transform = `translate3d(${lx}px, ${ly}px, 0)`;
      labelEl.style.opacity = String(intro * 0.8);

      // doodle melayang: diproyeksikan dari posisi 3D, masing-masing sedikit bergoyang
      const focal = H / 2 / T;
      doodleEls.forEach((el, i) => {
        if (!el) return;
        const d = doodles[i], ph = d.phase, bx = d.pos[0] + (reduce ? 0 : Math.cos(t * 0.7 + ph) * 0.012), by = d.pos[1] + (reduce ? 0 : Math.sin(t * 0.9 + ph) * 0.025), bz = d.pos[2];
        const dw = mvp[3] * bx + mvp[7] * by + mvp[11] * bz + mvp[15];
        const dx = (mvp[0] * bx + mvp[4] * by + mvp[8] * bz + mvp[12]) / dw + off[0], dy = (mvp[1] * bx + mvp[5] * by + mvp[9] * bz + mvp[13]) / dw + off[1];
        const sc = (d.size * focal) / dw / 100, rot = d.rot + (reduce ? 0 : Math.sin(t * 0.8 + ph) * 4);
        el.style.transform = `translate3d(${((dx + 1) / 2) * W}px, ${((1 - dy) / 2) * H}px, 0) translate(-50%, -50%) rotate(${rot}deg) scale(${sc})`;
        el.style.opacity = String(Math.min(1, Math.max(0, intro * 1.4 - 0.4 - i * 0.03)));
      });
    };

    resize();
    const ro = new ResizeObserver(resize); ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting)); io.observe(wrap);
    if (!reduce) { window.addEventListener("pointermove", onMove, { passive: true }); document.addEventListener("pointerleave", onLeave); }
    raf = requestAnimationFrame(frame);
    return () => {
      cancelled = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", onMove); document.removeEventListener("pointerleave", onLeave);
      bufs.forEach((b) => gl.deleteBuffer(b)); gl.deleteBuffer(lbuf); gl.deleteTexture(tex);
    };
  }, [src, depthSrc]);

  return (
    <div ref={wrapRef} className="absolute inset-0 z-[1]">
      <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />
      {doodles.map((d, i) => (
        <span key={d.id} ref={(el) => (doodleRef.current[i] = el)} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-[100px] w-[100px] opacity-0 will-change-transform">{d.el}</span>
      ))}
      <span ref={labelRef} className="absolute left-0 top-0 whitespace-nowrap bg-white/15 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#e5e2dc] opacity-0 will-change-transform">{label}</span>
    </div>
  );
}
