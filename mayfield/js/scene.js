// 강사 화면 3D: 트리 / 색별 호텔 소품 / 호흡 꽃 / 화면 돌리기
import { T, V, mat, gloss, gold, mesh, sph, cyl, box, rbox, group, lights, floor, snow, glowTex, starGeo, heartGeo, bellGeo, gift, tower, makeEnv, ease, hexOf } from './kit.js';
import { COLORS, ORDER } from './content.js';
import { pigScene, towerScene, bookScene, orbScene } from './scene-bank.js';
import { gameScene } from './scene-game.js';

// ---------- 트리: 색 분포(구슬)와 소망 장식(구슬·별·하트·종·선물) ----------
function treeScene(){
  const s = new T.Scene(); s.background = new T.Color('#12303a'); s.fog = new T.Fog('#12303a', 26, 66); lights(s, { sky:.5, sun:1.5, range:15, pos:[8, 14, 12] });
  const warm = new T.PointLight('#ffb35c', 120, 30); warm.position.set(0, 3, 8); s.add(warm);
  const cam = new T.PerspectiveCamera(36, 16 / 9, .1, 120); floor(s, '#6f8b98', 0, 1);
  const tw = tower(); tw.position.set(-8, 0, -17); s.add(tw);
  const tree = new T.Group(); s.add(tree); tree.add(mesh(cyl(.5, .7, 1.6), mat('#5d4029'), 0, .8));
  const L = 8, lay = u => ({ r:3.75 * (1 - u * .86), y:1 + u * 7.4, h:2.5 }), edge = y => { let m = 0; for (let i = 0; i < L; i++){ const q = lay(i / L), v = (y - q.y) / q.h; if (v >= 0 && v < 1) m = Math.max(m, q.r * (1 - v)); } return m; };
  const leaf = mat('#174a35', { roughness:.95 }); for (let i = 0; i < L; i++){ const q = lay(i / L); tree.add(mesh(new T.ConeGeometry(q.r * .86, q.h, 24), leaf, 0, q.y + q.h / 2)); }
  // 가지 2,600개로 잎의 결을 만듦
  const m4 = new T.Matrix4(), up = V(0, 1, 0), B = 2600, br = new T.InstancedMesh(new T.ConeGeometry(.15, .95, 5), mat('#fff', { roughness:.8, flatShading:true }), B), g1 = ['#1f6b47','#2b8156','#175239','#3a9465'];
  for (let i = 0; i < B; i++){ const l = Math.floor(Math.pow(Math.random(), 1.35) * L), q = lay(l / L), v = Math.pow(Math.random(), 1.6), a = Math.random() * 6.283, r = q.r * (1 - v) * .93, d = V(Math.cos(a), -.28 + Math.random() * .25, Math.sin(a)).normalize(); m4.compose(V(Math.cos(a) * r, q.y + v * q.h + .05, Math.sin(a) * r), new T.Quaternion().setFromUnitVectors(up, d), V(1, 1, 1).multiplyScalar(.65 + Math.random() * .5 - l * .03)); br.setMatrixAt(i, m4); br.setColorAt(i, new T.Color(g1[i % 4])); }
  br.castShadow = br.receiveShadow = true; tree.add(br);
  const st = group(mesh(starGeo(.85, .25), new T.MeshStandardMaterial({ color:'#ffd35a', emissive:'#ffa800', emissiveIntensity:.55, metalness:.5, roughness:.25 }))); st.position.y = 10.5; tree.add(st);
  const halo = new T.Sprite(new T.SpriteMaterial({ map:glowTex, color:'#ffcf6a', transparent:true, opacity:.5, depthWrite:false, blending:T.AdditiveBlending })); halo.position.y = 10.5; tree.add(halo);
  // 트리 아래 선물
  ORDER.forEach((c, i) => { const a = i / 9 * 6.283 + .3, w = .9 + (i % 3) * .28, p = gift(w, hexOf(c), i % 2 ? '#fff' : '#f3c13a'); p.position.set(Math.cos(a) * (4 + i % 2 * .5), w / 2, Math.sin(a) * (4 + i % 2 * .5)); p.rotation.y = a * 2; tree.add(p); });
  // 전구
  const K = 320, fp = new Float32Array(K * 3), fc = new Float32Array(K * 3); for (let i = 0; i < K; i++){ const u = i / K, y = 1.2 + u * 8.4, a = u * 6.283 * 9, r = edge(y) + .3; fp.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3); }
  const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fp, 3)); fg.setAttribute('color', new T.BufferAttribute(fc, 3)); tree.add(new T.Points(fg, new T.PointsMaterial({ map:glowTex, size:.42, vertexColors:true, transparent:true, depthWrite:false, blending:T.AdditiveBlending })));
  const N = 100, pos = [], dirs = []; for (let i = 0; i < N; i++){ const u = (i + .5) / N, y = 1.35 + Math.pow(u, 1.35) * 7.9, a = i * 2.39996, r = edge(y) + .32; pos.push(V(Math.cos(a) * r, y, Math.sin(a) * r)); dirs.push(Math.PI / 2 - a); }
  const geos = [sph(.3, 24), starGeo(.36, .12), heartGeo(.32, .14), bellGeo(.36), rbox(.52, .52, .52, .05)];
  const orn = geos.map(g => { const m = new T.InstancedMesh(g, gloss('#fff', { envMapIntensity:1.6, side:T.DoubleSide }), N); m.castShadow = true; m.frustumCulled = false; for (let i = 0; i < N; i++) m.setColorAt(i, new T.Color('#fff')); tree.add(m); return m; });
  const order = [...Array(N).keys()].sort((a, b) => (a * 37 % N) - (b * 37 % N)), fall = snow(s, 500, 40, 18), Z = new T.Matrix4().makeScale(0, 0, 0), E = new T.Euler(), Q = new T.Quaternion();
  let list = [], born = [], shift = 0, shiftNow = 0, near = false, spin = .16;
  return {
    s, cam, set(o){ shift = o.shift ?? 0; near = !!o.close; tw.visible = !o.close; },
    // items: [{c 색, s 모양}] 앞에서부터 자리를 채움
    items(a, now){ a = a.slice(0, N); let q = 0; a.forEach((o, i) => { if (!list[i] || list[i].c !== o.c || list[i].s !== o.s) born[i] = now + Math.min(2.4, q++ * .05); }); list = a; orn.forEach(m => { list.forEach((o, i) => m.setColorAt(i, new T.Color(o.c === 'navy' ? '#2f49b8' : hexOf(o.c)))); m.instanceColor.needsUpdate = true; }); },
    tick(t, dt, W, H){
      tree.rotation.y += dt * spin; fall(dt); st.rotation.y = t * .6; const full = Math.min(1, list.length / 30); halo.scale.setScalar(3.5 + full * 3.5 + Math.sin(t * 2) * .4); halo.material.opacity = .25 + full * .5;
      shiftNow += (shift - shiftNow) * Math.min(1, dt * 3); cam.position.set(Math.sin(t * .1) * 2, 6.4, near ? 19.5 : 21.5); cam.lookAt(0, 5.6, 0); cam.setViewOffset(W, H, -shiftNow * W, 0, W, H);
      const big = list.length > 50 ? 1 : 1.35;
      for (let i = 0; i < N; i++){ const o = list[i], k = order[i]; orn.forEach((m, si) => { if (!o || o.s !== si){ m.setMatrixAt(i, Z); return; }
        const u = t - born[i], e = ease(u / 1.1), p = pos[k], out = 1 + (1 - e) * 2.2, sc = u < 0 ? 0 : big * (1 + (1 - e) * 2.4 + Math.max(0, .5 - Math.abs(u - 1.2)) * .9); E.set(0, dirs[k] + (1 - e) * 7, Math.sin(t * 1.5 + i) * .08); m4.compose(V(p.x * out, p.y + (1 - e) * 2.5, p.z * out), Q.setFromEuler(E), V(sc, sc, sc)); m.setMatrixAt(i, m4); }); }
      orn.forEach(m => { m.instanceMatrix.needsUpdate = true; });
      for (let i = 0; i < K; i++){ const f = (.35 + .65 * Math.max(0, Math.sin(t * 2.4 + i * 1.7))) * (.45 + full * .55); fc.set([f, f * .78, f * .42], i * 3); } fg.attributes.color.needsUpdate = true;
    },
  };
}

// ---------- 색별 호텔 소품 ----------
const OBJ = {
  red(){ // 프런트 벨
    return group(mesh(cyl(1.75, 1.9, .28), gloss('#2b1a16'), 0, -.9), mesh(new T.SphereGeometry(1.55, 48, 24, 0, 6.3, 0, Math.PI / 2), gold(), 0, -.72), mesh(cyl(.12, .12, .5), gold(), 0, 1), mesh(sph(.26), gloss('#ffffff'), 0, 1.25)); },
  orange(){ // 정원 랜턴
    const g = group(mesh(box(2, .25, 2), gloss('#3a2415'), 0, -1.5), mesh(new T.ConeGeometry(1.7, .9, 4), gloss('#3a2415'), 0, 1.75), mesh(sph(.62), new T.MeshBasicMaterial({ color:'#fff0b8' }), 0, -.2), mesh(new T.TorusGeometry(.35, .07, 10, 30), gloss('#3a2415'), 0, 2.45)); g.children[1].rotation.y = Math.PI / 4;
    [[-.85, -.85], [.85, -.85], [-.85, .85], [.85, .85]].forEach(p => g.add(mesh(box(.16, 2.8, .16), gloss('#3a2415'), p[0], -.05, p[1]))); return g; },
  yellow(){ // 전구
    return group(mesh(sph(1.35, 40), gloss('#fffbe8', { emissive:'#ffdf6b', emissiveIntensity:.35, roughness:.1 }), 0, .55), mesh(cyl(.85, .6, .7), gloss('#fffbe8', { emissive:'#ffdf6b', emissiveIntensity:.3 }), 0, -.85), mesh(cyl(.6, .6, .3), gloss('#59636a', { metalness:.6 }), 0, -1.3), mesh(cyl(.6, .5, .3), gloss('#8b969c', { metalness:.6 }), 0, -1.6)); },
  pink(){ // 선물 상자
    const r = gloss('#c2185b'), w = gloss('#fff4f7'), b1 = mesh(new T.TorusGeometry(.5, .13, 12, 30), r, -.48, 1.6), b2 = mesh(new T.TorusGeometry(.5, .13, 12, 30), r, .48, 1.6); b1.rotation.z = .5; b2.rotation.z = -.5;
    return group(mesh(box(2.5, 2, 2.5), w, 0, -.4), mesh(box(2.75, .5, 2.75), w, 0, .75), mesh(box(.45, 2.55, 2.8), r, 0, -.28), mesh(box(2.8, 2.55, .45), r, 0, -.28), b1, b2); },
  green(){ // 둥글게 다듬은 정원수
    const l = gloss('#d8f0c8', { roughness:.9, flatShading:true }); return group(mesh(cyl(.85, .62, 1), gloss('#a65c3a'), 0, -1.6), mesh(cyl(.13, .13, 1.4), gloss('#5d4029'), 0, -.6), mesh(new T.IcosahedronGeometry(1.05, 2), l, 0, .35), mesh(new T.IcosahedronGeometry(.72, 2), l, 0, 1.75)); },
  purple(){ // 잔
    const g = [[0, -1.7], [.95, -1.7], [.95, -1.6], [.12, -1.45], [.11, -.2], [.75, .1], [1.1, .75], [1, 1.8]].map(p => new T.Vector2(...p)), w = [[0, -.1], [.68, .12], [1, .75], [1.02, 1], [0, 1]].map(p => new T.Vector2(...p));
    return group(mesh(new T.LatheGeometry(w, 40), gloss('#5a0f3c', { roughness:.2 })), mesh(new T.LatheGeometry(g, 40), gloss('#ffffff', { transparent:true, opacity:.42, roughness:.05, side:T.DoubleSide }))); },
  magenta(){ // 꽃
    const g = group(mesh(sph(.48), gloss('#ffd54a'), 0, .75, .25), mesh(cyl(.09, .09, 2.6), gloss('#bfe6b0'), 0, -.9, -.1)); for (let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2, p = mesh(sph(.55), gloss('#ffe3f2'), Math.cos(a) * .92, .75 + Math.sin(a) * .92, 0); p.scale.z = .4; g.add(p); } return g; },
  blue(){ // 여행 가방
    const m = gloss('#f3f8fd'), d = gloss('#123a5e'); const g = group(mesh(box(2.2, 2.7, 1), m, 0, -.1), mesh(box(.1, 1.2, .1), d, -.5, 1.8), mesh(box(.1, 1.2, .1), d, .5, 1.8), mesh(box(1.1, .16, .16), d, 0, 2.4)); [-.6, 0, .6].forEach(x => g.add(mesh(box(.12, 2.5, 1.06), d, x, -.1))); [-.8, .8].forEach(x => g.add(mesh(sph(.18), d, x, -1.6))); return g; },
  navy(){ // 시계
    const g = group(mesh(cyl(1.8, 1.8, .35, 48), gold()), mesh(cyl(1.6, 1.6, .4, 48), gloss('#ffffff'))); for (let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2; g.add(mesh(box(.1, .08, .28), gloss('#14201F'), Math.sin(a) * 1.35, .2, Math.cos(a) * 1.35)); }
    const h = mesh(box(.14, .08, .85), gloss('#14201F'), -.28, .24, -.28); h.rotation.y = .8; const m = mesh(box(.1, .08, 1.15), gloss('#14201F'), .48, .26, -.28); m.rotation.y = -1.05; g.add(h, m, mesh(sph(.12), gold(), 0, .28)); g.rotation.x = Math.PI / 2; return group(g); },
};
function objScene(){
  const s = new T.Scene(), cam = new T.PerspectiveCamera(32, 16 / 9, .1, 50); lights(s, { sky:.8, sun:1.8, range:5 }); const ped = mesh(cyl(2.7, 2.9, .45, 72), gloss('#fff'), 0, -2.75); s.add(ped); cam.position.set(0, 2.2, 13.8); cam.lookAt(0, -.25, 0);
  const hold = new T.Group(); s.add(hold); const cache = {}; let cur = null, t0 = 0;
  return { s, cam, set({ c }){ if (c === cur) return; cur = c; hold.clear(); hold.add(cache[c] ||= OBJ[c]()); s.background = new T.Color(COLORS[c].hex); ped.material.color.set(COLORS[c].hex).lerp(new T.Color('#fff'), .35); t0 = -1; },
    tick(t, dt, W, H){ if (t0 < 0) t0 = t; const a = Math.min(1, (t - t0) / .7), e = 1 - Math.pow(1 - a, 3); hold.scale.setScalar((.2 + e * .85) * ({ green:.82, orange:.8, blue:.85, purple:.95 }[cur] || 1)); hold.rotation.y = Math.sin(t * .6) * .55 + (1 - e) * 3; hold.position.y = Math.sin(t * 1.2) * .1 - .35; cam.setViewOffset(W, H, W * .285, 0, W, H); } };
}

// ---------- 호흡 꽃 ----------
function breathScene(){
  const s = new T.Scene(), cam = new T.PerspectiveCamera(36, 16 / 9, .1, 60); cam.position.set(0, 0, 14.6); s.background = new T.Color('#173f4b'); lights(s, { sky:.8, sun:1.4, shadow:false });
  const g = new T.Group(); s.add(g); const ps = ORDER.map(c => { const h = c === 'navy' ? '#3f63d8' : COLORS[c].hex, m = mesh(sph(1.5, 48), gloss(h, { transparent:true, opacity:.62, depthWrite:false, emissive:h, emissiveIntensity:.35 })); g.add(m); return m; });
  const halo = new T.Sprite(new T.SpriteMaterial({ map:glowTex, color:'#ffe9b8', transparent:true, opacity:.5, depthWrite:false, blending:T.AdditiveBlending })); halo.position.z = -2; s.add(halo);
  const core = mesh(sph(1.7, 48), new T.MeshBasicMaterial({ color:'#12303a', transparent:true, opacity:.82, depthWrite:false }), 0, 0, 2); s.add(core);
  let level = 0; const fall = snow(s, 160, 26, 14);
  return { s, cam, set(){}, level(v){ level = v; }, tick(t, dt, W, H){ fall(dt); halo.scale.setScalar(9 + level * 12); core.scale.setScalar(.95 + level * .12); g.rotation.z = t * .12; ps.forEach((p, i) => { const a = i / 9 * Math.PI * 2; p.position.set(Math.cos(a) * (1 + level * 1.75), Math.sin(a) * (1 + level * 1.75), i * .03); p.scale.setScalar(.62 + level * .5); }); cam.setViewOffset(W, H, 0, 0, W, H); } };
}

// ---------- 화면 돌리기 ----------
export function createStage(canvas){
  const r = new T.WebGLRenderer({ canvas, antialias:true, powerPreference:'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; makeEnv(r);
  const S = { tree:treeScene(), obj:objScene(), breath:breathScene(), game:gameScene(), pig:pigScene(), tower:towerScene(), book:bookScene(), orb:orbScene() }; let mode = null, last = 0, W = 1, H = 1, gt = () => 0, hook = null;
  let slow = 0, ratio = Math.min(1.5, devicePixelRatio || 1);
  const size = () => { r.setPixelRatio(ratio); r.setSize(W, H, false); Object.values(S).forEach(o => { o.cam.aspect = W / H; o.cam.updateProjectionMatrix(); }); };
  const resize = () => { const b = canvas.getBoundingClientRect(), w = Math.round(b.width), h = Math.round(b.height); if (w === W && h === H || !w) return; W = w; H = h; size(); };
  addEventListener('resize', resize); resize();
  (function loop(ms){ requestAnimationFrame(loop); const t = (ms || 0) / 1000, raw = t - last, dt = Math.min(.05, raw); last = t; hook?.(t); if (!mode) return;
    slow = raw > .045 && raw < .5 ? slow + 1 : Math.max(0, slow - 1); if (slow > 60 && ratio > .7){ ratio = Math.max(.7, ratio - .25); slow = 0; size(); } else if (slow > 90){ slow = 0; Object.values(S).forEach(o => o.s.traverse(l => { if (l.isDirectionalLight) l.castShadow = false; })); }     // 노트북이 버거우면 해상도를 낮춰 부드럽게
    const o = S[mode]; o.tick(t, dt, W, H, gt()); r.render(o.s, o.cam); })();
  return { S, show(m, opt = {}){ mode = m; canvas.style.visibility = m ? 'visible' : 'hidden'; if (m) S[m].set(opt); }, time:() => last, resize, onFrame(f){ hook = f; }, gameClock(f){ gt = f; } };
}
