// 게임장: 호텔 앞마당에서 대표 색 모자를 쓴 눈사람들이 마주 보고 눈싸움
import { T, V, mat, gloss, gold, mesh, sph, cyl, box, rbox, group, lights, floor, snow, glowTex, bell, label, hexOf } from './kit.js';
import { ORDER } from './content.js';
import { FLY, hatOf, faceOf, teams } from './game-core.js';
const HEAD = 1.5;   // 머리 높이

export function gameScene(){
  const s = new T.Scene(), cam = new T.PerspectiveCamera(42, 16 / 9, .1, 160); s.background = new T.Color('#14313c'); s.fog = new T.Fog('#14313c', 45, 100); lights(s, { sky:.5, sun:1.5, range:22, pos:[7, 18, 14] }); floor(s, '#c9d8e0', 0, 1); const fall = snow(s, 500, 46, 24);
  const wall = mat('#efdcb9', { roughness:.9 }), roof = mat('#6b4033', { roughness:.8 }), white = mat('#f7fafb', { roughness:.85 }), ink = gloss('#14201F'), win = new T.MeshBasicMaterial({ color:'#ffcf7a' });
  // 호텔
  s.add(mesh(box(30, 8, 4), wall, 2, 4, -14), mesh(rbox(31, .6, 5, .2), white, 2, 8.3, -14), mesh(box(30.6, .4, 4.6), roof, 2, 7.9, -14));
  for (let r = 0; r < 2; r++) for (let i = 0; i < 11; i++) { const m = mesh(box(1.3, 1.9, .1), win, -11 + i * 2.6, 2.4 + r * 3.1, -11.95); m.castShadow = false; s.add(m, mesh(box(1.7, .2, .4), white, -11 + i * 2.6, 1.35 + r * 3.1, -11.8)); }
  const tw = group(mesh(box(4, 12, 4), wall, 0, 6), mesh(box(4.6, .4, 4.6), white, 0, 12.1), ...[[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]].map(([x, z]) => mesh(box(.6, 2.4, .6), wall, x, 13.4, z)), bell(.95, 0, 13.5)); const cap = mesh(new T.ConeGeometry(3.5, 2.6, 4), roof, 0, 15.9); cap.rotation.y = Math.PI / 4; tw.add(cap); tw.position.set(-15, 0, -14); s.add(tw);
  [[-21, -7, 1.5], [20, -8, 1.8], [23, -3, 1.3], [-23.5, -1, 1.2]].forEach(([x, z, k]) => { const g = group(mesh(cyl(.3, .35, 1), mat('#5d4029'), 0, .5)); for (let i = 0; i < 4; i++) g.add(mesh(new T.ConeGeometry(1.9 - i * .4, 1.9, 18), mat('#1f6b47', { roughness:.9 }), 0, 1.6 + i * 1.05)); g.position.set(x, 0, z); g.scale.setScalar(k); s.add(g); });
  const R = 48, rp = new Float32Array(R * 3), rc = new Float32Array(R * 3); for (let i = 0; i < R; i++) rp.set([-13 + i / (R - 1) * 30, 7.7 - Math.abs(Math.sin(i / (R - 1) * Math.PI * 6)) * .7, -11.2], i * 3);
  const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.BufferAttribute(rp, 3)); rg.setAttribute('color', new T.BufferAttribute(rc, 3)); s.add(new T.Points(rg, new T.PointsMaterial({ map:glowTex, size:1.5, vertexColors:true, transparent:true, depthWrite:false, blending:T.AdditiveBlending })));

  // 눈사람 부품(한 번에 그려서 70명도 부드럽게)
  const MAX = 100, L = (x, y, z, rx = 0, rz = 0) => new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, 0, rz)), V(1, 1, 1));
  const half = new T.SphereGeometry(.43, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), orange = gloss('#F57C00');
  const DEF = [ // [모양, 재질, 위치, 색(c 대표 색), 모자 종류]
    [sph(.64, 24), white, L(0, .56, 0)], [sph(.45, 24), white, L(0, HEAD, 0)], [new T.TorusGeometry(.37, .13, 10, 26), gloss('#fff'), L(0, 1.13, 0, Math.PI / 2), 'c'], [rbox(.2, .55, .12, .05), gloss('#fff'), L(.2, .86, .56, -.18), 'c'],
    [sph(.065, 10), ink, L(-.16, HEAD + .08, .4)], [sph(.065, 10), ink, L(.16, HEAD + .08, .4)], [new T.ConeGeometry(.075, .42, 12), orange, L(0, HEAD - .04, .6, Math.PI / 2)], [sph(.06, 8), ink, L(0, .75, .62)],
    [new T.ConeGeometry(.42, .85, 22), gloss('#fff'), L(0, HEAD + .68, 0), 'c', 0], [new T.TorusGeometry(.4, .1, 10, 24), white, L(0, HEAD + .28, 0, Math.PI / 2), '', 0], [sph(.14, 12), white, L(0, HEAD + 1.12, 0), '', 0],
    [cyl(.33, .33, .58, 24), gloss('#fff'), L(0, HEAD + .6, 0), 'c', 1], [cyl(.56, .56, .08, 26), gloss('#fff'), L(0, HEAD + .31, 0), 'c', 1],
    [half, gloss('#fff'), L(0, HEAD + .16, 0), 'c', 2], [new T.TorusGeometry(.41, .1, 10, 24), white, L(0, HEAD + .2, 0, Math.PI / 2), '', 2], [sph(.15, 12), white, L(0, HEAD + .66, 0), '', 2],
  ];
  const parts = DEF.map(([g, m, l, col, hat], k) => { const i = new T.InstancedMesh(g, m, MAX); i.count = 0; i.frustumCulled = false; i.castShadow = k < 2 || hat != null; i.receiveShadow = k < 2; s.add(i); return { i, l, col, hat }; });
  const mound = new T.InstancedMesh(sph(.8, 20), white, MAX); mound.count = 0; mound.frustumCulled = false; mound.receiveShadow = true; s.add(mound);   // 맞을수록 발밑에 쌓이는 눈
  const names = new T.Group(); s.add(names); let ps = {}, ids = [], raw = [], fixed = null;
  const balls = [...Array(90)].map(() => { const b = mesh(sph(.3, 14), white); b.visible = false; s.add(b); return { b, t:9 }; });
  const CN = 1100, cp = new Float32Array(CN * 3), cc = new Float32Array(CN * 3), vel = [], cg = new T.BufferGeometry(); for (let i = 0; i < CN; i++){ cp[i * 3 + 1] = -50; vel.push(V(0, 0, 0)); }
  cg.setAttribute('position', new T.BufferAttribute(cp, 3)); cg.setAttribute('color', new T.BufferAttribute(cc, 3)); const conf = new T.Points(cg, new T.PointsMaterial({ size:.26, vertexColors:true })); conf.frustumCulled = false; s.add(conf); let ci = 0;
  function burst(p, hex, n, pw){ const c = new T.Color(hex); for (let k = 0; k < n; k++){ const i = ci = (ci + 1) % CN; cp.set([p.x, p.y, p.z], i * 3); cc.set([c.r, c.g, c.b], i * 3); vel[i].set((Math.random() - .5) * pw, Math.random() * pw * .8, (Math.random() - .3) * pw); } cg.attributes.color.needsUpdate = true; }
  const pod = new T.Group(); pod.visible = false; s.add(pod); let party = 0, camZ = 0, lastT = 0, K = 1;
  const wipe = g => { g.children.forEach(l => { l.material?.map?.dispose(); }); g.clear(); };

  function layout(){
    const tm = fixed || teams(raw), side = [[], []]; raw.forEach(p => { const k = tm[p.id] ?? (side[0].length <= side[1].length ? 0 : 1); side[k].push(p); });
    const most = Math.max(1, side[0].length, side[1].length), cols = Math.min(6, Math.ceil(Math.sqrt(most * .9))), old = ps; K = most <= 3 ? 2.1 : most <= 8 ? 1.7 : most <= 16 ? 1.35 : 1.05;
    const z0 = 2.6 + Math.min(6.4, (Math.ceil(most / cols) - 1) * 1.6); ps = {}; ids = []; wipe(names);
    side.forEach((a, k) => a.forEach((p, n) => {
      const c = n % cols, r = Math.floor(n / cols), dir = k ? 1 : -1, pos = V(dir * (2.1 * Math.sqrt(K) + c * 2.15 * K + (r % 2) * 1.08 * K), 0, z0 - r * 2.75 * K), i = ids.length, o = { ...p, team:k, pos, hat:hatOf(p.id, p.h), face:-dir * .62, hop:old[p.id]?.hop ?? -9, hurt:old[p.id]?.hurt ?? -9, side:old[p.id]?.side ?? -9, r:old[p.id]?.r ?? 0, born:old[p.id]?.born ?? lastT };
      ids.push(o); ps[p.id] = o; parts.forEach(q => { if (q.col) q.i.setColorAt(i, new T.Color(hexOf(p.c))); });
      o.l = label(p.n, { h:.62 * Math.sqrt(K), px:48 }); o.l.material.depthTest = false; o.l.renderOrder = 5; names.add(o.l);
    }));
    parts.forEach(q => { q.i.count = ids.length; if (q.i.instanceColor) q.i.instanceColor.needsUpdate = true; });
  }
  // 시상대용 큰 눈사람
  function big(o){
    const c = gloss(hexOf(o.c)), g = new T.Group(), h = hatOf(o.id, o.h), f = faceOf(o.id, o.f);
    DEF.forEach(([geo, m, l, col, hat], n) => { if (hat != null && hat !== h) return; if (n === 5 && f === 1) return; const q = mesh(geo, col === 'c' ? c : (n === 4 || n === 5) && f === 3 ? gloss('#E0272D') : m); q.applyMatrix4(l); if ((n === 4 || n === 5) && f === 3) q.scale.setScalar(1.6); g.add(q); });
    const arc = (r, x, y, z, up) => { const a = mesh(new T.TorusGeometry(r, .03, 8, 18, Math.PI), ink, x, y, z); if (!up) a.rotation.z = Math.PI; g.add(a); };
    arc(.16, 0, HEAD - .14, .42); if (f === 1) arc(.08, .16, HEAD + .06, .43, true); if (f === 2) g.add(mesh(rbox(.13, .16, .05, .05), gloss('#F0668A'), 0, HEAD - .36, .42));
    [-1, 1].forEach(d => { const a = mesh(cyl(.045, .06, .95, 10), mat('#6B4A2B'), d * .88, 1.15, 0); a.rotation.z = -d * .8; g.add(a); }); return g;
  }
  const m4 = new T.Matrix4(), B = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S3 = V(1, 1, 1), zero = new T.Matrix4().makeScale(0, 0, 0);
  return {
    s, cam, set(){},
    people(list){ const now = list.slice(0, MAX), key = now.map(p => [p.id, p.c, p.n, p.h, p.f]).join(); if (key === this.key) return; this.key = key; raw = now; layout(); },
    start(tm){ fixed = tm; pod.visible = false; party = 0; layout(); ids.forEach(p => { p.r = 0; }); },
    dodge(id, t){ const p = ps[id]; if (p) p.side = t; },
    hit(id, r, t){ const p = ps[id]; if (p){ p.r = r; p.hurt = t; burst(p.pos.clone().add(V(0, 1.4 * K, .4)), '#ffffff', 16, 7); } },
    stop(){ fixed = null; pod.visible = false; party = 0; },
    throwFrom(id, to, t){
      const p = ps[id]; if (!p) return; p.hop = t; const b = balls.find(o => o.t > 1); if (!b) return; let q = ps[to]; if (!q){ const a = ids.filter(o => o.team !== p.team); q = a[Math.floor(Math.random() * a.length)]; }
      b.from = p.pos.clone().add(V(0, 1.6 * K, .3)); b.q = q; b.to = q ? q.pos.clone().add(V(0, 1.3 * K, .3)) : V(-p.pos.x, .1, p.pos.z); b.up = 3 + Math.random() * 2.6; b.t = 0; b.b.scale.setScalar(Math.sqrt(K)); b.b.visible = true;
    },
    podium(top, t){
      party = t; wipe(pod); pod.visible = true; pod.position.set(0, 0, 9);
      top.forEach((p, i) => { const x = [0, -4.4, 4.4][i], h = [2.6, 1.7, 1.1][i], a = big(p); a.scale.setScalar(1.75); a.position.set(x, h, 0); a.userData.j = h; pod.add(mesh(rbox(3.5, h, 2.8, .15), gold({ color:['#f0c04a', '#cfd8dc', '#c98b5a'][i] }), x, h / 2), a); });
    },
    tick(t, dt, W, H, gt){
      const real = Math.min(.5, t - lastT); lastT = t; fall(dt); cam.setViewOffset(W, H, 0, 0, W, H); camZ += ((party ? 1 : 0) - camZ) * Math.min(1, dt * 2);
      cam.position.set(Math.sin(t * .2) * (1 - camZ) * .8, 17 - camZ * 11.9, 26.5 - camZ * 2.5); cam.lookAt(0, 1.6 + camZ * 2.3, 0 + camZ * 3);
      for (let i = 0; i < R; i++){ const c = new T.Color(hexOf(ORDER[i % 9] === 'navy' ? 'blue' : ORDER[i % 9])), f = .75 + Math.sin(t * 5 + i) * .25; rc.set([c.r * f, c.g * f, c.b * f], i * 3); } rg.attributes.color.needsUpdate = true;
      const live = !party;
      ids.forEach((p, i) => {
        const a = t - p.hop, h = t - p.hurt, j = a < .4 ? Math.sin(a / .4 * Math.PI) * .7 : Math.abs(Math.sin(t * 2.2 + i)) * .07, wob = h < .9 ? Math.exp(-h * 3.5) * Math.sin(h * 22) : 0, sq = h < .5 ? Math.sin(h / .5 * Math.PI) * .22 : 0, gr = Math.min(1, Math.max(0, (t - p.born) / .5)), k = K * (gr < 1 ? gr * (2.2 - gr * 1.2) : 1) || .001;
        E.set(0, p.face + Math.sin(t * .8 + i) * .15, wob * .5); const sd = t - p.side, sl = sd < .75 ? Math.sqrt(Math.sin(sd / .75 * Math.PI)) * (i % 2 ? 1 : -1) : 0; E.z += -sl * .35; Q.setFromEuler(E); S3.set(k * (1 + sq * .6), k * (1 - sq), k * (1 + sq * .6)); const px = p.pos.x + sl * 1.15 * K, pile = Math.min(1, p.r / 12); B.compose(V(px, (j + Math.abs(sl) * .25) * K, p.pos.z), Q, S3);
        m4.makeScale(K * (.95 + pile * .35), K * pile * .8 + .001, K * (.95 + pile * .35)).setPosition(p.pos.x, 0, p.pos.z); mound.setMatrixAt(i, m4);
        parts.forEach(q => { if (q.hat != null && q.hat !== p.hat) q.i.setMatrixAt(i, zero); else q.i.setMatrixAt(i, m4.multiplyMatrices(B, q.l)); });
        p.l.position.set(px, .3 * K, p.pos.z + .95 * K);
      });
      parts.forEach(q => { q.i.instanceMatrix.needsUpdate = true; q.i.visible = live; }); names.visible = mound.visible = live; mound.count = ids.length; mound.instanceMatrix.needsUpdate = true;
      balls.forEach(o => { if (o.t > 1) return; o.t += real / (FLY - .12); const u = Math.min(1, o.t); o.b.position.lerpVectors(o.from, o.to, u); o.b.position.y += Math.sin(u * Math.PI) * o.up;
        if (o.t >= 1){ o.t = 9; o.b.visible = false; if (!o.q || t - o.q.side < .9) o.to.y = .1; burst(o.to, '#ffffff', 7, 4); } });
      if (party) balls.forEach(o => { o.b.visible = false; });
      for (let i = 0; i < CN; i++){ if (cp[i * 3 + 1] < -10) continue; const v = vel[i]; v.y -= dt * 9; cp[i * 3] += v.x * dt; cp[i * 3 + 1] += v.y * dt; cp[i * 3 + 2] += v.z * dt; if (cp[i * 3 + 1] < 0) cp[i * 3 + 1] = -50; } cg.attributes.position.needsUpdate = true;
      if (party){ pod.children.forEach(o => { if (o.userData.j){ o.position.y = o.userData.j + Math.abs(Math.sin(t * 4 + o.userData.j)) * .35; o.rotation.y = Math.sin(t * 1.5 + o.userData.j) * .25; } }); if (t - party < 9 && Math.random() < .25) burst(V((Math.random() - .5) * 18, 8 + Math.random() * 3, 8), hexOf(ORDER[Math.floor(Math.random() * 9)]), 26, 8); }
    },
  };
}
