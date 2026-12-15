/* 농관원 강의 전용 3D 작물과 들판. bg.js가 불러 씁니다 */
window.CropScenes = function (K) {
  'use strict';
  const { T, R, reg, mesh, slab } = K;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* 스튜디오 반사광 */
  const es = new T.Scene(); es.background = new T.Color(0x9a9a94);
  [[0, 6, 2, 8, .2, 6, 5], [-7, 2, 3, .2, 6, 5, 3.2], [7, 1, 1, .2, 5, 4, 1.4], [0, 1, 8, 5, 3, .2, 1.2]].forEach(([x, y, z, w, h, d, i]) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(i, i, i) })); m.position.set(x, y, z); es.add(m);
  });
  const env = new T.PMREMGenerator(R).fromScene(es, 0.03).texture;
  const lin = c => new T.Color(c).convertSRGBToLinear().multiplyScalar(.8);
  const mat = (c, o) => new T.MeshPhysicalMaterial(Object.assign({ color: lin(c), roughness: .42, metalness: 0, clearcoat: .35, clearcoatRoughness: .3, envMap: env, envMapIntensity: .3 }, o || {}));
  const vmat = o => mat(0xffffff, Object.assign({ vertexColors: true }, o || {}));
  const col = h => new T.Color(h).convertSRGBToLinear();
  function tex(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t; }
  function paint(g, f) { const p = g.attributes.position, a = new Float32Array(p.count * 3), uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const c = f(p.getX(i), p.getY(i), p.getZ(i), uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0); a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; }
  const mix = (a, b, k) => a.clone().lerp(b, Math.max(0, Math.min(1, k)));
  const sm = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const add = (g, m, x, y, z, rx, ry, rz, s) => { m.position.set(x || 0, y || 0, z || 0); m.rotation.set(rx || 0, ry || 0, rz || 0); if (s) m.scale.setScalar(s); g.add(m); return m; };
  const G = () => new T.Group();
  const bumpy = (() => { let t; return () => t || (t = tex(256, 256, (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { c.fillStyle = rnd() > .5 ? 'rgba(40,40,40,.5)' : 'rgba(200,200,200,.35)'; c.beginPath(); c.arc(rnd() * w, rnd() * h, 1 + rnd() * 1.6, 0, 7); c.fill(); } })); })();
  function lathe(pts, n) { return new T.LatheGeometry(new T.SplineCurve(pts.map(p => new T.Vector2(p[0], p[1]))).getPoints(n || 60).map(p => new T.Vector2(Math.max(0, p.x), p.y)), 72); }
  function tube(pts, r, c, o) { return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, r, 14), mat(c, o)); }
  function leaf(w, l, c1, c2, bend) {
    const g = new T.PlaneGeometry(1, 1, 16, 24), p = g.attributes.position, a = col(c1), b = col(c2);
    paint(g, (x, y) => mix(b, a, sm(.0, .07, Math.abs(x)) * (.75 + .25 * Math.cos((y * 34) + Math.abs(x) * 18))));
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = p.getY(i) + .5, wd = Math.pow(Math.sin(Math.PI * Math.pow(v, .72)), .8) * w / 2; p.setXYZ(i, u * wd, v * l, -Math.abs(u) * wd * -.28 - bend * v * v * l + Math.sin(v * 16 + u) * .015); }
    g.computeVertexNormals(); return mesh(g, vmat({ side: T.DoubleSide, roughness: .5 }));
  }

  /* ---------- 작물 모형: 대략 반지름 1 ---------- */
  const B = {
    tanger() {
      const g = G(), s = new T.SphereGeometry(1, 72, 56), p = s.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z); p.setY(i, y * .86 - (y > 0 ? .13 * Math.exp(-r * r * 14) : 0)); }
      s.computeVertexNormals(); g.add(mesh(s, mat(0xF06000, { bumpMap: bumpy(), bumpScale: .012, roughness: .38, clearcoat: .5 })));
      add(g, tube([V(0, .7, 0), V(.02, .88, 0), V(.09, 1.02, .02)], .045, 0x5B4A1E), 0, 0, 0);
      add(g, leaf(.62, 1.15, '#3F8A2A', '#A9D37E', .35), .05, .9, 0, .5, -.3, -1.1); return g;
    },
    tangerHalf() {
      const g = G(); g.add(mesh(new T.SphereGeometry(1, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xF06000, { bumpMap: bumpy(), bumpScale: .012 })));
      const t = tex(512, 512, (c, w) => { const m = w / 2; c.fillStyle = '#F57A08'; c.fillRect(0, 0, w, w); c.fillStyle = '#FFE9C4'; c.beginPath(); c.arc(m, m, m * .94, 0, 7); c.fill(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, b = a + Math.PI / 5; c.fillStyle = i % 2 ? '#FF7F00' : '#F76B00'; c.beginPath(); const q = (r, k) => [m + Math.cos(a + (b - a) * k) * r * m, m + Math.sin(a + (b - a) * k) * r * m]; c.moveTo(...q(.12, .5)); c.lineTo(...q(.8, .07)); c.quadraticCurveTo(...q(.93, .5), ...q(.8, .93)); c.closePath(); c.lineJoin = 'round'; c.fill(); c.strokeStyle = 'rgba(255,220,150,.5)'; c.lineWidth = 2; for (let j = 0; j < 9; j++) { c.beginPath(); c.moveTo(...q(.3 + rnd() * .3, .3 + rnd() * .4)); c.lineTo(...q(.6 + rnd() * .22, .25 + rnd() * .5)); c.stroke(); } } });
      const d = mesh(new T.CircleGeometry(1, 64), mat(0xffffff, { map: t, roughness: .25, clearcoat: .8 })); d.rotation.x = Math.PI / 2; g.add(d); return g;
    },
    melon() {
      const t = tex(1024, 512, (c, w, h) => { c.fillStyle = '#3E9A48'; c.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { const x = (i + .5) * w / 12; c.fillStyle = '#0F4A22'; c.beginPath(); c.moveTo(x, 0); let r = []; for (let y = 0; y <= h; y += 12) { const d = 15 + rnd() * 17; c.lineTo(x - d, y); r.push([x + 15 + rnd() * 17, y]); } r.reverse().forEach(q => c.lineTo(...q)); c.fill(); } });
      const g = G(); g.add(mesh(new T.SphereGeometry(1, 72, 56), mat(0xffffff, { map: t, roughness: .28, clearcoat: .7 }))); g.children[0].scale.set(1, .93, 1);
      add(g, tube([V(0, .9, 0), V(.03, 1.06, 0), V(.2, 1.14, .03)], .05, 0x6C7A2B), 0, 0, 0); return g;
    },
    melonSlice() {
      const g = G(), an = .72;
      const t = tex(1024, 512, (c, w, h) => { c.clearRect(0, 0, w, h); const m = w / 2; [['#14602F', 1], ['#E4F2C4', .95], ['#FF6A66', .885], ['#E0142A', .86]].forEach(([k, r]) => { c.fillStyle = k; c.beginPath(); c.arc(m, 0, r * m, 0, Math.PI); c.fill(); }); const gr = c.createRadialGradient(m, 0, 10, m, 0, m * .8); gr.addColorStop(0, 'rgba(255,50,60,.7)'); gr.addColorStop(1, 'rgba(230,30,50,0)'); c.fillStyle = gr; c.beginPath(); c.arc(m, 0, .86 * m, 0, Math.PI); c.fill(); c.fillStyle = '#231010'; for (const [n, r] of [[7, .66], [5, .42]]) for (let i = 0; i < n; i++) { const a = Math.PI * (i + .7) / (n + .4); c.save(); c.translate(m + Math.cos(a) * r * m, Math.sin(a) * r * m); c.rotate(a + Math.PI / 2); c.beginPath(); c.ellipse(0, 0, 9, 16, 0, 0, 7); c.fill(); c.restore(); } });
      const face = new T.CircleGeometry(1, 64, Math.PI, Math.PI), uv = face.attributes.uv, p = face.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2 + .5, 1 + p.getY(i));
      const fm = mat(0xffffff, { map: t, roughness: .22, clearcoat: .9, side: T.DoubleSide });
      const f1 = mesh(face, fm), f2 = mesh(face, fm); f1.rotation.x = -an / 2; f2.rotation.x = an / 2; g.add(f1, f2);
      /* 껍질은 앞뒤 면 사이 원통 띠로 만든다 */
      const N = 64, M = 8, pos = [], idx = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const a = Math.PI + Math.PI * i / N, b = -an / 2 + an * j / M, x = Math.cos(a), y = Math.sin(a); pos.push(x, y * Math.cos(b), y * Math.sin(b)); }
      for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const q = i * (M + 1) + j; idx.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2); }
      const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); bg.setIndex(idx); bg.computeVertexNormals(); g.add(mesh(bg, mat(0x1E7A3B, { roughness: .3, side: T.DoubleSide }))); return g;
    },
    berry() {
      const g = G(), s = new T.SphereGeometry(1, 64, 48), p = s.attributes.position, a = col('#3B5FCB'), b = col('#15224F');
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z), th = Math.atan2(z, x), ring = .4 + .09 * Math.cos(th * 5); if (y > 0) p.setY(i, y * .92 + .13 * Math.exp(-Math.pow((r - ring) / .07, 2)) - .25 * sm(ring, ring - .16, r)); else p.setY(i, y * .9); }
      s.computeVertexNormals(); paint(s, (x, y, z) => { const r = Math.hypot(x, z); return mix(a, b, y > 0 ? sm(.42, .22, r) : 0); }); g.add(mesh(s, vmat({ roughness: .55, clearcoat: .15 }))); return g;
    },
    chest() {
      const g = lathe([[0, -.72], [.5, -.74], [.95, -.45], [1.08, -.05], [.9, .38], [.5, .7], [.16, .92], [.04, 1.1], [0, 1.16]], 70), a = col('#6A2A0C'), b = col('#D9AC72'), d = col('#8E4216');
      paint(g, (x, y, z) => { const th = Math.atan2(z, x); return y < -.36 + Math.sin(th * 3) * .05 ? b : mix(a, d, .5 + .5 * Math.sin(th * 34)); }); const o = G(); const m = mesh(g, vmat({ roughness: .24, clearcoat: .9 })); m.scale.z = .78; o.add(m); return o;
    },
    bur() {
      const g = G(); g.add(mesh(new T.SphereGeometry(.9, 32, 24), mat(0x7E8F2C))); const n = 900, im = new T.InstancedMesh(new T.ConeGeometry(.022, .42, 5), mat(0xA9B64A, { roughness: .7 }), n), q = new T.Object3D();
      for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996, v = V(Math.cos(a) * r, y, Math.sin(a) * r); q.position.copy(v).multiplyScalar(1.06); v.x += (rnd() - .5) * .5; v.y += (rnd() - .5) * .5; q.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize()); q.updateMatrix(); im.setMatrixAt(i, q.matrix); } im.castShadow = true; g.add(im); return g;
    },
    radish() {
      const g = lathe([[0, -1.75], [.05, -1.5], [.2, -1.15], [.5, -.75], [.74, -.2], [.78, .35], [.7, .8], [.42, 1.02], [0, 1.06]], 80), w = col('#FBF8EA'), n = col('#8CC152'), o = G();
      paint(g, (x, y) => mix(w, n, sm(.1, .75, y))); o.add(mesh(g, vmat({ roughness: .35, clearcoat: .5 })));
      for (let i = 0; i < 8; i++) { const h = G(); h.rotation.y = i * .785 + .3; add(h, leaf(.95 + rnd() * .3, 1.5 + rnd() * .5, '#2F7A24', '#B8DE8C', -.3), 0, .98, .04, .22 + (i % 2) * .3); o.add(h); }
      [[-.35, 250], [-.75, 60], [.1, 300]].forEach(([y, a]) => { const r = y < -.5 ? .52 : .76, k = mesh(new T.TorusGeometry(r, .012, 6, 20, .7), mat(0xCFC9AE)); k.rotation.set(Math.PI / 2, 0, a / 57.3); k.position.y = y; o.add(k); }); return o;
    },
    cabbage() {
      const o = G(), L = [[7, 1.0, 1.0, '#3E8B2B', .42], [7, .9, 1.06, '#6DB23E', .24], [6, .76, 1.1, '#9FCF5C', .1], [5, .58, 1.12, '#D3E588', .02], [4, .38, 1.1, '#F3EDA0', -.05]];
      L.forEach(([n, r, h, c, op], li) => { for (let i = 0; i < n; i++) {
        const g = new T.PlaneGeometry(1, 1, 26, 30), p = g.attributes.position, a = col(c), w = col('#F7F8E4'), ph = rnd() * 6;
        paint(g, (x, y) => { const v = y + .5, rib = Math.abs(x) * 2; return mix(w, a, Math.max(sm(.16, .5, rib + v * .25), sm(.45, .9, v) * .85)); });
        for (let k = 0; k < p.count; k++) { const u = p.getX(k) * 2, v = p.getY(k) + .5, wd = (.42 + .5 * Math.sin(Math.PI * Math.min(1, v * .62 + .18))) * (v > .62 ? Math.sqrt(Math.max(0, 1 - Math.pow((v - .62) / .385, 2))) * .94 + .06 : 1), an = u * wd * 1.15, ru = (.02 + .075 * v) * Math.sin(u * 13 + ph + v * 7) * (Math.abs(u) * .7 + sm(.6, 1, v)), rr = r * (.42 + .62 * Math.sin(Math.PI * Math.min(1, v * .8 + .12))) + op * v * v * .55 + ru; p.setXYZ(k, Math.sin(an) * rr, -1.05 + v * 2.15 * h + ru * .5, Math.cos(an) * rr); }
        g.computeVertexNormals(); const m = mesh(g, vmat({ side: T.DoubleSide, roughness: .5, clearcoat: .2 })); m.rotation.y = i * 6.283 / n + li * .5; o.add(m); } });
      const base = mesh(new T.SphereGeometry(.52, 32, 20), mat(0xF2F1DC)); base.scale.y = .5; base.position.y = -.95; o.add(base); return o;
    },
    sweet() {
      const g = lathe([[0, -1.7], [.08, -1.55], [.3, -1.15], [.6, -.5], [.68, .1], [.52, .75], [.24, 1.2], [.07, 1.5], [0, 1.62]], 80), p = g.attributes.position, a = col('#A51F52'), b = col('#7C1239');
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .05 * Math.sin(y * 5 + x * 3) + .03 * Math.sin(z * 9 + y * 3); p.setXYZ(i, x * k + .12 * Math.sin(y * 1.3), y, z * k); } g.computeVertexNormals();
      paint(g, (x, y, z) => mix(a, b, sm(.6, 1, Math.sin(y * 13 + Math.sin(Math.atan2(z, x) * 2 + y * 2) * 4)) * .45 * (.5 + .5 * Math.sin(Math.atan2(z, x) * 3 + y * 5)))); const o = G(); o.add(mesh(g, vmat({ roughness: .62, clearcoat: .12, bumpMap: bumpy(), bumpScale: .01 }))); return o;
    },
    sweetCut() {
      const o = G(); const s = mesh(new T.CylinderGeometry(.68, .62, .5, 56), mat(0xA51F52, { roughness: .6 })); o.add(s);
      const t = tex(256, 256, (c, w) => { const m = w / 2; c.fillStyle = '#8E1846'; c.fillRect(0, 0, w, w); c.fillStyle = '#F2A81E'; c.beginPath(); c.arc(m, m, m * .93, 0, 7); c.fill(); const q = c.createRadialGradient(m, m, 4, m, m, m * .9); q.addColorStop(0, '#FFD25A'); q.addColorStop(1, 'rgba(242,168,30,0)'); c.fillStyle = q; c.beginPath(); c.arc(m, m, m * .9, 0, 7); c.fill(); });
      const d = mesh(new T.CircleGeometry(.68, 56), mat(0xffffff, { map: t, roughness: .5 })); d.rotation.x = -Math.PI / 2; d.position.y = .252; o.add(d); return o;
    },
    grape() {
      const o = G(), g = new T.SphereGeometry(.3, 36, 28), ms = [0x5A1F9C, 0x6E2FB5, 0x471682].map(c => mat(c, { roughness: .22, clearcoat: .8 })); let n = 0;
      [[7, .62, .75], [8, .72, .35], [7, .62, -.05], [6, .48, -.43], [4, .32, -.8], [1, 0, -1.15], [3, .25, .8], [3, .28, .2], [2, .2, -.3]].forEach(([c, r, y], k) => { for (let i = 0; i < c; i++) { const a = i * 6.283 / c + k * .6; add(o, mesh(g, ms[n++ % 3]), Math.cos(a) * r, y + (rnd() - .5) * .1, Math.sin(a) * r); } });
      o.add(tube([V(0, .8, 0), V(.02, 1.15, 0), V(.14, 1.4, 0)], .055, 0x6B4A22)); add(o, leaf(.95, 1.1, '#4E9A34', '#B5DB8A', .3), .06, 1.2, 0, .7, .4, -1.0); add(o, leaf(.8, .9, '#3B7F26', '#A4CF78', .3), 0, 1.2, 0, .6, -.5, 1.1); return o;
    },
    chili() {
      const c = new T.CatmullRomCurve3([V(0, 1.1, 0), V(.08, .5, .05), V(.02, -.2, .1), V(-.3, -.9, .05), V(-.85, -1.45, 0)]), n = 70, m = 28, fr = c.computeFrenetFrames(n), pos = [], idx = [];
      for (let i = 0; i <= n; i++) { const t = i / n, p = c.getPointAt(t), r = .34 * Math.pow(1 - t, .6) * (.8 + .2 * sm(0, .12, t)) + .004; for (let j = 0; j <= m; j++) { const a = j / m * 6.2832, rr = r * (1 + .05 * Math.sin(a * 3 + t * 6)); pos.push(p.x + (fr.normals[i].x * Math.cos(a) + fr.binormals[i].x * Math.sin(a)) * rr, p.y + (fr.normals[i].y * Math.cos(a) + fr.binormals[i].y * Math.sin(a)) * rr, p.z + (fr.normals[i].z * Math.cos(a) + fr.binormals[i].z * Math.sin(a)) * rr); } }
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = i * (m + 1) + j; idx.push(q, q + 1, q + m + 1, q + 1, q + m + 2, q + m + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const o = G(); o.add(mesh(g, mat(0xD5140B, { roughness: .16, clearcoat: 1, side: T.DoubleSide })));
      const cap = mesh(new T.SphereGeometry(.34, 32, 16, 0, 6.3, 0, 1.5), mat(0x3F8A2A)); cap.position.y = 1.02; cap.scale.y = .6; o.add(cap); o.add(tube([V(0, 1.15, 0), V(.03, 1.45, 0), V(.2, 1.75, 0)], .06, 0x4E9A34)); return o;
    },
    rice() {
      const o = G(), gg = new T.CapsuleGeometry(.065, .15, 6, 12), N = 5, im = new T.InstancedMesh(gg, mat(0xE9AE2C, { roughness: .45 }), N * 46), q = new T.Object3D(); let k = 0;
      for (let s = 0; s < N; s++) { const a = s * 1.257 + .3, d = V(Math.cos(a), 0, Math.sin(a) * .6), P = [V(d.x * .05, -1.7, d.z * .05), V(d.x * .2, -.4, d.z * .2), V(d.x * .5, .75, d.z * .5), V(d.x * 1.15, 1.0, d.z * 1.15), V(d.x * 1.65, .45, d.z * 1.65)], c = new T.CatmullRomCurve3(P); o.add(mesh(new T.TubeGeometry(c, 50, .03, 8), mat(0x93A032)));
        for (let i = 0; i < 46; i++) { const t = .55 + .45 * i / 45, p = c.getPointAt(t), tg = c.getTangentAt(t), an = i * 2.4, off = V(Math.cos(an), Math.sin(an) * .6, Math.sin(an)).multiplyScalar(.1); q.position.copy(p).add(off); q.quaternion.setFromUnitVectors(V(0, 1, 0), tg.add(off.multiplyScalar(4)).normalize()); q.updateMatrix(); im.setMatrixAt(k++, q.matrix); }
        const h = G(); h.rotation.y = -a + .7; add(h, leaf(.2, 1.9, '#7C9A2B', '#B9C95E', .4), 0, -1.6, 0, .25); o.add(h); }
      im.castShadow = true; o.add(im); const tie = mesh(new T.TorusGeometry(.14, .045, 10, 30), mat(0xC2261B)); tie.rotation.x = Math.PI / 2; tie.position.y = -.95; tie.scale.set(1.2, 1.2, 1.6); o.add(tie); return o;
    }
  };
  window.CropBuild = B;

  /* 들어올 때마다 처음부터 움직이는 장면 */
  const HERO = V(5.75, -.1, 0), FY = -3.7;
  function scene(name, pos, build) { reg(name, pos, g => { const u = build(g); let t0 = -9, last = -9; return (t, dt) => { if (t - last > .25) t0 = t; last = t; u(t - t0, dt); }; }); }
  const put = (g, k, x, y, z, s, rx, ry, rz) => add(g, B[k](), x, y, z, rx, ry, rz, s);
  const bounce = k => { if (k <= 0) return 0; if (k < .62) { const q = k / .62; return q * q; } if (k < .84) { const q = (k - .62) / .22; return 1 - .16 * Math.sin(Math.PI * q); } if (k < 1) { const q = (k - .84) / .16; return 1 - .04 * Math.sin(Math.PI * q); } return 1; };
  function drops(g, L, d0, gap) { const A = L.map(([k, x, y, z, s, rx, ry, rz]) => { const m = put(g, k, x, y, z, s, rx, ry, rz); m.userData = { y, rx: rx || 0, rz: rz || 0 }; return m; }); return (t) => A.forEach((m, i) => { const k = bounce((t - d0 - i * gap) / .95), u = m.userData; m.position.y = u.y + (1 - k) * 10; m.rotation.x = u.rx + (1 - k) * 2.4; m.rotation.z = u.rz + (1 - k) * 1.6; }); }

  function hero(name, L, sway) { scene(name, HERO, g => { const up = drops(g, L, .15, .16); return (t) => { up(t); g.rotation.y = Math.sin(t * .45) * (sway || .16); }; }); }
  hero('cabbage', [['cabbage', -.1, -.75, 0, 2.55, .06, .2, -.06], ['cabbage', 2.75, -2.5, 1.2, 1.05, .1, 1, .12], ['cabbage', -2.5, -2.8, 1.2, .8, .05, 2, .1]]);
  hero('sweet', [['sweet', -.3, -1.0, -.4, 1.75, .25, .3, -.85], ['sweet', 1.6, -2.3, .7, 1.2, .2, 1, 1.1], ['sweetCut', -2.0, -2.45, 1.9, 1.5, 1.0, .3, .25], ['sweetCut', .55, -2.85, 2.4, 1.1, .95, -.3, -.1]]);
  hero('tanger', [['tanger', .6, -.75, -.5, 2.5, .12, .4, -.1], ['tangerHalf', -2.0, -2.15, 1.5, 1.5, -2.0, 0, .25], ['tanger', 2.9, -2.55, 1.6, 1.15, .2, 2, .2]]);
  hero('berry', [['berry', -.9, -.3, 0, 1.75, .9, .3, .25], ['berry', 1.7, .55, -.9, 1.75, .95, .9, -.35], ['berry', .9, -2.05, 1.0, 1.65, .85, .2, -.15], ['berry', -2.6, -2.6, 1.5, 1.1, .8, 0, .5], ['berry', 3.3, -2.5, 1.1, 1.15, .9, 1, -.4]]);
  hero('chest', [['chest', -.2, -1.15, .2, 1.75, .05, .25, .16], ['chest', 2.2, -2.2, 1.2, 1.35, .1, -.4, -.3], ['bur', 2.1, .9, -1.4, 1.35, 0, 0, 0], ['chest', -2.6, -2.75, 1.7, .95, .2, .3, .5]]);
  hero('radish', [['radish', .6, -.75, 0, 1.6, .12, .3, -.3], ['radish', 2.6, -1.35, -.7, 1.25, .1, 1, .35], ['chili', -1.7, -2.75, 1.6, .8, .2, .4, 1.1]]);
  scene('melon', V(3.2, 0, 0), g => { const up = drops(g, [['melon', 5.6, -2.55, -.6, 1.2, .2, 0, .3], ['melonSlice', -1.3, -2.75, 1.4, .95, .1, .35, .08]], .3, .2); return t => up(t); });

  /* 표지·마무리: 나무 상자에 작물이 떨어져 담김 */
  scene('crate', V(5.6, 0, 0), g => {
    const wt = tex(512, 128, (c, w, h) => { c.fillStyle = '#D39A58'; c.fillRect(0, 0, w, h); for (let i = 0; i < 46; i++) { c.strokeStyle = `rgba(${rnd() > .5 ? '120,70,25' : '235,190,130'},${.12 + rnd() * .22})`; c.lineWidth = 1 + rnd() * 2.4; const y = rnd() * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * .3, y + rnd() * 12 - 6, w * .6, y + rnd() * 12 - 6, w, y + rnd() * 8 - 4); c.stroke(); } });
    const wm = mat(0xffffff, { map: wt, roughness: .7, clearcoat: 0 }), wd = mat(0xB97C3E, { map: wt, roughness: .75, clearcoat: 0 }), W = 6.3, D = 3.2, y0 = FY;
    const box = (w, h, d, m) => mesh(new T.BoxGeometry(w, h, d), m);
    for (let i = 0; i < 3; i++) { const y = y0 + .42 + i * .68; add(g, box(W, .56, .12, wm), 0, y, D / 2); add(g, box(W, .56, .12, wd), 0, y, -D / 2); add(g, box(.12, .56, D, wd), -W / 2, y, 0); add(g, box(.12, .56, D, wd), W / 2, y, 0); }
    [-1, 1].forEach(s => [-1, 1].forEach(q => add(g, box(.34, 2.1, .16, wd), s * (W / 2 - .3), y0 + 1.08, q * (D / 2 + .1)))); add(g, box(W, .1, D, wd), 0, y0 + .15, 0);
    const nail = mat(0x55504A, { metalness: .6, roughness: .4 }); [-1, 1].forEach(s => [0, 1, 2].forEach(i => add(g, mesh(new T.SphereGeometry(.045, 12, 8), nail), s * (W / 2 - .3), y0 + .42 + i * .68, D / 2 + .19)));
    const up = drops(g, [['melon', -1.75, -1.45, -.55, 1.28, .3, .5, .5], ['cabbage', .45, -.75, -.55, 1.2, .1, .4, -.12], ['radish', 2.3, -.5, -.6, .95, .15, .4, -.4], ['grape', -2.25, -.1, .55, .85, .2, .3, .25], ['tanger', -.75, -1.2, .95, .68, .2, .4, -.1], ['sweet', .95, -1.35, 1.0, .72, .2, .2, 1.25], ['tanger', 1.75, -.9, .85, .62, .3, 1, .3], ['chest', 2.55, -1.3, 1.0, .45, .1, .2, -.2], ['berry', -1.6, -1.35, 1.15, .36, .9, 0, .2], ['berry', .1, -1.35, 1.25, .34, .8, 0, -.2], ['chili', -.1, .2, .75, .62, .1, .3, .5], ['rice', -3.75, -2.15, .9, .95, .1, .6, .12]], .5, .13);
    return t => { up(t); g.rotation.y = -.2 + Math.sin(t * .35) * .07; };
  });

  /* 쉬는 시간: 들판과 트랙터 */
  scene('farm', V(0, 0, 0), g => {
    const flat = c => mat(c, { roughness: .95, clearcoat: 0, envMapIntensity: .3 });
    const gr = mesh(new T.PlaneGeometry(90, 60), flat(0x7A4A22)); gr.rotation.x = -Math.PI / 2; gr.position.set(0, FY - .02, -14); g.add(gr);
    [[-14, -30, 15, 4.2, 0x6FA552], [6, -33, 19, 5.4, 0x82B662], [24, -30, 14, 3.8, 0x5F9747]].forEach(([x, z, r, h, c]) => { const m = mesh(new T.SphereGeometry(1, 48, 24), flat(c)); m.scale.set(r, h, 6); m.position.set(x, FY, z); g.add(m); });
    for (let i = 0; i < 7; i++) { const m = mesh(new T.CylinderGeometry(.34, .34, 60, 16), flat(0x935E30)); m.rotation.z = Math.PI / 2; m.scale.z = 1.5; m.position.set(0, FY, -4 - i * 2.3); g.add(m); }
    const hd = new T.IcosahedronGeometry(.42, 1), im = new T.InstancedMesh(hd, mat(0x7DBB45, { roughness: .6, flatShading: true }), 7 * 34), q = new T.Object3D(); let n = 0;
    for (let i = 0; i < 7; i++) for (let j = 0; j < 34; j++) { q.position.set(-24 + j * 1.45 + (rnd() - .5) * .2, FY + .5, -4 - i * 2.3); q.rotation.set(rnd() * 3, rnd() * 3, 0); q.scale.setScalar(.85 + rnd() * .3); q.updateMatrix(); im.setMatrixAt(n++, q.matrix); } im.castShadow = true; g.add(im);
    const sun = mesh(new T.SphereGeometry(1.5, 48, 32), new T.MeshBasicMaterial({ color: 0xFFC83D, toneMapped: false })); sun.castShadow = false; sun.position.set(14, 8.2, -24); g.add(sun);
    const cl = []; [[-6, 8.4, -22, 1], [6.5, 7.2, -23, .75]].forEach(([x, y, z, s]) => { const c = G(); [[0, 0, 1.2], [1.3, -.15, .9], [-1.3, -.2, .85], [.5, .6, .9], [-2.2, -.4, .5], [2.2, -.4, .55]].forEach(([a, b, r]) => { const m = mesh(new T.SphereGeometry(r, 28, 20), mat(0xffffff, { roughness: 1, clearcoat: 0, envMapIntensity: .9 })); m.castShadow = false; m.position.set(a, b, 0); c.add(m); }); c.position.set(x, y, z); c.scale.setScalar(s); g.add(c); cl.push(c); });
    const tr = G(), red = mat(0xD3261A, { clearcoat: .9, roughness: .25 }), dk = mat(0x23211F, { roughness: .8, clearcoat: 0 }), ye = mat(0xF2B01E), wh = mat(0xffffff, { roughness: .3 });
    add(tr, mesh(slab(2.1, .9, 1.1, .18), red), 1.1, 1.25, 0); add(tr, mesh(slab(1.5, .7, 1.3, .14), red), -.55, 1.1, 0); add(tr, mesh(slab(1.9, .14, 1.7, .06), red), -.55, 3.05, 0);
    [[-1.3, .7], [-1.3, -.7], [.2, .7], [.2, -.7]].forEach(([x, z]) => add(tr, mesh(new T.CylinderGeometry(.05, .05, 1.7, 10), dk), x, 2.2, z)); add(tr, mesh(new T.CylinderGeometry(.07, .07, .9, 12), dk), 1.5, 2.1, .25);
    const lamp = mesh(new T.SphereGeometry(.13, 20, 14), ye); add(tr, lamp, 2.17, 1.35, .3); add(tr, lamp.clone(), 2.17, 1.35, -.3);
    const bot = G(); bot.add(mesh(slab(.85, .7, .7, .2), wh)); [-.17, .17].forEach(z => add(bot, mesh(new T.SphereGeometry(.08, 16, 12), dk), .36, .05, z)); add(bot, mesh(new T.SphereGeometry(.085, 16, 12), dk), -.12, .05, .36); add(bot, mesh(new T.SphereGeometry(.085, 16, 12), dk), .2, .05, .36); add(bot, mesh(new T.CylinderGeometry(.02, .02, .3, 8), dk), 0, .48, 0); add(bot, mesh(new T.SphereGeometry(.08, 16, 12), ye), 0, .65, 0); add(bot, mesh(slab(.6, .6, .5, .12), mat(0x2A7DE1)), 0, -.6, 0); bot.position.set(-.55, 2.1, 0); tr.add(bot);
    const wheels = []; const wheel = (p, x, r, w, z) => { const a = G(), tz = mesh(new T.TorusGeometry(r * .72, r * .29, 16, 40), dk); tz.scale.z = w; a.add(tz); const h = mesh(new T.CylinderGeometry(r * .5, r * .5, w * r * .4, 28), ye); h.rotation.x = Math.PI / 2; a.add(h); for (let i = 0; i < 5; i++) { const b = mesh(new T.SphereGeometry(r * .07, 10, 8), dk), an = i * 1.257; b.position.set(Math.cos(an) * r * .3, Math.sin(an) * r * .3, w * r * .22); a.add(b); } a.position.set(x, r, z); a.userData.r = r; p.add(a); wheels.push(a); };
    wheel(tr, -.75, .98, 1, .85); wheel(tr, -.75, .98, 1, -.85); wheel(tr, 1.55, .6, .9, .7); wheel(tr, 1.55, .6, .9, -.7);
    const ca = G(), wo = mat(0xB97C3E, { roughness: .75, clearcoat: 0 }); add(ca, mesh(slab(3.1, .85, .1, .05), wo), 0, 1.15, .75); add(ca, mesh(slab(3.1, .85, .1, .05), wo), 0, 1.15, -.75); add(ca, mesh(new T.BoxGeometry(.1, .85, 1.5), wo), -1.5, 1.15, 0); add(ca, mesh(new T.BoxGeometry(.1, .85, 1.5), wo), 1.5, 1.15, 0); add(ca, mesh(new T.BoxGeometry(3, .1, 1.5), wo), 0, .8, 0); add(ca, mesh(new T.BoxGeometry(1, .1, .1), dk), 2, .85, 0);
    put(ca, 'cabbage', -.9, 1.85, 0, .55, 0, 0, .1); put(ca, 'melon', .05, 1.8, 0, .55, .2, 0, .4); put(ca, 'tanger', .85, 1.7, .25, .36); put(ca, 'tanger', .95, 1.7, -.35, .36); put(ca, 'tanger', .75, 2.15, -.05, .34); wheel(ca, -.2, .55, .9, .9); wheel(ca, -.2, .55, .9, -.9); ca.position.x = -3.7; tr.add(ca);
    tr.position.set(0, FY, .6); tr.scale.setScalar(.82); g.add(tr);
    return (t) => { const sp = 1.05, x = -5 + ((t * sp + 0) % 26); tr.position.x = x > 13 ? x - 26 : x; tr.position.y = FY + Math.abs(Math.sin(t * 7)) * .03; wheels.forEach(w => { w.rotation.z = -t * sp / (w.userData.r * .82); }); bot.rotation.z = Math.sin(t * 5) * .05; bot.rotation.y = Math.sin(t * .8) * .3; cl.forEach((c, i) => { c.position.x += .002 * (i + 1); }); };
  });

  /* 내용 장 아래쪽: 그 시간의 작물이 굴러 들어옴 */
  const MINI = { rice: ['tanger', 'chest', 'radish'], grape: ['grape', 'grape', 'grape'], cabbage: ['cabbage', 'cabbage', 'cabbage'], sweet: ['sweet', 'sweetCut', 'sweet'], tanger: ['tanger', 'tangerHalf', 'tanger'], berry: ['berry', 'berry', 'berry'], chest: ['chest', 'bur', 'chest'], melon: ['melon', 'melonSlice', 'melon'], radish: ['radish', 'radish', 'radish'], chili: ['chili', 'chili', 'chili'] };
  const SIT = { tanger: .85, tangerHalf: .6, chest: .72, bur: 1, radish: .78, grape: 1.2, cabbage: 1.05, sweet: .65, sweetCut: .62, berry: .9, melon: .93, melonSlice: .95, chili: .42, rice: 1.7 };
  const LIE = { radish: [1.35, 0, 1.2], sweet: [0, .3, 1.45], sweetCut: [1.15, 0, 0], tangerHalf: [-2.1, 0, .2], chili: [0, .25, 1.35], berry: [.8, 0, .2], melonSlice: [.1, .3, .1] };
  Object.keys(MINI).forEach(k => scene('m-' + k, V(6.3, 0, 2.2), g => {
    const A = MINI[k].map((n, i) => { const s = [.78, .56, .66][i], h = G(), r = LIE[n] || [.1, i * .8, (i - 1) * .12]; add(h, B[n](), 0, 0, 0, r[0], r[1], r[2], s); h.position.set([0, -1.55, 1.35][i], FY + SIT[n] * s, [0, .5, .5][i]); h.userData.x = h.position.x; g.add(h); return h; });
    return t => A.forEach((h, i) => { const q = 1 - Math.pow(1 - Math.max(0, Math.min(1, (t - i * .15) / 1.1)), 3); h.position.x = h.userData.x + (1 - q) * 7; h.rotation.z = -(1 - q) * 6; });
  }));
};
