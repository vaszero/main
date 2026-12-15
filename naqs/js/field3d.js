/* 새벽 들녘: 빛 알갱이가 논물결을 이루다가 작물 모양으로 모입니다 (three.js) */
(function () {
  'use strict';
  const T = window.THREE, old = window.Bg, cv = document.createElement('canvas'); cv.id = 'fx';
  document.getElementById('bg').before(cv); /* bg.js는 바이브코딩 장의 3D 장면만 맡음 */
  window.Bg = { set(n) { old.set(n === 'vibe' ? n : 'none'); }, seek(x) { old.seek && old.seek(x); } };
  if (!T) return;
  let R; try { R = new T.WebGLRenderer({ canvas: cv, antialias: false, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return; }
  document.documentElement.classList.add('gl');
  let ratio = Math.min(window.devicePixelRatio || 1, 1.5); R.setPixelRatio(ratio); R.setClearColor(0, 0);
  const S = new T.Scene(), C = new T.PerspectiveCamera(32, 1, .1, 120), V = (x, y, z) => new T.Vector3(x, y, z);
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* 작물 모형은 crops3d.js 것을 빌려 겉면에 점을 찍는다 */
  function rr(w, h, r) { const s = new T.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); return s; }
  if (window.CropScenes) try { window.CropScenes({ T, R, reg() { }, mesh: (g, m) => new T.Mesh(g, m), slab: (w, h, d) => new T.BoxGeometry(w, h, d) }); } catch (e) { console.error(e); }
  const B = window.CropBuild || {};

  const N = 52000, NF = 15000; /* 전체 점, 그중 들판 점 */
  const L = V(-.45, .75, .55).normalize();
  function sample(list, n) {
    const tris = []; let sum = 0; const a = V(), b = V(), c = V(), m4 = new T.Matrix4(), root = new T.Group();
    list.forEach(([k, x, y, z, s, rx, ry, rz]) => { const o = B[k](); o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, rz || 0); o.scale.setScalar(s); root.add(o); });
    root.updateMatrixWorld(true);
    root.traverse(o => {
      if (!o.isMesh) return; const g = o.geometry, p = g.attributes.position, ix = g.index, cnt = (ix ? ix.count : p.count) / 3, col = g.attributes.color, uv = g.attributes.uv; let img = null;
      if (o.material.map && o.material.map.image && o.material.map.image.getContext) { const q = o.material.map.image; img = { w: q.width, h: q.height, d: q.getContext('2d').getImageData(0, 0, q.width, q.height).data }; }
      const reps = o.isInstancedMesh ? o.count : 1;
      for (let r = 0; r < reps; r++) {
        const M = o.matrixWorld.clone(); if (o.isInstancedMesh) { o.getMatrixAt(r, m4); M.multiply(m4); }
        for (let t = 0; t < cnt; t++) { const i = ix ? ix.getX(t * 3) : t * 3, j = ix ? ix.getX(t * 3 + 1) : t * 3 + 1, k = ix ? ix.getX(t * 3 + 2) : t * 3 + 2; a.fromBufferAttribute(p, i).applyMatrix4(M); b.fromBufferAttribute(p, j).applyMatrix4(M); c.fromBufferAttribute(p, k).applyMatrix4(M); const nn = V().subVectors(b, a).cross(V().subVectors(c, a)), ar = nn.length(); if (ar < 1e-9) continue; nn.divideScalar(ar); if (o.material.side === T.DoubleSide && nn.z < 0) nn.negate(); sum += ar; tris.push([sum, a.clone(), b.clone(), c.clone(), nn, col, uv, i, j, k, img, o.material.color]); }
      }
    });
    const P = new Float32Array(n * 3), Q = new Float32Array(n * 3), K = new Float32Array(n * 3), cc = new T.Color();
    for (let q = 0; q < n; q++) {
      const s = rnd() * sum; let lo = 0, hi = tris.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (tris[m][0] < s) lo = m + 1; else hi = m; }
      const [, A, BB, CC, nn, col, uv, i, j, k, img, mc] = tris[lo]; let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const w = 1 - u - v;
      P[q * 3] = A.x * w + BB.x * u + CC.x * v; P[q * 3 + 1] = A.y * w + BB.y * u + CC.y * v; P[q * 3 + 2] = A.z * w + BB.z * u + CC.z * v; Q[q * 3] = nn.x; Q[q * 3 + 1] = nn.y; Q[q * 3 + 2] = nn.z;
      if (col) cc.setRGB(col.getX(i) * w + col.getX(j) * u + col.getX(k) * v, col.getY(i) * w + col.getY(j) * u + col.getY(k) * v, col.getZ(i) * w + col.getZ(j) * u + col.getZ(k) * v).convertLinearToSRGB();
      else if (img && uv) { const x = Math.min(img.w - 1, Math.max(0, (uv.getX(i) * w + uv.getX(j) * u + uv.getX(k) * v) * img.w | 0)), y = Math.min(img.h - 1, Math.max(0, (1 - (uv.getY(i) * w + uv.getY(j) * u + uv.getY(k) * v)) * img.h | 0)), d = (y * img.w + x) * 4; cc.setRGB(img.d[d] / 255, img.d[d + 1] / 255, img.d[d + 2] / 255); }
      else cc.copy(mc).multiplyScalar(1.25).convertLinearToSRGB();
      /* 어두운 배경에서 빛나도록 밝기를 올리고 빛 방향을 입힘 */
      const h = {}; cc.getHSL(h); cc.setHSL(h.h, Math.min(1, h.s * 1.02), Math.min(.82, .3 + h.l * .62)); const li = .28 + .95 * Math.max(0, nn.x * L.x + nn.y * L.y + nn.z * L.z);
      K[q * 3] = cc.r * li; K[q * 3 + 1] = cc.g * li; K[q * 3 + 2] = cc.b * li;
    }
    return { P, Q, K };
  }

  /* 들판: 멀어지는 논이랑 */
  const FP = new Float32Array(NF * 3), FK = new Float32Array(NF * 3);
  for (let i = 0; i < NF; i++) { const r = Math.pow(rnd(), 1.5), z = 7 - r * 46, row = Math.round((z) / .55) * .55 + (rnd() - .5) * .1, w = 8 + (17 - row) * .42; FP[i * 3] = (rnd() * 2 - 1) * w; FP[i * 3 + 1] = -3.9 + Math.pow(rnd(), 3) * .35; FP[i * 3 + 2] = row; const g = rnd(); FK[i * 3] = .95 * (.55 + g * .45); FK[i * 3 + 1] = .72 * (.6 + g * .4); FK[i * 3 + 2] = .28 + g * .12; if (rnd() < .4) { FK[i * 3] = .36; FK[i * 3 + 1] = .78; FK[i * 3 + 2] = .5; } }
  const HERO = {
    rice: [['rice', .2, -.35, 0, 1.75, 0, .3, -.1]], riceBig: [['rice', .75, -.45, 0, 1.75, 0, .5, -.06]],
    grape: [['grape', 0, -.2, 0, 2.05, .1, .2, .08]], cabbage: [['cabbage', 0, -.1, 0, 2.45, .12, .2, -.06]], sweet: [['sweet', -.5, .15, 0, 1.5, .2, .3, -.8], ['sweet', 1.6, -1.2, .8, 1.0, .2, 1, 1.0]],
    tanger: [['tanger', -.3, .1, 0, 2.1, .25, .4, -.12], ['tangerHalf', 2.0, -1.5, 1.4, 1.2, -2.0, 0, .25]], berry: [['berry', -1.0, .3, 0, 1.55, .9, .3, .25], ['berry', 1.55, .95, -.6, 1.35, .95, .9, -.35], ['berry', .95, -1.5, .9, 1.45, .85, .2, -.15]],
    chest: [['chest', -.5, -.2, .2, 1.8, .05, .25, .16], ['chest', 1.9, -1.35, 1.1, 1.1, .1, -.4, -.3]], melon: [['melon', 0, 0, 0, 2.2, .25, .2, .3]], radish: [['radish', 0, -.1, 0, 1.45, .12, .3, -.3]], chili: [['chili', .1, .2, 0, 1.65, .1, .5, -.25]]
  };
  const cache = {};
  function form(name) {
    if (cache[name]) return cache[name];
    const P = new Float32Array(N * 3), Q = new Float32Array(N * 3), K = new Float32Array(N * 3), W = new Float32Array(N);
    P.set(FP); K.set(FK); W.fill(1, 0, NF);
    const h = HERO[name] && B.rice ? sample(HERO[name], N - NF) : null;
    for (let i = NF; i < N; i++) {
      const j = (i - NF) * 3, k = i * 3;
      if (h) { for (let q = 0; q < 3; q++) { P[k + q] = h.P[j + q]; Q[k + q] = h.Q[j + q]; K[k + q] = h.K[j + q]; } W[i] = 0; }
      else { const f = (i % NF) * 3; W[i] = 2; /* 보이지 않게 들판에 묻어 둠 */ P[k] = FP[f]; P[k + 1] = FP[f + 1]; P[k + 2] = FP[f + 2]; }
      if (name === 'fire' && i < NF + 420) { W[i] = 3; P[k] = (rnd() * 2 - 1) * 13; P[k + 1] = -3.6 + rnd() * 7; P[k + 2] = -8 + rnd() * 12; K[k] = 1; K[k + 1] = .85; K[k + 2] = .45; }
    }
    return cache[name] = { P, Q, K, W };
  }
  const G = new T.BufferGeometry(), att = (n, s) => { const a = new T.BufferAttribute(new Float32Array(N * s), s); a.setUsage(T.DynamicDrawUsage); G.setAttribute(n, a); return a; };
  const A = { P: [att('position', 3), att('pB', 3)], Q: [att('nA', 3), att('nB', 3)], K: [att('cA', 3), att('cB', 3)], W: [att('wA', 1), att('wB', 1)] };
  const sd = new Float32Array(N); for (let i = 0; i < N; i++) sd[i] = rnd(); G.setAttribute('sd', new T.BufferAttribute(sd, 1));
  const U = { t: { value: 0 }, m: { value: 1 }, rot: { value: 0 }, px: { value: 1 }, dim: { value: 1 }, lite: { value: 0 }, off: { value: V(5.1, .1, 0) } };
  const mat = new T.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending,
    vertexShader: `attribute vec3 pB,nA,nB,cA,cB;attribute float wA,wB,sd;uniform float t,m,rot,px,dim;uniform vec3 off;varying vec3 vc;varying float va;
      vec3 ry(vec3 p){float c=cos(rot),s=sin(rot);return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}
      void place(vec3 p,vec3 n,float w,out vec3 q,out float a,out float z){
        if(w<.5){q=ry(p);q+=ry(n)*.05*sin(t*.9+sd*40.);q+=off;vec3 nn=ry(n);vec3 e=normalize(cameraPosition-q);float f=dot(nn,e);a=smoothstep(-.12,.35,f)*(.5+.5*smoothstep(1.,.2,f))*(.75+.25*sin(t*1.7+sd*60.));z=1.05+sd*1.05;if(sd>.985){z*=1.9;a=1.;}}
        else if(w<2.5){float h=sin(p.x*.42+t*.55+p.z*.16)*.26+sin(p.x*.19-t*.36+p.z*.31)*.34;q=vec3(p.x,p.y+h,p.z);float far=smoothstep(-39.,-6.,p.z);a=w>1.5?0.:(.25+.6*far)*(.55+.45*smoothstep(-.2,.5,h))*dim;z=1.1+sd*1.2;}
        else{q=p+vec3(sin(t*.3+sd*50.)*.8,mod(t*(.1+sd*.16)+sd*7.,7.)*.6,cos(t*.23+sd*30.)*.6);a=.35+.65*pow(.5+.5*sin(t*1.3+sd*90.),3.);z=1.6+sd*2.6;}}
      void main(){vec3 a,b;float x,y,z1,z2;place(position,nA,wA,a,x,z1);place(pB,nB,wB,b,y,z2);float k=clamp(m*1.7-sd*.7,0.,1.);k=k*k*(3.-2.*k);
        vec3 q=mix(a,b,k);float s=sin(k*3.14159)*step(.001,abs(wA-wB)+distance(a,b));q+=vec3(sin(sd*91.+t),cos(sd*57.+t*.8)+.5,sin(sd*33.))*s*1.1;
        vc=mix(cA,cB,k);va=mix(x,y,k);vec4 mv=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mv;gl_PointSize=max(1.1,mix(z1,z2,k)*px/-mv.z);}`,
    fragmentShader: 'uniform float lite;varying vec3 vc;varying float va;void main(){vec2 d=gl_PointCoord-.5;float r=length(d)*2.;float a=smoothstep(1.,.15,r);if(a*va<.01)discard;gl_FragColor=vec4(mix(vc,vec3(.04,.3,.66),lite),a*va);}'
  });
  const pts = new T.Points(G, mat); pts.frustumCulled = false; S.add(pts);
  const put = (f, s) => { for (const k in A) { A[k][s].array.set(f[k]); A[k][s].needsUpdate = true; } };
  let cur = 'field'; put(form('field'), 0); put(form('field'), 1);
  const mini = {};
  window.Bg.set = name => {
    old.set(name === 'vibe' ? name : 'none');
    if (name === 'farm') name = 'fire'; if (name === 'crate') name = 'riceBig'; if (!HERO[name] && name !== 'fire') name = 'field';
    document.body.toggleAttribute('data-still', name === 'field');
    if (name === cur) return; put(form(cur), 0); put(form(name), 1); cur = name; U.m.value = 0; t0 = clock; need = true;
  };
  let mx = 0, my = 0, clock = 0, t0 = -9, need = true; addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  function size() { const w = innerWidth, h = innerHeight; R.setPixelRatio(ratio); R.setSize(w, h, false); C.aspect = w / h; C.updateProjectionMatrix(); U.px.value = h * ratio * .062; need = true; } addEventListener('resize', size); size();
  let last = performance.now(), fn = 0, ft = 0, skip = 0, cx = 0, cy = 1.1;
  function frame(now) {
    requestAnimationFrame(frame); const raw = Math.min(.5, (now - last) / 1000), hero = cur !== 'field', moving = U.m.value < 1;
    /* 영상이 있는 장에서는 멈춰서 컴퓨터 힘을 영상에 씀. 내용 장은 초당 30번만 그림 */
    const vid = document.querySelector('.slide.on video'); if (cur === 'field' || document.body.classList.contains('zooming') || (vid && !moving && !need)) { last = now; return; }
    if (!hero && !moving && !need && raw < .03) return; last = now; need = false; const dt = Math.min(.05, raw); clock += dt; U.t.value = clock;
    if (moving) U.m.value = Math.min(1, U.m.value + dt / 1.7); { const lt = document.body.hasAttribute('data-op') || document.body.hasAttribute('data-rest') ? 0 : 1; U.lite.value = lt; mat.blending = lt ? T.NormalBlending : T.AdditiveBlending; } U.rot.value = Math.sin(clock * .28) * .42;
    U.dim.value += ((hero ? 1 : .62) - U.dim.value) * .05; cx += (mx * 1.1 - cx) * .04; cy += (1.1 - my * .7 - cy) * .04; C.position.set(cx, cy, 17); C.lookAt(0, 0, 0); R.render(S, C);
    if (hero && raw < .4) { fn++; ft += raw; if (fn === 60) { if (ft / 60 > .036 && ratio > .7) { ratio = Math.max(.7, ratio - .25); size(); } fn = ft = 0; } }
  }
  requestAnimationFrame(frame);
  /* 쉬는 틈에 작물 모양을 미리 만들어 둠 */
  const pre = ['riceBig', 'fire', ...Object.keys(HERO)]; (function next() { const n = pre.shift(); if (!n) return; (window.requestIdleCallback || setTimeout)(() => { form(n); setTimeout(next, 120); }); })();
})();
