/* =========================================================
   크리 대작전 · 선생님 화면 (한 경기장 3D 중계)
   - 입장한 모든 학생의 크리가 하나의 3D 경기장 안에 보여요
   - 각자 어디서 어떤 악플 몬스터와 싸우는지, 방패·AI 친구·공감 오라, 쓰러짐까지 그대로
   - 카메라는 모든 학생이 화면에 들어오게 저절로 맞춰요
   - 대마왕 처치·필살 신고는 화면 가운데 크게 뜨고, 오른쪽 소식판에 쌓여요
   - 버튼: [▶ 시작 4분] [🏁 끝내기] [🔄 기록 지우기] [🤖 연습]
   ========================================================= */
(function () {
  const box = document.querySelector('[data-race]');
  if (!box) return;
  const DURATION = 4 * 60 * 1000, ARENA = 800;
  const COLORS = ['#e8453c', '#2f7de1', '#34a853', '#ff8a2a', '#8b5cf6', '#ff6fa8', '#12a5b0', '#d4a20b', '#6d4c41', '#3949ab', '#c2185b', '#00897b'];

  const css = document.createElement('style');
  css.textContent = `
  .rc { display:grid; grid-template-columns:1fr 400px; gap:26px; height:850px; font-family:'Gowun Dodum',sans-serif; }
  .rc .arena { position:relative; background:#f4ead3; border:5px solid #2b2622; border-radius:30px 24px 34px 22px / 24px 32px 22px 30px; overflow:hidden; }
  .rc .field { position:absolute; inset:0; }
  .rc .field canvas { display:block; width:100%; height:100%; }
  .rc .bar { position:absolute; left:0; right:0; top:0; z-index:3; display:flex; align-items:center; gap:18px; padding:12px 24px; background:linear-gradient(#fffdf6f2, #fffdf600); }
  .rc .bar .tm { font-family:Jua,sans-serif; font-size:56px; line-height:1; color:#2b2622; min-width:150px; text-shadow:0 0 8px #fff; }
  .rc .bar .tm.hurry { color:#e8453c; animation:rcBlink .6s infinite; }
  @keyframes rcBlink { 50% { opacity:.35; } }
  .rc .bar .st { font-family:Jua,sans-serif; font-size:30px; color:#4a433c; flex:1; text-shadow:0 0 6px #fff; }
  .rc .bar .st b { color:#e8453c; font-weight:400; }
  .rc .bar .fin { font-family:Jua,sans-serif; font-size:26px; color:#4a433c; background:#fff; border:3px solid #2b2622; border-radius:99px; padding:2px 14px; }
  .rc .bar .fin:empty { display:none; }
  .rc .empty { position:absolute; inset:90px 0 0; z-index:2; display:grid; place-items:center; text-align:center; font-family:Jua,sans-serif; font-size:42px; color:#8a8076; line-height:1.5; pointer-events:none; }
  .rc .empty img { width:280px; mix-blend-mode:multiply; display:block; margin:0 auto 6px; }
  .rc .big { position:absolute; left:50%; top:22%; transform:translate(-50%,-50%); z-index:4; background:#fffbe9; border:6px solid #2b2622; border-radius:26px; padding:18px 36px; text-align:center;
     font-family:Jua,sans-serif; font-size:54px; line-height:1.25; box-shadow:10px 12px 0 rgba(43,38,34,.25); animation:rcPop .45s cubic-bezier(.3,1.6,.5,1); white-space:nowrap; pointer-events:none; }
  .rc .big small { display:block; font-size:34px; color:#4a433c; }
  .rc .big.boss { background:#fff0b8; } .rc .big.ult { background:#ffe1dd; } .rc .big.kill { background:#e3f7e7; }
  @keyframes rcPop { from { transform:translate(-50%,-50%) scale(.3); opacity:0; } }
  .rc .side { display:flex; flex-direction:column; gap:14px; min-height:0; }
  .rc .top3 { background:#fffbe9; border:4px dashed #2b2622; border-radius:22px; padding:14px 20px; }
  .rc .top3 h4, .rc .news h4 { font-family:Jua,sans-serif; font-weight:400; font-size:30px; margin:0 0 6px; }
  .rc .top3 li { list-style:none; display:flex; gap:10px; font-size:27px; padding:3px 0; }
  .rc .top3 li .n { flex:1; font-weight:700; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
  .rc .top3 li .p { font-family:Jua,sans-serif; color:#e8453c; }
  .rc .news { flex:1; min-height:0; overflow:hidden; background:#fff; border:4px solid #2b2622; border-radius:22px; padding:14px 18px; }
  .rc .news ul { margin:0; padding:0; }
  .rc .news li { list-style:none; font-size:23px; line-height:1.35; padding:7px 10px; margin-bottom:7px; border-radius:12px; background:#f6f1e6; animation:rcIn .4s; }
  .rc .news li.boss { background:#fff0b8; } .rc .news li.ult { background:#ffe1dd; } .rc .news li.lv { background:#e4efff; } .rc .news li.down { background:#eaeaea; } .rc .news li.kill { background:#e3f7e7; }
  .rc .news li b { font-family:Jua,sans-serif; font-weight:400; }
  @keyframes rcIn { from { transform:translateX(40px); opacity:0; } }
  .rc .ctl { display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px; }
  .rc .ctl button { font-family:Jua,sans-serif; font-size:22px; padding:11px 6px; border:4px solid #2b2622; border-radius:14px; background:#fff; cursor:pointer; box-shadow:3px 4px 0 #2b2622; color:#2b2622; }
  .rc .ctl button.go { grid-column:1 / -1; background:#e8453c; color:#fff; font-size:30px; }
  .rc .ctl button.go.stop { background:#ffcc33; color:#2b2622; }
  .rc .podium { position:absolute; inset:0; display:none; flex-direction:column; align-items:center; justify-content:flex-end; padding-bottom:40px; background:rgba(255,253,246,.95); z-index:6; }
  .rc .podium.on { display:flex; }
  .rc .podium h3 { font-family:Jua,sans-serif; font-weight:400; font-size:64px; margin:0 0 24px; }
  .rc .podium h3 em { font-style:normal; color:#e8453c; background:linear-gradient(transparent 60%, rgba(255,204,51,.85) 60%); }
  .rc .s3 { display:flex; align-items:flex-end; gap:26px; }
  .rc .pc { display:flex; flex-direction:column; align-items:center; width:250px; animation:rcUp .7s both; }
  .rc .pc svg { height:120px; } .rc .pc.p1 svg { height:160px; }
  .rc .pc.p1 { animation-delay:1.2s; } .rc .pc.p2 { animation-delay:.6s; }
  @keyframes rcUp { from { opacity:0; transform:translateY(60px); } }
  .rc .pc .who { font-family:Jua,sans-serif; font-size:38px; margin-top:4px; }
  .rc .pc .sc { font-family:Jua,sans-serif; font-size:30px; color:#e8453c; margin-bottom:8px; }
  .rc .pc .blk { width:100%; border:5px solid #2b2622; border-bottom:0; border-radius:16px 16px 0 0; display:grid; place-items:center; font-family:Jua,sans-serif; font-size:80px; color:#fff; -webkit-text-stroke:3px #2b2622; }
  .rc .p1 .blk { height:250px; background:#ffcc33; } .rc .p2 .blk { height:180px; background:#cfd8e3; } .rc .p3 .blk { height:130px; background:#f0b27a; }
  .rc .rain { position:absolute; inset:0; pointer-events:none; overflow:hidden; }
  .rc .rain i { position:absolute; top:-60px; font-style:normal; font-size:42px; animation:rcFall 3.2s linear infinite; }
  @keyframes rcFall { to { transform:translateY(950px) rotate(360deg); } }
  `;
  document.head.appendChild(css);

  function ava(color) {
    return '<svg viewBox="-40 -60 80 122"><path d="M-18 -26 L0 -56 L18 -26 Z" fill="' + color + '" stroke="#2b2622" stroke-width="4" stroke-linejoin="round"/>' +
      '<rect x="-22" y="-28" width="44" height="74" rx="9" fill="' + color + '" stroke="#2b2622" stroke-width="4"/>' +
      '<rect x="-22" y="-12" width="44" height="34" fill="#fff" opacity=".78" stroke="#2b2622" stroke-width="3"/>' +
      '<circle cx="-8" cy="0" r="3.8" fill="#2b2622"/><circle cx="8" cy="0" r="3.8" fill="#2b2622"/>' +
      '<circle cx="-14" cy="9" r="4" fill="#ff8fa8" opacity=".85"/><circle cx="14" cy="9" r="4" fill="#ff8fa8" opacity=".85"/>' +
      '<path d="M-6 8 Q0 15 6 8" stroke="#2b2622" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M-10 46 L-14 58 M10 46 L14 58" stroke="#2b2622" stroke-width="5" stroke-linecap="round"/></svg>';
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = n => Math.round(n || 0).toLocaleString();

  box.innerHTML =
    '<div class="rc">' +
      '<div class="arena">' +
        '<div class="field"></div>' +
        '<div class="bar"><span class="tm">4:00</span><span class="st"></span><span class="fin"></span></div>' +
        '<div class="empty"><div><img src="images/kri/joy.gif" alt="">QR을 찍고 이름과 색을 고르면<br>경기장에 내 크리가 나타나요!</div></div>' +
        '<div class="podium"><div class="rain"></div><h3>🏆 오늘의 <em>악플 퇴치 왕</em></h3><div class="s3"></div></div>' +
      '</div>' +
      '<div class="side">' +
        '<div class="top3"><h4>⭐ 지금 1·2·3등</h4><ol style="margin:0;padding:0"></ol></div>' +
        '<div class="news"><h4>🔥 실시간 소식</h4><ul></ul></div>' +
        '<div class="ctl"><button class="go" data-a="go">▶ 게임 시작 (4분)</button><button data-a="end">🏁 끝내기</button><button data-a="reset">🔄 지우기</button><button data-a="bots">🤖 연습</button></div>' +
      '</div>' +
    '</div>';

  const q = s => box.querySelector(s);
  const arena = q('.arena'), podium = q('.podium'), fieldEl = q('.field');
  let ref = null, players = {}, pos = {}, state = {}, off = 0, botTimer = null, seenFeed = 0;
  const now = () => Date.now() + off;
  const slide = box.closest('.slide');

  /* ================= 3D 경기장 ================= */
  const V = window.THREE ? build3D() : null;

  function build3D() {
    const T = THREE;
    const R3 = new T.WebGLRenderer({ antialias: true });
    R3.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    fieldEl.appendChild(R3.domElement);
    const scene = new T.Scene(), PAPER = new T.Color('#f4ead3');
    scene.background = PAPER; scene.fog = new T.Fog(PAPER, 1800, 4200);
    const camera = new T.PerspectiveCamera(40, 1, 10, 9000);
    scene.add(new T.HemisphereLight(0xfff6e6, 0x9c8a66, .62));
    const sun = new T.DirectionalLight(0xffffff, .55); sun.position.set(-300, 600, 250); scene.add(sun);
    let W = 0, H = 0;
    function resize() { const w = fieldEl.clientWidth, h = fieldEl.clientHeight; if (!w || !h || (w === W && h === H)) return; W = w; H = h; R3.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }

    const gm = new T.DataTexture(new Uint8Array([110, 110, 110, 255, 190, 190, 190, 255, 255, 255, 255, 255]), 3, 1);
    gm.minFilter = gm.magFilter = T.NearestFilter; gm.needsUpdate = true;
    const INK = 0x2b2622, outlineMat = new T.MeshBasicMaterial({ color: INK, side: T.BackSide });
    const toonMat = c => new T.MeshToonMaterial({ color: c, gradientMap: gm });
    function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.minFilter = T.LinearFilter; t.generateMipmaps = false; return t; }
    function toonPart(geo, color, outline) { const g = new T.Group(); g.add(new T.Mesh(geo, toonMat(color))); if (outline !== false) { const o = new T.Mesh(geo, outlineMat); o.scale.setScalar(outline || 1.09); g.add(o); } return g; }
    const M4 = new T.Matrix4(), Q4 = new T.Quaternion(), V3 = new T.Vector3(), S3 = new T.Vector3(), C3 = new T.Color(), UP = new T.Vector3(0, 1, 0);
    function IM(geo, mat, n) { const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.setColorAt(0, new T.Color(0xffffff)); m.count = 0; scene.add(m); return m; }

    // 바닥
    const tile = canvasTex(256, 256, (t) => {
      t.fillStyle = '#f6eedb'; t.fillRect(0, 0, 256, 256);
      const rr = (a, b) => a + Math.random() * (b - a); t.lineCap = 'round';
      for (let i = 0; i < 30; i++) { t.strokeStyle = ['#9ccc65', '#81c784', '#aed581'][i % 3]; t.lineWidth = 2.5; const x = rr(0, 256), y = rr(0, 256); t.beginPath(); t.moveTo(x, y); t.lineTo(x - 3, y - 8); t.moveTo(x + 3, y); t.lineTo(x + 4, y - 9); t.moveTo(x + 6, y); t.lineTo(x + 10, y - 7); t.stroke(); }
      for (let i = 0; i < 7; i++) { t.fillStyle = ['#ffcc33', '#ff8fa8', '#90caf9'][i % 3]; t.beginPath(); t.arc(rr(10, 246), rr(10, 246), 3.5, 0, 7); t.fill(); }
    });
    tile.wrapS = tile.wrapT = T.RepeatWrapping; tile.repeat.set(30, 30); tile.generateMipmaps = true; tile.minFilter = T.LinearMipmapLinearFilter; tile.anisotropy = 8;
    const ground = new T.Mesh(new T.PlaneGeometry(7680, 7680), new T.MeshBasicMaterial({ map: tile, color: 0xece3cc }));
    ground.rotation.x = -Math.PI / 2; scene.add(ground);
    const outside = new T.Mesh(new T.RingGeometry(ARENA, ARENA * 4, 96), new T.MeshBasicMaterial({ color: 0x9c8a66, transparent: true, opacity: .22, depthWrite: false }));
    outside.rotation.x = -Math.PI / 2; outside.position.y = .4; scene.add(outside);

    // 울타리 + 소품
    function propSet(geo, items) {
      const n = items.length, im = IM(geo, toonMat(0xffffff), n), ol = IM(geo, outlineMat, n);
      items.forEach((p, i) => {
        V3.set(p.x, 0, p.z); Q4.setFromEuler(new T.Euler(p.rx || 0, p.ry || 0, 0)); const s = p.s || 1; S3.set(s, s, s); M4.compose(V3, Q4, S3); im.setMatrixAt(i, M4);
        S3.multiplyScalar(1.07); M4.compose(V3, Q4, S3); ol.setMatrixAt(i, M4); im.setColorAt(i, C3.set(p.c));
      });
      im.count = ol.count = n; im.instanceMatrix.needsUpdate = ol.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
    }
    const fcol = [0xe8453c, 0xffcc33, 0x2f7de1, 0x34a853, 0x8b5cf6, 0xff6fa8], FN = 120, fence = [], fenceTip = [];
    for (let i = 0; i < FN; i++) { const a = i / FN * 6.283, x = Math.cos(a) * ARENA, z = Math.sin(a) * ARENA; fence.push({ x, z, c: fcol[i % 6] }); fenceTip.push({ x, z, c: new T.Color(fcol[i % 6]).offsetHSL(0, 0, -.15).getHex() }); }
    const pg = new T.CylinderGeometry(6, 6, 34, 8); pg.translate(0, 17, 0); const tg = new T.ConeGeometry(6, 12, 8); tg.translate(0, 40, 0);
    propSet(pg, fence); propSet(tg, fenceTip);
    const rnd = (a, b) => a + Math.random() * (b - a);
    const inRing = (r0, r1) => { const a = Math.random() * 6.283, r = rnd(r0, r1); return { x: Math.cos(a) * r, z: Math.sin(a) * r }; };
    const greens = [0x7cb342, 0x9ccc65, 0x66bb6a, 0x8bc34a];
    const trees = []; for (let i = 0; i < 40; i++) trees.push(Object.assign(i < 12 ? inRing(300, 930) : inRing(1080, 2400), { s: rnd(.9, 1.5) }));
    const trunk = new T.CylinderGeometry(4, 6, 26, 8); trunk.translate(0, 13, 0); const crown = new T.ConeGeometry(22, 52, 9); crown.translate(0, 50, 0);
    propSet(trunk, trees.map(t => Object.assign({}, t, { c: 0x8d6e4b }))); propSet(crown, trees.map((t, i) => Object.assign({}, t, { c: greens[i % 4] })));
    const bush = new T.IcosahedronGeometry(16, 1); bush.translate(0, 9, 0);
    propSet(bush, Array.from({ length: 50 }, (_, i) => Object.assign(i < 16 ? inRing(250, 950) : inRing(1050, 2400), { s: rnd(.7, 1.3), c: greens[(i + 1) % 4] })));
    const cray = new T.CylinderGeometry(9, 9, 80, 10); cray.translate(0, 40, 0); const crayTip = new T.ConeGeometry(9, 22, 10); crayTip.translate(0, 91, 0);
    const crs = Array.from({ length: 10 }, (_, i) => Object.assign(i < 4 ? inRing(350, 900) : inRing(1100, 2000), { s: rnd(1, 1.6), rx: rnd(-.35, .35), ry: rnd(0, 6), col: fcol[i % 6] }));
    propSet(cray, crs.map(c => Object.assign({}, c, { c: c.col }))); propSet(crayTip, crs.map(c => Object.assign({}, c, { c: new T.Color(c.col).offsetHSL(0, 0, -.12).getHex() })));

    // 그림자
    const shadowTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 4, 32, 32, 31); r.addColorStop(0, 'rgba(70,50,30,.42)'); r.addColorStop(1, 'rgba(70,50,30,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
    const flatGeo = new T.PlaneGeometry(1, 1); flatGeo.rotateX(-Math.PI / 2);
    const shadowMat = new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
    const MAXE = 800, shadowIM = IM(flatGeo, shadowMat, MAXE); shadowIM.renderOrder = 1;

    // 글자
    const matCache = {};
    function pillMat(text, col) {
      const key = 'p' + text + col; if (matCache[key]) return matCache[key];
      const fs = 56, m = document.createElement('canvas').getContext('2d'); m.font = fs + 'px Jua'; const w = Math.ceil(m.measureText(text).width + 56), h = 86;
      const mat = new T.SpriteMaterial({ map: canvasTex(w, h, g => { g.fillStyle = col; g.strokeStyle = '#2b2622'; g.lineWidth = 7; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 36); g.fill(); g.stroke(); g.font = fs + 'px Jua'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = '#2b2622'; g.strokeText(text, w / 2, h / 2 + 3); g.fillStyle = '#fff'; g.fillText(text, w / 2, h / 2 + 3); }), depthWrite: false, depthTest: false });
      mat.userData.aspect = w / h; return matCache[key] = mat;
    }
    function textMat(t, col) {
      const key = 't' + t + col; if (matCache[key]) return matCache[key];
      const fs = 64, m = document.createElement('canvas').getContext('2d'); m.font = fs + 'px Jua'; const w = Math.ceil(m.measureText(t).width + 30), h = 90;
      const mat = new T.SpriteMaterial({ map: canvasTex(w, h, g => { g.font = fs + 'px Jua'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.strokeText(t, w / 2, h / 2 + 4); g.fillStyle = col; g.fillText(t, w / 2, h / 2 + 4); }), depthWrite: false, depthTest: false });
      mat.userData.aspect = w / h; return matCache[key] = mat;
    }
    function emojiMat(e) { return matCache['e' + e] || (matCache['e' + e] = new T.SpriteMaterial({ map: canvasTex(96, 96, g => { g.font = '76px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 48, 54); }), depthWrite: false })); }

    // 크리
    const FACE = canvasTex(128, 96, (g) => {
      g.fillStyle = '#2b2622'; g.beginPath(); g.ellipse(38, 42, 9, 12, 0, 0, 7); g.ellipse(90, 42, 9, 12, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(41, 37, 3.5, 0, 7); g.arc(93, 37, 3.5, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,120,150,.75)'; g.beginPath(); g.ellipse(18, 64, 11, 7, 0, 0, 7); g.ellipse(110, 64, 11, 7, 0, 0, 7); g.fill();
      g.strokeStyle = '#2b2622'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(52, 64); g.quadraticCurveTo(64, 78, 76, 64); g.stroke();
    });
    const legGeo = new T.CylinderGeometry(3.6, 3.6, 12, 8); legGeo.translate(0, -6, 0);
    const bodyGeo = new T.CylinderGeometry(15, 15, 46, 18), bandGeo = new T.CylinderGeometry(15.4, 15.4, 22, 18), collarGeo = new T.CylinderGeometry(11, 15, 7, 18), tipGeo = new T.ConeGeometry(11, 22, 18), penPartGeo = new T.CylinderGeometry(2.6, 2.6, 22, 8), faceGeo = new T.PlaneGeometry(26, 19.5);
    function buildKri(color) {
      const root = new T.Group(), body = new T.Group(); root.add(body);
      const darker = new T.Color(color).offsetHSL(0, 0, -.12).getHex();
      const legL = toonPart(legGeo, INK, 1.0), legR = toonPart(legGeo, INK, 1.0);
      legL.position.set(-7, 12, 0); legR.position.set(7, 12, 0); root.add(legL, legR);
      const b = toonPart(bodyGeo, color); b.position.y = 34; body.add(b);
      const band = toonPart(bandGeo, 0xffffff, false); band.position.y = 34; body.add(band);
      const collar = toonPart(collarGeo, darker); collar.position.y = 60; body.add(collar);
      const tip = toonPart(tipGeo, color); tip.position.y = 74; body.add(tip);
      const face = new T.Mesh(faceGeo, new T.MeshBasicMaterial({ map: FACE, transparent: true })); face.position.set(0, 34, 15.6); body.add(face);
      const pen = toonPart(penPartGeo, 0xffcc33); pen.position.set(20, 36, 4); pen.rotation.z = -.6; body.add(pen);
      root.scale.setScalar(1.35);
      return { root, body, legL, legR };
    }

    // 악플 몬스터 (모두 한 번에)
    const blobGeo = new T.SphereGeometry(1, 14, 10);
    const blobIM = IM(blobGeo, toonMat(0xffffff), MAXE), blobOL = IM(blobGeo, outlineMat, MAXE);
    const eyesTex = canvasTex(128, 64, g => {
      g.fillStyle = '#fff'; g.strokeStyle = '#2b2622'; g.lineWidth = 5;
      g.beginPath(); g.ellipse(36, 38, 18, 16, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(92, 38, 18, 16, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#2b2622'; g.beginPath(); g.arc(40, 42, 7, 0, 7); g.arc(88, 42, 7, 0, 7); g.fill();
      g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(14, 12); g.lineTo(52, 24); g.moveTo(114, 12); g.lineTo(76, 24); g.stroke();
    });
    const eyesIM = IM(new T.PlaneGeometry(1, .5), new T.MeshBasicMaterial({ map: eyesTex, transparent: true }), MAXE);
    const EKIND = { t: { r: 16, col: '#4b3f5c' }, p: { r: 16, col: '#d63f86' }, b: { r: 28, col: '#5b2333' }, B: { r: 46, col: '#2b2235' } };

    // 펜
    const penGeo = new T.CylinderGeometry(3, 3, 20, 8); penGeo.rotateZ(Math.PI / 2);
    const MAXB = 300, penIM = IM(penGeo, toonMat(0xffffff), MAXB), penOL = IM(penGeo, outlineMat, MAXB);

    // 파티클
    const NP = 900, pPos = new Float32Array(NP * 3), pCol = new Float32Array(NP * 3);
    const pGeo = new T.BufferGeometry(); pGeo.setAttribute('position', new T.BufferAttribute(pPos, 3)); pGeo.setAttribute('color', new T.BufferAttribute(pCol, 3));
    const dotTex = canvasTex(32, 32, g => { g.fillStyle = '#fff'; g.beginPath(); g.arc(16, 16, 14, 0, 7); g.fill(); });
    const pts = new T.Points(pGeo, new T.PointsMaterial({ size: 11, vertexColors: true, map: dotTex, transparent: true, alphaTest: .4, depthWrite: false })); pts.frustumCulled = false; scene.add(pts);
    const FX = [], PCOL = {};
    function burst(x, y, col, n, sp) { const c = PCOL[col] || (PCOL[col] = new T.Color(col)); for (let i = 0; i < n; i++) { if (FX.length >= NP) FX.shift(); const a = Math.random() * 6.28, s = rnd(60, sp || 230); FX.push({ x, y, z: rnd(8, 24), vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: rnd(120, 300), life: rnd(.4, .8), c }); } }
    const TX = [];
    function floatText(x, y, t, col, size) { const sp = new T.Sprite(textMat(t, col).clone()); sp.center.set(.5, 0); sp.renderOrder = 12; const h = size || 30; sp.scale.set(h * sp.material.userData.aspect, h, 1); scene.add(sp); TX.push({ x, y, sp, life: 1.4, h: 170 }); }
    const RINGS = [];
    function shockRing(x, y, col) { const m = new T.Mesh(new T.RingGeometry(.9, 1, 64), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .8, depthWrite: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(x, 3, y); scene.add(m); RINGS.push({ m, t: 0 }); }

    // 학생별 크리
    const K = {};
    function kriOf(id, p) {
      let k = K[id];
      const color = p.color || COLORS[Object.keys(K).length % COLORS.length];
      if (k && k.color !== color) { scene.remove(k.g); delete K[id]; k = null; }
      if (!k) {
        const kr = buildKri(color), g = new T.Group(); g.add(kr.root);
        const tag = new T.Sprite(pillMat(' ', color)); tag.center.set(.5, 0); tag.renderOrder = 9; g.add(tag);
        const crown = new T.Sprite(emojiMat('👑')); crown.center.set(.5, 0); crown.visible = false; crown.renderOrder = 9; g.add(crown);
        const hpBg = new T.Sprite(new T.SpriteMaterial({ color: 0xffffff, depthTest: false })), hpFg = new T.Sprite(new T.SpriteMaterial({ color: 0x34a853, depthTest: false }));
        [hpBg, hpFg].forEach(s => { s.center.set(0, .5); s.renderOrder = 9; g.add(s); });
        const aura = new T.Mesh(new T.RingGeometry(.94, 1, 64), new T.MeshBasicMaterial({ color: 0x34a853, transparent: true, opacity: .55, depthWrite: false }));
        const auraF = new T.Mesh(new T.CircleGeometry(1, 48), new T.MeshBasicMaterial({ color: 0x34a853, transparent: true, opacity: .13, depthWrite: false }));
        [aura, auraF].forEach(m => { m.rotation.x = -Math.PI / 2; m.position.y = 1; m.visible = false; g.add(m); });
        const orb = []; for (let i = 0; i < 9; i++) { const s = new T.Sprite(emojiMat('🛡️')); s.center.set(.5, 0); s.visible = false; g.add(s); orb.push(s); }
        const sh = new T.Mesh(flatGeo, shadowMat); sh.scale.set(62, 1, 62); g.userData.sh = sh; sh.position.y = .5; sh.renderOrder = 1; g.add(sh);
        scene.add(g);
        k = K[id] = { g, kr, tag, crown, hpBg, hpFg, aura, auraF, orb, color, x: 0, y: 0, born: true, face: 1, en: [], eRaw: null, penT: Math.random(), lv: p.lv || 1, kills: p.kills || 0, tagKey: '' };
      }
      return k;
    }
    function dropKri(id) { if (K[id]) { scene.remove(K[id].g); delete K[id]; } }

    const cam = { x: 0, y: 0, d: 2100 };
    let last = performance.now(), tAll = 0;
    const PENS = [];

    function frame() {
      requestAnimationFrame(frame);
      const nowT = performance.now(), dt = Math.min(.05, (nowT - last) / 1000); last = nowT;
      if (slide && !slide.classList.contains('active')) return;
      resize(); if (!W) return;
      tAll += dt;
      const playing = state.status === 'play';
      const ids = Object.keys(players).filter(id => players[id] && players[id].name).sort((a, b) => (players[a].t || 0) - (players[b].t || 0));
      Object.keys(K).forEach(id => { if (ids.indexOf(id) < 0) dropKri(id); });
      const sorted = ids.slice().sort((a, b) => (players[b].score || 0) - (players[a].score || 0));

      const Z = Math.max(1, Math.min(2.3, cam.d / 1300)), ZE = Math.pow(Z, .75);
      let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9, ne = 0, nb = 0;
      ids.forEach((id, idx) => {
        const p = players[id], k = kriOf(id, p), ps = pos[id];
        let tx, ty;
        if (ps && playing) { tx = ps.x; ty = ps.y; }
        else { const a = idx / Math.max(1, ids.length) * 6.283, r = 80 + ids.length * 13; tx = Math.cos(a) * r; ty = Math.sin(a) * r; }
        if (k.born) { k.x = tx; k.y = ty; k.born = false; burst(tx, ty, k.color, 20); }
        const dx = tx - k.x, dy = ty - k.y, dd = Math.hypot(dx, dy);
        if (dd > 700) { k.x = tx; k.y = ty; } else { const f = Math.min(1, dt * 4.5); k.x += dx * f; k.y += dy * f; }
        const moving = playing && ps ? (ps.m || dd > 8) : dd > 6;
        if (Math.abs(dx) > 2) k.face = dx > 0 ? 1 : -1;
        const down = playing && ((ps && ps.d) || p.hp === 0);
        k.g.position.set(k.x, 0, k.y); k.kr.root.scale.setScalar(1.35 * Z); k.g.userData.sh.scale.set(62 * Z, 1, 62 * Z);
        k.kr.body.position.y = moving && !down ? Math.abs(Math.sin(tAll * 14 + idx)) * 5 : Math.sin(tAll * 3 + idx) * 1.2;
        k.kr.body.rotation.z = down ? 1.4 : -k.face * (moving ? .14 : .04);
        k.kr.body.rotation.y = k.face * .35;
        k.kr.legL.rotation.x = moving && !down ? Math.sin(tAll * 14 + idx) * .7 : 0; k.kr.legR.rotation.x = -k.kr.legL.rotation.x;
        // 이름표 · 체력 · 순위
        const rank = sorted.indexOf(id);
        const label = (down ? '😵 ' : '') + p.name + ' · Lv' + (p.lv || 1);
        if (k.tagKey !== label) { k.tag.material = pillMat(label, k.color); k.tagKey = label; }
        k.tag.scale.set(30 * Z * k.tag.material.userData.aspect, 30 * Z, 1); k.tag.position.set(0, 134 * Z, 0);
        k.crown.visible = rank >= 0 && rank < 3 && (p.score || 0) > 0;
        if (k.crown.visible) { k.crown.material = emojiMat(['👑', '🥈', '🥉'][rank]); k.crown.scale.set(44 * Z, 44 * Z, 1); k.crown.position.set(0, 168 * Z, 0); }
        const hp = Math.max(0, Math.min(100, p.hp === undefined ? 100 : p.hp)) / 100;
        k.hpBg.visible = k.hpFg.visible = playing;
        k.hpBg.scale.set(62 * Z, 8 * Z, 1); k.hpBg.position.set(-31 * Z, 125 * Z, 0);
        k.hpFg.scale.set(Math.max(.01, 62 * Z * hp), 8 * Z, 1); k.hpFg.position.set(-31 * Z, 125 * Z, 0); k.hpFg.material.color.set(hp > .5 ? 0x34a853 : hp > .25 ? 0xffb300 : 0xe8453c);
        // 능력
        const sk = (ps && ps.s) || [0, 0, 0];
        const ns = playing && sk[0] ? sk[0] + 1 : 0, nai = playing ? sk[1] || 0 : 0;
        let o = 0;
        for (let i = 0; i < ns && o < 9; i++) { const a = tAll * 3.2 + i * 6.28 / ns, s = k.orb[o++]; s.material = emojiMat('🛡️'); s.scale.set(34 * Z, 34 * Z, 1); s.position.set(Math.cos(a) * 72 * Z, 14, Math.sin(a) * 72 * Z); s.visible = true; }
        for (let i = 0; i < nai && o < 9; i++) { const a = tAll * 1.2 + i * 6.28 / nai, s = k.orb[o++]; s.material = emojiMat('🤖'); s.scale.set(40 * Z, 40 * Z, 1); s.position.set(Math.cos(a) * 78 * Z, (50 + Math.sin(tAll * 4 + i) * 6) * Z, Math.sin(a) * 78 * Z); s.visible = true; }
        for (; o < 9; o++) k.orb[o].visible = false;
        const au = playing && sk[2] ? (60 + sk[2] * 16) * Z : 0;
        k.aura.visible = k.auraF.visible = !!au;
        if (au) { k.aura.scale.set(au, au, 1); k.auraF.scale.set(au, au, 1); k.aura.rotation.z = tAll; k.aura.material.opacity = .4 + Math.sin(tAll * 6) * .15; }
        // 레벨업 · 처치 효과
        if ((p.lv || 1) > k.lv && playing) { floatText(k.x, k.y, 'LEVEL UP!', '#2f7de1', 34); burst(k.x, k.y, '#ffcc33', 26); }
        k.lv = p.lv || 1;
        const kd = (p.kills || 0) - k.kills; k.kills = p.kills || 0;
        if (kd > 0 && playing) { for (let i = 0; i < Math.min(3, kd); i++) { const e = k.en[Math.random() * k.en.length | 0]; if (e) burst(e.x, e.y, e.col, 10); } }
        // 주변 악플 몬스터
        if (playing && ps && ps.e !== k.eRaw) {
          k.eRaw = ps.e;
          k.en = (ps.e || '').split(';').filter(Boolean).map(s => { const a = s.split(','), kk = EKIND[a[2]] || EKIND.t; return { x: +a[0], y: +a[1], r: kk.r, col: kk.col, bob: Math.random() * 6 }; });
        }
        if (!playing) { k.en = []; k.eRaw = null; }
        for (const e of k.en) {
          const ex = k.x - e.x, ey = k.y - e.y, ed = Math.hypot(ex, ey) || 1;
          if (ed > e.r * ZE + 24 * Z) { e.x += ex / ed * 55 * dt; e.y += ey / ed * 55 * dt; }
          if (ne >= MAXE) continue;
          const hop = Math.abs(Math.sin(tAll * 7 + e.bob)) * 8 * ZE, r = e.r * ZE;
          V3.set(e.x, r + hop, e.y); S3.set(r, r, r); Q4.identity(); M4.compose(V3, Q4, S3);
          blobIM.setMatrixAt(ne, M4); blobIM.setColorAt(ne, C3.set(e.col)); S3.multiplyScalar(1.1); M4.compose(V3, Q4, S3); blobOL.setMatrixAt(ne, M4);
          V3.set(e.x, r + hop + Math.sin(.6) * r * 1.04, e.y + Math.cos(.6) * r * 1.04); S3.set(r * 1.45, r * 1.45, 1); M4.compose(V3, camera.quaternion, S3); eyesIM.setMatrixAt(ne, M4);
          V3.set(e.x, .6, e.y); S3.set(r * 2.6, 1, r * 2.6); Q4.identity(); M4.compose(V3, Q4, S3); shadowIM.setMatrixAt(ne, M4);
          ne++;
        }
        // 펜 던지기
        if (playing && !down && k.en.length) {
          k.penT -= dt;
          if (k.penT <= 0) {
            k.penT = .32; let best = null, bd = 1e12;
            for (const e of k.en) { const d = (e.x - k.x) ** 2 + (e.y - k.y) ** 2; if (d < bd) { bd = d; best = e; } }
            if (best && bd < 480 * 480 && PENS.length < MAXB) { const d = Math.sqrt(bd) || 1; PENS.push({ x: k.x, y: k.y, vx: (best.x - k.x) / d * 640, vy: (best.y - k.y) / d * 640, life: d / 640, col: k.color, tc: best.col }); }
          }
        }
        minx = Math.min(minx, k.x); maxx = Math.max(maxx, k.x); miny = Math.min(miny, k.y); maxy = Math.max(maxy, k.y);
      });
      blobIM.count = blobOL.count = eyesIM.count = shadowIM.count = ne;
      [blobIM, blobOL, eyesIM, shadowIM].forEach(m => m.instanceMatrix.needsUpdate = true); if (blobIM.instanceColor) blobIM.instanceColor.needsUpdate = true;

      for (let i = PENS.length - 1; i >= 0; i--) {
        const b = PENS[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
        if (b.life <= 0) { burst(b.x, b.y, b.tc, 4, 120); PENS.splice(i, 1); continue; }
        if (nb < MAXB) { V3.set(b.x, 34, b.y); Q4.setFromAxisAngle(UP, -Math.atan2(b.vy, b.vx)); S3.set(1.3 * ZE, 1.3 * ZE, 1.3 * ZE); M4.compose(V3, Q4, S3); penIM.setMatrixAt(nb, M4); penIM.setColorAt(nb, PCOL[b.col] || (PCOL[b.col] = new T.Color(b.col))); S3.set(1.45 * ZE, 1.6 * ZE, 1.6 * ZE); M4.compose(V3, Q4, S3); penOL.setMatrixAt(nb, M4); nb++; }
      }
      penIM.count = penOL.count = nb; penIM.instanceMatrix.needsUpdate = penOL.instanceMatrix.needsUpdate = true; if (penIM.instanceColor) penIM.instanceColor.needsUpdate = true;

      for (let i = FX.length - 1; i >= 0; i--) { const f = FX[i]; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.vz -= 600 * dt; if (f.z < 0) { f.z = 0; f.vz *= -.4; f.vx *= .7; f.vy *= .7; } f.life -= dt; if (f.life <= 0) FX.splice(i, 1); }
      for (let i = 0; i < NP; i++) { const f = FX[i]; if (f) { pPos[i * 3] = f.x; pPos[i * 3 + 1] = f.z; pPos[i * 3 + 2] = f.y; const kk = Math.min(1, f.life * 2); pCol[i * 3] = f.c.r * kk + (1 - kk); pCol[i * 3 + 1] = f.c.g * kk + (1 - kk); pCol[i * 3 + 2] = f.c.b * kk + (1 - kk); } else pPos[i * 3 + 1] = -9999; }
      pGeo.attributes.position.needsUpdate = true; pGeo.attributes.color.needsUpdate = true;
      for (let i = TX.length - 1; i >= 0; i--) { const x = TX[i]; x.life -= dt; if (x.life <= 0) { scene.remove(x.sp); TX.splice(i, 1); continue; } x.sp.position.set(x.x, x.h + (1.4 - x.life) * 50, x.y); x.sp.material.opacity = Math.min(1, x.life * 2); }
      for (let i = RINGS.length - 1; i >= 0; i--) { const r = RINGS[i]; r.t += dt; const s = 40 + r.t * 900; r.m.scale.set(s, s, 1); r.m.material.opacity = Math.max(0, .8 - r.t * .8); if (r.t > 1) { scene.remove(r.m); RINGS.splice(i, 1); } }

      // 카메라: 모든 크리가 들어오게
      let tx = 0, ty = 0, ext = 520;
      if (maxx > -1e9) { tx = (minx + maxx) / 2; ty = (miny + maxy) / 2; ext = Math.max(460, (maxx - minx) / 2 + 200, ((maxy - miny) / 2 + 220) * camera.aspect * .8); }
      const half = Math.tan(camera.fov / 2 * Math.PI / 180) * camera.aspect;
      const td = Math.min(3600, ext / half * 1.05);
      const f = Math.min(1, dt * 1.6); cam.x += (tx - cam.x) * f; cam.y += (ty - cam.y) * f; cam.d += (td - cam.d) * f;
      const EL = 47 * Math.PI / 180;
      camera.position.set(cam.x, Math.sin(EL) * cam.d, cam.y + Math.cos(EL) * cam.d);
      camera.lookAt(cam.x, 0, cam.y - cam.d * .04);
      R3.render(scene, camera);
    }
    requestAnimationFrame(frame);

    const findK = nm => { const id = Object.keys(players).find(i => players[i] && players[i].name === nm); return id && K[id]; };
    return {
      ult(nm) { const k = findK(nm); if (!k) return; shockRing(k.x, k.y, 0xffcc33); burst(k.x, k.y, '#ffcc33', 50, 380); floatText(k.x, k.y, '🚨 신고 완료!', '#e8453c', 40); k.en.forEach(e => burst(e.x, e.y, e.col, 8)); k.en = []; },
      boss(nm) { const k = findK(nm); if (!k) return; shockRing(k.x, k.y, 0x8b5cf6); burst(k.x, k.y, '#8b5cf6', 60, 420); floatText(k.x, k.y, '👑 대마왕 처치!', '#8b5cf6', 44); },
      down(nm) { const k = findK(nm); if (k) floatText(k.x, k.y, '😵 으악!', '#4a433c', 30); }
    };
  }

  /* ================= 화면 글자 ================= */
  function render() {
    const ids = Object.keys(players).filter(id => players[id] && players[id].name);
    q('.empty').style.display = ids.length ? 'none' : '';
    const sorted = ids.slice().sort((a, b) => (players[b].score || 0) - (players[a].score || 0));
    q('.top3 ol').innerHTML = sorted.filter(id => (players[id].score || 0) > 0).slice(0, 3).map((id, i) => '<li><span>' + ['👑', '🥈', '🥉'][i] + '</span><span class="n" style="color:' + esc(players[id].color || '#2b2622') + '">' + esc(players[id].name) + '</span><span class="p">' + fmt(players[id].score) + '</span></li>').join('');
    q('.fin').textContent = ids.length ? '참가 ' + ids.length + '명' : '';
    const go = q('[data-a=go]');
    go.textContent = state.status === 'play' ? '⏱ 게임 중…' : state.status === 'end' ? '▶ 한 판 더 (4분)' : '▶ 게임 시작 (4분)';
    go.classList.toggle('stop', state.status === 'play');
    if (state.status === 'end') showPodium(sorted); else podium.classList.remove('on');
  }

  function tick() {
    const tm = q('.tm'), st = q('.st');
    if (state.status === 'play' && state.endAt) {
      const left = Math.max(0, state.endAt - now()), s = Math.ceil(left / 1000);
      tm.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
      tm.classList.toggle('hurry', s <= 30);
      st.innerHTML = s <= 30 ? '<b>마지막 30초! 끝까지 버텨요!</b>' : s <= 70 ? '😈 <b>악플 대마왕</b> 등장! 힘을 모아요!' : '악플을 물리치고 <b>💡배운 것</b>을 모아요!';
      if (left <= 0 && ref) ref.child('state').update({ status: 'end' });
    } else {
      tm.classList.remove('hurry');
      tm.textContent = state.status === 'end' ? '끝!' : '4:00';
      st.innerHTML = state.status === 'end' ? '<b>시상식!</b>' : '📱 QR 찍고 입장! <b>시작 버튼을 누르면 출발</b>';
    }
  }

  function showPodium(sorted) {
    if (podium.classList.contains('on')) return;
    const top = sorted.slice(0, 3).map(id => ({ p: players[id], c: players[id].color || '#8b5cf6' }));
    const col = (t, k) => t ? '<div class="pc p' + k + '">' + ava(t.c) + '<div class="who">' + esc(t.p.name) + '</div><div class="sc">⭐ ' + fmt(t.p.score) + '점 · Lv' + (t.p.lv || 1) + '</div><div class="blk">' + k + '</div></div>' : '<div class="pc p' + k + '" style="visibility:hidden"><div class="blk">' + k + '</div></div>';
    podium.querySelector('.s3').innerHTML = col(top[1], 2) + col(top[0], 1) + col(top[2], 3);
    podium.querySelector('.rain').innerHTML = Array.from({ length: 26 }, (_, i) => '<i style="left:' + (i * 3.9) + '%;animation-delay:' + (Math.random() * 3).toFixed(2) + 's">' + ['💡', '⭐', '✨', '✍️'][i % 4] + '</i>').join('');
    podium.classList.add('on');
  }

  function onFeed(f) {
    if (!f || !f.t || f.t < seenFeed) return;
    const a = '<b>' + esc(f.a) + '</b>';
    const line = f.kind === 'boss' ? '👑 ' + a + ' 악플 대마왕을 물리쳤다!'
      : f.kind === 'ult' ? '🚨 ' + a + ' ' + esc(f.txt)
      : f.kind === 'down' ? '😵 ' + a + ' 쓰러졌다가 다시 일어남!'
      : f.kind === 'kill' ? '🔥 ' + a + ' ' + esc(f.txt)
      : '⭐ ' + a + ' ' + esc(f.txt);
    const li = document.createElement('li'); li.className = f.kind; li.innerHTML = line;
    const ul = q('.news ul'); ul.prepend(li); while (ul.children.length > 9) ul.lastChild.remove();
    if (V) { if (f.kind === 'ult') V.ult(f.a); if (f.kind === 'boss') V.boss(f.a); if (f.kind === 'down') V.down(f.a); }
    if (f.kind === 'boss' || f.kind === 'ult' || f.kind === 'kill') {
      arena.querySelectorAll('.big').forEach(x => x.remove());
      const d = document.createElement('div'); d.className = 'big ' + f.kind;
      d.innerHTML = f.kind === 'boss' ? '👑 ' + esc(f.a) + '<small>악플 대마왕 신고 완료!!</small>'
        : f.kind === 'ult' ? '🚨 ' + esc(f.a) + '<small>' + esc(f.txt) + '</small>'
        : '🔥 ' + esc(f.a) + '<small>' + esc(f.txt) + '</small>';
      arena.appendChild(d); setTimeout(() => d.remove(), 2200);
    }
  }

  /* 연습용 가짜 학생: 경기장 안을 돌아다니며 싸워요 */
  const BOTN = ['필기덕후', '라면연구소', '줄넘기왕', '그림한장', '책벌레', '고양이집사', '문구탐험대', '하루한컷'];
  const TS = () => firebase.database.ServerValue.TIMESTAMP;
  const SKN = ['✍️ 내 말로 펜', '🛡️ 개인정보 방패', '🤖 AI 편집자 친구', '💬 공감 오라', '🔍 검색 자석', '⚡ 빠른 손'];
  const bot = {};
  function addBots() {
    BOTN.forEach((n, i) => {
      const a = Math.random() * 6.28, r = 120 + Math.random() * 420;
      bot['bot' + i] = { x: Math.cos(a) * r, y: Math.sin(a) * r, h: Math.random() * 6.28, s: [0, 0, 0], tick: 0 };
      ref.child('players/bot' + i).set({ name: n, score: 0, lv: 1, kills: 0, hp: 100, bot: 1, color: COLORS[(i + 3) % COLORS.length], t: now() + i });
    });
    clearInterval(botTimer);
    botTimer = setInterval(() => {
      if (state.status !== 'play') return;
      Object.keys(bot).forEach(id => {
        const b = bot[id], p = players[id]; if (!p) return;
        b.h += (Math.random() - .5) * 1.2; b.x += Math.cos(b.h) * 70; b.y += Math.sin(b.h) * 70;
        const r = Math.hypot(b.x, b.y); if (r > ARENA - 120) { b.h += Math.PI; b.x *= (ARENA - 120) / r; b.y *= (ARENA - 120) / r; }
        const n = 4 + (Math.random() * 9 | 0), es = [];
        for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, d = 90 + Math.random() * 280; es.push(Math.round(b.x + Math.cos(a) * d) + ',' + Math.round(b.y + Math.sin(a) * d) + ',' + (Math.random() < .2 ? 'p' : Math.random() < .08 ? 'b' : 't')); }
        ref.child('pos/' + id).set({ x: Math.round(b.x), y: Math.round(b.y), f: 1, m: 1, d: 0, s: b.s, e: es.join(';') });
        if (++b.tick % 2) return;
        if (Math.random() < .3) return;
        const k = 2 + (Math.random() * 6 | 0), lvUp = Math.random() < .14, lv = (p.lv || 1) + (lvUp ? 1 : 0);
        if (lvUp) b.s[Math.random() * 3 | 0]++;
        const upd = { kills: (p.kills || 0) + k, score: (p.score || 0) + k * 12 + (lvUp ? 100 : 0), lv, hp: Math.max(0, Math.min(100, (p.hp || 100) + (Math.random() < .5 ? -12 : 8))) };
        if (upd.hp === 0) { upd.hp = 100; upd.score = Math.floor(upd.score * .85); ref.child('feed').push({ kind: 'down', a: p.name, t: TS() }); }
        ref.child('players/' + id).update(upd);
        if (lvUp && lv % 3 === 0) ref.child('feed').push({ kind: 'lv', a: p.name, txt: 'Lv' + lv + ' ' + SKN[Math.random() * SKN.length | 0], t: TS() });
        if (Math.random() < .03) ref.child('feed').push({ kind: 'ult', a: p.name, txt: '악플 ' + (8 + (Math.random() * 20 | 0)) + '개 한 번에 신고!', t: TS() });
      });
    }, 500);
  }

  function act(a) {
    if (!ref) { const t = document.getElementById('toast'); if (t) { t.textContent = '실시간 연결이 안 되어 있어요'; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2000); } return; }
    if (a === 'go') {
      if (state.status === 'play') return;
      if (state.status === 'end') Object.keys(players).forEach(id => ref.child('players/' + id).update({ score: 0, lv: 1, kills: 0, hp: 100, done: null }));
      Object.keys(bot).forEach(id => bot[id].s = [0, 0, 0]);
      ref.child('feed').remove(); ref.child('pos').remove(); q('.news ul').innerHTML = ''; seenFeed = now() - 1000;
      ref.child('state').set({ status: 'play', startAt: now(), endAt: now() + DURATION });
    }
    if (a === 'end') ref.child('state').update({ status: 'end', endAt: now() });
    if (a === 'reset') {
      if (Object.keys(players).length && !confirm('게임 기록(참가자·점수)을 모두 지울까요?')) return;
      clearInterval(botTimer); Object.keys(bot).forEach(id => delete bot[id]); q('.news ul').innerHTML = '';
      ref.set({ state: { status: 'lobby', t: now() } });
    }
    if (a === 'bots') addBots();
  }
  box.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); b.blur(); act(b.dataset.a); }));
  box.addEventListener('keydown', e => e.stopPropagation());

  setInterval(tick, 250);
  setInterval(render, 1000);
  tick();
  let tries = 0;
  (function wait() {
    const live = window.Store && Store.mode === 'firebase' && Store.db;
    if (!live && tries++ < 30) return setTimeout(wait, 300);
    if (!live) { q('.empty').innerHTML = '<div>⚠️ 실시간 연결이 꺼져 있어요</div>'; return; }
    Store.db.ref('.info/serverTimeOffset').on('value', s => off = s.val() || 0);
    ref = Store.db.ref(Store.room + '/game');
    seenFeed = Date.now() - 5000;
    ref.child('players').on('value', s => { players = s.val() || {}; render(); });
    const pr = ref.child('pos');
    pr.on('child_added', s => { pos[s.key] = s.val(); });
    pr.on('child_changed', s => { pos[s.key] = s.val(); });
    pr.on('child_removed', s => { delete pos[s.key]; });
    ref.child('state').on('value', s => { state = s.val() || {}; if (state.status === 'open' && state.endAt) state.status = 'end';   /* 예전 화면이 열려 있어도 시상대 유지 */ if (state.status !== 'end') podium.classList.remove('on'); render(); tick(); });
    ref.child('feed').limitToLast(12).on('child_added', s => onFeed(s.val()));
  })();
})();
