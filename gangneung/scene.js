import * as T from './three.module.min.js';
// 직원 20명 = 블록 20개. 장마다 window.SCENE에 맞춰 모양을 바꾼다.
// cover(한 덩어리) scatter(흩어짐) sort(색별로 모임) teams(섞인 4팀) bridge(하나의 다리) glow(다리 완성) floor(아래로 정리)
const cv = document.querySelector('#gl'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let r; try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch { cv.remove(); }
if (r) start();

function start() {
  const S = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .5, 200);
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.08; r.outputColorSpace = T.SRGBColorSpace;
  { const R = new T.Scene(), q = new T.BoxGeometry(1, 1, 1), add = (c, k, w, h, d, x, y, z, side) => { const o = new T.Mesh(q, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side })); o.scale.set(w, h, d); o.position.set(x, y, z); R.add(o); };
    add('#e9f0f4', .55, 24, 14, 24, 0, 0, 0, T.BackSide); add('#ffffff', 9, 8, .1, 3, -3, 6.5, 2); add('#ffeccc', 4, .1, 4, 6, -11.5, 2, 1); add('#d4ecff', 5, .1, 6, 4, 11.5, 2, 3); add('#ffffff', 3, 6, 2, .1, 1, 2, 11.5);
    S.environment = new T.PMREMGenerator(r).fromScene(R, .03).texture; }
  S.add(new T.HemisphereLight('#ffffff', '#b9cfdc', .55));
  const sun = new T.DirectionalLight('#ffffff', 2.1); sun.position.set(-6, 14, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 6; sun.shadow.bias = -.0004;
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40 }); S.add(sun);

  const W = new T.Group(); S.add(W); sun.target = W;
  const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: .16 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; W.add(floor);

  // 둥근 블록
  const sh = new T.Shape(), a = .32, rr = .14; sh.moveTo(-a + rr, -a); sh.lineTo(a - rr, -a); sh.quadraticCurveTo(a, -a, a, -a + rr); sh.lineTo(a, a - rr); sh.quadraticCurveTo(a, a, a - rr, a); sh.lineTo(-a + rr, a); sh.quadraticCurveTo(-a, a, -a, a - rr); sh.lineTo(-a, -a + rr); sh.quadraticCurveTo(-a, -a, -a + rr, -a);
  const geo = new T.ExtrudeGeometry(sh, { depth: .64, bevelEnabled: true, bevelThickness: .14, bevelSize: .14, bevelSegments: 5, curveSegments: 6 }); geo.center(); geo.computeVertexNormals();
  const COL = ['#e2503c', '#f2b51d', '#2f9e6a', '#2f6fd6'];
  const mats = COL.map(c => new T.MeshPhysicalMaterial({ color: c, roughness: .32, metalness: 0, clearcoat: .9, clearcoatRoughness: .18, emissive: c, emissiveIntensity: 0 }));
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const B = []; for (let k = 0; k < 20; k++) { const c = k % 4, m = new T.Mesh(geo, mats[c]); m.castShadow = true; m.receiveShadow = true; m.userData = { c, p: new T.Vector3((rnd() - .5) * 8, 3 + rnd() * 3, (rnd() - .5) * 6), q: new T.Quaternion(), s: 1, ph: rnd() * 6.28 }; m.position.copy(m.userData.p); W.add(m); B.push(m); }

  const E = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z));
  const F = {};
  { const sc = []; let s2 = 3; const r2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 20; k++) sc.push([(r2() - .5) * 7.5, 1 + r2() * 5.2, (r2() - .5) * 5, E(r2() * 6, r2() * 6, r2() * 6)]);
    F.scatter = sc.map(([x, y, z, q]) => ({ x, y, z, q, s: 1, bob: 1 })); }
  // 한 덩어리: 5x2x2, 색이 섞인 큐브
  F.cover = B.map((m, k) => { const i = k % 5, j = Math.floor(k / 5) % 2, l = Math.floor(k / 10); return { x: (i - 2) * 1.02, y: .55 + l * 1.02, z: (j - .5) * 1.02, q: E(0, 0, 0), s: 1, grp: 'rot' }; });
  // 색별 4줄 (같은 색끼리)
  { const cnt = [0, 0, 0, 0]; F.sort = B.map(m => { const c = m.userData.c, n = cnt[c]++; return { x: (c - 1.5) * 1.75, y: .55 + n * 1.02, z: 0, q: E(0, (c - 1.5) * .1, 0), s: 1 }; }); }
  // 섞인 4팀: 팀마다 색 4개 + 1개, 작은 탑
  { const T4 = [[-2.1, -1.4], [2.1, -1.4], [-2.1, 1.6], [2.1, 1.6]]; F.teams = B.map((m, k) => { const n = Math.floor(k / 4), t = (k % 4 + n) % 4; const [cx, cz] = T4[t]; const lay = [[-.52, 0, 0], [.52, 0, 0], [0, 1, 0], [-.52, 2, 0], [.52, 2, 0]][n]; return { x: cx + lay[0], y: .55 + lay[1] * 1.02, z: cz + lay[2], q: E(0, t * .3, 0), s: 1, bob: .25 }; }); }
  // 다리: 반원 아치
  F.bridge = B.map((m, k) => { const t = k / 19, ang = Math.PI * (1 - t), R = 3.9; return { x: Math.cos(ang) * R, y: .55 + Math.sin(ang) * R * .95, z: 0, q: E(0, 0, ang - Math.PI / 2), s: 1 }; });
  F.glow = F.bridge.map(o => ({ ...o, glow: 1 }));
  // 둘러앉은 테이블: 바깥 원 15개 + 가운데 병 모양 5개
  F.ring = B.map((m, k) => { if (k < 15) { const g = k / 15 * Math.PI * 2; return { x: Math.cos(g) * 3.2, y: .55, z: Math.sin(g) * 2.4, q: E(0, -g, 0), s: 1, bob: .15 }; } const n = k - 15; return { x: 0, y: .55 + n * 1.02, z: 0, q: E(0, n * .4, 0), s: n === 4 ? .7 : 1, glow: 1 }; });
  F.flow = F.scatter;
  F.floor = B.map((m, k) => { const i = k % 10, j = Math.floor(k / 10); return { x: (i - 4.5) * .9, y: .32, z: j * .9, q: E(0, 0, 0), s: .62, low: 1 }; });

  // 화면 오른쪽(무대 x=1420px)에 오도록 위치를 맞춘다
  const D = 34; cam.position.set(0, 7.5, D); const look = new T.Vector3(0, 2.6, 0);
  function size() { const w = innerWidth, h = innerHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  addEventListener('resize', size); size();
  function anchor(px, py) { const sc = Math.min(innerWidth / 1920, innerHeight / 1080), sx = innerWidth / 2 + (px - 960) * sc, sy = innerHeight / 2 + (py - 540) * sc;
    const v = new T.Vector3(sx / innerWidth * 2 - 1, -(sy / innerHeight) * 2 + 1, .5).unproject(cam).sub(cam.position).normalize(); const t = -cam.position.z / v.z; return cam.position.clone().add(v.multiplyScalar(t)); }

  let cur = '', t0 = 0, spin = 0; const clk = new T.Clock();
  cam.lookAt(look); cam.updateMatrixWorld();
  function frame() {
    const dt = Math.min(clk.getDelta(), .05), now = clk.elapsedTime, sc = window.SCENE || 'cover';
    if (sc !== cur) { cur = sc; t0 = now; }
    const L = F[sc] || F.cover, low = L[0].low;
    const P = low ? anchor(1520, 900) : anchor(1430, 560);
    W.position.lerp(new T.Vector3(P.x, P.y - (low ? 0 : 2.6), 0), 1 - Math.exp(-dt * 4));
    const k0 = 1 - Math.exp(-dt * 5);
    const want = (sc === 'cover' ? .35 : sc === 'teams' ? -.25 : sc === 'ring' ? .3 : sc === 'sort' ? .2 : 0);
    spin += ((sc === 'cover' && !still) ? dt * .25 : 0); W.rotation.y = T.MathUtils.lerp(W.rotation.y, want + (sc === 'cover' ? Math.sin(spin) * .35 : 0), k0 * .5);
    B.forEach((m, k) => {
      const o = L[k], d = Math.max(0, now - t0 - k * .03), e = d > 0 ? 1 - Math.exp(-dt * 6) : 0;
      const bob = still ? 0 : (o.bob || 0) * Math.sin(now * 1.3 + m.userData.ph) * .25;
      m.position.lerp(new T.Vector3(o.x, o.y + bob, o.z), e);
      let q = o.q; if (o.bob === 1 && !still) q = o.q.clone().multiply(E(now * .2 + m.userData.ph, now * .15, 0));
      m.quaternion.slerp(q, e);
      const s = T.MathUtils.lerp(m.scale.x, o.s, e); m.scale.setScalar(s);
    });
    const g = L[0].glow ? .18 + (still ? 0 : Math.sin(now * 2) * .08) : 0; mats.forEach(mt => mt.emissiveIntensity = T.MathUtils.lerp(mt.emissiveIntensity, g, k0));
    r.render(S, cam); requestAnimationFrame(frame);
  }
  frame();
}
