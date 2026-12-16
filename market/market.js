import * as T from './three.module.min.js';
// 밝은 스튜디오 위의 시장 모형. 장마다 data-scene을 읽어 모형이 바뀌고, .slot 자리에 맞춰 놓인다
// st[0..6] = 비우기, 높이, 색, 가격표, 조명, 새 간판, 옆 점포. 0이면 고치기 전, 1이면 고친 뒤
const $ = s => document.querySelector(s), cv = $('#gl'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let r; try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch { cv.remove(); }
if (r) { await Promise.race([document.fonts.load('60px "Black Han Sans"', [...new Set('과일생선채소사과단감배키위포도고등어새우갈치오징어홍합당근오이무가지고추개한봉송이마리판토막만천원점포진열점검표저비용개선목록AI요청문모음실행계획 0123456789')].join('')).catch(() => 0), new Promise(f => setTimeout(f, 2500))]); start(); }

function start() {
  const S = new T.Scene(), FOV = 24, cam = new T.PerspectiveCamera(FOV, 1, .5, 120), PI = Math.PI;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.02;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const L = T.MathUtils.lerp, cl = T.MathUtils.clamp, E = t => t * t * (3 - 2 * t), C = c => new T.Color(c);

  // 반사용 조명 방: 과일과 타일의 윤기는 여기서 나온다
  { const R = new T.Scene(), q = new T.BoxGeometry(1, 1, 1), add = (c, i, w, h, d, x, y, z, side) => { const o = new T.Mesh(q, new T.MeshBasicMaterial({ color: C(c).multiplyScalar(i), side })); o.scale.set(w, h, d); o.position.set(x, y, z); R.add(o); };
    add('#e9e7e1', .42, 20, 12, 20, 0, 0, 0, T.BackSide); add('#fff1d8', 9, 7, .1, 2.2, -3, 5.6, 2); add('#ffe2b4', 7, .1, 4, 5, -9.6, 1, 1); add('#dfeaff', 4, .1, 5, 3, 9.6, 1, 3); add('#ffffff', 5, 5, 2, .1, 1, 2, 9.6);
    const pm = new T.PMREMGenerator(r); S.environment = pm.fromScene(R, .03).texture; }

  const tex = (w, h, f, rx = 1, ry = 1, color = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const grain = tex(512, 256, (g, w, h) => { g.fillStyle = '#d9d2ca'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const y = rnd() * h, a = rnd() * .16; g.strokeStyle = rnd() > .45 ? `rgba(60,32,14,${a})` : `rgba(255,245,230,${a})`; g.lineWidth = .5 + rnd() * 2.4; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rnd() * 10 - 5, w * .7, y + rnd() * 10 - 5, w, y); g.stroke(); } });

  const M = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: .7, envMapIntensity: .55, ...o });
  const brass = M('#c99a4a', { metalness: 1, roughness: .28, envMapIntensity: 1 }), iron = M('#1b211e', { metalness: .6, roughness: .45 });
  const woodV = M('#ffffff', { map: grain, vertexColors: true, roughness: .55 }), plain = M('#ffffff', { vertexColors: true, roughness: .75 });
  const waxy = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .38, clearcoat: .55, clearcoatRoughness: .22, envMapIntensity: .75 });
  const matte = M('#ffffff', { vertexColors: true, roughness: .72 });

  // 여러 조각을 한 덩어리로 합치기. 색은 값 또는 위치로 정하는 함수
  const O = new T.Object3D(), mat = (x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => { O.position.set(x, y, z); O.scale.set(sx, sy, sz); O.rotation.set(rx, ry, rz); O.updateMatrix(); return O.matrix.clone(); };
  function merge(parts) {
    const P = [], N = [], U = [], K = [], v = new T.Vector3(), cc = new T.Color();
    for (const [geo, m, col] of parts) { const g = geo.index ? geo.toNonIndexed() : geo.clone(), a = g.attributes.position, raw = a.array.slice(); g.applyMatrix4(m);
      P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); U.push(...g.attributes.uv.array);
      for (let i = 0; i < a.count; i++) { if (typeof col === 'function') col(v.set(raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2]), cc); else cc.set(col); K.push(cc.r, cc.g, cc.b); } }
    const g = new T.BufferGeometry(); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', K, 3]]) g.setAttribute(n, new T.Float32BufferAttribute(a, s)); return g;
  }
  const box = new T.BoxGeometry(1, 1, 1), ball = new T.SphereGeometry(1, 20, 14), tiny = new T.SphereGeometry(1, 10, 8), cyl = new T.CylinderGeometry(1, 1, 1, 12), cone = new T.ConeGeometry(1, 1, 14);
  const lathe = (f, n = 18, s = 22) => new T.LatheGeometry(Array.from({ length: n + 1 }, (_, i) => { const [a, b] = f(PI - i / n * PI); return new T.Vector2(Math.max(.0001, a), b); }), s);
  const rbox = (w, h, d, q) => { const s = new T.Shape(), x = w / 2 - q, y = h / 2 - q; s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d - 2 * q, bevelThickness: q, bevelSize: q, bevelSegments: 3 }); g.translate(0, 0, -d / 2 + q); return g; };
  const mesh = (p, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const grad = (a, b, k) => { const A = C(a), Bc = C(b); return (v, c) => c.lerpColors(A, Bc, cl(k(v), 0, 1)); };

  // 상품 모양
  const leaf = '#3f6b2a', stem = '#4b3420';
  const appleG = lathe(t => [Math.sin(t) * (1 + .06 * Math.cos(t)), Math.cos(t) * .92 - .34 * Math.exp(-((t / .36) ** 2)) + .16 * Math.exp(-(((PI - t) / .3) ** 2))]);
  const G = {
    apple: merge([[appleG, mat(), grad('#b3140f', '#e0a23c', v => Math.max(0, (v.y - .42) * 1.7) + .12 * Math.sin(Math.atan2(v.z, v.x) * 9))], [cyl, mat(.04, .86, 0, .05, .5, .05, 0, 0, -.2), stem]]),
    persimmon: merge([[lathe(t => [Math.sin(t) ** .8, Math.cos(t) * .74 - .12 * Math.exp(-((t / .4) ** 2))]), mat(), grad('#f0680a', '#ff8f1c', v => v.y + .4)], ...[0, 1, 2, 3].map(i => [ball, mat(Math.cos(i * PI / 2) * .3, .66, Math.sin(i * PI / 2) * .3, .3, .05, .2, 0, -i * PI / 2, 0), leaf]), [cyl, mat(0, .74, 0, .07, .2, .07), stem]]),
    pear: merge([[lathe(t => [Math.sin(t) * (1 - .1 * Math.cos(t)), Math.cos(t) * .95 - .2 * Math.exp(-((t / .3) ** 2))]), mat(), grad('#c9963c', '#e6c877', v => v.y * .5 + .5)], [cyl, mat(.03, 1, 0, .05, .55, .05, 0, 0, .2), stem]]),
    kiwi: merge([[ball, mat(0, 0, 0, 1.12, .84, .84), grad('#6b4d22', '#8d6c34', v => v.y * .5 + .5)], [tiny, mat(1.1, 0, 0, .08, .16, .16), '#3a2a14']]),
    grape: merge([...Array.from({ length: 19 }, (_, i) => { const w = i < 8 ? 0 : i < 14 ? 1 : i < 18 ? 2 : 3, n = [8, 6, 4, 1][w], a = i * PI * 2 / n + w, q = [.62, .46, .28, 0][w]; return [tiny, mat(-.75 + w * .55, Math.sin(a) * q, Math.cos(a) * q, .36), grad('#2a0f3f', '#59307c', v => v.y * .6 + .3)]; }), [cyl, mat(-1.2, .1, 0, .05, .5, .05, 0, 0, 1.3), leaf]]),
    fish: merge([[ball, mat(0, 0, 0, .26, .38, 1), grad('#dfe6e8', '#2f5268', v => v.y * 1.1 + .35)], [cone, mat(0, 0, -1.12, .07, .46, .4, PI / 2, 0, 0), '#47677a'], [tiny, mat(.2, .1, .72, .06), '#0c0f10'], [tiny, mat(-.2, .1, .72, .06), '#0c0f10']]),
    shrimp: merge([[new T.TorusGeometry(.62, .2, 8, 16, PI * 1.25), mat(0, 0, 0, 1, 1, 1, PI / 2, 0, 0), grad('#f4a58e', '#dc5a3c', v => Math.sin(Math.atan2(v.y, v.x) * 14) * .5 + .3)]]),
    belt: merge([[rbox(.55, .22, 2, .06), mat(), '#cfdbe2']]),
    squid: merge([[ball, mat(0, 0, .2, .42, .26, .8), '#f1ece6'], [cone, mat(0, 0, .95, .55, .4, .16, PI / 2, 0, 0), '#e7dcd6'], ...[0, 1, 2, 3].map(i => [cyl, mat(-.24 + i * .16, 0, -.85, .05, .8, .05, PI / 2, 0, 0), '#e6d3cc'])]),
    mussel: merge([[ball, mat(0, 0, 0, 1, .5, .62), grad('#0d1319', '#33475a', v => v.x * .5 + .4)]]),
    carrot: merge([[cone, mat(0, 0, 0, .34, 1.9, .34, PI / 2, 0, 0), '#ec6414'], ...[-1, 0, 1].map(i => [cone, mat(i * .12, .04, -1.2, .08, .6, .08, -PI / 2, 0, i * .3), leaf])]),
    cucumber: merge([[new T.CapsuleGeometry(.24, 1.5, 6, 12), mat(0, 0, 0, 1, 1, 1, PI / 2, 0, 0), grad('#1f5a22', '#4d8a36', v => Math.abs(v.y))]]),
    radish: merge([[ball, mat(0, 0, 0, .46, .46, 1), grad('#f7f4ea', '#8cae58', v => -v.z * 2 - .9)], ...[-1, 0, 1].map(i => [cone, mat(i * .16, .08, -1.2, .1, .6, .1, -PI / 2, 0, i * .3), leaf])]),
    eggplant: merge([[lathe(t => [Math.sin(t) * (.36 - .12 * Math.cos(t)), Math.cos(t)]), mat(0, 0, 0, 1, 1, 1, -PI / 2, 0, 0), '#2c123f'], [cone, mat(0, 0, -.95, .24, .35, .24, -PI / 2, 0, 0), leaf]]),
    pepper: merge([[cone, mat(0, 0, 0, .2, 1.7, .2, PI / 2, 0, 0), '#c0170f'], [cyl, mat(0, 0, -1, .05, .4, .05, PI / 2, 0, 0), leaf]]) };
  const cake = c => merge([[rbox(1.5, .8, 1.1, .16), mat(), c]]);
  const tub = c => merge([[lathe(t => [.8 + .24 * (1 - t / PI), (1 - t / PI) * .9 - .45], 4, 24), mat(), '#e9ece8'], [ball, mat(0, .38, 0, .98, .34, .98), grad(c, '#fff3d8', v => Math.sin(v.x * 23) * Math.sin(v.z * 19) * .28)]]);

  const KIND = { // 상품 다섯 가지 [모양, 쌓는 법, 크기, 윤기, 가격표] - 그림용 예시 값
    과일: [[G.apple,'pile',.1,1,'사과\n5개 1만원'],[G.persimmon,'pile',.1,1,'단감\n한 봉 5천원'],[G.pear,'pile',.104,0,'배\n3개 1만원'],[G.kiwi,'pile',.084,0,'키위\n8개 5천원'],[G.grape,'bunch',.122,1,'포도\n2송이 1만원']],
    생선: [[G.fish,'lay',.22,1,'고등어\n2마리 8천원'],[G.shrimp,'pile',.1,1,'새우\n한 판 1만원'],[G.belt,'lay',.2,1,'갈치\n3토막 1만원'],[G.squid,'lay',.18,1,'오징어\n2마리 9천원'],[G.mussel,'pile',.095,1,'홍합\n한 봉 5천원']],
    채소: [[G.carrot,'lay',.2,0,'당근\n3개 2천원'],[G.cucumber,'lay',.21,1,'오이\n5개 3천원'],[G.radish,'lay',.21,0,'무\n1개 2천원'],[G.eggplant,'lay',.21,1,'가지\n4개 3천원'],[G.pepper,'lay',.21,1,'고추\n한 봉 3천원']],
    떡집: ['#f4efe2','#7da05a','#eda3b0','#dcae4c','#5f3520'].map((c, i) => [cake(c), 'cake', .12, 0, ['백설기','쑥떡','꿀떡','콩떡','약식'][i] + '\n한 팩 3천원']),
    반찬: ['#b3200f','#4d7423','#6b3d18','#e2b22f','#1d2a20'].map((c, i) => [tub(c), 'tub', .135, 0, ['김치\n한 통 1만원','나물\n3팩 5천원','장조림\n한 통 6천원','계란말이\n한 팩 4천원','김자반\n한 봉 4천원'][i]]) };
  const PUT = {
    pile: Array.from({ length: 14 }, (_, i) => i < 10 ? [-.224 + (i % 5) * .112, .13, i < 5 ? -.13 : .11] : [-.165 + (i - 10) * .11, .245, -.01]),
    bunch: [[-.17,.16,-.11],[.13,.16,-.13],[-.14,.17,.12],[.16,.16,.1],[0,.3,0]], lay: Array.from({ length: 9 }, (_, i) => i < 5 ? [-.23 + i * .115, .13, 0] : [-.17 + (i - 5) * .115, .215, .01]),
    cake: Array.from({ length: 12 }, (_, i) => [-.2 + (i % 3) * .2, .11 + Math.floor(i / 6) * .1, (i % 6 < 3 ? -.12 : .11)]), tub: [[-.15,.14,-.11],[.15,.14,-.11],[-.15,.14,.13],[.15,.14,.13]] };

  // 나무 상자, 진열대, 천막, 등
  const w1 = '#b98552', w2 = '#a8733f', crateG = merge([[box, mat(0, .03, 0, .66, .03, .5), w2], ...[.075, .145].flatMap(y => [[box, mat(0, y, .25, .68, .055, .018), w1], [box, mat(0, y, -.25, .68, .055, .018), w2], [box, mat(.335, y, 0, .5, .055, .018, 0, PI / 2, 0), w1], [box, mat(-.335, y, 0, .5, .055, .018, 0, PI / 2, 0), w2]]), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [box, mat(a * .315, .1, b * .232, .03, .17, .03), w2])]);
  const tone = () => ['#6f4325', '#7a4a29', '#653b20', '#744626'][Math.floor(rnd() * 4)];
  const deskG = merge([[rbox(3.84, .1, 1.86, .025), mat(0, .74, .02), '#8a5730'], [box, mat(0, .07, 0, 3.6, .14, 1.5), '#2a1a10'], [box, mat(0, .38, -.05, 3.54, .62, 1.5), '#3a2415'], ...Array.from({ length: 24 }, (_, i) => [box, mat(-1.7 + i * .148, .41, .73, .56, .118, .035, 0, 0, PI / 2), tone()])]);
  const frameG = merge([...[-1.86, 1.86].flatMap(a => [[box, mat(a, 1.42, -.92, 2.84, .09, .09, 0, 0, PI / 2), '#4a2e1b'], [box, mat(a, 1.18, 1, 2.36, .09, .09, 0, 0, PI / 2), '#4a2e1b']]), [box, mat(0, 2.32, 1, 3.8, .08, .08), '#4a2e1b'], [box, mat(0, 2.8, -.92, 3.8, .08, .08), '#4a2e1b'], ...[-1.05, 1.05].map(a => [box, mat(a, 2.92, .1, .9, .06, .06, 0, 0, PI / 2), '#4a2e1b'])]);
  const N = 14, sw = 3.96 / N, sag = u => -.16 * Math.sin(u * PI) * .45;
  const clothG = (() => { const g = new T.PlaneGeometry(sw, 2.3, 1, 12); g.rotateX(-PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, sag(p.getZ(i) / 2.3 + .5)); g.computeVertexNormals(); return g; })();
  const valG = (() => { const s = new T.Shape(), a = sw / 2; s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, -.2); s.absarc(0, -.2, a, 0, -PI, true); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: .015, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, 1.15); return g; })();
  const shadeG = new T.LatheGeometry([[.03, .2], [.05, .17], [.07, .13], [.2, .02], [.235, -.03], [.225, -.03], [.19, .015], [.05, .12]].map(a => new T.Vector2(...a)), 28);
  const shadeM = M('#123527', { roughness: .25, metalness: .1, side: T.DoubleSide, envMapIntensity: 1 });
  const glowT = tex(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,214,140,1)'); q.addColorStop(.18, 'rgba(255,186,92,.5)'); q.addColorStop(.5, 'rgba(255,160,60,.12)'); q.addColorStop(1, 'rgba(255,150,50,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });

  function sign(txt, fg, bg, w = 512, h = 128, f = 96, fg2 = fg) {
    return tex(w, h, g => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } g.textAlign = 'center'; g.textBaseline = 'middle'; const l = txt.split('\n');
      l.forEach((t, i) => { g.fillStyle = i ? fg2 : fg; g.font = `${l.length > 1 ? (i ? f : f * .86) : f}px "Black Han Sans","Malgun Gothic",sans-serif`; g.fillText(t, w / 2, h * (i + .5) / l.length + 5, w - 22); }); });
  }

  const hemi = new T.HemisphereLight(0xffffff, 0xcfc6b8, .95), sun = new T.DirectionalLight('#fff1dd', 2.35);
  sun.position.set(-6, 11, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .02; sun.shadow.radius = 7; sun.shadow.blurSamples = 16;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 8, bottom: -7, far: 30 }); S.add(hemi, sun);
  const floor = new T.Mesh(new T.PlaneGeometry(60, 40), new T.ShadowMaterial({ opacity: .17, color: '#3a3026' })); floor.rotation.x = -PI / 2; floor.position.y = -.24; floor.receiveShadow = true; S.add(floor);
  const plinth = M('#ffffff', { roughness: .6, emissive: '#fbfaf6', emissiveIntensity: .22 }), market = new T.Group(), four = new T.Group(), docs = new T.Group(); S.add(market, four, docs);
  const tagBack = M('#f7f0dc'), carton = M('#a98055', { roughness: .9 }), tape = M('#c9ab7c', { roughness: .5 });
  const OLD = ['#76838a', '#93564b', '#4f667d', '#857a54', '#5f7568'], NEW = ['#0c4d35', '#163d5c', '#7a2418', '#5b3a16', '#3a2a52'], stalls = [], glows = [];

  function stall(name, x, k, main) {
    const g = new T.Group(); g.position.x = x; market.add(g); const o = { g, main, crates: [], clutter: [], tags: [], k, lampAt: [] };
    mesh(g, deskG, woodV); mesh(g, frameG, woodV); mesh(g, rbox(4.96, .22, 4, .05), plinth, 0, -.115, .52);
    const aw = new T.Group(); aw.position.set(0, 2.66, .12); aw.rotation.x = .2; g.add(aw);
    const a1 = M('#0c4d35', { side: T.DoubleSide, roughness: .85 }), a2 = M('#fff', { side: T.DoubleSide, roughness: .85 }); o.aw = [a1, a2];
    for (const geo of [clothG, valG]) [a1, a2].forEach((m, j) => { const im = new T.InstancedMesh(geo, m, N / 2); for (let i = 0; i < N / 2; i++) im.setMatrixAt(i, mat(-1.98 + sw * (i * 2 + j + .5))); im.castShadow = im.receiveShadow = true; aw.add(im); });
    // 간판: 고치기 전은 제각각, 고친 뒤는 같은 높이의 금빛 글자
    const s0 = o.s0 = mesh(g, new T.PlaneGeometry([1.7,2.5,1.5,2.9,2][k], [.5,.6,.5,.7,.5][k]), M('#fff', { map: sign(name, ['#4a5a66','#8c3327','#3e5d3a','#5b4a74','#34495c'][k], ['#d9d4c4','#e9e9e6','#d6ccb4','#d3dad7','#e0d1c8'][k]), roughness: .9 }), 0, 3.3, .15); s0.rotation.z = [.05,-.03,.06,0,-.05][k];
    o.s1 = new T.Group(); o.s1.position.set(0, 3.4, .15); mesh(o.s1, rbox(2.7, .74, .12, .03), M('#141a17', { roughness: .35 })); mesh(o.s1, rbox(2.8, .84, .07, .03), brass, 0, 0, -.03);
    const txt = sign(name, '#ffffff', '#000000', 768, 192, 150), face = new T.Mesh(new T.PlaneGeometry(2.6, .65), new T.MeshBasicMaterial({ map: txt, color: '#ffd68a', blending: T.AdditiveBlending, transparent: true, depthWrite: false })); face.position.z = .075; o.s1.add(face); g.add(o.s1);

    const R = main ? 3 : 2, P = KIND[name]; let n = 0;
    for (let row = 0; row < R; row++) for (let c = 0; c < 5; c++) {
      const q = new T.Group(); mesh(q, crateG, woodV); const [geo, how, size, gloss] = P[c], put = PUT[how], im = new T.InstancedMesh(geo, gloss ? waxy : matte, put.length), cc = new T.Color();
      put.forEach(([a, y, z], i) => { const u = rnd() * 2 - 1, v = size * (1 + u * .06), lay = how === 'lay', flat = how === 'cake' || how === 'tub';
        im.setMatrixAt(i, mat(a + (flat ? 0 : u * .008), y, z, v, v, v, flat ? 0 : lay ? u * .06 : u * .45, flat ? u * .05 : lay ? u * .16 : how === 'bunch' ? i * 1.3 : rnd() * 6.28, flat ? 0 : how === 'bunch' ? -.1 : lay ? u * .3 : (rnd() - .5) * .9)); im.setColorAt(i, cc.setScalar(.86 + rnd() * .2)); });
      im.castShadow = im.receiveShadow = true; q.add(im);
      if (name === '생선') mesh(q, box, M('#e8f1f4', { roughness: .3 }), 0, .075, 0).scale.set(.63, .06, .47);
      g.add(q); const mix = (n * 7 + 3 + k) % (5 * R); // 5R과 7은 서로소라 자리가 겹치지 않음
      o.crates.push({ q, row, c, mr: Math.floor(mix / 5), mc: mix % 5, j: Math.sin(n * 9.7 + k) }); n++;
    }
    P.forEach((p, c) => { const t = new T.Group(); mesh(t, rbox(.66, .44, .025, .008), tagBack); const f = new T.Mesh(new T.PlaneGeometry(.63, .41), M('#fff', { map: sign(p[4], '#18211c', '#fbf4e0', 384, 250, 96, '#c1230f'), roughness: 1, envMapIntensity: .15 })); f.position.z = .0145; f.receiveShadow = true; t.add(f);
      mesh(t, rbox(.69, .035, .05, .01), brass, 0, -.225, 0); t.position.set(-1.46 + c * .73, 1.03, 1.02); t.rotation.x = -.1; g.add(t); o.tags.push(t); });
    [[-1.25,1.5,.62,.5],[-.5,1.75,.5,.4],[-1.15,1.5,.5,.4,.5],[1.05,1.55,.7,.55],[1.1,1.5,.5,.36,.55],[.25,1.95,.42,.34]].slice(0, main ? 6 : 3).forEach(([x, z, w, h, y = 0], i) => {
      const q = new T.Group(); mesh(q, rbox(w, h, w * .8, .012), carton, 0, h / 2, 0); mesh(q, box, tape, 0, h / 2, 0).scale.set(w * .13, h + .006, w * .806); q.position.set(x, y, z); q.rotation.y = Math.sin(i * 3 + k) * .5; g.add(q); o.clutter.push(q); });
    o.lampM = M('#fff3d6', { emissive: '#ffb648', emissiveIntensity: 0 });
    for (const a of [-1.15, 0, 1.15]) { mesh(g, cyl, iron, a, 2.32, .42).scale.set(.008, .26, .008); mesh(g, shadeG, shadeM, a, 2.02, .42); const l = mesh(g, ball, o.lampM, a, 2.01, .42); l.scale.setScalar(.06); l.castShadow = false;
      const s = new T.Sprite(new T.SpriteMaterial({ map: glowT, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false })); s.scale.setScalar(1.15); s.position.set(a, 1.98, .5); g.add(s); o.lampAt.push(s); }
    o.pl = new T.PointLight('#ffb65c', 0, 6.5, 1.5); o.pl.position.set(0, 1.95, .95); g.add(o.pl);
    stalls.push(o);
  }
  stall('과일', 0, 0, true); stall('생선', -5, 1); stall('채소', 5, 2);

  // 사람: 건축 모형처럼 단정한 인물
  const coatG = new T.LatheGeometry([[.0, 0], [.235, 0], [.225, .2], [.185, .46], [.2, .68], [.19, .78], [.12, .85], [.06, .88], [.055, .95], [.0001, .95]].map(a => new T.Vector2(...a)), 24), limb = new T.CapsuleGeometry(.05, .34, 4, 10), hairG = new T.SphereGeometry(1, 20, 12, 0, PI * 2, 0, PI * .56);
  const skin = M('#d9a57c', { roughness: .6 }), shoe = M('#1c1a18', { roughness: .4 });
  function person(c, hair, bag, root = market) {
    const g = new T.Group(), m = M(c, { roughness: .85 }), q = { g, legs: [], arms: [] }, hm = M(hair, { roughness: .6 });
    mesh(g, coatG, m, 0, .52, 0).scale.set(1, 1, .72); const h = mesh(g, ball, skin, 0, 1.585, .01); h.scale.set(.112, .14, .122);
    const hr = mesh(g, hairG, hm, 0, 1.6, -.012); hr.scale.set(.126, .145, .138); hr.rotation.x = -.42;
    for (const a of [-1, 1]) { const l = new T.Group(); l.position.set(a * .085, .56, 0); mesh(l, limb, M('#2b2d2f'), 0, -.27, 0).scale.set(1.15, 1.15, 1.15); mesh(l, ball, shoe, 0, -.52, .045).scale.set(.058, .045, .11); g.add(l); q.legs.push(l);
      const r2 = new T.Group(); r2.position.set(a * .2, 1.3, 0); r2.rotation.z = a * .12; mesh(r2, limb, m, 0, -.2, 0); mesh(r2, ball, skin, 0, -.45, 0).scale.setScalar(.042); g.add(r2); q.arms.push(r2);
      if (bag && a === 1) { mesh(r2, rbox(.06, .26, .24, .015), M(bag, { roughness: .6 }), 0, -.66, 0); } }
    root.add(g); return q;
  }
  const ppl = [['#c79355','#2a1d16','#f3ead6',-1.7,2.05],['#27445a','#8d8a86','',1.75,1.95],['#8a2a2c','#1d1512','#d9a432',-5.9,2],['#4c6149','#75716c','#e4572e',6.1,2],['#22384a','#8d8a86','',0,2.35],['#b5654a','#2c211b','#f3ead6',0,2.05]].map((a, i) => { const p = person(...a.slice(0, 3)); p.x = a[3]; p.z = a[4]; p.ph = i * 2; p.k = 0; p.u = i === 4 ? .2 : .75; return p; });
  const seller = person('#f2ebdc', '#2b211c', ''); mesh(seller.g, rbox(.3, .6, .05, .02), M('#0c4d35', { roughness: .8 }), 0, .98, .125); seller.g.position.set(.55, .2, -1.02);

  // 네 명 중 한 명이 떠나는 장면
  mesh(four, rbox(5.2, .22, 2.6, .05), plinth, 0, -.115, 0);
  const trio = [['#c79355','#2a1d16','#f3ead6'],['#27445a','#8d8a86',''],['#8a2a2c','#1d1512','#d9a432']].map((a, i) => { const p = person(...a, four); p.g.position.set(-1.75 + i * .95, 0, 0); p.g.rotation.y = .25 - i * .2; return p; });
  const gone = person('#c9c8c3', '#b7b5b0', '', four); gone.g.traverse(o => { if (o.isMesh) o.material = M('#d3d1cb', { roughness: .8 }); });

  // 드리는 자료 네 가지: 세워 둔 서류판
  mesh(docs, rbox(7.2, .22, 2.7, .05), plinth, 0, -.115, 0);
  const sheets = [['점포 진열\n점검표', '#0d5a40'], ['저비용\n개선 목록', '#e4572e'], ['AI\n요청문 모음', '#27445a'], ['30일 실행\n계획표', '#c08a1e']].map(([t, c], i) => {
    const g = new T.Group(), b = new T.Group(); g.add(b); docs.add(g); g.position.set(-2.55 + i * 1.7, 0, i % 2 ? .12 : -.08); g.rotation.y = (1.5 - i) * .09; b.rotation.x = -.16;
    mesh(b, rbox(1.46, 2.02, .07, .03), M(c, { roughness: .45 }), 0, 1.04, 0);
    const pt = tex(512, 700, (q, w, h) => { q.fillStyle = '#fffefb'; q.fillRect(0, 0, w, h); q.fillStyle = '#1a1d1b'; q.font = '82px "Black Han Sans","Malgun Gothic",sans-serif'; t.split('\n').forEach((l, n) => q.fillText(l, 42, 150 + n * 92)); q.fillStyle = c; q.fillRect(42, 290, 110, 10);
      for (let n = 0; n < 5; n++) { const y = 350 + n * 66; q.strokeStyle = c; q.lineWidth = 6; q.strokeRect(44, y, 34, 34); if (n < 3) { q.beginPath(); q.moveTo(50, y + 16); q.lineTo(60, y + 28); q.lineTo(84, y - 6); q.stroke(); } q.fillStyle = '#d5d6d1'; q.fillRect(104, y + 9, [330, 270, 350, 240, 300][n], 16); } });
    mesh(b, new T.PlaneGeometry(1.3, 1.78), M('#fff', { map: pt, roughness: .8, envMapIntensity: .3 }), 0, 1.0, .037); mesh(b, rbox(.52, .16, .09, .03), brass, 0, 1.98, .05); return { g, i }; });

  // 장면별 [보는 방향 좌우, 위아래, 바라보는 높이, 모형 너비, 모형 높이]
  const VIEW = { market: [-.42,.2,1.62,6.5,5], close: [-.3,.2,1.3,5.2,3.9], row: [-.3,.17,1.72,14.6,5.6], four: [.18,.14,.78,6,2.9], docs: [.22,.16,1,7.6,3.4] };
  const st = [1,1,1,1,1,1,0], K = { market: 0, four: 0, docs: 0 }, V = [...VIEW.market], P = { x: 0, y: 0, ppu: 100 }; let W = 0, H = 0, last = performance.now(), slow = 16, eased = last, drops = 0, mx = 0, my = 0, cur = null, fresh = true, T0 = st;
  const tmp = new T.Color();
  function size() { W = cv.clientWidth; H = cv.clientHeight; r.setSize(W, H, false); cam.aspect = W / H; }
  if (!still) addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; }, { passive: true });
  function walk(p, on, dt) { p.ph += dt * 7; const a = on && !still ? Math.sin(p.ph) * .5 : 0; p.legs.forEach((l, i) => l.rotation.x = L(l.rotation.x, i ? a : -a, .3)); p.arms.forEach((l, i) => l.rotation.x = L(l.rotation.x, (i ? -a : a) * .7, .3)); }

  // 지금 장의 .slot 찾기.
  function pick() { const all = [...document.querySelectorAll('.slide.on .slot')]; let b = null, d = 1e9;
    for (const e of all) { const q = e.getBoundingClientRect(), m = Math.abs(q.top + q.height / 2 - H / 2); if (q.bottom > -60 && q.top < H + 60 && m < d) { d = m; b = [e, q]; } } return b; }

  function apply(dt, now, name) {
    for (let i = 0; i < 7; i++) { const d = T0[i] - st[i], s = dt / .95; st[i] = still || Math.abs(d) <= s ? T0[i] : st[i] + Math.sign(d) * s; }
    for (const n in K) { const on = name === n ? 1 : 0, q = dt / (on ? .7 : .25); K[n] = still ? on : cl(K[n] + (on ? q : -q), 0, 1); }
    market.visible = K.market > 0; four.visible = K.four > 0; docs.visible = K.docs > 0; for (const [g, k] of [[market, K.market], [four, K.four], [docs, K.docs]]) { g.scale.setScalar(Math.max(.001, L(.82, 1, E(k)) * (k < .25 ? k * 4 : 1))); g.rotation.y = (1 - E(k)) * -.5; }
    const s = st.map(E);
    if (market.visible) {
      stalls.forEach((o, n) => {
        const a = o.main ? s : s.map(() => s[6]), R = o.main ? 3 : 2, aw = o.main ? s[4] : 1;
        if (n) { const z = E(cl(st[6] * 1.3 - (n - 1) * .3, 0, 1)); o.g.visible = z > 0; o.g.scale.setScalar(Math.max(.001, z)); }
        for (const c of o.crates) {
          const t = n ? 1 : a[2], h = n ? 1 : a[1], lift = Math.sin(t * PI) * .4 * (1 + c.row * .4), row = L(c.mr, c.row, t), col = L(c.mc, c.c, t);
          c.q.position.set(-1.46 + col * .73 + c.j * .05 * (1 - t), .79 + row * (o.main ? .3 : .36) * h + lift, (R === 3 ? .52 : .42) - row * .55); c.q.rotation.set(.32 * h, c.j * .28 * (1 - t), 0);
        }
        o.tags.forEach((t, i) => { const z = n ? 1 : cl(a[3] * 1.8 - i * .2, 0, 1); t.scale.setScalar(Math.max(.001, E(z))); t.position.y = .6 + .12 * E(z); t.visible = z > 0; });
        o.clutter.forEach((q, i) => { const z = n ? 1 : E(cl(a[0] * 1.7 - i * .14, 0, 1)); q.scale.setScalar(Math.max(.001, 1 - z)); q.visible = z < 1; });
        const li = n ? 1 : a[4], z = n ? 1 : s[5]; o.lampM.emissiveIntensity = li * 3; o.pl.intensity = li * 4.5; o.lampAt.forEach(l => { l.material.opacity = li * .5; });
        o.s0.visible = z < .5; o.s1.visible = z >= .5; o.s1.scale.setScalar(Math.max(.01, z));
        o.aw[0].color.set(OLD[o.k]).lerp(tmp.set(NEW[o.k]), aw); o.aw[1].color.set('#c4c6c0').lerp(tmp.set('#fffaf0'), aw);
      });
      ppl.forEach((p, i) => {
        if (i < 4) { const on = i < 2 ? T0[4] : T0[6]; p.k = cl(p.k + (on ? dt : -dt * 2.5) * 1.6, 0, 1); p.g.position.set(p.x, 0, L(2.6, p.z, E(p.k))); p.g.rotation.y = PI + (i % 2 ? .4 : -.4) + (still ? 0 : Math.sin(now / 1700 + i) * .08); walk(p, p.k > 0 && p.k < 1, dt); p.g.scale.setScalar(Math.max(.001, E(p.k))); }
        else { const on = !T0[1] && !T0[4]; p.k = cl(p.k + (on ? dt : -dt * 3) * 2, 0, 1); if (!still) p.u = (p.u + dt * .17) % 1; const d = i === 4 ? 1 : -1; p.g.position.set(d * L(-2.35, 2.35, p.u), 0, p.z); p.g.rotation.y = d * PI / 2; p.g.scale.setScalar(Math.max(.001, E(cl(Math.min(p.u, 1 - p.u) * 9, 0, 1)) * p.k)); walk(p, true, dt); }
        p.g.visible = p.g.scale.x > .01;
      });
      if (!still) { seller.g.rotation.y = Math.sin(now / 2200) * .3; seller.arms[0].rotation.x = -.5 + Math.sin(now / 700) * .12; }
    }
    if (four.visible) { const u = still ? .6 : (now / 5200) % 1; gone.g.position.set(1.05 + u * 1.2, 0, 0); gone.g.rotation.y = PI / 2; gone.g.scale.setScalar(Math.max(.001, E(cl(Math.min(u * 8, (1 - u) * 5), 0, 1)))); walk(gone, true, dt); if (!still) trio.forEach((p, i) => { p.g.rotation.y = .25 - i * .2 + Math.sin(now / 1500 + i * 2) * .12; }); }
    if (docs.visible) sheets.forEach(o => { o.g.scale.setScalar(Math.max(.001, E(cl(K.docs * 1.6 - o.i * .2, 0, 1)))); if (!still) o.g.position.y = Math.max(0, Math.sin(now / 1400 + o.i) * .03); });
  }
  function tick(now) {
    requestAnimationFrame(tick); const gap = now - last, dt = Math.min(.12, gap / 1000); last = now; if (gap < 400) slow = L(slow, gap, .03);
    if (slow > 34 && now - eased > 2500 && r.getPixelRatio() > .8) { r.setPixelRatio(Math.max(.75, r.getPixelRatio() - .3)); size(); eased = now; } // 느린 기기는 해상도부터 낮춘다
    const b = pick(), [scene, code] = b ? b[0].dataset.scene.split(':') : [null], name = scene && (VIEW[scene] === VIEW.four ? 'four' : VIEW[scene] === VIEW.docs ? 'docs' : 'market');
    if (b) {
      if (code) T0 = [...code].map(Number);
      const v = VIEW[scene], q = b[1], ppu = Math.min(q.width / v[3], q.height / v[4]), jump = fresh || still || (cur !== name && (K.market + K.four + K.docs) < .3), a = jump ? 1 : 1 - Math.exp(-dt * 3.4), at = a;
      for (let i = 0; i < 5; i++) V[i] = L(V[i], v[i], a); P.x = L(P.x, q.left + q.width / 2, at); P.y = L(P.y, q.top + q.height / 2, at); P.ppu = L(P.ppu, ppu, a); cur = name; fresh = false;
    }
    apply(dt, now, name); const any = market.visible || four.visible || docs.visible; cv.style.visibility = any ? 'visible' : 'hidden'; if (!any) return;
    const D = H / (2 * Math.tan(FOV * PI / 360) * P.ppu), az = V[0] + mx * .07 + (still ? 0 : Math.sin(now / 4200) * .05), el = V[1] - my * .03;
    cam.position.set(Math.sin(az) * Math.cos(el) * D, V[2] + Math.sin(el) * D, Math.cos(az) * Math.cos(el) * D); cam.far = D + 60; cam.near = Math.max(.5, D - 25); cam.lookAt(0, V[2], 0); cam.setViewOffset(W, H, W / 2 - P.x, H / 2 - P.y, W, H); r.render(S, cam);
  }
  addEventListener('resize', size); size(); cv.addEventListener('webglcontextlost', () => cv.remove()); window.__m = { st, calls: () => r.info.render.calls + ' / ' + r.info.render.triangles }; requestAnimationFrame(tick);
}
