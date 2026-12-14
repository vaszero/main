/* =========================================================
   3D 배경 — 장마다 data-scene 값으로 바뀝니다
   network(신경망) · particles(입자) · knot(구간 표지) · bars(엑셀 그래프) · none
   ========================================================= */
(function () {
  const canvas = document.getElementById('bg');
  if (!window.THREE || !canvas) { window.Bg = { setScene: function () {} }; return; }

  const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x060914, 0.04);
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
  camera.position.set(0, 0, 14);

  function resize() {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  const scenes = {};
  function register(name, group, update, onEnter) {
    group.visible = false;
    scene.add(group);
    const mats = new Set();
    group.traverse(function (o) {
      if (o.material) {
        o.material.transparent = true;
        if (o.material.userData.base == null) o.material.userData.base = o.material.opacity;
        mats.add(o.material);
      }
    });
    scenes[name] = { group: group, update: update, onEnter: onEnter, mats: Array.from(mats), op: 0, target: 0 };
  }
  const ADD = THREE.AdditiveBlending;

  /* ---------- 1. 신경망 ---------- */
  (function () {
    const g = new THREE.Group();
    const N = 110, pts = [];
    for (let i = 0; i < N; i++) {
      const r = 4 + Math.random() * 3.5;
      const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
      pts.push(new THREE.Vector3(r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th) * 0.75, r * Math.cos(ph)));
    }
    g.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.PointsMaterial({ color: 0x7fe9ff, size: 0.17, opacity: 0.95, depthWrite: false, blending: ADD })));
    const seg = [];
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      if (pts[i].distanceTo(pts[j]) < 2.3) seg.push(pts[i], pts[j]);
    }
    g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg),
      new THREE.LineBasicMaterial({ color: 0x8b5cff, opacity: 0.38, depthWrite: false, blending: ADD })));
    const pulses = [];
    const pGeo = new THREE.SphereGeometry(0.075, 8, 8);
    const pMat = new THREE.MeshBasicMaterial({ color: 0xffffff, opacity: 1, depthWrite: false, blending: ADD });
    const E = seg.length / 2;
    for (let k = 0; k < 28 && E > 0; k++) {
      const m = new THREE.Mesh(pGeo, pMat);
      g.add(m);
      pulses.push({ m: m, e: Math.floor(Math.random() * E), t: Math.random(), s: 0.004 + Math.random() * 0.01 });
    }
    g.position.x = 2.5;
    register('network', g, function (t) {
      g.rotation.y += 0.0016;
      g.rotation.x = Math.sin(t * 0.0002) * 0.25;
      pulses.forEach(function (p) {
        p.t += p.s;
        if (p.t > 1) { p.t = 0; p.e = Math.floor(Math.random() * E); }
        p.m.position.lerpVectors(seg[p.e * 2], seg[p.e * 2 + 1], p.t);
      });
    });
  })();

  /* ---------- 2. 입자 (우주 공간) ---------- */
  (function () {
    const g = new THREE.Group();
    const N = 1800, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 50;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 30;
      pos[i * 3 + 2] = -40 + Math.random() * 54;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x9fb4ff, size: 0.07, opacity: 0.8, depthWrite: false, blending: ADD }));
    g.add(pts);
    register('particles', g, function () {
      for (let i = 0; i < N; i++) {
        pos[i * 3 + 2] += 0.035;
        if (pos[i * 3 + 2] > 14) pos[i * 3 + 2] = -40;
      }
      geo.attributes.position.needsUpdate = true;
      g.rotation.z += 0.0003;
    });
  })();

  /* ---------- 3. 구간 표지용 매듭 ---------- */
  (function () {
    const g = new THREE.Group();
    const geo = new THREE.TorusKnotGeometry(3.4, 0.95, 200, 18);
    g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x8b5cff, wireframe: true, opacity: 0.22, depthWrite: false, blending: ADD })));
    g.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x38e1ff, size: 0.06, opacity: 0.9, depthWrite: false, blending: ADD })));
    let k = 0;
    register('knot', g, function () {
      g.rotation.x += 0.003; g.rotation.y += 0.005;
      k = Math.min(1, k + 0.012);
      const s = 0.6 + 0.4 * (1 - Math.pow(1 - k, 3));
      g.scale.set(s, s, s);
    }, function () { k = 0; });
  })();

  /* ---------- 4. 엑셀 3D 막대그래프 ---------- */
  (function () {
    const g = new THREE.Group();
    const box = new THREE.BoxGeometry(0.62, 1, 0.62); box.translate(0, 0.5, 0);
    const edges = new THREE.EdgesGeometry(box);
    const colors = [0x38e1ff, 0x5aa8ff, 0x8b5cff, 0xff5ca8];
    const mats = colors.map(function (c) { return new THREE.MeshBasicMaterial({ color: c, opacity: 0.35, depthWrite: false }); });
    const lmats = colors.map(function (c) { return new THREE.LineBasicMaterial({ color: c, opacity: 0.95 }); });
    const bars = [];
    for (let x = 0; x < 7; x++) for (let z = 0; z < 5; z++) {
      const h = 0.6 + Math.random() * 4.2;
      const ci = Math.min(3, Math.floor(h / 1.3));
      const m = new THREE.Mesh(box, mats[ci]);
      m.add(new THREE.LineSegments(edges, lmats[ci]));
      m.position.set((x - 3) * 0.95, 0, (z - 2) * 0.95);
      m.scale.y = 0.001;
      g.add(m);
      bars.push({ m: m, h: h, d: (x + z) * 0.06 });
    }
    // 바닥 격자
    const grid = new THREE.GridHelper(9, 12, 0x38e1ff, 0x2a3566);
    grid.material.opacity = 0.35;
    g.add(grid);
    g.position.set(4.2, -2.6, 0);
    g.rotation.set(0.45, -0.7, 0);
    let p = 0;
    register('bars', g, function () {
      p += 0.012;
      bars.forEach(function (b) {
        const k = Math.max(0, Math.min(1, (p - b.d)));
        const e = 1 - Math.pow(1 - k, 3);
        b.m.scale.y = Math.max(0.001, b.h * e);
      });
      g.rotation.y = -0.7 + Math.sin(p * 0.4) * 0.12;
    }, function () { p = 0; });
  })();

  /* ---------- 장면 전환 ---------- */
  let current = null;
  function setScene(name) {
    if (name === current) return;
    current = name;
    Object.keys(scenes).forEach(function (k) {
      const s = scenes[k];
      s.target = k === name ? 1 : 0;
      if (s.target === 1 && s.onEnter && s.op < 0.3) s.onEnter();
    });
  }

  const mouse = { x: 0, y: 0 };
  window.addEventListener('mousemove', function (e) {
    mouse.x = e.clientX / window.innerWidth - 0.5;
    mouse.y = e.clientY / window.innerHeight - 0.5;
  });

  function loop(t) {
    requestAnimationFrame(loop);
    Object.keys(scenes).forEach(function (k) {
      const s = scenes[k];
      s.op += (s.target - s.op) * 0.05;
      if (Math.abs(s.target - s.op) < 0.002) s.op = s.target;
      s.group.visible = s.op > 0.01;
      if (!s.group.visible) return;
      s.mats.forEach(function (m) { m.opacity = m.userData.base * s.op; });
      s.update(t);
    });
    camera.position.x += (mouse.x * 1.6 - camera.position.x) * 0.03;
    camera.position.y += (-mouse.y * 1.0 - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(loop);

  window.Bg = { setScene: setScene };
})();
