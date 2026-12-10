import { useEffect, useRef, useState } from "react";

/* ------------------------------------------------------------------
   DepthPortrait: foto 2D terlihat 3D dan "menoleh" mengikuti kursor.
   - Tanpa library tambahan (WebGL murni), jadi ringan untuk Vercel.
   - Depth map opsional (depthSrc). Kalau belum ada, depth dibuat otomatis
     dari bentuk siluet PNG transparan (cukup untuk efek awal).
   - Foto dan depth map harus punya komposisi dan rasio yang sama.
------------------------------------------------------------------- */

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform sampler2D uImg;
uniform sampler2D uDepth;
uniform vec2 uRes;
uniform vec4 uRect;      // x, y, w, h gambar di dalam kanvas (0..1)
uniform vec2 uMouse;     // -1..1, y positif = atas
uniform float uStrength; // kekuatan parallax
uniform float uBump;     // kekuatan relief cahaya
uniform float uLight;    // kilau

float depthAt(vec2 uv) {
  return texture2D(uDepth, clamp(uv, 0.0, 1.0)).r;
}

void main() {
  vec2 st = gl_FragCoord.xy / uRes;
  vec2 uv = (st - uRect.xy) / uRect.zw;
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) {
    gl_FragColor = vec4(0.0);
    return;
  }

  // parallax: bagian dekat bergerak ke arah kursor, bagian jauh berlawanan
  float d = depthAt(uv);
  vec2 shifted = uv - uMouse * (d - 0.5) * uStrength;
  if (shifted.x < 0.0 || shifted.y < 0.0 || shifted.x > 1.0 || shifted.y > 1.0) {
    gl_FragColor = vec4(0.0);
    return;
  }
  vec4 col = texture2D(uImg, shifted);

  // normal dari depth map di posisi tergeser, lalu cahaya mengikuti kursor
  vec2 e = vec2(0.006, 0.0);
  float dx = depthAt(shifted + e.xy) - depthAt(shifted - e.xy);
  float dy = depthAt(shifted + e.yx) - depthAt(shifted - e.yx);
  vec3 n = normalize(vec3(-dx * uBump, -dy * uBump, 1.0));
  vec3 l = normalize(vec3(uMouse.x * 0.9, uMouse.y * 0.9 + 0.25, 0.75));
  float diff = clamp(dot(n, l), 0.0, 1.0);
  float spec = pow(clamp(dot(reflect(-l, n), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 24.0);

  vec3 rgb = col.rgb * (0.72 + diff * 0.5) + col.a * spec * uLight;

  // pudarkan sisi kiri/kanan dan bawah foto supaya potongan bahu tidak terlihat kotak
  float fade = smoothstep(0.0, 0.12, uv.x) * smoothstep(1.0, 0.88, uv.x) * smoothstep(0.0, 0.16, uv.y);
  gl_FragColor = vec4(rgb * fade, col.a * fade);
}
`;

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    if (!src) {
      reject(new Error("DepthPortrait: prop src kosong"));
      return;
    }
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

/* Depth otomatis: alpha PNG di-blur jadi "gundukan" halus (bagian tengah paling dekat) */
function makeAlphaDepthCanvas(img, size = 256, radius = 12, passes = 3) {
  const w = size;
  const h = Math.max(2, Math.round((size * img.naturalHeight) / img.naturalWidth));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0, w, h);
  const px = g.getImageData(0, 0, w, h).data;

  let a = new Float32Array(w * h);
  let b = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) a[i] = px[i * 4 + 3] / 255;

  const box = (src, dst, horizontal) => {
    const len = horizontal ? w : h;
    const lines = horizontal ? h : w;
    const clampIdx = (k) => Math.min(len - 1, Math.max(0, k));
    for (let l = 0; l < lines; l++) {
      const idx = (k) => (horizontal ? l * w + k : k * w + l);
      let sum = 0;
      for (let k = -radius; k <= radius; k++) sum += src[idx(clampIdx(k))];
      for (let k = 0; k < len; k++) {
        dst[idx(k)] = sum / (2 * radius + 1);
        sum += src[idx(clampIdx(k + radius + 1))] - src[idx(clampIdx(k - radius))];
      }
    }
  };
  for (let p = 0; p < passes; p++) {
    box(a, b, true);
    box(b, a, false);
  }

  const out = g.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    const v = Math.round(a[i] * 255);
    out.data[i * 4] = v;
    out.data[i * 4 + 1] = v;
    out.data[i * 4 + 2] = v;
    out.data[i * 4 + 3] = 255;
  }
  g.putImageData(out, 0, 0);
  return c;
}

export default function DepthPortrait({ src, depthSrc, strength = 0.04, bump = 5, light = 0.35, alt = "Portrait" }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [failedSrc, setFailedSrc] = useState(null);
  const failed = !src || failedSrc === src;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas || !src) return;

    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) {
      Promise.resolve().then(() => setFailedSrc(src));
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- shader & program ---------- */
    const compile = (type, source) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(s));
        return null;
      }
      return s;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      Promise.resolve().then(() => setFailedSrc(src));
      return;
    }
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(prog));
      Promise.resolve().then(() => setFailedSrc(src));
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const U = (n) => gl.getUniformLocation(prog, n);
    const uni = { img: U("uImg"), depth: U("uDepth"), res: U("uRes"), rect: U("uRect"), mouse: U("uMouse"), strength: U("uStrength"), bump: U("uBump"), light: U("uLight") };
    gl.uniform1i(uni.img, 0);
    gl.uniform1i(uni.depth, 1);
    gl.uniform1f(uni.strength, strength);
    gl.uniform1f(uni.bump, bump);
    gl.uniform1f(uni.light, light);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const textures = [];
    const upload = (unit, source) => {
      const t = gl.createTexture();
      textures.push(t);
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };

    /* ---------- state ---------- */
    let cancelled = false;
    let ready = false;
    let visible = true;
    let img = null;
    let cw = 1;
    let ch = 1;
    let rect = [0, 0, 1, 1];
    let raf;
    let lastMove = performance.now();
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };

    const layout = () => {
      const r = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = Math.max(1, Math.round(r.width * dpr));
      ch = Math.max(1, Math.round(r.height * dpr));
      canvas.width = cw;
      canvas.height = ch;
      gl.viewport(0, 0, cw, ch);
      gl.uniform2f(uni.res, cw, ch);
      if (img) {
        // object-contain, nempel ke bawah (sama seperti RevealCanvas)
        const s = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
        const dw = img.naturalWidth * s;
        const dh = img.naturalHeight * s;
        rect = [(cw - dw) / 2 / cw, 0, dw / cw, dh / ch];
        gl.uniform4f(uni.rect, rect[0], rect[1], rect[2], rect[3]);
      }
    };

    const draw = () => {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uni.mouse, cur.x, cur.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (!ready || !visible) return;

      // kalau kursor diam > 2,5 detik, objek bergoyang pelan (juga untuk HP)
      if (now - lastMove > 2500) {
        const t = now / 1000;
        target.x = Math.sin(t * 0.6) * 0.5;
        target.y = Math.cos(t * 0.45) * 0.25;
      }
      cur.x += (target.x - cur.x) * 0.07;
      cur.y += (target.y - cur.y) * 0.07;
      draw();
      canvas.style.transform = `perspective(900px) rotateY(${cur.x * 7}deg) rotateX(${cur.y * 5}deg)`;
    };

    const onMove = (e) => {
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = -((e.clientY / window.innerHeight) * 2 - 1);
      lastMove = performance.now();
    };

    /* ---------- load gambar ---------- */
    (async () => {
      try {
        const photo = await loadImage(src);
        if (cancelled) return;
        img = photo;
        upload(0, photo);

        let depthSource = null;
        if (depthSrc) {
          try {
            depthSource = await loadImage(depthSrc);
          } catch {
            depthSource = null; // depth map tidak ketemu, pakai depth otomatis
          }
        }
        if (cancelled) return;
        upload(1, depthSource || makeAlphaDepthCanvas(photo));

        layout();
        ready = true;
        draw();
      } catch (err) {
        console.error("DepthPortrait gagal memuat gambar", err);
        if (!cancelled) setFailedSrc(src);
      }
    })();

    layout();
    const ro = new ResizeObserver(() => {
      layout();
      if (ready) draw();
    });
    ro.observe(wrap);
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0 });
    io.observe(wrap);
    if (!reduceMotion) {
      window.addEventListener("pointermove", onMove, { passive: true });
      raf = requestAnimationFrame(frame);
    }

    return () => {
      cancelled = true;
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [src, depthSrc, strength, bump, light]);

  return (
    <div
      ref={wrapRef}
      className="absolute inset-0"
    >
      {failed ? (
        <img src={src} alt={alt} className="absolute bottom-0 left-1/2 h-full -translate-x-1/2 object-contain object-bottom [mask-image:linear-gradient(to_bottom,#000_82%,transparent)]" />
      ) : (
        <canvas ref={canvasRef} role="img" aria-label={alt} className="block h-full w-full will-change-transform" />
      )}
    </div>
  );
}
