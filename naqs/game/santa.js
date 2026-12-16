/* 산타 농산물 배달: 휴대폰과 강사 화면이 같이 쓰는 3D 모형. 모형 하나 = 그리기 한 번(색은 꼭짓점에) */
window.SantaKit = function (T) {
  const col = h => new T.Color(h).convertSRGBToLinear();
  // 모서리 둥근 상자
  function RB(w, h, d, r, s) {
    s = s || 4; const g = new T.BoxGeometry(w, h, d, s, s, s), p = g.attributes.position, n = g.attributes.normal;
    const H = [w / 2 - r, h / 2 - r, d / 2 - r], cl = (v, a) => Math.max(-a, Math.min(a, v)), v = new T.Vector3(), q = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); q.set(cl(v.x, H[0]), cl(v.y, H[1]), cl(v.z, H[2])); v.sub(q).normalize();
      n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, q.x + v.x * r, q.y + v.y * r, q.z + v.z * r);
    } return g;
  }
  const SP = (r, a, b) => new T.SphereGeometry(r, a || 14, b || 10), CY = (a, b, h, n) => new T.CylinderGeometry(a, b, h, n || 14), CO = (r, h, n) => new T.ConeGeometry(r, h, n || 14), TO = (r, t, a, b) => new T.TorusGeometry(r, t, a || 8, b || 18);
  // 조각 목록 [도형, 색, 위치, 회전, 크기] → 한 덩어리
  function bake(L) {
    const P = [], N = [], C = [], o = new T.Object3D();
    for (const [g0, c, p, r, s] of L) {
      o.position.set(...(p || [0, 0, 0])); o.rotation.set(...(r || [0, 0, 0])); o.scale.set(...(Array.isArray(s) ? s : [s || 1, s || 1, s || 1])); o.updateMatrix();
      let g = g0.index ? g0.toNonIndexed() : g0.clone(); g.applyMatrix4(o.matrix);
      P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array);
      const k = col(c); for (let i = 0; i < g.attributes.position.count; i++) C.push(k.r, k.g, k.b);
    }
    const b = new T.BufferGeometry();
    b.setAttribute('position', new T.Float32BufferAttribute(P, 3)); b.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); b.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    b.computeBoundingSphere(); return b;
  }
  const at = (L, x, y, z, s, ry) => { // 조각 묶음을 옮기고 줄이기
    const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry || 0, 0)), new T.Vector3(s, s, s)), o = new T.Object3D();
    return L.map(([g, c, p, r, q]) => { o.position.set(...(p || [0, 0, 0])); o.rotation.set(...(r || [0, 0, 0])); o.scale.set(...(Array.isArray(q) ? q : [q || 1, q || 1, q || 1])); o.updateMatrix(); const h = g.clone(); h.applyMatrix4(o.matrix); h.applyMatrix4(m); return [h, c]; });
  };
  // ---- 농산물
  const I = {};
  I.cabbage = () => { const L = [[SP(.62, 16, 12), '#E9F3B8', [0, .1, 0], 0, [1, 1.12, 1]]]; for (let k = 0; k < 7; k++) { const a = k * .9; L.push([SP(.5, 12, 8), k % 2 ? '#5FB53B' : '#86CC4B', [Math.cos(a) * .3, -.06, Math.sin(a) * .3], [0, -a, .25], [.62, 1.25, 1]]); } L.push([CY(.3, .34, .22), '#FBFBEE', [0, -.62, 0]]); return L; };
  I.leek = () => { const L = [[CY(.13, .15, 1.1), '#FDFDF2', [0, -.5, 0]], [CY(.14, .13, .5), '#B9DE7C', [0, .25, 0]], [SP(.16), '#EFE6C8', [0, -1.05, 0], 0, [1, .5, 1]]]; for (const [x, z, r] of [[-.2, 0, .32], [.2, 0, -.32], [0, .1, 0]]) L.push([CY(.05, .11, 1.05), '#2F9A46', [x, .9, z], [0, 0, r]]); return L; };
  I.radish = () => [[SP(.5, 16, 12), '#FFFFFF', [0, -.15, 0], 0, [.82, 1.35, .82]], [SP(.42, 14, 8), '#B6DC7B', [0, .3, 0], 0, [.86, .62, .86]], ...[-.45, 0, .45].map(r => [SP(.22, 10, 8), '#2E9E44', [-r * .75, .98, 0], [0, 0, r], [.55, 2, .4]])];
  I.apple = () => [[SP(.6, 18, 14), '#E3262E', [0, 0, 0], 0, [1.05, .94, 1.05]], [SP(.16), '#FF8E86', [-.26, .26, .42], 0, [1, 1.2, .4]], [CY(.04, .05, .36, 6), '#6B4423', [0, .66, 0], [0, 0, .2]], [SP(.2, 10, 8), '#43A83F', [.24, .74, 0], [0, 0, .4], [1.3, .3, .7]]];
  I.berry = () => { const L = [[SP(.5, 16, 10), '#F0263F', [0, .18, 0]], [CO(.49, .95, 16), '#F0263F', [0, -.36, 0], [Math.PI, 0, 0]]]; for (let k = 0; k < 16; k++) { const a = k * 2.4, y = .35 - k * .055, r = y > 0 ? Math.sqrt(Math.max(0, .26 - (y - .18) ** 2)) : .5 * (1 - (-y) / .95) + .02; L.push([SP(.04, 5, 4), '#FFE27A', [Math.cos(a) * r, y, Math.sin(a) * r]]); } for (let k = 0; k < 6; k++) L.push([SP(.18, 8, 6), '#35A341', [Math.cos(k * 1.05) * .24, .62, Math.sin(k * 1.05) * .24], [0, -k * 1.05, -.25], [1.3, .3, .6]]); return L; };
  // ---- 피할 것
  I.tire = () => [[TO(.52, .24, 10, 22), '#2A2D33'], [TO(.5, .1, 8, 22), '#555B66', [0, 0, .17]], [CY(.28, .28, .18, 16), '#C9D0DA', [0, 0, 0], [Math.PI / 2, 0, 0]]];
  I.can = () => [[CY(.4, .4, 1.1, 18), '#B9C2CE'], [CY(.415, .415, .66, 18), '#2470D8'], [CY(.42, .42, .16, 18), '#FFFFFF'], [TO(.38, .05, 6, 18), '#8D97A5', [0, .55, 0], [Math.PI / 2, 0, 0]], [RB(.22, .05, .12, .02, 2), '#6B7480', [0, .6, 0]]];
  I.shoe = () => [[RB(.62, .22, 1.5, .1), '#FFFFFF', [0, -.42, 0]], [RB(.56, .42, .95, .18), '#7A3FD0', [0, -.16, -.22]], [RB(.56, .8, .62, .2), '#7A3FD0', [0, .06, .38]], [CY(.2, .22, .06), '#2B1A4A', [0, .46, .38]], ...[0, 1, 2].map(k => [RB(.4, .06, .08, .03, 2), '#FFFFFF', [0, .08 - k * .02, -.42 + k * .2]])];
  I.mine = () => { const L = [[SP(.52, 16, 12), '#2B2F3A'], [SP(.15), '#FF2D2D', [0, .52, 0]]]; for (const d of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [.7, .7, 0], [-.7, .7, 0], [0, .7, .7], [0, .7, -.7]]) { const v = new T.Vector3(...d).normalize(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v)); L.push([CO(.12, .34, 8), '#8B93A5', [v.x * .6, v.y * .6, v.z * .6], [e.x, e.y, e.z]]); } return L; };
  // ---- 수산물(함정)
  I.fish = () => { const L = [[SP(.5, 18, 12), '#DDE8F2', [0, -.06, 0], 0, [1.75, .66, .5]], [SP(.5, 18, 12), '#1F6FB4', [0, .07, 0], 0, [1.7, .58, .46]], [CO(.36, .55, 4), '#1F6FB4', [1.06, 0, 0], [0, 0, Math.PI / 2], [1, 1, .3]], [SP(.1), '#FFFFFF', [-.6, .08, .2]], [SP(.055), '#111111', [-.63, .08, .28]], [SP(.1), '#FFFFFF', [-.6, .08, -.2]]]; for (let k = 0; k < 5; k++) L.push([RB(.07, .26, .5, .03, 2), '#0E3F73', [-.3 + k * .24, .2, 0], [0, 0, .3]]); return L; };
  I.crab = () => { const L = [[SP(.52, 18, 10), '#FF6A2B', [0, 0, 0], 0, [1.25, .55, .9]]]; for (const s of [-1, 1]) { L.push([CY(.05, .05, .3, 6), '#FF6A2B', [s * .2, .36, .3]], [SP(.1), '#FFFFFF', [s * .2, .53, .32]], [SP(.055), '#111111', [s * .2, .54, .41]], [CY(.09, .09, .5, 8), '#FF6A2B', [s * .72, .22, .3], [0, 0, -s * .8]], [SP(.27, 12, 8), '#FF4A1A', [s * .95, .5, .32], 0, [1, 1.2, .6]]); for (let k = 0; k < 3; k++) L.push([CY(.05, .03, .6, 6), '#E9551D', [s * .74, -.2, .2 - k * .3], [0, 0, s * .9]]); } return L; };
  const GOOD = ['cabbage', 'leek', 'radish', 'apple', 'berry'], BAD = ['tire', 'can', 'shoe', 'mine'], SEA = ['fish', 'crab'];
  const NAME = { cabbage: '배추', leek: '대파', radish: '무', apple: '사과', berry: '딸기', tire: '타이어', can: '깡통', shoe: '운동화', mine: '지뢰', fish: '고등어', crab: '꽃게' };
  // ---- 산타 모자 쓴 운전사
  const SK = ['#FFD9B8', '#F6C79C', '#FFE3CB'];
  function kid(k) {
    const s = SK[k % 3]; return [[SP(.42, 14, 10), '#D8202C', [0, .1, 0], 0, [1, .95, .85]], [TO(.3, .09, 6, 16), '#FFFFFF', [0, .44, 0], [Math.PI / 2, 0, 0]],
    [SP(.52, 18, 14), s, [0, .92, 0]], [SP(.065, 8, 6), '#20242C', [-.18, .95, -.48]], [SP(.065, 8, 6), '#20242C', [.18, .95, -.48]], [SP(.09, 8, 6), '#FF9C93', [-.32, .8, -.4]], [SP(.09, 8, 6), '#FF9C93', [.32, .8, -.4]], [SP(.06, 8, 6), '#F2A37E', [0, .84, -.53]],
    [TO(.45, .14, 8, 20), '#FFFFFF', [0, 1.2, .02], [Math.PI / 2 - .12, 0, 0]], [CO(.46, .8, 18), '#E2202D', [0, 1.6, .06], [.12, 0, 0]], [CO(.2, .6, 12), '#E2202D', [.2, 1.95, .14], [.2, 0, -1]], [SP(.18, 12, 8), '#FFFFFF', [.5, 2.06, .18]],
    [SP(.13, 8, 6), '#FFFFFF', [-.36, .3, -.42]], [SP(.13, 8, 6), '#FFFFFF', [.36, .3, -.42]]];
  }
  // ---- 트럭 (앞 = -z)
  function truck(c, k, load) {
    const L = [[RB(1.7, .34, 3.5, .12), '#39404E', [0, .52, 0]], [RB(1.8, .72, 1.25, .26), c, [0, .95, -1.15]], [RB(1.84, .6, 1.0, .18), c, [0, .92, -.12]], [RB(1.5, .16, .5, .07), '#FFFFFF', [0, 1.32, -.98]],
    [RB(1.84, .14, 2, .06), '#B9773C', [0, .72, 1.0]], [RB(.14, .52, 2, .06), '#D9974F', [-.9, 1.0, 1.0]], [RB(.14, .52, 2, .06), '#D9974F', [.9, 1.0, 1.0]], [RB(1.84, .52, .14, .06), '#D9974F', [0, 1.0, 1.95]], [RB(1.84, .62, .14, .06), '#D9974F', [0, 1.05, .42]],
    [RB(1.9, .22, .24, .1), '#E8EDF5', [0, .56, -1.78]], [SP(.2), '#FFF3B0', [-.58, .98, -1.72]], [SP(.2), '#FFF3B0', [.58, .98, -1.72]], [SP(.17), '#FF2B2B', [0, 1.02, -1.8]],
    [TO(.34, .07, 6, 16), '#222831', [0, 1.5, -.5], [-.6, 0, 0]], [RB(.3, .2, .08, .04, 2), '#FF4040', [-.7, .74, 2.04]], [RB(.3, .2, .08, .04, 2), '#FF4040', [.7, .74, 2.04]]];
    for (const x of [-.88, .88]) for (const z of [-1.12, 1.12]) L.push([CY(.42, .42, .34, 18), '#23272F', [x, .42, z], [0, 0, Math.PI / 2]], [CY(.22, .22, .38, 12), '#FFFFFF', [x, .42, z], [0, 0, Math.PI / 2]]);
    L.push(...at(kid(k || 0), 0, 1.16, -.02, .92));
    if (load) [['cabbage', -.45, 1.25, .85, .5], ['apple', .4, 1.2, .8, .42], ['radish', .42, 1.25, 1.5, .5], ['cabbage', -.4, 1.2, 1.5, .5], ['berry', 0, 1.6, 1.15, .42], ['leek', .05, 1.5, 1.7, .45]].forEach(([n, x, y, z, s], i) => L.push(...at(I[n](), x, y, z, s, i)));
    return bake(L);
  }
  function deer() {
    const b = '#9A6236', L = [[SP(.55, 14, 10), b, [0, 1.25, .1], 0, [.8, .8, 1.35]], [CY(.2, .28, .8), b, [0, 1.75, -.62], [-.5, 0, 0]], [SP(.34, 14, 10), b, [0, 2.2, -.92], 0, [.85, .9, 1.25]], [SP(.18, 12, 10), '#FF1F1F', [0, 2.16, -1.36]], [SP(.06), '#111111', [-.22, 2.34, -1.14]], [SP(.06), '#111111', [.22, 2.34, -1.14]], [SP(.18), '#FFFFFF', [0, 1.45, .84]], [TO(.3, .08, 6, 14), '#E2202D', [0, 1.6, -.52], [1.1, 0, 0]]];
    for (const x of [-.26, .26]) { for (const z of [-.4, .55]) L.push([CY(.1, .08, 1), b, [x, .5, z], [z < 0 ? -.35 : .35, 0, 0]]); const s = Math.sign(x); L.push([CY(.045, .06, .8, 6), '#E8C58D', [s * .34, 2.75, -.8], [0, 0, -s * .45]], [CY(.035, .045, .45, 6), '#E8C58D', [s * .3, 2.85, -.95], [-.8, 0, -s * .2]], [CY(.035, .045, .42, 6), '#E8C58D', [s * .62, 2.9, -.8], [0, 0, -s * 1.2]]); } return L;
  }
  function pine(big) {
    const L = [[CY(.3, .4, 1.2, 8), '#6B4423', [0, .5, 0]]], n = big ? 6 : 3;
    for (let k = 0; k < n; k++) { const r = (1 - k / (n + .6)) * (big ? 3.1 : 1.75), y = 1.4 + k * (big ? 1.25 : 1.05); L.push([CO(r, 1.9, big ? 24 : 9), big ? '#1F8A4C' : '#2C8B5A', [0, y, 0]], [CO(r * .62, 1.1, big ? 24 : 9), '#F4FAFF', [0, y + .46, 0]]); }
    if (big) { const cs = ['#FF3B3B', '#FFD23F', '#3FA7FF', '#FF7AC6', '#FFFFFF']; for (let k = 0; k < 90; k++) { const t = k / 90, a = k * 1.3, y = .9 + t * 7.2, r = 2.95 * (1 - t) + .14; L.push([SP(.14, 8, 6), cs[k % 5], [Math.cos(a) * r, y, Math.sin(a) * r]]); } }
    return L;
  }
  function star() { const s = new T.Shape(); for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? .45 : 1; s[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const g = new T.ExtrudeGeometry(s, { depth: .25, bevelSize: .08, bevelThickness: .08, bevelSegments: 2 }); g.translate(0, 0, -.12); return g; }
  function house(c) { return [[RB(3, 2.2, 3, .1), c, [0, 1.1, 0]], [CO(2.9, 1.9, 4), '#F7FBFF', [0, 3.05, 0], [0, Math.PI / 4, 0]], [RB(.8, 1.2, .1, .04), '#7A4A28', [0, .7, 1.5]], [RB(.6, .6, .1, .04), '#FFE38A', [-.95, 1.35, 1.5]], [RB(.6, .6, .1, .04), '#FFE38A', [.95, 1.35, 1.5]], [RB(.5, 1.2, .5, .05), '#B5523B', [.8, 3.3, 0]]]; }
  const COLORS = ['#2F7DE1', '#F59E0B', '#16A36A', '#8B5CF6', '#EC4899', '#06A6B8', '#E4472F', '#F2C40F', '#5B6BD6', '#7CB518'];
  return { col, RB, bake, at, I, GOOD, BAD, SEA, NAME, kid, truck, deer, pine, star, house, COLORS };
};
window.SANTA = { peer: 'naqs1216-santa', url: 'https://vaszero.github.io/main/naqs/game/', len: 180 };
