import * as T from './three.module.min.js';
// 하루 6차시 = 둥근 블록 6개 + 하루를 건너가는 해. 장마다 window.SCENE에 맞춰 모양을 바꾼다.
const cv = document.querySelector('#gl'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let r; try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch { cv.remove(); }
if (r) start();

function start() {
  const S = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .5, 200);
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.06; r.outputColorSpace = T.SRGBColorSpace;
  { const R = new T.Scene(), q = new T.BoxGeometry(1, 1, 1), add = (c, k, w, h, d, x, y, z, side) => { const o = new T.Mesh(q, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side })); o.scale.set(w, h, d); o.position.set(x, y, z); R.add(o); };
    add('#f3e9ec', .55, 24, 14, 24, 0, 0, 0, T.BackSide); add('#fffaf2', 9, 8, .1, 3, -3, 6.5, 2); add('#ffe2c8', 4, .1, 4, 6, -11.5, 2, 1); add('#e6dcff', 4, .1, 6, 4, 11.5, 2, 3); add('#ffffff', 3, 6, 2, .1, 1, 2, 11.5);
    S.environment = new T.PMREMGenerator(r).fromScene(R, .03).texture; }
  S.add(new T.HemisphereLight('#fff8f0', '#d9c4cf', .6));
  const sun = new T.DirectionalLight('#fff4e6', 2.0); sun.position.set(-6, 14, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 6; sun.shadow.bias = -.0004;
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40 }); S.add(sun);
  const W = new T.Group(); S.add(W); sun.target = W;
  const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: .14 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; W.add(floor);

  // 둥근 블록 (가로로 조금 넓게)
  const sh = new T.Shape(), a = .5, h = .34, rr = .2; sh.moveTo(-a + rr, -h); sh.lineTo(a - rr, -h); sh.quadraticCurveTo(a, -h, a, -h + rr); sh.lineTo(a, h - rr); sh.quadraticCurveTo(a, h, a - rr, h); sh.lineTo(-a + rr, h); sh.quadraticCurveTo(-a, h, -a, h - rr); sh.lineTo(-a, -h + rr); sh.quadraticCurveTo(-a, -h, -a + rr, -h);
  const geo = new T.ExtrudeGeometry(sh, { depth: .7, bevelEnabled: true, bevelThickness: .16, bevelSize: .16, bevelSegments: 6, curveSegments: 8 }); geo.center(); geo.computeVertexNormals();
  const COL = ['#6f7fd8', '#8f9ce6', '#5aa37a', '#7cc29a', '#e8735a', '#f29a7e'];
  const B = COL.map((c, k) => { const m = new T.Mesh(geo, new T.MeshPhysicalMaterial({ color: c, roughness: .3, clearcoat: .9, clearcoatRoughness: .2, emissive: c, emissiveIntensity: 0 })); m.castShadow = m.receiveShadow = true; m.position.set((k - 2.5) * 1.6, 6, 0); m.userData.ph = k * 1.1; W.add(m); return m; });
  const sunBall = new T.Mesh(new T.SphereGeometry(.62, 48, 32), new T.MeshPhysicalMaterial({ color: '#ffc34d', emissive: '#ffb02e', emissiveIntensity: .9, roughness: .35, clearcoat: 1 }));
  sunBall.castShadow = true; W.add(sunBall);
  const halo = new T.Mesh(new T.SphereGeometry(.95, 32, 24), new T.MeshBasicMaterial({ color: '#ffd98a', transparent: true, opacity: .25, depthWrite: false })); sunBall.add(halo);

  const E = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z));
  const P = (x, y, z, q = E(0, 0, 0), s = 1) => ({ x, y, z, q, s });
  const F = {
    cover: { b: [P(-1.45, .5, 0), P(0, .5, 0), P(1.45, .5, 0), P(-.73, 1.52, 0), P(.73, 1.52, 0), P(0, 2.54, 0)], sun: [2.6, 4.6, 0] },
    three: { b: [0, 1, 2, 3, 4, 5].map(k => { const g = Math.floor(k / 2), n = k % 2; return P((g - 1) * 2.8, .5 + n * 1.02, 0, E(0, (g - 1) * .25, 0)); }), sun: [0, 4.6, -1] },
    day: { b: [0, 1, 2, 3, 4, 5].map(k => P((k - 2.5) * 1.42, .5, 0, E(0, 0, 0))), sun: 'arc' },
    pick: { b: [P(-2.8, .5, 0), P(-2.8, 1.52, 0), P(-2.8, 2.54, 0), P(0, .5, 0), P(0, 1.52, 0), P(2.8, .5, 0)], sun: [-2.8, 4.2, 0] },
    crowd: { b: [0, 1, 2, 3, 4, 5].map(k => { const g = k / 6 * Math.PI * 2; return P(Math.cos(g) * 2.6, .5, Math.sin(g) * 2, E(0, -g + Math.PI / 2, 0)); }), sun: [0, 1.7, 0] },
    floor: { b: [0, 1, 2, 3, 4, 5].map(k => P((k - 2.5) * 1.1, .32, 0, E(0, 0, 0), .62)), sun: [3.8, .5, 0], low: 1 },
  };

  const D = 34; cam.position.set(0, 7.5, D); const look = new T.Vector3(0, 2.6, 0); cam.lookAt(look);
  function size() { const w = innerWidth, h2 = innerHeight; r.setSize(w, h2, false); cam.aspect = w / h2; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
  addEventListener('resize', size); size();
  function anchor(px, py) { const sc = Math.min(innerWidth / 1920, innerHeight / 1080), sx = innerWidth / 2 + (px - 960) * sc, sy = innerHeight / 2 + (py - 540) * sc;
    const v = new T.Vector3(sx / innerWidth * 2 - 1, -(sy / innerHeight) * 2 + 1, .5).unproject(cam).sub(cam.position).normalize(); const t = -cam.position.z / v.z; return cam.position.clone().add(v.multiplyScalar(t)); }

  let cur = '', t0 = 0; const clk = new T.Clock(), tmp = new T.Vector3();
  function frame() {
    const dt = Math.min(clk.getDelta(), .05), now = clk.elapsedTime, sc = window.SCENE || 'cover';
    if (sc !== cur) { cur = sc; t0 = now; }
    const L = F[sc] || F.cover;
    // 넓은 장(맡는 방식)은 아래쪽, 기본은 오른쪽
    const A = L.low ? anchor(1560, 930) : sc === 'pick' ? anchor(1500, 900) : sc === 'day' ? anchor(1480, 560) : anchor(1430, 560);
    const sc2 = sc === 'pick' ? .55 : sc === 'day' ? .85 : 1; W.scale.lerp(tmp.set(sc2, sc2, sc2), 1 - Math.exp(-dt * 4));
    W.position.lerp(tmp.set(A.x, A.y - (L.low || sc === 'pick' ? 0 : 2.6 * sc2), 0), 1 - Math.exp(-dt * 4));
    W.rotation.y = T.MathUtils.lerp(W.rotation.y, sc === 'crowd' && !still ? Math.sin(now * .3) * .4 : sc === 'cover' ? .25 + Math.sin(now * .25) * .2 : 0, 1 - Math.exp(-dt * 2));
    B.forEach((m, k) => {
      const o = L.b[k], e = now - t0 > k * .05 ? 1 - Math.exp(-dt * 6) : 0;
      const bob = still ? 0 : Math.sin(now * 1.2 + m.userData.ph) * (sc === 'cover' ? .12 : .04);
      m.position.lerp(tmp.set(o.x, o.y + bob, o.z), e); m.quaternion.slerp(o.q, e);
      m.scale.setScalar(T.MathUtils.lerp(m.scale.x, o.s, e));
      // 하루 장: 해가 지나는 차시가 빛난다
      let g = 0; if (L.sun === 'arc') { const p = still ? .5 : ((now - t0) * .12) % 1; g = Math.max(0, 1 - Math.abs(p * 5.999 - k) * 1.4) * .45; }
      m.material.emissiveIntensity = T.MathUtils.lerp(m.material.emissiveIntensity, g, 1 - Math.exp(-dt * 8));
    });
    let s3; if (L.sun === 'arc') { const p = still ? .5 : ((now - t0) * .12) % 1, ang = Math.PI * (1 - p); s3 = tmp.set(Math.cos(ang) * 3.7, 1.4 + Math.sin(ang) * 3.2, 0).clone(); } else s3 = tmp.set(...L.sun).clone();
    sunBall.position.lerp(s3, 1 - Math.exp(-dt * (L.sun === 'arc' ? 12 : 4)));
    sunBall.scale.setScalar(T.MathUtils.lerp(sunBall.scale.x, L.low ? .6 : 1, 1 - Math.exp(-dt * 4)));
    halo.scale.setScalar(1 + (still ? 0 : Math.sin(now * 2) * .08));
    r.render(S, cam); requestAnimationFrame(frame);
  }
  frame();
}
