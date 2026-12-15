/* PART 6 여는 장면(3D): 안락의자에 누워 말만 하는 사람 + 옆에서 앱을 만드는 AI 로봇.
   bg.js가 조명·그림자·재질을 넘겨주고, 매 프레임 update(초)를 부릅니다. LOOP초마다 반복. */
window.VibeScene = function (ctx) {
  'use strict';
  const { T, R, g, mesh, slab, P } = ctx, V = (x, y, z) => new T.Vector3(x, y, z || 0), LOOP = 17;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;
  const sm = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const win = (a, b, x, f = .35) => sm(a, a + f, x) * (1 - sm(b - f, b, x));

  /* 스튜디오 반사광 */
  const es = new T.Scene(); es.background = new T.Color(0xB9B4AA);
  [[-6, 5, 5, 5, 4, 0xffffff, 5], [7, 4, 3, 3, 6, 0xE6FFFA, 2.5], [0, 9, .1, 8, 8, 0xffffff, 2.2], [0, 2, -8, 10, 3, 0xFFE9DC, 1.4]].forEach(a => {
    const m = new T.Mesh(new T.PlaneGeometry(a[3], a[4]), new T.MeshBasicMaterial({ color: new T.Color(a[5]).multiplyScalar(a[6]), side: T.DoubleSide }));
    m.position.set(a[0], a[1], a[2]); m.lookAt(0, 0, 0); es.add(m);
  });
  const env = new T.PMREMGenerator(R).fromScene(es, .03).texture;
  const mat = (c, o) => new T.MeshPhysicalMaterial(Object.assign({ color: new T.Color(c).convertSRGBToLinear(), roughness: .55, envMap: env, envMapIntensity: .45 }, o));
  const cloth = c => mat(c, { roughness: .85, sheen: .25, sheenRoughness: .5, sheenColor: new T.Color(0xffffff), envMapIntensity: .25 });
  const skin = mat(0xE3A57F, { roughness: .5, sheen: .25, sheenColor: new T.Color(0xFF9A7A), envMapIntensity: .3 });
  const shirt = cloth(0xC9D9EE), pants = cloth(0x26343F), coral = cloth(0xC9502C), hairM = mat(0x1D1715, { roughness: .42, clearcoat: .3, envMapIntensity: .5 });
  const walnut = mat(0x6B4128, { roughness: .38, clearcoat: .5, clearcoatRoughness: .3 }), steel = mat(0x9AA3A8, { metalness: 1, roughness: .25, envMapIntensity: 1 });
  const ivory = mat(0xF3F0E8, { roughness: .22, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .6 }), dark = mat(0x0D1518, { roughness: .08, clearcoat: 1, envMapIntensity: 1 });
  const joint = mat(0x2B373D, { metalness: .7, roughness: .35, envMapIntensity: .8 }), teal = mat(P.mint, { roughness: .2, clearcoat: 1, envMapIntensity: .7 });
  const sockM = cloth(P.mint), tieM = cloth(P.mint), glow = new T.MeshBasicMaterial({ color: 0x7CFFE4, toneMapped: false });
  const add = (p, geo, m, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) => { const o = mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); p.add(o); return o; };
  const ball = new T.SphereGeometry(1, 28, 20), grp = (p, x = 0, y = 0, z = 0) => { const o = new T.Group(); o.position.set(x, y, z); p.add(o); return o; };

  /* 굽는 팔다리·몸통: 곡선을 따라 굵기가 변하는 면 */
  function loft(parent, m, n, rad) {
    const K = 18, CAP = 4, rows = n + 1 + CAP * 2, pos = new Float32Array(rows * K * 3), idx = [];
    for (let i = 0; i < rows - 1; i++) for (let j = 0; j < K; j++) { const a = i * K + j, b = i * K + (j + 1) % K, c = a + K, d = b + K; idx.push(a, b, c, b, d, c); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setIndex(idx);
    const o = mesh(geo, m); o.frustumCulled = false; parent.add(o);
    const p = V(0, 0), q = V(0, 0), tan = V(0, 0), nn = V(0, 0), bb = V(0, 0);
    o.shape = (curve, ref) => {
      for (let r = 0; r < rows; r++) {
        const u = cl((r - CAP) / n); let off = 0, s = 1;
        if (r < CAP) { const a = r / CAP * Math.PI / 2; s = Math.max(.02, Math.sin(a)); off = -Math.cos(a); }
        else if (r > n + CAP) { const a = (rows - 1 - r) / CAP * Math.PI / 2; s = Math.max(.02, Math.sin(a)); off = Math.cos(a); }
        curve.getPoint(u, p); curve.getPoint(Math.min(1, u + .02), q); curve.getPoint(Math.max(0, u - .02), tan); tan.subVectors(q, tan).normalize();
        nn.crossVectors(ref, tan).normalize(); bb.crossVectors(tan, nn);
        const [ra, rb] = rad(u); p.addScaledVector(tan, off * Math.min(ra, rb) * .8);
        for (let j = 0; j < K; j++) {
          const a = j / K * 6.28318, c = Math.cos(a) * ra * s, d = Math.sin(a) * rb * s, k = (r * K + j) * 3;
          pos[k] = p.x + nn.x * c + bb.x * d; pos[k + 1] = p.y + nn.y * c + bb.y * d; pos[k + 2] = p.z + nn.z * c + bb.z * d;
        }
      }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    };
    return o;
  }
  const lerpT = t => u => { for (let i = 1; i < t.length; i++) if (u <= t[i][0]) { const k = (u - t[i - 1][0]) / (t[i][0] - t[i - 1][0]), e = k * k * (3 - 2 * k); return [mix(t[i - 1][1], t[i][1], e), mix(t[i - 1][2], t[i][2], e)]; } const l = t[t.length - 1]; return [l[1], l[2]]; };
  function knee(a, c, l1, l2, hint) {
    const d = c.clone().sub(a), L = Math.min(d.length(), (l1 + l2) * .995); d.normalize(); c.copy(a).addScaledVector(d, L);
    const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    const n = hint.clone().addScaledVector(d, -hint.dot(d)).normalize(); return a.clone().addScaledVector(d, x).addScaledVector(n, h);
  }
  const bend = (a, e, c, k = .5) => new T.QuadraticBezierCurve3(a, e.clone().add(e.clone().sub(a.clone().add(c).multiplyScalar(.5)).multiplyScalar(k)), c);
  const X = V(1, 0), Z = V(0, 0, 1);

  function hand(parent, m, s, robot) {
    const h = grp(parent), f = []; h.scale.setScalar(s);
    add(h, ball, m, .13, 0, 0, .17, .07, .14);
    for (let i = 0; i < 4; i++) {
      const a = grp(h, .26, 0, (i - 1.5) * .072), len = [.15, .18, .17, .13][i], geo = new T.CapsuleGeometry(robot ? .03 : .035, len * .7, 6, 12);
      add(a, geo, m, len * .45, 0, 0).rotation.z = Math.PI / 2; const b = grp(a, len * .9, 0, 0); add(b, geo, m, len * .42, 0, 0).rotation.z = Math.PI / 2; f.push([a, b]);
    }
    const t = grp(h, .06, 0, .12); t.rotation.y = -.8; add(t, new T.CapsuleGeometry(robot ? .032 : .04, .15, 6, 12), m, .1, 0, 0).rotation.z = Math.PI / 2;
    h.curl = c => f.forEach(([a, b], i) => { const v = Array.isArray(c) ? c[i] : c; a.rotation.z = -v; b.rotation.z = -v * 1.2; });
    return h;
  }
  /* 휘어진 의자 판 */
  function strip(pts, th, w, bev, m, p) {
    const c = new T.SplineCurve(pts.map(a => new T.Vector2(a[0], a[1]))), N = 40, up = [], dn = [];
    for (let i = 0; i <= N; i++) { const a = c.getPoint(i / N), t = c.getTangent(i / N), k = th / 2; up.push(new T.Vector2(a.x - t.y * k, a.y + t.x * k)); dn.push(new T.Vector2(a.x + t.y * k, a.y - t.x * k)); }
    const geo = new T.ExtrudeGeometry(new T.Shape(up.concat(dn.reverse())), { depth: w - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * .8, bevelSegments: 8, curveSegments: 4 });
    geo.translate(0, 0, -(w - bev * 2) / 2); return add(p, geo, m);
  }

  /* ---------- 사람 ---------- */
  const man = grp(g, -3.1, -3.7, .1); man.rotation.y = -.38;
  add(man, new T.CylinderGeometry(3.25, 3.25, .05, 96), cloth(0xDCD5C6), .25, .03, 0);
  const sp = [[1.05, 1.0], [.45, .78], [-.35, .72], [-.95, 1.15], [-1.5, 2.15], [-1.95, 3.1]];
  strip(sp.map(a => [a[0] - .06, a[1] - .2]), .07, 2.0, .05, walnut, man);
  strip(sp.slice(0, 4).map(a => [a[0], a[1] + .03]), .2, 1.82, .11, coral, man);
  strip([[-1.0, 1.35], [-1.3, 1.95], [-1.55, 2.5]], .2, 1.82, .11, coral, man);
  strip([[-1.62, 2.72], [-1.8, 3.12], [-1.98, 3.5]], .22, 1.5, .12, coral, man);
  const star = (x, h) => { add(man, new T.CylinderGeometry(.07, .07, h, 24), steel, x, h / 2 + .1, 0); for (let i = 0; i < 5; i++) { const a = i * 1.2566 + .3, l = add(man, new T.CapsuleGeometry(.055, .72, 6, 14), joint, x + Math.cos(a) * .42, .12, Math.sin(a) * .42); l.rotation.set(0, -a, Math.PI / 2); } };
  star(-.2, .55); star(2.35, .55);
  strip([[1.75, .78], [2.35, .7], [2.95, .8]], .07, 1.5, .05, walnut, man);
  strip([[1.8, .95], [2.35, .88], [2.9, .97]], .2, 1.36, .11, coral, man);
  [-1, 1].forEach(s => { strip([[-1.05, 1.75], [-.5, 1.72], [.1, 1.62]], .1, .3, .05, walnut, man).position.z = s * 1.05; add(man, new T.CylinderGeometry(.035, .035, .8, 14), steel, -.3, 1.32, s * 1.05).rotation.z = .15; });
  /* 커피 테이블 */
  const tb = grp(man, -2.75, 0, 1.15);
  add(tb, new T.CylinderGeometry(.55, .55, .06, 64), walnut, 0, 1.5, 0); add(tb, new T.CylinderGeometry(.04, .04, 1.5, 20), steel, 0, .75, 0); add(tb, new T.CylinderGeometry(.36, .38, .05, 48), joint, 0, .06, 0);
  add(tb, new T.CylinderGeometry(.17, .14, .36, 40), mat(0x5A3219, { roughness: .1 }), 0, 1.73, 0);
  add(tb, new T.CylinderGeometry(.2, .16, .54, 40, 1, true), mat(0xffffff, { transparent: true, opacity: .28, roughness: .03, side: T.DoubleSide, envMapIntensity: 1.5 }), 0, 1.8, 0).castShadow = false;
  add(tb, new T.CylinderGeometry(.018, .018, .7, 10), teal, .05, 2.0, 0).rotation.z = -.2;

  add(man, ball, pants, 0, 1.28, 0, .56, .46, .66);
  const tors = loft(man, shirt, 30, lerpT([[0, .46, .6], [.3, .52, .64], [.68, .5, .72], [.88, .36, .6], [1, .2, .24]]));
  const legR = lerpT([[0, .34, .34], [.45, .24, .24], [.55, .23, .23], [1, .165, .165]]);
  const legs = [0, 1].map(() => loft(man, pants, 26, legR)), socks = [0, 1].map(() => loft(man, sockM, 6, () => [.12, .12]));
  const shoeM = mat(0x7A4527, { roughness: .28, clearcoat: .7 }), soleM = mat(0xF1EADC, { roughness: .7 });
  const shoes = [0, 1].map(() => { const s = grp(man); add(s, ball, shoeM, .0, .26, 0, .17, .38, .16); add(s, ball, shoeM, -.02, .02, 0, .19, .2, .155); add(s, new T.CapsuleGeometry(.15, .46, 8, 24), soleM, .13, .18, 0, .28, 1, 1); return s; });
  const sleeves = [0, 1].map(() => loft(man, shirt, 18, lerpT([[0, .25, .25], [.5, .2, .2], [1, .185, .185]])));
  const arms = [0, 1].map(() => loft(man, skin, 18, lerpT([[0, .15, .15], [.6, .135, .135], [1, .085, .095]]))), hands = [hand(man, skin, 1.15), hand(man, skin, 1.15)];
  const neck = loft(man, skin, 6, () => [.2, .2]), tie = loft(man, tieM, 22, lerpT([[0, .05, .07], [.12, .035, .07], [.85, .03, .15], [1, .02, .03]]));
  const collar = [0, 1].map(() => loft(man, shirt, 8, lerpT([[0, .03, .1], [1, .025, .03]])));

  const head = grp(man), hg = new T.SphereGeometry(1, 72, 56), hp = hg.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    let x = hp.getX(i), z = hp.getZ(i); const y = hp.getY(i);
    if (y < 0) { const k = Math.pow(-y, 1.6); x *= 1 - .3 * k; z *= 1 - .16 * k; if (z > 0) z += .12 * k; }
    if (z < 0) z *= 1.08;
    hp.setXYZ(i, x * .52, y * .66, z * .56);
  }
  hg.computeVertexNormals(); add(head, hg, skin);
  [-1, 1].forEach(s => { add(head, ball, skin, s * .52, -.02, -.02, .06, .13, .09).rotation.y = s * .4; });
  add(head, ball, skin, 0, -.07, .59, .07, .06, .08); add(head, ball, skin, 0, .05, .55, .045, .14, .06);
  /* 머리카락: 결을 따라 겹친 가닥 */
  add(head, new T.SphereGeometry(1, 60, 40, 0, 6.2832, 0, 1.5), hairM, 0, .06, -.07, .555, .68, .575).rotation.x = -.42;
  let sd = 5; const rd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  const lock = (th, ph, l, w, sw) => {
    const d = V(Math.sin(th) * Math.cos(ph), Math.sin(ph), Math.cos(th) * Math.cos(ph)), o = add(head, ball, hairM, d.x * .545, d.y * .67 + .05, d.z * .575 - .06, w, .055, l), n = d.clone().normalize(), b = V(sw, .12, -1);
    const dir = b.clone().addScaledVector(n, -b.dot(n)).normalize(); o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(n.clone().cross(dir), n, dir));
  };
  for (let i = 0; i < 46; i++) { const th = (rd() - .5) * 5.4, ph = .62 + rd() * .85; lock(th, Math.abs(th) > 1.1 ? ph * .75 : ph + .12, .2 + rd() * .1, .085 + rd() * .04, .5); }
  for (let i = 0; i < 7; i++) lock(-.62 + i * .2, .98 + Math.sin(i * .5) * .06, .24, .1, .9);
  [-1, 1].forEach(s => { for (let i = 0; i < 5; i++) add(head, ball, hairM, s * .5, .2 - i * .055, .06 - i * .035, .045, .12, .1); });
  /* 얼굴 */
  const eyeW = mat(0xFBFAF6, { roughness: .1, clearcoat: 1 }), iris = mat(0x3A2113, { roughness: .1, clearcoat: 1 }), lids = [], brows = [], pup = [];
  [-1, 1].forEach(s => {
    const e = grp(head, s * .2, .06, .492); add(e, ball, eyeW, 0, 0, 0, .098); const p = grp(e); add(p, ball, iris, 0, 0, .062, .05, .05, .042); pup.push(p);
    lids.push(add(e, new T.SphereGeometry(.108, 32, 20, 0, 6.2832, 0, 1.45), skin));
    const b = add(head, new T.CapsuleGeometry(.026, .17, 6, 14), hairM, s * .21, .25, .53); b.rotation.set(0, s * .25, Math.PI / 2 - s * .1); brows.push(b);
    add(head, new T.TorusGeometry(.148, .0135, 12, 48), joint, s * .2, .05, .61).rotation.y = s * .16;
    const ta = V(s * .345, .07, .585), tb2 = V(s * .535, .05, .0); add(head, new T.CapsuleGeometry(.012, ta.distanceTo(tb2), 4, 8), joint, (ta.x + tb2.x) / 2, .06, (ta.z + tb2.z) / 2).quaternion.setFromUnitVectors(V(0, 1, 0), tb2.clone().sub(ta).normalize());
  });
  add(head, new T.CapsuleGeometry(.012, .07, 4, 8), joint, 0, .07, .635).rotation.z = Math.PI / 2;
  const mouth = add(head, ball, mat(0x4A1613, { roughness: .4 }), .015, -.27, .515, .1, .05, .05), tongue = add(head, ball, mat(0xC4564B), .015, -.3, .53, .06, .02, .04);
  const smile = add(head, new T.TorusGeometry(.13, .0155, 10, 30, 1.9), mat(0x8E4636, { roughness: .6 }), .015, -.165, .56); smile.rotation.set(.12, 0, -Math.PI / 2 - .95);

  /* ---------- 로봇 ---------- */
  const bot = grp(g, 4.15, -3.7, -.35); bot.rotation.y = -.1;
  const desk = grp(bot, 1.2, 0, .15); add(desk, slab(5.9, 1.75, .13, .16), walnut, 0, 2.03, 0).rotation.x = Math.PI / 2; add(desk, slab(5.3, 1.45, .08, .1), ivory, 0, 1.2, .25);
  [-1, 1].forEach(s => [-.6, .6].forEach(z => add(desk, new T.CylinderGeometry(.045, .03, 2, 18), steel, s * 2.78, 1, z)));
  const kb = grp(bot, 0, 2.13, .42); add(kb, slab(1.75, .58, .06, .08), joint).rotation.x = Math.PI / 2;
  const keys = [], kg = slab(.1, .1, .05, .02), km = mat(0xEFEBE2, { roughness: .6 });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 13; c++) { const k = add(kb, kg, (r * 7 + c * 3) % 17 === 0 ? teal : km, -.76 + c * .126, .05, -.19 + r * .126); k.rotation.x = -Math.PI / 2; k.castShadow = false; keys.push(k); }
  const mug = grp(bot, -1.2, 2.1, .35); add(mug, new T.CylinderGeometry(.15, .13, .3, 36), coral, 0, .15, 0); add(mug, new T.TorusGeometry(.09, .025, 10, 24), coral, -.17, .15, 0);
  /* 모니터 */
  const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 800; const c2 = cv.getContext('2d', { willReadFrequently: false }), tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding; tex.generateMipmaps = false; tex.minFilter = T.LinearFilter;
  const mon = grp(bot, 2.78, 3.5, -.3); mon.rotation.y = -.24; add(mon, slab(3.06, 1.96, .1, .1), joint);
  const scr = new T.Mesh(new T.PlaneGeometry(2.92, 1.825), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.z = .056; mon.add(scr);
  add(mon, new T.CylinderGeometry(.06, .06, .8, 20), steel, 0, -1.05, -.1); add(mon, slab(1.1, .6, .05, .12), steel, 0, -1.38, 0).rotation.x = Math.PI / 2;
  /* 완성된 수료증 카드 */
  const c3 = document.createElement('canvas'); c3.width = 1000; c3.height = 700; const x3 = c3.getContext('2d'), t3 = new T.CanvasTexture(c3); t3.encoding = T.sRGBEncoding; t3.anisotropy = 8;
  const card = grp(bot, 2.1, 3.5, .5); add(card, slab(1.96, 1.4, .07, .07), ivory);
  const cf = new T.Mesh(new T.PlaneGeometry(1.84, 1.288), new T.MeshBasicMaterial({ map: t3, toneMapped: false })); cf.position.z = .04; card.add(cf);

  const up = grp(bot, 0, 0, -.95), prof = [[.02, 1.5], [.42, 1.5], [.5, 1.75], [.5, 2.05], [.62, 2.5], [.72, 2.9], [.68, 3.12], [.46, 3.27], [.2, 3.32], [.02, 3.32]];
  const tg = new T.LatheGeometry(new T.SplineCurve(prof.map(a => new T.Vector2(a[0], a[1]))).getPoints(60), 72); tg.scale(1, 1, .74); add(up, tg, ivory);
  add(up, new T.TorusGeometry(.2, .035, 20, 60), teal, 0, 2.82, .51).rotation.x = -.16;
  const core = new T.Mesh(new T.CircleGeometry(.13, 40), glow.clone()); core.position.set(0, 2.82, .54); core.rotation.x = -.16; up.add(core);
  add(up, new T.TorusGeometry(.52, .022, 12, 90), joint, 0, 2.12, 0, 1, .74, 1).rotation.x = Math.PI / 2;
  [0, 1, 2].forEach(i => { add(up, new T.TorusGeometry(.17, .045, 14, 40), joint, 0, 3.34 + i * .08, 0).rotation.x = Math.PI / 2; });
  const rh = grp(up, 0, 4.12, 0), se = (a, b, c, p, z0) => {
    const q = new T.SphereGeometry(1, 80, 60), t = q.attributes.position, s = v => Math.sign(v) * Math.pow(Math.abs(v), p);
    for (let i = 0; i < t.count; i++) t.setXYZ(i, s(t.getX(i)) * a, s(t.getY(i)) * b, s(t.getZ(i)) * c + (z0 || 0));
    q.computeVertexNormals(); return q;
  };
  add(rh, se(.72, .58, .62, .78), ivory); add(rh, se(.585, .4, .3, .72, .37), dark);
  [-1, 1].forEach(s => {
    add(rh, new T.CylinderGeometry(.2, .22, .12, 48), joint, s * .72, 0, 0).rotation.z = Math.PI / 2;
    const r = new T.Mesh(new T.TorusGeometry(.13, .018, 12, 48), glow); r.position.set(s * .785, 0, 0); r.rotation.y = Math.PI / 2; rh.add(r);
  });
  const eyes = [-1, 1].map(s => {
    const e = grp(rh, s * .21, .03, .675); e.rotation.y = s * .14;
    const a = new T.Mesh(new T.CapsuleGeometry(.05, .09, 8, 20), glow); a.scale.z = .3; e.add(a);
    const b = new T.Mesh(new T.TorusGeometry(.085, .026, 12, 30, Math.PI), glow); b.scale.z = .4; b.position.y = -.03; e.add(b); return { a, b };
  });
  const SH = [-1, 1].map(s => { add(up, ball, joint, s * .74, 3.0, 0, .2); add(up, ball, ivory, s * .82, 3.03, 0, .25, .24, .26); return V(s * .86, 2.95, 0); });
  const ua = [0, 1].map(() => loft(bot, ivory, 10, lerpT([[0, .15, .15], [.5, .175, .175], [1, .12, .12]]))), fa = [0, 1].map(() => loft(bot, ivory, 10, lerpT([[0, .12, .12], [.35, .165, .165], [1, .095, .095]])));
  const el = [0, 1].map(() => add(bot, ball, joint, 0, 0, 0, .14)), wr = [0, 1].map(() => add(bot, ball, teal, 0, 0, 0, .1)), rhand = [hand(bot, joint, 1.05, 1), hand(bot, joint, 1.05, 1)];

  /* ---------- 화면 그리기 ---------- */
  const F = "'Pretendard Variable',Pretendard,'Noto Sans KR',sans-serif";
  function rrp(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function cert(c, x, y, w, h, k) {
    c.save(); c.translate(x, y); c.scale(w / 1000, h / 700); c.fillStyle = '#FFFDF6'; c.fillRect(0, 0, 1000, 700);
    c.strokeStyle = '#B98A2E'; c.lineWidth = 10; c.strokeRect(34, 34, 932, 632); c.lineWidth = 3; c.strokeRect(54, 54, 892, 592); c.textAlign = 'center';
    c.fillStyle = '#15212B'; c.globalAlpha = cl(k * 3); c.font = '800 104px ' + F; c.fillText('수 료 증', 500, 218);
    c.globalAlpha = cl(k * 3 - 1); c.font = '700 60px ' + F; c.fillText('홍 길 동', 500, 342); c.font = '500 36px ' + F; c.fillStyle = '#4C5960'; c.fillText('나만의 AI 업무비서 만들기 과정을', 500, 424); c.fillText('성실히 마쳤기에 이 증서를 드립니다', 500, 474);
    c.globalAlpha = cl(k * 3 - 2); c.beginPath(); c.arc(500, 572, 52, 0, 7); c.fillStyle = '#C9431E'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(500, 572, 41, 0, 7); c.stroke(); c.fillStyle = '#fff'; c.font = '800 34px ' + F; c.fillText('AI', 500, 584); c.restore();
  }
  const CODE = [['// "수료증 앱 만들어 줘"', '#7E8F97'], ['const app = createApp({', '#8BE0D0'], ['  title: "수료증 만들기",', '#F2C08A'], ['  fields: ["이름", "과정"],', '#F2C08A'], ['});', '#8BE0D0'], ['app.form(입력 => {', '#8BE0D0'], ['  미리보기.이름 = 입력.이름', '#D5E2E6'], ['  미리보기.과정 = 입력.과정', '#D5E2E6'], ['});', '#8BE0D0'], ['app.print({ size: "A4" })', '#A9C6FF'], ['app.deploy("github pages")', '#A9C6FF'], ['// 완료', '#7CFFE4']];
  const tot = CODE.reduce((a, b) => a + b[0].length, 0); let lastP = -1;
  function screen(p) {
    if (Math.abs(p - lastP) < .011 && !(p === 1 && lastP < 1)) return; lastP = p; const c = c2; c.globalAlpha = 1; c.textAlign = 'left';
    c.fillStyle = '#111B20'; c.fillRect(0, 0, 1280, 800); c.fillStyle = '#1A262C'; c.fillRect(0, 0, 1280, 56);
    ['#FF5F57', '#FEBC2E', '#28C840'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(34 + i * 30, 28, 9, 0, 7); c.fill(); });
    let n = Math.floor(tot * cl(p * 1.12)); c.font = "600 27px 'Cascadia Code',Consolas," + F;
    for (let i = 0, y = 112; i < CODE.length && n > 0; i++, y += 54) {
      const s = CODE[i][0].slice(0, n); n -= CODE[i][0].length; c.fillStyle = '#4B5B63'; c.fillText(String(i + 1).padStart(2), 22, y); c.fillStyle = CODE[i][1]; c.fillText(s, 72, y);
      if (n <= 0) { c.fillStyle = '#7CFFE4'; c.fillRect(76 + c.measureText(s).width, y - 25, 13, 32); }
    }
    c.fillStyle = '#F4F2EC'; c.fillRect(560, 56, 720, 744); const a = q => sm(q, q + .07, p);
    let k = a(.12); c.globalAlpha = k; c.fillStyle = '#0E7C74'; c.fillRect(560, 56, 720 * k, 88); c.fillStyle = '#fff'; c.font = '800 38px ' + F; c.fillText('수료증 만들기', 596, 114);
    [['이름', '홍길동', .24], ['과정', 'AI 업무비서', .34]].forEach(([l, v, q], i) => {
      k = a(q); c.globalAlpha = k; const x = 596 + i * 330, y = 176 + (1 - k) * 30; c.fillStyle = '#5E6B72'; c.font = '700 23px ' + F; c.fillText(l, x, y + 20);
      rrp(c, x, y + 34, 306, 58, 12); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#CFD6D4'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#15212B'; c.font = '600 27px ' + F; c.fillText(v.slice(0, Math.ceil(v.length * sm(q + .06, q + .16, p))), x + 18, y + 72);
    });
    k = a(.5); c.globalAlpha = k;
    if (k > 0) { const y = 300 + (1 - k) * 40; c.save(); c.shadowColor = 'rgba(21,33,43,.25)'; c.shadowBlur = 24; c.shadowOffsetY = 10; c.fillStyle = '#fff'; c.fillRect(640, y, 560, 392); c.restore(); cert(c, 640, y, 560, 392, sm(.55, .85, p)); }
    k = a(.86); c.globalAlpha = k; rrp(c, 790, 716, 260, 60, 30); c.fillStyle = '#E2572F'; c.fill(); c.fillStyle = '#fff'; c.font = '800 28px ' + F; c.textAlign = 'center'; c.fillText('인쇄하기', 920, 756);
    c.globalAlpha = 1; tex.needsUpdate = true;
  }
  cert(x3, 0, 0, 1000, 700, 1);
  if (document.fonts) Promise.all(['800 40px ', '700 40px ', '500 40px ', '600 27px '].map(f => document.fonts.load(f + "'Pretendard Variable'", '수료증만들기홍길동인쇄하기이름과정'))).then(() => { lastP = -1; cert(x3, 0, 0, 1000, 700, 1); t3.needsUpdate = true; }).catch(() => { });

  /* ---------- 카메라와 시간표 ---------- */
  const WIDE = [V(1.6, .9, 18), V(1.55, -.5, 0)], WIDE2 = [V(2.2, .7, 17.2), V(1.65, -.5, 0)], MAN = [V(-.3, .1, 10.4), V(-2.25, -.55, 0)], MAN2 = [V(-1.0, -.05, 9.2), V(-2.4, -.5, 0)], BOT = [V(3.6, .9, 11), V(5.3, -.05, 0)], BOT2 = [V(5.8, .55, 10), V(5.55, 0, 0)];
  const cam = { p: WIDE[0].clone(), l: WIDE[1].clone() }, tp = V(0, 0), tl = V(0, 0);
  const seg = (a, b, u) => { tp.lerpVectors(a[0], b[0], u); tl.lerpVectors(a[1], b[1], u); };
  function shot(t) {
    seg(WIDE, WIDE2, cl(t / 3.4)); cam.p.copy(tp); cam.l.copy(tl);
    [[3.0, 1.3, MAN, MAN2, 4.6], [7.4, 1.2, BOT, BOT2, 5], [12.0, 1.4, WIDE2, WIDE, 5]].forEach(([s, d, A, B, l]) => {
      const k = cl((t - s) / d), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; if (!k) return;
      seg(A, B, cl((t - s) / l)); cam.p.lerp(tp, e); cam.l.lerp(tl, e);
    });
  }
  const SAY = [[.5, 2.2], [3.9, 5.4], [5.6, 7.4]], talk = t => { let v = 0; SAY.forEach(([a, b]) => { v = Math.max(v, win(a, b - .3, t, .12)); }); return v * (.35 + .65 * Math.abs(Math.sin(t * 8.3) * Math.cos(t * 3.1 + .6))); };

  const anchors = { man: V(0, 0), bot: V(0, 0) }; let ly = 0, lx = 0;
  function update(T0) {
    const t = T0 % LOOP; shot(t);
    /* 사람: 숨쉬기, 손짓, 발 까딱 */
    const br = Math.sin(T0 * 1.7) * .02, tk = talk(t), lazy = win(3.6, 5.5, t), you = win(5.5, 7.6, t, .5), hey = win(.4, 2.4, t, .4), bravo = win(13.2, 16.4, t, .6);
    const tc = new T.CatmullRomCurve3([V(.08, 1.3), V(-.5, 1.62 + br * .5), V(-.98, 2.35 + br), V(-1.2, 2.86 + br)]); tors.shape(tc, Z);
    const at = (u, o) => { const d = tc.getTangent(u); return tc.getPoint(u).add(V(d.y * o, -d.x * o)); };
    tie.shape(new T.CatmullRomCurve3([at(.93, .32), at(.82, .45), at(.6, .54), at(.36, .56)]), Z);
    const nb = tc.getPoint(1), hb = V(-1.2 + hey * .1 + you * .14 + bravo * .08, 3.52 + br, .02); neck.shape(new T.LineCurve3(nb.clone().add(V(-.02, -.1)), hb.clone().add(V(-.06, -.3))), Z);
    collar.forEach((c, i) => { const s = i ? 1 : -1; c.shape(new T.CatmullRomCurve3([nb.clone().add(V(-.16, .04, s * .16)), nb.clone().add(V(.1, .04, s * .22)), nb.clone().add(V(.26, -.14, s * .12))]), V(0, 1, 0)); });
    head.position.copy(hb); head.rotation.order = 'YXZ';
    head.rotation.set(-.1 - lazy * .16 + tk * .05 + Math.sin(T0 * .9) * .02, 1.0 + hey * .22 - lazy * .5 + you * .25 + Math.sin(T0 * .6) * .04 + bravo * .25, .12 + lazy * Math.sin(T0 * 5) * .07 - you * .08);
    const bl = Math.pow(Math.max(0, Math.sin(T0 * 1.15)), 60), open = cl(.62 + hey * .2 + you * .25 + bravo * .2 - lazy * .5 - bl);
    lids.forEach(l => { l.rotation.x = mix(1.0, -.6, open); }); brows.forEach((b, i) => { b.position.y = .255 + hey * .04 + lazy * .05 + (i ? you * .07 : you * .01) + bravo * .04; }); pup.forEach(p => { p.rotation.y = .25 * (1 - lazy); });
    mouth.scale.set(.085 + tk * .015, .006 + tk * .085, .05); mouth.visible = tongue.visible = tk > .04; tongue.position.y = -.275 - tk * .045; smile.visible = !mouth.visible;
    /* 다리 */
    const fw = Math.sin(T0 * 2.6) * .1, hip = [V(.1, 1.3, -.3), V(.1, 1.32, .3)], ank = [V(2.5, 1.2, -.24), V(2.42, 1.5 + Math.abs(fw) * .05, .1)];
    legs.forEach((l, i) => {
      const k = knee(hip[i], ank[i], 1.36, 1.36, V(-.1, 1, i ? .18 : -.1)), c = bend(hip[i], k, ank[i], .62); l.shape(c, Z);
      const d = c.getTangent(1), e = ank[i].clone().addScaledVector(d, .16); socks[i].shape(new T.LineCurve3(ank[i].clone().addScaledVector(d, -.1), e), Z);
      shoes[i].position.copy(e).addScaledVector(d, .06); shoes[i].rotation.set(i ? fw * .8 : 0, i ? .12 : -.1, Math.atan2(d.y, d.x) + .02 + (i ? fw * 1.4 : fw * .2));
    });
    /* 팔: 하나는 머리 뒤, 하나는 손짓 */
    const sh = [V(-1.06, 2.56 + br, -.62), V(-1.0, 2.54 + br, .64)], flick = Math.sin(T0 * 7.5);
    const tg2 = V(-.12, 1.86, 1.02).lerp(V(.35, 2.95 + flick * .06, .95), hey).lerp(V(-.02, 2.5 + Math.sin(T0 * 5) * .06, 1.62), lazy).lerp(V(.5 + flick * .07, 2.95 - flick * .09, .95), you).lerp(V(.5, 2.75, 1.0), bravo), wrist = [V(-1.72, 3.42 + br, -.28), tg2];
    sh.forEach((s, i) => {
      const e = knee(s, wrist[i], .86, .84, i ? V(-.25, -1, .55) : V(-.2, .6, -1)), c = bend(s, e, wrist[i], .7), rf = V(.1, .2, 1); arms[i].shape(c, rf); sleeves[i].shape(new T.CatmullRomCurve3([0, .2, .4, .58].map(u => c.getPoint(u))), rf);
      const h = hands[i]; h.position.copy(wrist[i]); h.quaternion.setFromUnitVectors(X, c.getTangent(1));
      if (i) { h.rotateX(mix(.1, -.9, lazy) + bravo * 1.5); h.rotateZ(hey * flick * .35 + you * flick * .45 + lazy * .5); h.curl(bravo > .5 ? 1.35 : [mix(.35, .08, you), .4 - hey * .25 - lazy * .3 + you * .5, .45 - hey * .25 - lazy * .3 + you * .7, .5 - hey * .25 - lazy * .3 + you * .7]); } else h.curl(.3);
    });

    /* 로봇: 듣기 → 빠른 작업 → 완성 소개 */
    const listen = win(.4, 2.9, t, .4), done = win(12.1, 16.6, t, .6), work = sm(2.6, 3.4, t) * (1 - sm(11.8, 12.3, t));
    screen(t > 16.6 ? 0 : cl((t - 3) / 8.9));
    const nod = win(1.9, 2.9, t, .2) * Math.sin(t * 11) * .16, look = Math.sin(t * 1.9) > .1;
    ly = mix(ly, work * (look ? .55 : -.05) - listen * .62 - done * .35, .09); lx = mix(lx, work * (look ? .06 : .3) + nod - done * .05, .12); rh.rotation.set(lx, ly, Math.sin(T0 * 1.3) * .03 + done * Math.sin(t * 3) * .05);
    up.position.set(0, work * Math.sin(T0 * 12) * .008 + Math.sin(T0 * 1.6) * .012, -.95 + work * .1); up.rotation.set(work * .09 - done * .03, done * .16, 0);
    const bk = Math.sin(T0 * 2.1) > .985 ? .12 : 1; eyes.forEach(o => { o.a.visible = done < .5; o.b.visible = done >= .5; o.a.scale.y = bk * (1 - work * .22); }); core.material.color.setRGB(.35 + .15 * Math.sin(T0 * (3 + work * 9)), 1, .88);
    up.updateMatrix();
    [0, 1].forEach(i => {
      const s = i ? 1 : -1, a = SH[i].clone().applyMatrix4(up.matrix), ph = T0 * 15 + i * 2.1, w = V(s * .4 + Math.sin(T0 * 2.7 + i * 2) * .2 * work, 2.36 + Math.max(0, Math.sin(ph)) * .085 * work, .02 + Math.sin(T0 * 3.3 + i) * .07 * work);
      if (i) w.lerp(V(1.12, 2.9 + Math.sin(T0 * 2) * .03, .25), done); else w.lerp(V(-.62, 2.75, .1), done * .7);
      const e = knee(a, w, .8, .82, V(s * .62, -.9, -.2)), rf = V(.2, .1, 1.3); ua[i].shape(new T.LineCurve3(a, e), rf); fa[i].shape(new T.LineCurve3(e, w), rf); el[i].position.copy(e); wr[i].position.copy(w);
      const h = rhand[i], d = w.clone().sub(e).normalize().lerp(V(-s * .12, -.28, 1).normalize(), 1 - done).normalize(); h.position.copy(w); h.quaternion.setFromUnitVectors(X, d); h.rotateX(done * (i ? -1.3 : 0));
      h.curl([0, 1, 2, 3].map(f => mix(.45 + Math.max(0, Math.sin(ph * .9 + f * 1.9)) * .55 * work, .12, done)));
    });
    keys.forEach((k, i) => { k.position.y = .05 - (work > .5 && Math.sin(T0 * 14 + i * 37.7) > .955 ? .025 : 0); });
    /* 완성 카드가 화면에서 튀어나옴 */
    const ck = sm(12.3, 13.3, t) * (1 - sm(16.2, 16.8, t)), ov = ck + Math.sin(ck * Math.PI) * .12; card.visible = ck > .01; card.scale.setScalar(Math.max(.001, ov * 1.22));
    card.position.set(2.78 - ck * .1, 3.45 + ck * .42 + Math.sin(T0 * 1.8) * .04 * ck, .1 + ck * .85); card.rotation.set(-.04, -.12 + (1 - ck) * 1.6 + Math.sin(T0 * 1.1) * .08, .02);
    g.updateMatrixWorld(); head.getWorldPosition(anchors.man); rh.getWorldPosition(anchors.bot);
  }
  /* 작은 부품은 그림자 계산에서 빼서 가볍게 */
  head.traverse(o => { if (o.isMesh && o.geometry !== hg) o.castShadow = false; }); hands.concat(rhand).forEach(h => h.traverse(o => { if (o.isMesh) o.castShadow = false; }));
  return { update, cam, anchors, LOOP };
};
