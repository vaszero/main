import * as T from './three.module.min.js';
// 장마다 .slot의 data-scene을 읽어 모형을 바꾼다: tree(책에서 자라는 나무) stack(독서시간) flow(이슈→홍보물) books(저서 두 권)
const $ = s => document.querySelector(s), cv = $('#gl'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let r; try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch { cv.remove(); }
if (r) {
  const load = id => new Promise(f => { const i = $(id); i.complete ? f(i) : (i.onload = i.onerror = () => f(i)); });
  await Promise.race([Promise.all([document.fonts.load('800 60px "Pretendard Variable"', '읽기생각말하쓰책나무가나다라조사발표서울중고생써봤다출처확인했음초안우리지점이야블로그인스타학부모설명회질문년분0123456789%').catch(() => 0), ...['#cvA', '#cvM', '#im1', '#im2', '#im3', '#im4', '#imK', '#imMe'].map(load)]), new Promise(f => setTimeout(f, 3500))]);
  start();
}

function start() {
  const S = new T.Scene(), FOV = 24, cam = new T.PerspectiveCamera(FOV, 1, .5, 120), PI = Math.PI;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const L = T.MathUtils.lerp, cl = T.MathUtils.clamp, E = t => t * t * (3 - 2 * t), C = c => new T.Color(c), V3 = (x, y, z) => new T.Vector3(x, y, z);

  { const R = new T.Scene(), q = new T.BoxGeometry(1, 1, 1), add = (c, i, w, h, d, x, y, z, side) => { const o = new T.Mesh(q, new T.MeshBasicMaterial({ color: C(c).multiplyScalar(i), side })); o.scale.set(w, h, d); o.position.set(x, y, z); R.add(o); };
    add('#e8ecee', .5, 20, 12, 20, 0, 0, 0, T.BackSide); add('#ffffff', 8, 7, .1, 2.4, -3, 5.6, 2); add('#fff0d2', 5, .1, 4, 5, -9.6, 1, 1); add('#d6ecff', 4, .1, 5, 3, 9.6, 1, 3); add('#ffffff', 4, 5, 2, .1, 1, 2, 9.6);
    S.environment = new T.PMREMGenerator(r).fromScene(R, .03).texture; }

  const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const font = (g, px, w = 800) => { g.font = `${w} ${px}px "Pretendard Variable",Pretendard,"Malgun Gothic",sans-serif`; };
  const lines = (g, txt, x, y, lh) => txt.split('\n').forEach((l, i) => g.fillText(l, x, y + i * lh));
  const M = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: .65, envMapIntensity: .6, ...o });
  const face = (map, o) => M('#fff', { map, roughness: .7, envMapIntensity: .25, emissive: '#fff', emissiveMap: map, emissiveIntensity: .22, ...o });
  const NAVY = '#143a6b', TEAL = '#0f8f93', YEL = '#f0c22e', RED = '#e2603f';
  const paper = M('#f7f3e8', { roughness: .85 }), white = M('#ffffff', { roughness: .55, emissive: '#f6f8f9', emissiveIntensity: .34 }), dark = M('#20262b', { metalness: .4, roughness: .4 }), metal = M('#c9d0d6', { metalness: .9, roughness: .3, envMapIntensity: 1 });

  const rbox = (w, h, d, q) => { const s = new T.Shape(), x = w / 2 - q, y = h / 2 - q; s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d - 2 * q, bevelThickness: q, bevelSize: q, bevelSegments: 3 }); g.translate(0, 0, -d / 2 + q); return g; };
  const mesh = (p, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const grp = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };

  const sun = new T.DirectionalLight('#fff3df', 2.5); sun.position.set(-6, 11, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .02; sun.shadow.radius = 7;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 8, bottom: -6, far: 30 }); S.add(new T.HemisphereLight(0xffffff, 0xccd3d6, 1), sun);
  const floor = new T.Mesh(new T.PlaneGeometry(60, 40), new T.ShadowMaterial({ opacity: .15, color: '#22303a' })); floor.rotation.x = -PI / 2; floor.position.y = -.23; floor.receiveShadow = true; S.add(floor);
  const G = { tree: new T.Group(), stack: new T.Group(), flow: new T.Group(), books: new T.Group() }; Object.values(G).forEach(g => S.add(g));

  // 책 한 권: 표지 세 면과 속지. w 너비, h 높이, d 두께. 앞면이 +z
  function book(p, w, h, d, cover, front, spine) {
    const g = grp(p), m = typeof cover === 'string' ? M(cover, { roughness: .5 }) : cover, t = .03;
    mesh(g, rbox(w, h, t, .01), m, 0, 0, d / 2 - t / 2); mesh(g, rbox(w, h, t, .01), m, 0, 0, -d / 2 + t / 2); mesh(g, rbox(t, h, d, .01), m, -w / 2 + t / 2, 0, 0);
    mesh(g, new T.BoxGeometry(w - t * 2, h - .05, d - t * 2), paper, -.005, 0, 0);
    if (front) { const f = mesh(g, new T.PlaneGeometry(w - .006, h - .006), front, 0, 0, d / 2 + .002); f.castShadow = false; }
    if (spine) { const f = mesh(g, new T.PlaneGeometry(d - .01, h - .01), spine, -w / 2 - .002, 0, 0); f.rotation.y = -PI / 2; f.castShadow = false; }
    return g;
  }

  // 1. 펼친 책에서 자라는 나무
  const crown = new T.Group(), tags = [], fall = [];
  { const g = G.tree; mesh(g, new T.CylinderGeometry(2.75, 2.8, .22, 72), white, 0, -.115, 0);
    const pr = x => .3 * Math.pow(Math.sin(PI * Math.min(1, (x + .12) / 2.2) * .86), .6) + .05;
    for (const k of [-1, 1]) {
      mesh(g, rbox(1.98, .05, 2.75, .02), M(NAVY, { roughness: .5 }), k * 1.0, .03, .1);
      const s = new T.Shape(); s.moveTo(0, .05); s.lineTo(k * 1.88, .05); for (let i = 20; i >= 0; i--) s.lineTo(k * 1.88 * i / 20, .05 + pr(1.88 * i / 20)); s.closePath();
      const e = new T.ExtrudeGeometry(s, { depth: 2.6, bevelEnabled: false }); e.translate(0, 0, -1.2); mesh(g, e, paper);
      const pg = new T.PlaneGeometry(1.86, 2.58, 24, 1); pg.rotateX(-PI / 2); pg.translate(k * .94, 0, .1); const a = pg.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, .054 + pr(Math.abs(a.getX(i)))); pg.computeVertexNormals();
      mesh(g, pg, face(tex(720, 1000, (q, w, h) => { q.fillStyle = '#fbf8f0'; q.fillRect(0, 0, w, h); q.fillStyle = '#26333b'; q.save(); q.scale(1, 1.7); font(q, 66); q.fillText(k < 0 ? '읽고 생각하고' : '말하고 쓰기', k < 0 ? 200 : 110, 372); q.restore();
        q.fillStyle = '#cfd2cc'; for (let i = 0; i < 4; i++) q.fillRect(k < 0 ? 200 : 110, 690 + i * 52, [440, 410, 450, 260][i], 15); }))).castShadow = false;
    }
    // 줄기와 가지: 끝으로 갈수록 가늘어진다
    const bark = M('#7b5136', { roughness: .9 }), ends = [], up = V3(0, 1, 0);
    const limb = (a, b, r0, r1) => { const d = b.clone().sub(a), o = mesh(crown, new T.CylinderGeometry(r1, r0, d.length() * 1.04, 10), bark); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(up, d.normalize()); };
    const grow = (p, d, len, rad, n) => { let q = p; for (let i = 0; i < 3; i++) { const e = q.clone().addScaledVector(d, len / 3); e.x += (rnd() - .5) * .07; e.z += (rnd() - .5) * .07; limb(q, e, rad * (1 - i * .13), rad * (1 - (i + 1) * .13)); q = e; }
      if (!n) { ends.push(q); return; } const k = n > 2 ? 5 : 3, t0 = rnd() * 6; for (let i = 0; i < k; i++) { const t = t0 + i * 2 * PI / k, s = n > 2 ? .85 : .7; grow(q, d.clone().multiplyScalar(.8).add(V3(Math.cos(t) * s, .1 + rnd() * .25, Math.sin(t) * s)).normalize(), len * (.6 + rnd() * .12), rad * .58, n - 1); } };
    g.add(crown); crown.position.set(0, .12, -.25); grow(V3(0, 0, 0), V3(.02, 1, 0), 1.75, .24, 3);
    for (let i = 0; i < 7; i++) { const t = i / 7 * 2 * PI; limb(V3(0, .3, 0), V3(Math.cos(t) * .52, .1, Math.sin(t) * .36), .12, .03); }
    const lf = new T.Shape(); lf.moveTo(0, 0); lf.quadraticCurveTo(.5, .45, 0, 1.25); lf.quadraticCurveTo(-.5, .45, 0, 0); const lg = new T.ShapeGeometry(lf, 5); { const a = lg.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, -Math.abs(a.getX(i)) * .5 + a.getY(i) ** 2 * .12); lg.computeVertexNormals(); }
    const n = 2600, im = new T.InstancedMesh(lg, M('#fff', { side: T.DoubleSide, roughness: .6 }), n), o = new T.Object3D(), c = new T.Color(), pal = ['#3d8b45', '#57a64b', '#2f7a4d', '#79b84f', '#0f8f7a', '#a4c851'].map(C);
    for (let i = 0; i < n; i++) { const e = ends[i % ends.length], t = rnd() * 2 * PI, u = rnd() * 2 - 1, d = .12 + .42 * Math.cbrt(rnd()), s = Math.sqrt(1 - u * u); o.position.set(e.x + Math.cos(t) * s * d * 1.15, e.y + u * d * .8 + .05, e.z + Math.sin(t) * s * d * 1.15); o.rotation.set(rnd() * 2.4 - .6, rnd() * 6.28, rnd() * 2 - 1); o.scale.setScalar(.12 + rnd() * .08); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.copy(pal[Math.floor(rnd() * 6)]).multiplyScalar(.85 + rnd() * .35)); }
    im.castShadow = im.receiveShadow = true; crown.add(im);
    // 책나무가 말하는 네 과정을 나무에 단다
    [['읽기', NAVY, -1.45, 2.25, 1.0], ['생각', TEAL, -.5, 1.98, 1.4], ['말하기', RED, .5, 2.02, 1.4], ['쓰기', NAVY, 1.45, 2.3, 1.0]].forEach(([t, k, x, y, z]) => { const q = grp(g, x, y + .5, z); mesh(q, new T.CylinderGeometry(.008, .008, 1.5, 6), dark, 0, .33, 0); mesh(q, rbox(.82, .46, .06, .03), M(k, { roughness: .45 }), 0, -.6, 0);
      const f = mesh(q, new T.PlaneGeometry(.78, .42), face(tex(390, 210, (c, w, h) => { c.fillStyle = k; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; font(c, 108); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, w / 2, h / 2 + 6); })), 0, -.6, .032); f.castShadow = false; tags.push(q); });
    const fm = M('#79b84f', { side: T.DoubleSide }); for (let i = 0; i < 9; i++) { const q = mesh(g, lg, fm); q.scale.setScalar(.15); fall.push({ q, x: (rnd() - .5) * 3.6, z: rnd() * 1.6 - .2, u: rnd(), s: .05 + rnd() * .04 }); }
    const cs = [[NAVY, .24], [YEL, .18], [TEAL, .2]]; let y = 0; cs.forEach(([c, d], i) => { const b = book(g, .95, 1.3, d, c); b.rotation.set(-PI / 2, 0, .5 + i * .22); b.position.set(-2.0, y + d / 2, 1.35); b.scale.setScalar(.8); y += d * .8; });
    const b = book(g, .9, 1.2, .2, RED); b.scale.setScalar(.8); b.rotation.set(-.2, -.5, 0); b.position.set(2.1, .49, 1.15);
  }

  // 2. 학생 평일 하루 독서시간을 책 높이로. 책 한 권은 5.9분, 82.6분은 14권, 70.3분은 약 12권
  const pile = [];
  { const g = G.stack; mesh(g, rbox(5.6, .22, 3, .05), white, 0, -.115, 0); const cols = ['#b9c3ca', '#c8d0d5', '#aab6be', '#d3d9dc'], on = [NAVY, TEAL, '#2a6fa8', YEL, '#e2603f'];
    [[-1.3, 82.6, '2023년', cols], [1.3, 70.3, '2025년', on]].forEach(([x, v, t, cs], k) => { const u = .235, n = Math.ceil(v / 5.9); let y = 0;
      for (let i = 0; i < n; i++) { const h = Math.min(u, (v / 5.9 - i) * u), b = book(g, 1.35, 1.75, h, cs[i % cs.length]), q = { b, y: y + h / 2, i, k, t: (rnd() - .5) * .16 }; b.rotation.set(-PI / 2, 0, PI / 2 + q.t); b.position.set(x, q.y, -.1); pile.push(q); y += h; }
      const f = mesh(g, new T.PlaneGeometry(2.1, .8), new T.MeshBasicMaterial({ transparent: true, toneMapped: false, map: tex(840, 320, (c, w) => { c.textAlign = 'center'; c.fillStyle = k ? NAVY : '#5b6a73'; font(c, 190); c.fillText(v + '분', w / 2, 180); c.fillStyle = '#3d4a52'; font(c, 84, 700); c.fillText(t, w / 2, 292); }) }), x, y + .62, .2); f.castShadow = f.receiveShadow = false; pile.push({ b: f, label: 1, y: y + .62, k, i: n }); });
  }

  // 3. 교육 이슈 하나가 홍보물 세 개가 되기까지. st[0..4]
  const F = [], st = [0, 0, 0, 0, 0]; let T0 = [0, 0, 0, 0, 0], lap, scr = [], pen;
  { const g = G.flow; mesh(g, rbox(7, .22, 4.2, .05), white, 0, -.115, .2);
    const pane = (p, w, h, pw, ph, f, x, y, z) => { const o = mesh(p, new T.PlaneGeometry(w, h), face(tex(pw, ph, f)), x, y, z); o.castShadow = false; return o; };
    const bg = (c, w, h, k) => { c.fillStyle = k; c.fillRect(0, 0, w, h); };
    // 조사 발표지
    const a = grp(g, -1.85, 0, -.75); a.rotation.y = .22; const ab = grp(a); ab.rotation.x = -.1; mesh(ab, rbox(2.3, 3, .06, .02), M('#fff', { roughness: .8 }), 0, 1.55, 0); mesh(ab, rbox(2.5, .12, .5, .03), M('#8a6242'), 0, .06, 0);
    pane(ab, 2.22, 2.92, 760, 1000, (c, w, h) => { bg(c, w, h, '#fffefa'); c.fillStyle = TEAL; font(c, 44); c.fillText('조사 발표', 60, 100); c.fillStyle = '#17222a'; font(c, 74); lines(c, '서울 중·고생\n생성형 AI\n써 봤다', 60, 210, 92); c.fillStyle = NAVY; font(c, 190); c.fillText('94.7%', 48, 620); c.fillStyle = '#d6dbdd'; [0, 1, 2, 3, 4].forEach(i => c.fillRect(60, 700 + i * 48, [640, 600, 640, 560, 380][i], 15)); }, 0, 1.55, .033);
    F.push({ g: a, s: 0 });
    // 출처 확인
    const b = grp(ab, 1.0, 2.62, .14); b.rotation.z = -.12; mesh(b, new T.CylinderGeometry(.56, .56, .09, 48), M(TEAL, { roughness: .4 })).rotation.x = PI / 2;
    const bp = pane(b, 1, 1, 400, 400, (c, w, h) => { bg(c, w, h, TEAL); c.fillStyle = '#fff'; c.textAlign = 'center'; font(c, 92); c.fillText('출처', w / 2, 120); c.fillText('확인', w / 2, 215); c.strokeStyle = '#fff'; c.lineWidth = 26; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(140, 290); c.lineTo(185, 335); c.lineTo(268, 255); c.stroke(); }, 0, 0, .047); bp.geometry = new T.CircleGeometry(.5, 48); F.push({ g: b, s: 1 });
    // 노트북: 초안, 이어서 고친 글
    const l = grp(g, 1.35, 0, -.7); l.rotation.y = -.16; mesh(l, rbox(2.9, 1.9, .09, .03), metal, 0, .05, .35).rotation.x = -PI / 2; mesh(l, rbox(2.5, .95, .02, .005), dark, 0, .1, .1).rotation.x = -PI / 2; lap = grp(l, 0, .1, -.58); mesh(lap, rbox(2.9, 1.95, .07, .03), dark, 0, .97, 0);
    const s1 = (t, sub, ed) => (c, w, h) => { bg(c, w, h, '#fdfdfc'); bg(c, w, 74, ed ? NAVY : '#dfe6e9'); c.fillStyle = ed ? '#fff' : '#33424b'; font(c, 40); c.fillText(sub, 36, 52); c.fillStyle = '#17222a'; font(c, 66); lines(c, t, 46, 190, 86); for (let i = 0; i < 4; i++) { c.fillStyle = ed && i < 2 ? YEL : '#d8dddf'; c.fillRect(46, 410 + i * 54, [800, 720, 790, 460][i], 22); } };
    scr = [pane(lap, 2.74, 1.8, 960, 630, s1('AI 시대,\n독서가 중요합니다', 'AI 초안', 0), 0, .97, .037), pane(lap, 2.74, 1.8, 960, 630, s1('우리 동네 아이들은\n이렇게 읽고 씁니다', '우리 지점 이야기로 고친 글', 1), 0, .97, .039)]; F.push({ g: l, s: 2 });
    pen = grp(g, 2.35, 1.55, .25); pen.rotation.z = -.5; mesh(pen, new T.CylinderGeometry(.085, .085, 1.25, 6), M(YEL, { roughness: .4 })); mesh(pen, new T.ConeGeometry(.085, .24, 6), M('#ecd3aa'), 0, -.745, 0).rotation.x = PI; mesh(pen, new T.CylinderGeometry(.088, .088, .14, 12), M(RED), 0, .69, 0); F.push({ g: pen, s: 3 });
    // 블로그, 인스타, 게시물
    const o1 = grp(g, -1.95, 0, 1.45); o1.rotation.y = .16; const t1 = grp(o1); t1.rotation.x = -.16; mesh(t1, rbox(1.75, 1.3, .08, .04), dark, 0, .66, 0); pane(t1, 1.62, 1.17, 700, 506, (c, w, h) => { bg(c, w, h, '#fff'); bg(c, w, 84, '#1fa35b'); c.fillStyle = '#fff'; font(c, 50); c.fillText('블로그', 32, 60); c.fillStyle = '#17222a'; font(c, 62); lines(c, 'AI 시대, 아이 글쓰기\n어떻게 도울까요?', 34, 190, 84); c.fillStyle = '#d8dddf'; [0, 1, 2].forEach(i => c.fillRect(34, 330 + i * 46, [620, 570, 360][i], 18)); }, 0, .66, .042);
    const o2 = grp(g, 0, 0, 1.75); const t2 = grp(o2); t2.rotation.x = -.14; mesh(t2, rbox(.86, 1.68, .09, .04), dark, 0, .85, 0); pane(t2, .78, 1.58, 400, 810, (c, w, h) => { bg(c, w, h, '#fff'); c.fillStyle = '#17222a'; font(c, 46); c.fillText('인스타', 30, 74); bg2(c, 0, 110, 400, 440, NAVY); c.fillStyle = YEL; font(c, 42); c.fillText('AI보다 먼저', 34, 200); c.fillStyle = '#fff'; font(c, 58); lines(c, '아이에게\n묻는 질문\n세 가지', 34, 290, 78); c.fillStyle = RED; c.beginPath(); c.arc(54, 606, 20, 0, 7); c.fill(); c.fillStyle = '#d8dddf'; [0, 1, 2].forEach(i => c.fillRect(34, 660 + i * 40, [330, 300, 200][i], 16)); }, 0, .85, .047);
    const o3 = grp(g, 1.95, 0, 1.45); o3.rotation.y = -.2; const t3 = grp(o3); t3.rotation.x = -.13; mesh(t3, rbox(1.2, 1.66, .06, .02), M('#8a6242'), 0, .84, 0); pane(t3, 1.1, 1.56, 560, 794, (c, w, h) => { bg(c, w, h, YEL); c.fillStyle = NAVY; font(c, 48); c.fillText('지점 게시물', 44, 92); font(c, 100); lines(c, '학부모\n설명회', 40, 240, 116); bg2(c, 0, 440, w, 354, NAVY); c.fillStyle = '#fff'; font(c, 56); lines(c, 'AI 시대에\n책을 읽는 이유', 44, 560, 80); }, 0, .84, .032);
    [o1, o2, o3].forEach((q, i) => F.push({ g: q, s: 4, d: i * .28 }));
    function bg2(c, x, y, w, h, k) { c.fillStyle = k; c.fillRect(x, y, w, h); }
  }

  // 4. 저서 두 권: 서점에 실린 실제 표지
  const own = [];
  { const g = G.books; mesh(g, rbox(5.9, .22, 2.6, .05), white, 0, -.115, 0);
    const cover = id => { const i = $(id); if (!i.naturalWidth) return M(NAVY); const t = new T.Texture(i); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; t.needsUpdate = true; return new T.MeshStandardMaterial({ map: t, roughness: .42, envMapIntensity: .35, emissive: '#fff', emissiveMap: t, emissiveIntensity: .2 }); };
    const spine = (t, k, top) => face(tex(120, 1000, (c, w, h) => { c.fillStyle = k; c.fillRect(0, 0, w, h); if (top) { c.fillStyle = top; c.fillRect(0, 815, w, 185); } c.save(); c.translate(w / 2, 70); c.rotate(PI / 2); c.fillStyle = '#fff'; c.textBaseline = 'middle'; font(c, 44); c.fillText(t, 0, 0); c.restore(); }));
    [['#cvM', '#10131f', 'AI가 먼저 추천하는 가게는 무엇이 다른가', '#e5cc25', -1.42, .22, .5], ['#cvA', '#0c1d30', '일 프로가 되는 AI', null, 1.42, .34, .38]].forEach(([id, k, t, top, x, d, ry]) => { const h = 3.7, w = h * 845 / 1200, q = grp(g, x, 0, .1), b = book(q, w, h, d, k, cover(id), spine(t, k, top)); b.position.y = h / 2 + .06; b.rotation.x = -.07; mesh(q, rbox(1.9, .1, .9, .03), M('#d9e0e4', { roughness: .4 }), 0, .04, 0); own.push({ q, ry }); });
  }

  // 5. 강의계획안 위 네 자리, 사진 액자, 강사 액자, 강의 현장 전시
  const bob = [];
  { const pane = (p, w, h, pw, ph, f, x, y, z) => { const o = mesh(p, new T.PlaneGeometry(w, h), face(tex(pw, ph, f)), x, y, z); o.castShadow = false; return o; };
    const fill = (c, k, x, y, w, h) => { c.fillStyle = k; c.fillRect(x, y, w, h); };
    // 사진을 자리 비율에 맞게 잘라 두꺼운 액자에 끼운다. fy는 세로로 볼 자리(0 위, 1 아래)
    const photo = (p, id, w, h, fy, b = .09, label) => { const g = grp(p), lh = label ? .36 : 0; mesh(g, rbox(w + b * 2, h + b * 2 + lh, .2, .03), white, 0, -lh / 2, 0); const i = $(id);
      if (i.naturalWidth) { const t = new T.Texture(i), ia = i.naturalWidth / i.naturalHeight, a = w / h; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; if (ia > a) { t.repeat.set(a / ia, 1); t.offset.set((1 - a / ia) / 2, 0); } else { t.repeat.set(1, ia / a); t.offset.set(0, (1 - ia / a) * (1 - fy)); } t.needsUpdate = true;
        const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false })); o.position.z = .102; g.add(o); }
      if (label) { const o = new T.Mesh(new T.PlaneGeometry(w, .36), new T.MeshBasicMaterial({ transparent: true, toneMapped: false, map: tex(1200, Math.round(1200 * .36 / w), (c, W, H) => { c.fillStyle = '#14222c'; font(c, 58, 700); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, W / 2, H / 2 + 8); }) })); o.position.set(0, -h / 2 - lh / 2 - .02, .104); g.add(o); }
      return g; };
    const pencil = (p, x, y, z, s = 1) => { const q = grp(p, x, y, z); q.scale.setScalar(s); mesh(q, new T.CylinderGeometry(.1, .1, 1.3, 6), M(YEL, { roughness: .4 })); mesh(q, new T.ConeGeometry(.1, .28, 6), M('#ecd3aa'), 0, .79, 0); mesh(q, new T.ConeGeometry(.034, .1, 6), dark, 0, .885, 0); mesh(q, new T.CylinderGeometry(.104, .104, .16, 12), M(RED), 0, -.7, 0); return q; };
    const robot = (p, x, y, z, s = 1) => { const q = grp(p, x, y, z), k = M(TEAL, { roughness: .35 }); q.scale.setScalar(s); mesh(q, rbox(.8, .62, .5, .1), k, 0, .33, 0); const h = grp(q, 0, 1.02, 0); mesh(h, rbox(1, .68, .6, .14), white); mesh(h, rbox(.8, .44, .06, .02), dark, 0, 0, .3); for (const e of [-1, 1]) { mesh(h, new T.SphereGeometry(.075, 20, 14), M('#7ff2ea', { emissive: '#52e6dc', emissiveIntensity: 1 }), e * .19, .02, .34); mesh(h, new T.CylinderGeometry(.11, .11, .1, 20), k, e * .55, 0, 0).rotation.z = PI / 2; mesh(q, rbox(.16, .46, .2, .05), white, e * .5, .34, 0).rotation.z = e * .25; } mesh(h, new T.CylinderGeometry(.02, .02, .22, 8), metal, 0, .44, 0); mesh(h, new T.SphereGeometry(.07, 16, 12), M(RED), 0, .58, 0); bob.push({ q: h, r: .16 }); return q; };
    const phone = (p, w, h, x, y, z, f) => { const q = grp(p, x, y, z); mesh(q, rbox(w, h, .12, .045), dark); pane(q, w - .09, h - .1, 480, Math.round(480 * (h - .1) / (w - .09)), f, 0, 0, .063); return q; };

    G.plan = new T.Group(); G.desk = new T.Group(); G.me = new T.Group(); G.hall = new T.Group(); for (const n of ['plan', 'desk', 'me', 'hall']) S.add(G[n]);

    { const at = i => { const g = grp(G.plan, (i - 1.5) * 3.55, 0, 0); mesh(g, new T.CylinderGeometry(1.5, 1.54, .2, 64), white, 0, -.1, 0); mesh(g, new T.CylinderGeometry(1.545, 1.545, .05, 64), M([TEAL, RED, YEL, NAVY][i]), 0, -.17, 0); return g; };
      // 학생 글일까, AI 글일까
      const a = at(0), s = grp(a, -.62, .86, .1); s.rotation.set(-.1, .22, 0); mesh(s, rbox(1.12, 1.6, .09, .03), M('#fff')); pane(s, 1.04, 1.52, 420, 614, (c, w, h) => { fill(c, '#fffdf6', 0, 0, w, h); c.fillStyle = NAVY; font(c, 92); lines(c, '누가\n썼을까', 40, 130, 108); for (let i = 0; i < 6; i++) fill(c, '#d4dade', 40, 300 + i * 46, [330, 300, 335, 280, 320, 180][i], 15); }, 0, 0, .048); pencil(a, -1.18, .72, .75, .75).rotation.z = .18; robot(a, .62, 0, .25, 1.05).rotation.y = -.25;
      // 휴대폰으로 우리 지점 찾기
      const b = at(1), ph = phone(b, 1.06, 2, -.3, 1.0, .1, (c, w, h) => { fill(c, '#f3f6f7', 0, 0, w, h); fill(c, '#fff', 28, 50, w - 56, 92); c.strokeStyle = '#1fa35b'; c.lineWidth = 7; c.strokeRect(28, 50, w - 56, 92); c.fillStyle = '#14222c'; font(c, 42); c.fillText('우리 동네 독서논술', 50, 111); [0, 1, 2].forEach(i => { const y = 180 + i * 235; fill(c, i ? '#fff' : NAVY, 28, y, w - 56, 205); c.fillStyle = i ? '#9aa7ae' : '#fff'; font(c, 50); c.fillText(i ? '다른 학원' : '책나무 우리 지점', 52, y + 72); fill(c, i ? '#dde3e6' : YEL, 52, y + 104, 320, 18); fill(c, i ? '#dde3e6' : '#7f9cc0', 52, y + 144, 240, 18); }); }); ph.rotation.set(-.08, .2, 0);
      const pin = grp(b, .85, .12, .35), pk = M(RED, { roughness: .3 }); mesh(pin, new T.SphereGeometry(.42, 36, 24), pk, 0, 1.15, 0); mesh(pin, new T.ConeGeometry(.395, .95, 36), pk, 0, .52, 0).rotation.x = PI; mesh(pin, new T.SphereGeometry(.2, 24, 16), white, 0, 1.18, .28); bob.push({ q: pin, y: .12 }); mesh(b, new T.TorusGeometry(.42, .035, 12, 48), pk, .85, .03, .35).rotation.x = PI / 2;
      // 홍보물 세 개
      const c3 = at(2), card = (w, h, x, z, ry, k, t, u) => { const q = grp(c3, x, h / 2 + .02, z); q.rotation.set(-.1, ry, 0); mesh(q, rbox(w, h, .12, .035), dark); pane(q, w - .09, h - .09, 500, Math.round(500 * (h - .09) / (w - .09)), (c, W, H) => { fill(c, '#fff', 0, 0, W, H); fill(c, k, 0, 0, W, H * .58); c.fillStyle = k === YEL ? NAVY : '#fff'; font(c, 96); lines(c, t, 40, H * .58 / 2 - (t.includes('\n') ? 14 : -34), 110); for (let i = 0; i < 3; i++) fill(c, '#d4dade', 40, H * .58 + 44 + i * 52, [400, 360, 220][i], 18); }, 0, 0, .063); };
      card(1.0, 1.9, .1, -.4, 0, YEL, '설명회\n안내문'); card(1.15, 1.05, -.8, .55, .3, '#1fa35b', '블로그'); card(.72, 1.2, .88, .55, -.28, RED, '인스타'); pencil(c3, 1.2, .95, -.35, .9).rotation.z = -.15;
      // 30일 실행표
      const d = at(3), cal = grp(d, 0, 0, .05); for (const e of [-1, 1]) { const q = mesh(cal, rbox(2.1, 1.75, .07, .025), e > 0 ? white : M(NAVY), 0, .85, e * .24); q.rotation.x = -e * .25; } const pg = pane(cal, 2, 1.66, 800, 664, (c, w, h) => { fill(c, '#fff', 0, 0, w, h); fill(c, NAVY, 0, 0, w, 150); c.fillStyle = '#fff'; font(c, 84); c.fillText('30일 실행표', 44, 106); for (let i = 0; i < 30; i++) { const x = 40 + i % 10 * 73, y = 190 + Math.floor(i / 10) * 150; fill(c, i < 7 ? YEL : '#e6ebee', x, y, 62, 128); if (i < 7) { c.strokeStyle = NAVY; c.lineWidth = 11; c.beginPath(); c.moveTo(x + 14, y + 66); c.lineTo(x + 27, y + 82); c.lineTo(x + 50, y + 46); c.stroke(); } } }, 0, .86, .282); pg.rotation.x = -.25; for (let i = 0; i < 9; i++) mesh(cal, new T.TorusGeometry(.075, .016, 8, 20), metal, -.8 + i * .2, 1.69, 0).rotation.y = PI / 2;
      const st = [[NAVY, .16], [TEAL, .14], [RED, .15]]; let y = 0; st.forEach(([k, h], i) => { const q = book(d, .6, .8, h, k); q.rotation.set(-PI / 2, 0, .3 + i * .25); q.position.set(1.02, y + h / 2, .95); y += h; }); }

    // 실습 사진과 강의 사진
    { const g = G.desk; mesh(g, rbox(5.1, .22, 2.6, .05), white, 0, -.115, .2); for (const x of [-1.55, 1.55]) mesh(g, new T.CylinderGeometry(.05, .05, 5.1, 16), metal, x, 2.5, -.3);
      const a = photo(g, '#im2', 4.2, 2.25, .45); a.position.set(0, 3.85, -.1); a.rotation.y = .07; const b = photo(g, '#im1', 4.2, 2.1, 0); b.position.set(0, 1.38, .12); b.rotation.y = -.05;
      robot(g, -1.75, 0, 1, .62).rotation.y = .35; pencil(g, 1.9, .55, .95, .7).rotation.z = -.14; [[NAVY, .16], [YEL, .14]].forEach(([k, h], i) => { const q = book(g, .7, .95, h, k); q.rotation.set(-PI / 2, 0, .4 + i * .3); q.position.set(1.25, .08 + i * .15, 1.05); }); }

    // 강사 사진과 저서
    { const g = G.me; mesh(g, new T.CylinderGeometry(2.25, 2.3, .22, 72), white, 0, -.115, .2); mesh(g, new T.CylinderGeometry(2.305, 2.305, .05, 72), M(TEAL), 0, -.19, .2); const a = photo(g, '#imMe', 3.2, 4.1, .1, .12); a.position.set(0, 2.2, -.35); a.rotation.x = -.03; mesh(g, rbox(3.7, 4.65, .14, .03), M(NAVY, { roughness: .45 }), .16, 2.3, -.62);
      const cv2 = id => { const i = $(id); if (!i.naturalWidth) return null; const t = new T.Texture(i); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; t.needsUpdate = true; return new T.MeshBasicMaterial({ map: t, toneMapped: false }); };
      [['#cvM', '#10131f', .8, .95, -.2], ['#cvA', '#0c1d30', 1.8, .5, -.35]].forEach(([id, k, x, z, r], i) => { const q = book(g, .85, 1.2, .14, k, cv2(id)); q.position.set(x, .61, z + (i ? 0 : .25)); q.rotation.set(-.1, r, 0); }); }

    // 강의 현장 사진 세 장
    { const g = G.hall; mesh(g, rbox(14.1, .2, 2.6, .05), white, 0, -.105, .35); mesh(g, rbox(14.14, .05, 2.64, .02), M(TEAL), 0, -.18, .35);
      [['#im3', -4.62, .28, .5, '수강생과 함께한 집합 교육'], ['#im4', 0, 0, .6, '자원봉사 열린강좌 특강'], ['#imK', 4.62, -.28, .75, 'KBS1 「동행」 585회 (2026.11.28)']].forEach(([id, x, ry, fy, t], i) => { const q = photo(g, id, 4.25, 2.36, fy, .09, t); q.position.set(x, 1.66, i === 1 ? -.25 : .3); q.rotation.y = ry; for (const e of [-1, 1]) mesh(q, rbox(.12, .14, .7, .03), dark, e * 1.5, -1.6, 0); }); }
  }

  // 장면별 [좌우 각도, 위아래 각도, 바라보는 높이, 너비, 높이]
  const VIEW = { tree: [-.2, .2, 1.95, 6, 5.1], stack: [-.2, .16, 2, 6.3, 5], flow: [-.08, .24, 1.45, 7.9, 4.6], books: [0, .1, 1.85, 6.7, 4.7], plan: [0, .17, 1.02, 14.1, 2.9], desk: [.16, .1, 2.42, 5.7, 5.7], me: [.2, .09, 2.2, 4.9, 5.4], hall: [0, .1, 1.42, 14.4, 3.45] }, WIDE = { plan: 1, hall: 1 };
  const K = Object.fromEntries(Object.keys(G).map(n => [n, 0])), V = [...VIEW.tree], P = { x: 0, y: 0, ppu: 100 }; let W = 0, H = 0, last = performance.now(), slow = 16, eased = last, mx = 0, my = 0, cur = null, fresh = true, born = 0;
  function size() { W = cv.clientWidth; H = cv.clientHeight; r.setSize(W, H, false); cam.aspect = W / H; }
  if (!still) addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; }, { passive: true });
  const pop = (g, k) => { g.visible = k > .001; g.scale.setScalar(Math.max(.001, E(k))); };

  function apply(dt, now, name) {
    for (const n in K) { const on = name === n, q = dt / (on ? .8 : .2); K[n] = still ? +on : cl(K[n] + (on ? q : -q), 0, 1); G[n].visible = K[n] > 0; G[n].scale.setScalar(Math.max(.001, L(.84, 1, E(K[n])) * (K[n] < .25 ? K[n] * 4 : 1))); G[n].rotation.y = (1 - E(K[n])) * (WIDE[n] ? -.12 : -.7); }
    const t = now / 1000, age = still ? 9 : t - born;
    if (G.tree.visible) { const w = still ? 0 : Math.sin(t * .9) * .012; crown.rotation.set(w * .6, 0, w); tags.forEach((q, i) => q.rotation.z = still ? 0 : Math.sin(t * 1.2 + i * 1.7) * .07);
      fall.forEach(f => { if (!still) f.u = (f.u + dt * f.s) % 1; f.q.position.set(f.x + Math.sin(f.u * 14) * .25, L(3, .42, f.u), f.z); f.q.rotation.set(f.u * 9, f.u * 7, f.u * 5); f.q.scale.setScalar(.15 * Math.min(1, f.u * 8, (1 - f.u) * 8)); }); }
    if (G.stack.visible) pile.forEach(o => { const k = cl((age - .25 - o.i * .07 - o.k * .5) * 2.6, 0, 1); o.b.visible = k > 0; o.b.position.y = o.y + (1 - E(k)) * (o.label ? -.15 : 1); });
    if (G.flow.visible) { for (let i = 0; i < 5; i++) { const d = T0[i] - st[i], s = dt / (i === 4 ? 1.1 : .7); st[i] = still || Math.abs(d) <= s ? T0[i] : st[i] + Math.sign(d) * s; }
      F.forEach(o => pop(o.g, o.d === undefined ? st[o.s] : cl(st[4] * 1.6 - o.d, 0, 1))); lap.rotation.x = L(1.5, -.2, E(st[2])); scr[1].visible = st[3] > .5; pen.position.y = 1.55 + (1 - E(st[3])) * 1 + (still ? 0 : Math.sin(t * 3) * .04); }
    if (!still) bob.forEach((o, i) => { if (o.r) { o.q.rotation.y = Math.sin(t * .9 + i) * o.r + mx * .3; o.q.rotation.z = Math.sin(t * 1.3 + i) * .04; } else o.q.position.y = o.y + Math.abs(Math.sin(t * 1.8)) * .14; });
    if (G.books.visible) own.forEach((o, i) => { const k = E(cl(age * .8 - i * .25, 0, 1)); o.q.rotation.y = o.ry + (1 - k) * 2.6 + mx * .16 + (still ? 0 : Math.sin(t * .6 + i * 2) * .05); });
  }
  function tick(now) {
    requestAnimationFrame(tick); const gap = now - last, dt = Math.min(.12, gap / 1000); last = now; if (gap < 400) slow = L(slow, gap, .03);
    if (slow > 34 && now - eased > 2500 && r.getPixelRatio() > .8) { r.setPixelRatio(Math.max(.75, r.getPixelRatio() - .3)); size(); eased = now; }
    const e = $('.slide.on .slot'), [name, code] = e ? e.dataset.scene.split(':') : [null];
    if (name) { if (code) T0 = [...code].map(Number); const v = VIEW[name], q = e.getBoundingClientRect(), ppu = Math.min(q.width / v[3], q.height / v[4]), a = fresh || still || cur !== name ? 1 : 1 - Math.exp(-dt * 3.4); if (cur !== name) born = now / 1000;
      for (let i = 0; i < 5; i++) V[i] = L(V[i], v[i], a); P.x = L(P.x, q.left + q.width / 2, a); P.y = L(P.y, q.top + q.height / 2, a); P.ppu = L(P.ppu, ppu, a); fresh = false; if (cur !== name) for (const n in K) if (n !== name) K[n] = 0; }
    cur = name; apply(dt, now, name); cv.style.visibility = name ? 'visible' : 'hidden'; if (!name) return;
    const D = H / (2 * Math.tan(FOV * PI / 360) * P.ppu), sw = WIDE[name] ? .35 : 1, az = V[0] + (mx * .2 + (still ? 0 : Math.sin(now / 2600) * .1)) * sw, el = V[1] - my * .06 * sw;
    cam.position.set(Math.sin(az) * Math.cos(el) * D, V[2] + Math.sin(el) * D, Math.cos(az) * Math.cos(el) * D); cam.far = D + 60; cam.near = Math.max(.5, D - 25); cam.lookAt(0, V[2], 0); cam.setViewOffset(W, H, W / 2 - P.x, H / 2 - P.y, W, H); r.render(S, cam);
  }
  addEventListener('resize', size); size(); cv.addEventListener('webglcontextlost', () => cv.remove()); window.__m = { calls: () => r.info.render.calls + ' / ' + r.info.render.triangles }; requestAnimationFrame(tick);
}
