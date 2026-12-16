// 강사 화면 3D: 밤의 메이필드(창문 하나가 한 사람) / 방 안의 스탠드
import { T, V, mat, gloss, gold, mesh, sph, cyl, box, rbox, group, lights, floor, snow, glowTex, tower, makeEnv, ease } from './kit.js';
import { COLORS, ORDER } from './content.js';
const WARM = '#ffc56b', OFF = new T.Color('#141d33'), glowOf = c => COLORS[c]?.glow || WARM;

// 위가 둥근 창: 유리와 창틀
const arch = (w, h, p, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.beginPath(); x.moveTo(p, h - p); x.lineTo(p, w / 2); x.arc(w / 2, w / 2, w / 2 - p, Math.PI, 0); x.lineTo(w - p, h - p); x.closePath(); x.clip(); draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const winTex = arch(128, 192, 0, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#cfcfcf'); g.addColorStop(.6, '#fff'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(40,28,18,.7)'; x.fillRect(w / 2 - 4, 0, 8, h); x.fillRect(0, h * .42, w, 7); });
const frameTex = arch(128, 192, 0, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); });

function hotelScene(){
  const s = new T.Scene(); s.background = new T.Color('#0c1630'); s.fog = new T.Fog('#0c1630', 60, 130); const cam = new T.PerspectiveCamera(30, 16 / 9, .1, 220);
  lights(s, { sky:.42, sun:.5, range:30, pos:[-14, 26, 22], env:.2 }); s.environmentIntensity = .22;
  floor(s, '#1c2a3a', 0, 1);
  // 별과 달
  const sp = new Float32Array(420 * 3); for (let i = 0; i < 420; i++) sp.set([(Math.random() - .5) * 150, 8 + Math.random() * 55, -50 - Math.random() * 20], i * 3);
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3)); s.add(new T.Points(sg, new T.PointsMaterial({ map:glowTex, size:.7, transparent:true, opacity:.85, depthWrite:false, fog:false, color:'#dfe8ff' })));
  // 건물
  const wall = mat('#8d7a68', { roughness:.95 }), trim = mat('#c9b08a', { roughness:.9 }), roof = mat('#4b2f2a', { roughness:.85 }), BW = 31, B = new T.Group(); s.add(B);
  B.add(mesh(box(BW, 16.4, 6), wall, 0, 8.2, -3.2), mesh(box(BW + .8, .5, 6.8), trim, 0, 16.5, -3.2), mesh(box(BW + .5, .35, 6.5), trim, 0, 3.2, -3.2));
  const rs = new T.Shape([[-16.4, 0], [16.4, 0], [14.4, 2.5], [-14.4, 2.5]].map(p => new T.Vector2(...p))), rg = new T.ExtrudeGeometry(rs, { depth:6.6, bevelEnabled:false }); B.add(mesh(rg, roof, 0, 16.7, -6.5));
  // 지붕창과 가운데 박공
  const dorm = x => { const g = group(mesh(box(1.9, 1.9, 2), wall, 0, .95), mesh(box(.9, 1.1, .1), new T.MeshBasicMaterial({ color:'#ffcf85' }), 0, .95, 1.02), mesh(cyl(0, 1.62, 1.1, 4), roof, 0, 2.4)); g.children[2].rotation.y = Math.PI / 4; g.position.set(x, 16.7, -1.2); return g; }; [-12, -7.6, 7.6, 12].forEach(x => B.add(dorm(x)));
  const gs = new T.Shape([[-4.6, 0], [4.6, 0], [0, 3.6]].map(p => new T.Vector2(...p))), gb = mesh(new T.ExtrudeGeometry(gs, { depth:3, bevelEnabled:false }), wall, 0, 16.7, -2.7); B.add(gb, mesh(cyl(.95, .95, .14, 40), new T.MeshBasicMaterial({ color:'#ffe2a8' }), 0, 18, .36)); B.children[B.children.length - 1].rotation.x = Math.PI / 2;
  [-1, 1].forEach(q => { const r = mesh(box(6.1, .34, 3.5), trim, q * 2.35, 18.55, -1.2); r.rotation.z = -q * .664; B.add(r); });
  const tw = tower(); tw.scale.setScalar(1.45); tw.position.set(20.5, 0, -7); B.add(tw);
  // 현관
  const door = new T.MeshBasicMaterial({ color:'#ffd690' }); B.add(mesh(rbox(7.6, .4, 3.4, .15), trim, 0, 3, 1.2)); [-3.3, 3.3].forEach(x => B.add(mesh(cyl(.2, .24, 2.9), trim, x, 1.45, 2.6))); [-1.5, 0, 1.5].forEach(x => B.add(mesh(box(1.2, 2.2, .1), door, x, 1.1, -.12)));
  const pl = new T.PointLight('#ffbe6a', 130, 26); pl.position.set(0, 2.2, 4.5); s.add(pl);
  // 나무
  const leaf = mat('#1d4636', { roughness:1, flatShading:true }), tk = mat('#3a281c'); [[-21, 2, 1.25], [-18.5, 5, .9], [-25, -1, 1.6], [18, 5.5, .95], [24, 4, 1.3], [-12.5, 5.5, .62], [12.5, 5.5, .62], [-29, 3, 1.3], [30, 0, 1.6]].forEach(([x, z, k]) => { const g = group(mesh(cyl(.25, .35, 2), tk, 0, 1), mesh(new T.IcosahedronGeometry(2, 1), leaf, 0, 3.5), mesh(new T.IcosahedronGeometry(1.45, 1), leaf, .3, 5.6)); g.position.set(x, 0, z); g.scale.setScalar(k); s.add(g); });
  // 창문
  const MAX = 102, frame = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map:frameTex, color:'#b9a27e', alphaTest:.5 }), MAX), glass = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map:winTex, toneMapped:false, alphaTest:.5 }), MAX); frame.frustumCulled = glass.frustumCulled = false; B.add(frame, glass);
  const gp = new Float32Array(MAX * 3), gc = new Float32Array(MAX * 3), gg = new T.BufferGeometry(); gg.setAttribute('position', new T.BufferAttribute(gp, 3)); gg.setAttribute('color', new T.BufferAttribute(gc, 3));
  const gm = new T.PointsMaterial({ map:glowTex, size:4.6, vertexColors:true, transparent:true, opacity:.6, depthWrite:false, blending:T.AdditiveBlending }), halo = new T.Points(gg, gm); halo.frustumCulled = false; B.add(halo);
  let cols = 0, rows = 0, N = 0, order = [], P = [], ww = 1, wh = 1; const cur = [...Array(MAX)].map(() => new T.Color(OFF)), val = new Float32Array(MAX), tc = [...Array(MAX)].map(() => new T.Color(WARM)), tv = new Float32Array(MAX), at = new Float32Array(MAX);
  // 이름표는 건물 앞 투명한 판 한 장에 그림
  const nc = document.createElement('canvas'); nc.width = 3100; nc.height = 1340; const nx = nc.getContext('2d'), nt = new T.CanvasTexture(nc); nt.colorSpace = T.SRGBColorSpace; nt.anisotropy = 8; const names = new T.Mesh(new T.PlaneGeometry(BW, 13.4), new T.MeshBasicMaterial({ map:nt, transparent:true, depthWrite:false, toneMapped:false })); names.position.set(0, 9.8, .16); names.visible = false; B.add(names);
  function layout(n){
    const L = [[10, 4], [12, 5], [14, 5], [15, 6], [17, 6]].find(l => l[0] * l[1] >= Math.max(n, 50)) || [17, 6]; if (L[0] === cols && L[1] === rows) return; [cols, rows] = L; N = cols * rows; const m = new T.Matrix4(), dx = (BW - 1) / cols, dy = 12.7 / rows; wh = dy * .64; ww = Math.min(dx * .56, wh * .72); P = [];
    for (let i = 0; i < MAX; i++){ if (i >= N){ m.makeScale(0, 0, 0); frame.setMatrixAt(i, m); glass.setMatrixAt(i, m); gp.set([0, -99, 0], i * 3); continue; } const x = (i % cols - (cols - 1) / 2) * dx, y = 3.8 + (rows - 1 - Math.floor(i / cols) + .56) * dy; P.push(V(x, y, .1)); m.makeScale(ww + .28, wh + .28, 1).setPosition(x, y, .04); frame.setMatrixAt(i, m); m.makeScale(ww, wh, 1).setPosition(x, y, .08); glass.setMatrixAt(i, m); gp.set([x, y, .5], i * 3); }
    frame.instanceMatrix.needsUpdate = glass.instanceMatrix.needsUpdate = gg.attributes.position.needsUpdate = true; order = [...Array(N).keys()].sort((a, b) => (a * 37 + 11) % 103 - (b * 37 + 11) % 103);
  }
  layout(50);
  let mode = 'few', ppl = [], slot = {}, only = null, score = {}, breath = 1, flick = 0, labelled = '';
  function target(now){
    const pos = {}; ppl.forEach((p, i) => { if (i < N) pos[p.id] = order[i]; }); slot = pos; const put = (i, c, v) => { const d = Math.abs(tv[i] - v) > .01 || !tc[i].equals(new T.Color(c)); tc[i].set(c); tv[i] = v; if (d) at[i] = now + Math.random() * .9; };
    for (let i = 0; i < N; i++) put(i, WARM, { few:(i * 53 % 11 === 0) ? .85 : 0, all:1, one:i === Math.floor(N / 2) - 2 ? .9 : 0, full:.8, random:1 }[mode] ?? 0);
    ppl.forEach((p, i) => { const k = order[i]; if (k == null) return; const c = COLORS[p.c]; if (mode === 'count') put(k, WARM, 1); else if (mode === 'people') put(k, c.glow, 1); else if (mode === 'only') put(k, c.glow, p.c === only ? 1 : 0); else if (mode === 'heal') put(k, glowOf(c.heal), Math.min(1, .1 + (score[p.id] || 0) / 18)); else if (mode === 'full') put(k, glowOf(c.heal), 1); });
    if (mode === 'people' && !ppl.length) for (let i = 0; i < N; i++) put(i, glowOf(ORDER[i * 7 % 9]), 1);
  }
  function tags(){
    const key = cols + ppl.map(p => p.n).join('|'); if (key === labelled) return; labelled = key; nx.clearRect(0, 0, nc.width, nc.height); const px = 100, h = Math.round(wh * px * .27), mw = (BW - 1) / cols * px * .94; nx.textAlign = 'center'; nx.textBaseline = 'middle';
    ppl.forEach((p, i) => { const w = P[order[i]]; if (!w) return; const x = (w.x + BW / 2) * px, y = (16.5 - w.y + wh * .5) * px + h * .42; let f = h; do nx.font = `800 ${f--}px Pretendard,sans-serif`; while (nx.measureText(p.n).width > mw - 16 && f > 18); const tw = nx.measureText(p.n).width + 22; nx.fillStyle = 'rgba(8,14,30,.88)'; nx.beginPath(); nx.roundRect(x - tw / 2, y - h * .62, tw, h * 1.24, 9); nx.fill(); nx.fillStyle = '#fff'; nx.fillText(p.n, x, y + 2); }); nt.needsUpdate = true;
  }
  // 날아가는 불빛
  const F = 90, fp = new Float32Array(F * 3).fill(-99), fc = new Float32Array(F * 3), fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fp, 3)); fg.setAttribute('color', new T.BufferAttribute(fc, 3)); const fly = new T.Points(fg, new T.PointsMaterial({ map:glowTex, size:2, vertexColors:true, transparent:true, depthWrite:false, blending:T.AdditiveBlending })); fly.frustumCulled = false; s.add(fly); const fl = []; let fi = 0;
  const fall = snow(s, 260, 60, 30); let o = { d:44, x:0, y:9, shift:0 }, now = { d:60, x:0, y:9, shift:0 }, first = true, T0 = 0;
  return { s, cam, breath(v){ breath = v; },
    set(q){ o = { d:44, x:0, y:9, shift:0, ...q }; if (first){ now = { ...o, d:o.d + 10 }; first = false; } mode = q.mode || 'few'; only = q.only; names.visible = !!q.names; breath = q.breath ?? 1; layout(ppl.length); target(T0); if (q.names) tags(); },
    people(a){ const l = a.slice(0, MAX); ppl = l; layout(l.length); target(T0); if (names.visible) tags(); },
    scores(m){ score = m; if (mode === 'heal') target(T0); },
    send(id, c){ const k = slot[id]; if (k == null) return; fl[fi] = { b:T0, to:P[k], x:(Math.random() - .5) * 26, c:new T.Color(glowOf(c)) }; fi = (fi + 1) % F; },
    retag(){ labelled = ''; if (names.visible) tags(); },
    tick(t, dt, W, H){
      T0 = t; fall(dt); const k = Math.min(1, dt * 1.7); for (const q of ['d', 'x', 'y', 'shift']) now[q] += (o[q] - now[q]) * k;
      cam.position.set(now.x + Math.sin(t * .13) * 1.6, 6 + now.y * .12, now.d); cam.lookAt(now.x, now.y, 0); cam.setViewOffset(W, H, -now.shift * W, 0, W, H);
      if (mode === 'random' && t - flick > .55){ flick = t; for (let i = 0; i < N; i++) if (Math.random() < .5){ tc[i].set(glowOf(ORDER[Math.floor(Math.random() * 9)])); at[i] = 0; } }
      for (let i = 0; i < N; i++){ const a = t > at[i] ? Math.min(1, dt * 5) : 0; val[i] += (tv[i] - val[i]) * a; cur[i].lerp(tc[i], a); const v = val[i] * breath; glass.setColorAt(i, C.copy(OFF).lerp(cur[i], v)); gc.set([cur[i].r * v, cur[i].g * v, cur[i].b * v], i * 3); }
      glass.instanceColor.needsUpdate = gg.attributes.color.needsUpdate = true; gm.size = ww * 4.2;
      for (let i = 0; i < F; i++){ const f = fl[i], u = f ? (t - f.b) / .9 : 2; if (u > 1){ fp[i * 3 + 1] = -99; continue; } const e = ease(u); fp.set([f.x + (f.to.x - f.x) * e, 1 + (f.to.y - 1) * e + Math.sin(u * Math.PI) * 1.5, 9 + (f.to.z - 8.4) * e], i * 3); fc.set([f.c.r, f.c.g, f.c.b], i * 3); } fg.attributes.position.needsUpdate = fg.attributes.color.needsUpdate = true;
    } };
}
const C = new T.Color();

// ---------- 방 안의 스탠드: 켜지고, 지치면 어두워지고, 쉬는 색으로 바뀜 ----------
function lampScene(){
  const s = new T.Scene(); s.background = new T.Color('#0f1a35'); const cam = new T.PerspectiveCamera(32, 16 / 9, .1, 80); cam.position.set(0, 3.4, 17); cam.lookAt(0, 2.6, 0); lights(s, { sky:.35, sun:.5, range:9, pos:[-5, 9, 9] }); s.environmentIntensity = .3;
  const wall = mesh(new T.PlaneGeometry(60, 30), mat('#22315a', { roughness:1 }), 0, 6, -4); s.add(wall); const table = mesh(rbox(60, .5, 7, .1), mat('#5b3c28', { roughness:.55 }), 0, -1.45, 0); s.add(table);
  const shadeM = new T.MeshStandardMaterial({ color:'#fff', emissive:'#fff', emissiveIntensity:1, side:T.DoubleSide, roughness:.7 }), L = new T.Group(); s.add(L);
  const shade = mesh(new T.LatheGeometry([[1.25, 2], [1.5, 1.4], [2, .5], [2.75, -.5]].map(p => new T.Vector2(...p)), 64), shadeM, 0, 4.6); shade.castShadow = false;
  L.add(mesh(cyl(1.25, 1.4, .25, 64), gold(), 0, -1.1), mesh(sph(.62, 32), gloss('#f6e9d2'), 0, -.45), mesh(sph(.42, 32), gold(), 0, .5), mesh(cyl(.1, .1, 4.2), gold(), 0, 2.4), shade, mesh(cyl(1.27, 1.27, .08, 64), gold(), 0, 6.62), mesh(sph(.2), gold(), 0, 6.9));
  const bulb = mesh(sph(.55, 24), new T.MeshBasicMaterial({ color:'#fff', toneMapped:false }), 0, 4.2); L.add(bulb); const p1 = new T.PointLight('#fff', 1, 40, 1.5); p1.position.set(0, 3.9, 1.5); s.add(p1); const p2 = new T.PointLight('#fff', 1, 30, 1.5); p2.position.set(0, 7.5, -1.5); s.add(p2);
  const hz = new T.Sprite(new T.SpriteMaterial({ map:glowTex, transparent:true, opacity:.4, depthWrite:false, blending:T.AdditiveBlending })); hz.position.set(0, 4.4, -1); hz.scale.setScalar(17); s.add(hz);
  let on = 0, to = 1, shift = 0, sn = 0; const c = new T.Color('#fff'), tc = new T.Color('#fff'), gray = new T.Color('#8b93a5');
  return { s, cam, set(q){ to = q.on ?? 1; shift = q.shift ?? -.25; tc.set(q.c ? glowOf(q.c) : '#aab2c4'); if (q.snap){ on = 0; c.copy(tc); sn = shift; } },
    tick(t, dt, W, H){ const k = Math.min(1, dt * 3.2); on += (to - on) * k; c.lerp(tc, k); sn += (shift - sn) * k; const f = to < .3 && to > 0 ? on * (.75 + .25 * Math.sin(t * 9) * Math.sin(t * 2.3)) : on; shadeM.color.copy(gray).lerp(c, .3 + f * .7); shadeM.emissive.copy(c); shadeM.emissiveIntensity = f * .8; bulb.material.color.copy(c).lerp(new T.Color('#fff'), .6).multiplyScalar(.15 + f); p1.color.copy(c); p2.color.copy(c); p1.intensity = f * 110; p2.intensity = f * 90; hz.material.color.copy(c); hz.material.opacity = f * .38; L.rotation.y = Math.sin(t * .3) * .3; cam.setViewOffset(W, H, -sn * W, 0, W, H); } };
}

export function createStage(canvas){
  const r = new T.WebGLRenderer({ canvas, antialias:true, powerPreference:'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; makeEnv(r);
  const S = { hotel:hotelScene(), lamp:lampScene() }; let mode = null, last = 0, W = 1, H = 1, hook = null, slow = 0, ratio = Math.min(1.5, devicePixelRatio || 1);
  const size = () => { r.setPixelRatio(ratio); r.setSize(W, H, false); Object.values(S).forEach(o => { o.cam.aspect = W / H; o.cam.updateProjectionMatrix(); }); };
  const resize = () => { const b = canvas.getBoundingClientRect(), w = Math.round(b.width), h = Math.round(b.height); if (w === W && h === H || !w) return; W = w; H = h; size(); };
  addEventListener('resize', resize); resize();
  (function loop(ms){ requestAnimationFrame(loop); const t = (ms || 0) / 1000, raw = t - last, dt = Math.min(.05, raw); last = t; hook?.(t); if (!mode) return;
    slow = raw > .045 && raw < .5 ? slow + 1 : Math.max(0, slow - 1); if (slow > 60 && ratio > .7){ ratio = Math.max(.7, ratio - .25); slow = 0; size(); } else if (slow > 90 && r.shadowMap.autoUpdate){ slow = 0; r.shadowMap.autoUpdate = false; }   // 노트북이 버거우면 해상도와 그림자를 줄임
    const o = S[mode]; o.tick(t, dt, W, H); r.render(o.s, o.cam); })();
  return { S, show(m, opt = {}){ mode = m; canvas.style.visibility = m ? 'visible' : 'hidden'; if (m) S[m].set(opt); }, time:() => last, onFrame(f){ hook = f; } };
}
