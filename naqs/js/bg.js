/* 3D 배경: 밝은 스튜디오 조명 + 그림자. 슬라이드의 data-scene 값으로 장면이 바뀝니다.
   brain(AI 비서 조형) · dust(떠 있는 조형) · cards(스킬 카드) · stream(흐름) · orbit(AI 회의) · layers(프로젝트 서류철) · hub(플러그인) · none */
(function () {
  'use strict';
  const T = window.THREE, cv = document.getElementById('bg');
  const noop = { set: function () {} };
  if (!T || !cv) { window.Bg = noop; return; }
  let R;
  try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { window.Bg = noop; return; }
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  R.outputEncoding = T.sRGBEncoding;
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.08;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;

  const S = new T.Scene();
  const C = new T.PerspectiveCamera(32, 1, 0.1, 120);
  C.position.set(0, 1.4, 17);
  const look = new T.Vector3(1.2, 0, 0);

  S.add(new T.HemisphereLight(0xffffff, 0xd9d2c4, 0.9));
  const key = new T.DirectionalLight(0xffffff, 1.55);
  key.position.set(-5, 12, 9); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -16, right: 16, top: 12, bottom: -12, near: 1, far: 40 });
  key.shadow.radius = 7; key.shadow.bias = -0.0006;
  key.target.position.set(3, 0, 0); S.add(key, key.target);
  const rim = new T.DirectionalLight(0xc8f1e9, 0.7); rim.position.set(9, 4, -7); S.add(rim);
  const warm = new T.PointLight(0xffe2d2, 0.5, 30); warm.position.set(8, -2, 6); S.add(warm);

  const floor = new T.Mesh(new T.PlaneGeometry(90, 90), new T.ShadowMaterial({ opacity: 0.12 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -3.7; floor.receiveShadow = true; S.add(floor);

  const P = { mint: 0x0E7C74, teal: 0x2BB3A3, pale: 0xCDEDE6, white: 0xF8F6F1, coral: 0xE2572F, peach: 0xF4B59E, sky: 0x3D6FD8, ink: 0x22313A, sand: 0xE7E0D3, gold: 0xF2C365 };
  const M = (c, o) => new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: 0.4, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.35 }, o || {}));
  const gloss = (c) => M(c, { roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.12 });
  function mesh(g, m) { const x = new T.Mesh(g, m); x.castShadow = true; x.receiveShadow = true; return x; }
  function rr(w, h, r) {
    const s = new T.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
  }
  function slab(w, h, d, r) {
    const b = Math.min(0.06, d / 3);
    const g = new T.ExtrudeGeometry(rr(w - b * 2, h - b * 2, Math.max(0.01, r - b)), { depth: Math.max(0.01, d - b * 2), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 5, curveSegments: 12 });
    g.center(); return g;
  }
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

  const scenes = {}; let cur = 'dust';
  function reg(name, pos, build) {
    const g = new T.Group(); g.position.copy(pos); g.userData.base = pos.clone(); g.visible = false; S.add(g);
    scenes[name] = { g, u: build(g) || function () {}, k: 0 };
  }

  /* AI 비서 조형: 광택 구 + 궤도를 도는 업무 카드 */
  reg('brain', new T.Vector3(4.6, 0.3, 0), function (g) {
    const core = mesh(new T.SphereGeometry(1.35, 64, 64), gloss(P.mint)); g.add(core);
    const halo = mesh(new T.TorusGeometry(2.25, 0.07, 24, 180), M(P.white)); halo.rotation.set(1.2, 0.2, 0); g.add(halo);
    const halo2 = mesh(new T.TorusGeometry(2.7, 0.04, 16, 180), M(P.teal)); halo2.rotation.set(1.45, -0.5, 0.3); g.add(halo2);
    const cards = [], cols = [P.mint, P.coral, P.sky, P.teal, P.gold];
    for (let i = 0; i < 5; i++) {
      const c = new T.Group();
      c.add(mesh(slab(1.4, 0.92, 0.12, 0.16), M(P.white)));
      const bar = mesh(slab(0.9, 0.14, 0.04, 0.07), M(cols[i])); bar.position.set(-0.12, 0.2, 0.08); c.add(bar);
      const l1 = mesh(slab(1.0, 0.08, 0.03, 0.04), M(P.sand)); l1.position.set(-0.07, -0.04, 0.08); c.add(l1);
      const l2 = mesh(slab(0.7, 0.08, 0.03, 0.04), M(P.sand)); l2.position.set(-0.22, -0.22, 0.08); c.add(l2);
      g.add(c); cards.push(c);
    }
    const dots = [];
    for (let i = 0; i < 9; i++) {
      const d = mesh(new T.SphereGeometry(0.1 + rnd() * 0.16, 24, 24), gloss([P.coral, P.teal, P.white, P.gold][i % 4]));
      d.userData = { a: rnd() * 6.28, r: 1.9 + rnd() * 2.2, y: (rnd() - 0.5) * 3.4, s: 0.15 + rnd() * 0.25 };
      g.add(d); dots.push(d);
    }
    return function (t) {
      core.scale.setScalar(1 + Math.sin(t * 1.6) * 0.025);
      halo.rotation.z = t * 0.22; halo2.rotation.z = -t * 0.15;
      cards.forEach((c, i) => {
        const a = t * 0.24 + i * 6.283 / 5;
        c.position.set(Math.cos(a) * 3.3, Math.sin(a * 2) * 0.45 + 0.1, Math.sin(a) * 2.2);
        c.quaternion.copy(C.quaternion); c.rotateZ(Math.sin(t * 0.8 + i) * 0.08); c.rotateY(Math.sin(a) * 0.3);
      });
      dots.forEach(d => { const u = d.userData, a = u.a + t * u.s; d.position.set(Math.cos(a) * u.r, u.y + Math.sin(t + u.a) * 0.25, Math.sin(a) * u.r * 0.7); });
    };
  });

  /* 떠 있는 조형들: 차분한 기본 장면 */
  reg('dust', new T.Vector3(0, 0, 0), function (g) {
    const geos = [new T.SphereGeometry(0.6, 48, 48), new T.TorusGeometry(0.55, 0.2, 24, 80), new T.CapsuleGeometry(0.32, 0.8, 12, 24), slab(1.1, 1.1, 1.1, 0.24), new T.TorusKnotGeometry(0.42, 0.14, 120, 16)];
    const cols = [P.white, P.white, P.pale, P.sand, P.mint, P.white, P.coral, P.pale, P.teal, P.white, P.sand, P.mint, P.white, P.peach];
    const list = [];
    for (let i = 0; i < 14; i++) {
      const m = mesh(geos[i % geos.length], i % 3 === 0 ? gloss(cols[i]) : M(cols[i]));
      const far = i < 4;
      m.position.set(far ? -9 + rnd() * 6 : 1.5 + rnd() * 8, -2.4 + rnd() * 5.6, far ? -12 + rnd() * 3 : -7 + rnd() * 6.5);
      m.scale.setScalar(0.6 + rnd() * 0.9);
      m.userData = { y: m.position.y, p: rnd() * 6.28, rx: (rnd() - 0.5) * 0.5, ry: (rnd() - 0.5) * 0.6 };
      g.add(m); list.push(m);
    }
    return function (t, dt) {
      list.forEach(m => { const u = m.userData; m.position.y = u.y + Math.sin(t * 0.5 + u.p) * 0.3; m.rotation.x += u.rx * dt; m.rotation.y += u.ry * dt; });
    };
  });

  /* 스킬 카드: 부채꼴로 펼쳐지는 카드 덱, 한 장씩 떠오름 */
  reg('cards', new T.Vector3(5.2, -0.4, -0.5), function (g) {
    const cols = [P.mint, P.coral, P.sky, P.teal, P.gold, P.mint, P.coral];
    const cards = [];
    for (let i = 0; i < 7; i++) {
      const c = new T.Group();
      c.add(mesh(slab(2.2, 3.0, 0.1, 0.22), M(P.white)));
      const hd = mesh(slab(1.8, 0.42, 0.04, 0.1), M(cols[i])); hd.position.set(0, 1.05, 0.07); c.add(hd);
      for (let j = 0; j < 4; j++) { const l = mesh(slab(j % 2 ? 1.2 : 1.7, 0.1, 0.03, 0.05), M(P.sand)); l.position.set(j % 2 ? -0.25 : 0, 0.45 - j * 0.32, 0.07); c.add(l); }
      const ck = mesh(new T.SphereGeometry(0.16, 24, 24), gloss(cols[i])); ck.position.set(0.62, -1.05, 0.1); c.add(ck);
      const piv = new T.Group(); piv.add(c); c.position.y = 1.6; g.add(piv); cards.push({ piv, c });
    }
    g.rotation.y = -0.45;
    return function (t) {
      const spread = 0.16 + Math.sin(t * 0.6) * 0.05, act = Math.floor(t / 2.2) % 7, ph = (t % 2.2) / 2.2;
      cards.forEach((o, i) => {
        o.piv.rotation.z = (3 - i) * spread; o.piv.position.set((i - 3) * 0.12, -1.6, i * 0.14);
        const b = i === act ? Math.sin(ph * Math.PI) : 0;
        o.c.position.y = 1.6 + b * 0.7; o.c.position.z = b * 0.5; o.c.rotation.y = b * 0.25;
      });
    };
  });

  /* 흐름: 관을 따라 문서 구슬이 흘러 폴더로 들어감 */
  reg('stream', new T.Vector3(0.6, 0, -1), function (g) {
    const curve = new T.CatmullRomCurve3([new T.Vector3(-0.5, -1.6, 1), new T.Vector3(2, 1.4, -0.5), new T.Vector3(4.2, -0.8, 1), new T.Vector3(6.2, 0.9, -0.5), new T.Vector3(7.6, -0.2, 0.4)]);
    g.add(mesh(new T.TubeGeometry(curve, 220, 0.08, 16), M(P.white)));
    const end = curve.getPoint(1);
    const folder = new T.Group();
    folder.add(mesh(slab(1.9, 1.35, 0.5, 0.16), gloss(P.mint)));
    const tab = mesh(slab(0.7, 0.3, 0.46, 0.08), gloss(P.mint)); tab.position.set(-0.5, 0.72, 0); folder.add(tab);
    const paper = mesh(slab(1.5, 1.0, 0.06, 0.06), M(P.white)); paper.position.set(0, 0.2, 0.1); folder.add(paper);
    folder.position.copy(end).add(new T.Vector3(0.9, 0, 0)); folder.rotation.y = -0.5; g.add(folder);
    const start = mesh(slab(1.0, 1.3, 0.08, 0.1), M(P.white)); start.position.copy(curve.getPoint(0)).add(new T.Vector3(-0.6, 0, 0)); start.rotation.set(0, 0.4, 0.1); g.add(start);
    const beads = [];
    for (let i = 0; i < 12; i++) { const b = mesh(new T.SphereGeometry(0.17, 24, 24), gloss(i % 4 === 0 ? P.coral : P.teal)); g.add(b); beads.push(b); }
    return function (t) {
      let hit = 0;
      beads.forEach((b, i) => { const u = (t * 0.07 + i / 12) % 1; b.position.copy(curve.getPoint(u)); b.scale.setScalar(u > 0.95 ? (1 - u) * 20 : 1); if (u > 0.96) hit = 1; });
      folder.scale.setScalar(folder.scale.x + ((1 + hit * 0.06) - folder.scale.x) * 0.15);
      folder.rotation.y = -0.5 + Math.sin(t * 0.7) * 0.12;
    };
  });

  /* AI 회의: 원탁 위 세 구슬이 차례로 일어나 말함 */
  reg('orbit', new T.Vector3(5.2, -0.4, -0.6), function (g) {
    const table = mesh(new T.CylinderGeometry(2.6, 2.6, 0.32, 96), M(P.white)); table.position.y = -1.3; g.add(table);
    const inlay = mesh(new T.CylinderGeometry(1.3, 1.3, 0.34, 96), M(P.pale)); inlay.position.y = -1.29; g.add(inlay);
    const ring = mesh(new T.TorusGeometry(2.0, 0.035, 12, 160), M(P.teal)); ring.rotation.x = Math.PI / 2; ring.position.y = -1.1; g.add(ring);
    const cols = [P.mint, P.sky, P.coral], av = [];
    for (let i = 0; i < 3; i++) {
      const a = mesh(new T.SphereGeometry(0.72, 56, 56), gloss(cols[i])); g.add(a);
      const base = mesh(new T.CylinderGeometry(0.45, 0.55, 0.3, 40), M(P.sand)); g.add(base);
      av.push({ a, base });
    }
    const crown = mesh(new T.TorusGeometry(0.32, 0.09, 16, 48), gloss(P.gold)); crown.rotation.x = Math.PI / 2; g.add(crown);
    g.rotation.x = 0.18;
    return function (t) {
      const spk = Math.floor(t / 3) % 3, ph = (t % 3) / 3;
      av.forEach((o, i) => {
        const ang = t * 0.12 + i * 2.094;
        const x = Math.cos(ang) * 1.85, z = Math.sin(ang) * 1.85;
        const lift = i === spk ? Math.sin(ph * Math.PI) * 0.55 : 0;
        o.base.position.set(x, -0.98, z);
        o.a.position.set(x, -0.25 + lift + Math.sin(t * 2 + i) * 0.04, z);
      });
      const ch = av[2].a.position; crown.position.set(ch.x, ch.y + 0.95, ch.z); crown.rotation.z = t;
    };
  });

  /* 프로젝트 = 서류철: 층층이 쌓인 판이 열렸다 닫힘 */
  reg('layers', new T.Vector3(5.3, -0.2, -0.4), function (g) {
    const cols = [P.white, P.sand, P.white, P.pale, P.white], plates = [];
    for (let i = 0; i < 5; i++) {
      const p = new T.Group();
      p.add(mesh(slab(3.4, 2.3, 0.12, 0.2), i === 4 ? gloss(P.mint) : M(cols[i])));
      const tab = mesh(slab(0.9, 0.36, 0.1, 0.1), i === 4 ? gloss(P.mint) : M(cols[i])); tab.position.set(-1.0 + i * 0.4, 1.25, 0); p.add(tab);
      if (i < 4) { const l = mesh(slab(2.2, 0.12, 0.03, 0.05), M(i % 2 ? P.teal : P.coral)); l.position.set(-0.3, 0.6, 0.08); p.add(l); }
      p.rotation.x = -1.05; g.add(p); plates.push(p);
    }
    const chips = [];
    [[P.coral, -2.4, 1.6], [P.sky, 2.3, 1.2], [P.teal, 2.0, -1.4]].forEach(([c, x, y]) => {
      const ch = mesh(slab(0.9, 0.6, 0.12, 0.12), gloss(c)); ch.position.set(x, y, 0.6); g.add(ch); chips.push(ch);
    });
    return function (t) {
      const gap = 0.32 + (Math.sin(t * 0.9) * 0.5 + 0.5) * 0.28;
      plates.forEach((p, i) => { p.position.y = -1.0 + i * gap; p.rotation.z = Math.sin(t * 0.4 + i * 0.5) * 0.05; });
      g.rotation.y = -0.35 + Math.sin(t * 0.25) * 0.25;
      chips.forEach((c, i) => { c.position.y += Math.sin(t * 1.2 + i * 2) * 0.004; c.rotation.y = Math.sin(t * 0.7 + i) * 0.4; });
    };
  });

  /* 플러그인 허브: 가운데 AI에 여러 프로그램이 선으로 연결 */
  reg('hub', new T.Vector3(5.2, 0.1, -0.5), function (g) {
    const core = mesh(slab(1.6, 1.6, 1.6, 0.36), gloss(P.mint)); g.add(core);
    const cols = [P.white, P.coral, P.sky, P.gold, P.teal, P.peach], sats = [], links = [], packs = [];
    const up = new T.Vector3(0, 1, 0), lm = M(P.sand);
    for (let i = 0; i < 6; i++) {
      const s = mesh(i % 2 ? new T.SphereGeometry(0.42, 40, 40) : slab(0.8, 0.8, 0.8, 0.2), gloss(cols[i])); g.add(s); sats.push(s);
      const l = mesh(new T.CylinderGeometry(0.035, 0.035, 1, 10), lm); g.add(l); links.push(l);
      const pk = mesh(new T.SphereGeometry(0.09, 16, 16), gloss(P.mint)); g.add(pk); packs.push(pk);
    }
    const v = new T.Vector3();
    return function (t) {
      core.rotation.set(t * 0.2, t * 0.3, 0);
      sats.forEach((s, i) => {
        const a = t * 0.18 + i * 1.047, r = 3.0;
        s.position.set(Math.cos(a) * r, Math.sin(a * 2 + i) * 0.7, Math.sin(a) * r * 0.65);
        s.rotation.y = t * 0.5 + i;
        v.copy(s.position); const len = v.length();
        links[i].position.copy(v).multiplyScalar(0.5); links[i].scale.y = len; links[i].quaternion.setFromUnitVectors(up, v.normalize());
        const u = ((t * 0.35 + i / 6) % 1); packs[i].position.copy(s.position).multiplyScalar(i % 2 ? u : 1 - u);
      });
    };
  });

  /* PART 6 여는 장면(js/vibe.js): 글자가 먼저 나온 뒤 등장하고, 전용 카메라를 씁니다 */
  let vibe = null, vT = 0; const VIN = 2.5, vLook = new T.Vector3(), vP = new T.Vector3(), basePos = C.position.clone();
  if (window.VibeScene) reg('vibe', new T.Vector3(0, 0, 0), function (g) {
    try { vibe = window.VibeScene({ T, R, g, mesh, slab, P }); } catch (e) { console.error('vibe', e); return; }
    const bub = [...document.querySelectorAll('.vb-b')].map(el => ({ el, who: el.dataset.who, a: +el.dataset.a, b: +el.dataset.b, dx: +el.dataset.dx, dy: +el.dataset.dy }));
    return function () {
      const t = slow < 1 ? 14.5 : Math.max(0, vT - VIN - 0.5), u = t % vibe.LOOP; vibe.update(t);
      const k = Math.min(innerWidth / 1920, innerHeight / 1080);
      bub.forEach(o => {
        const on = u > o.a && u < o.b && vT > VIN + 0.5; o.el.classList.toggle('in', on); if (!on) return;
        vP.copy(vibe.anchors[o.who]).project(C);
        o.el.style.left = (vP.x * innerWidth / 2 / k + 960 + o.dx) + 'px'; o.el.style.top = (-vP.y * innerHeight / 2 / k + 540 + o.dy) + 'px';
      });
    };
  });

  try { if (window.CropScenes) { window.CropScenes({ T, R, reg, mesh, slab }); document.documentElement.classList.add('gl'); } } catch (e) { console.error('crops', e); }

  /* 마우스 시차 + 장면 전환 */
  let mx = 0, my = 0;
  window.addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
  function size() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); C.aspect = w / h; C.updateProjectionMatrix(); }
  window.addEventListener('resize', size); size();
  const slow = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.15 : 1;
  const ease = k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  let last = performance.now(), t = 0;
  let fN = 0, fT = 0, drawn = true;
  function frame(now) {
    const raw = Math.min(.5, (now - last) / 1000);
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; t += dt * slow;
    basePos.x += (mx * 1.2 - basePos.x) * 0.04;
    basePos.y += (1.4 - my * 0.8 - basePos.y) * 0.04;
    C.position.copy(basePos); vLook.copy(look); vT += dt;
    if (vibe && scenes.vibe.k > 0) { const w = ease(scenes.vibe.k); C.position.lerp(vP.set(vibe.cam.p.x + basePos.x * 0.25, vibe.cam.p.y, vibe.cam.p.z), w); vLook.lerp(vibe.cam.l, w); }
    C.lookAt(vLook); C.updateMatrixWorld();
    for (const n in scenes) {
      const s = scenes[n], target = n === cur && (n !== 'vibe' || vT > VIN) ? 1 : 0;
      s.k += (target - s.k) * Math.min(1, dt * (target ? 2.4 : 3.2));
      if (Math.abs(s.k - target) < 0.002) s.k = target;
      const e = ease(s.k);
      s.g.visible = s.k > 0.003;
      if (!s.g.visible) continue;
      s.g.scale.setScalar(0.001 + e);
      s.g.position.y = s.g.userData.base.y - (1 - e) * 2.2;
      s.u(t, dt * slow);
    }
    /* 3D가 없는 장에서는 그리지 않아 영상 재생에 힘을 씀. 느린 컴퓨터면 해상도를 낮춤 */
    const live = Object.keys(scenes).some(n => scenes[n].g.visible) && !document.body.classList.contains('zooming');
    if (live) { fN++; fT += raw; if (fN === 50) { if (fT / 50 > .04 && R.getPixelRatio() > .7) { R.setPixelRatio(Math.max(.7, R.getPixelRatio() - .3)); size(); } fN = fT = 0; } }
    if (live || drawn) R.render(S, C); drawn = live;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  setTimeout(() => { try { R.compile(S, C); } catch (e) { } }, 1200); /* 첫 등장 때 멈칫하지 않게 미리 준비 */
  window.Bg = { seek: function (x) { vT = x; }, set: function (name) { if (name === 'vibe') vT = 0; cur = name === 'none' ? null : (scenes[name] ? name : 'dust'); } };
})();
