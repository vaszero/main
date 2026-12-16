// 감정 통장 장면: 저금통 / 동전 탑 / 펼친 통장 / 색 구슬
import { T, V, mat, gloss, gold, mesh, sph, cyl, box, rbox, group, lights, floor, ease, hexOf } from './kit.js';
import { ORDER, BANK, won } from './content.js';
const CREAM = '#f3ede1';
const studio = (o = {}) => { const s = new T.Scene(); s.background = new T.Color(CREAM); s.fog = new T.Fog(CREAM, 26, 60); lights(s, { sky:.8, sun:1.7, ...o }); floor(s, '#f1e9da'); return s; };
const coinMesh = n => { const c = new T.InstancedMesh(cyl(.5, .5, .13, 36), gold(), n); c.castShadow = c.receiveShadow = true; c.frustumCulled = false; return c; };
const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S1 = V(1, 1, 1);

export function pigScene(){
  const s = studio(), cam = new T.PerspectiveCamera(32, 16 / 9, .1, 100);
  const pk = gloss('#f48aa9'), dk = gloss('#d95f85'), ink = gloss('#14201F');
  const body = mesh(sph(2.5, 56), pk, 0, 3.1); body.scale.set(1.18, 1, 1);
  const head = group(mesh(sph(1.45, 44), pk), mesh(cyl(.62, .68, .5, 36), dk, 0, -.15, 1.4), mesh(sph(.12), ink, -.2, -.12, 1.64), mesh(sph(.12), ink, .2, -.12, 1.64), mesh(sph(.17), ink, -.55, .4, 1.22), mesh(sph(.17), ink, .55, .4, 1.22), mesh(sph(.055), mat('#fff'), -.5, .47, 1.37), mesh(sph(.055), mat('#fff'), .6, .47, 1.37)); head.children[1].rotation.x = Math.PI / 2;
  [-1, 1].forEach(k => { const e = mesh(new T.ConeGeometry(.5, .9, 24), dk, k * .85, 1.15, .1); e.rotation.z = -k * .45; e.scale.z = .5; head.add(e); const ch = mesh(sph(.24), gloss('#ff6f91'), k * .95, -.15, 1.02); ch.scale.z = .4; head.add(ch); });
  head.position.set(1.5, 3.7, 1.75); head.rotation.y = .42;
  const pig = group(body, head, mesh(rbox(1.25, .2, .3, .09), ink, -.3, 5.56, .1)); pig.children[2].rotation.x = -Math.PI / 2;
  [[-1.4, 1.2], [1.3, 1.2], [-1.4, -1.1], [1.3, -1.1]].forEach(([x, z]) => pig.add(mesh(cyl(.55, .5, 1.5), dk, x, .75, z)));
  const tail = mesh(new T.TorusGeometry(.35, .1, 12, 30, 5), dk, -3.05, 3.5); tail.rotation.y = 1.2; pig.add(tail);
  // 산타 모자
  const hat = group(mesh(new T.ConeGeometry(.85, 1.7, 32), gloss('#d8232a'), 0, .8), mesh(new T.TorusGeometry(.8, .2, 14, 40), mat('#fff', { roughness:1 }), 0, 0), mesh(sph(.27), mat('#fff', { roughness:1 }), 0, 1.75)); hat.children[1].rotation.x = Math.PI / 2; hat.position.set(0, 1.3, 0); hat.rotation.z = -.2; head.add(hat);
  s.add(pig);
  const N = 130, coins = coinMesh(N), rest = [], fall = []; s.add(coins);
  for (let i = 0; i < N; i++){ const a = i * 2.4, r = 3.6 + (i % 9) * .33 + (i > 60 ? .6 : 0); rest.push({ p:V(Math.cos(a) * r * 1.25, .075 + (i % 4) * .13, Math.sin(a) * r * .8 + .6), r:[(i % 4) * .03, i, 0] }); }
  let n = 0, bump = 0;
  return { s, cam, set(){}, count(v, t){ while (n < v && n < N) { fall.push({ i:n, t:t + fall.length * .04 }); n++; } if (v < n){ n = v; fall.length = 0; for (let i = v; i < N; i++) rest[i].on = false; } },
    tick(t, dt, W, H){
      for (let i = 0; i < N; i++){ if (!rest[i].on || i >= n){ M.makeScale(0, 0, 0); coins.setMatrixAt(i, M); } }
      fall.forEach(f => { const u = (t - f.t) / .75; if (u < 0) return; if (u >= 1){ if (!rest[f.i].on){ rest[f.i].on = true; bump = 1; } const w = Math.min(1, (u - 1) * 2), p = rest[f.i].p; E.set(...rest[f.i].r); M.compose(V(p.x, p.y + Math.abs(Math.sin(w * 6.28)) * (1 - w) * 1.1, p.z), Q.setFromEuler(E), S1); coins.setMatrixAt(f.i, M); f.done = w >= 1; return; } E.set(Math.PI / 2, 0, u * 12); M.compose(V(-.3, 5.4 + (1 - u * u) * 6, .1), Q.setFromEuler(E), S1); coins.setMatrixAt(f.i, M); });
      for (let k = fall.length - 1; k >= 0; k--) if (fall[k].done) fall.splice(k, 1);
      coins.instanceMatrix.needsUpdate = true; bump = Math.max(0, bump - dt * 4); pig.scale.set(1 + bump * .05, 1 - bump * .05, 1 + bump * .05); head.rotation.z = Math.sin(t * 1.3) * .05;
      pig.rotation.y = Math.sin(t * .4) * .14; cam.position.set(Math.sin(t * .15) * .8, 5.6, 19.5); cam.lookAt(0, 3.5, 0); cam.setViewOffset(W, H, -W * .2, 0, W, H);
    } };
}

export function towerScene(){
  const s = studio({ range:13 }), cam = new T.PerspectiveCamera(30, 16 / 9, .1, 100), X = [-7.8, -2.6, 2.6, 7.8], C = ['#2E9E4F','#1E88E5','#FFC81E','#E5322D'];
  X.forEach((x, i) => s.add(mesh(cyl(1.75, 1.9, .4, 64), gloss(C[i]), x, .2)));
  const coins = coinMesh(140); s.add(coins); let n = [0, 0, 0, 0], at = 0;
  return { s, cam, set(){ at = -1; }, data(v){ n = v; }, tick(t, dt, W, H){
    if (at < 0) at = t; let k = 0; const max = Math.max(1, ...n), h = Math.min(.42, 5.8 / max);
    n.forEach((c, i) => { for (let j = 0; j < c && k < 140; j++, k++){ const u = (t - at - .3 - j * Math.min(.08, 2.4 / max)) / .4, e = ease(u), y = .4 + h * (j + .5) + (1 - e) * 7; if (u <= 0) M.makeScale(0, 0, 0); else { E.set(0, j * 1.7, 0); M.compose(V(X[i] + Math.sin(j * 2.3 + i) * .07, y, Math.cos(j * 3.1) * .07), Q.setFromEuler(E), V(2.5, h / .13 * .93, 2.5)); } coins.setMatrixAt(k, M); } });
    for (; k < 140; k++){ M.makeScale(0, 0, 0); coins.setMatrixAt(k, M); }
    coins.instanceMatrix.needsUpdate = true; cam.position.set(Math.sin(t * .2) * 1.2, 6.2, 26); cam.lookAt(0, 4.35, 0); cam.setViewOffset(W, H, 0, 0, W, H);
  } };
}

function page(title, rows, color, tot){
  const c = document.createElement('canvas'); c.width = 1300; c.height = 1500; const x = c.getContext('2d');
  x.fillStyle = '#fffdf6'; x.fillRect(0, 0, 1300, 1500); x.strokeStyle = '#dfe8e2'; x.lineWidth = 3; for (let y = 250; y < 1500; y += 62){ x.beginPath(); x.moveTo(50, y); x.lineTo(1250, y); x.stroke(); }
  x.fillStyle = color; x.beginPath(); x.roundRect(50, 50, 1200, 150, 26); x.fill(); x.fillStyle = '#fff'; x.font = '900 84px Pretendard'; x.textBaseline = 'middle'; x.fillText(title, 95, 128);
  rows.forEach((r, i) => {
    const y = 262 + i * 405; x.fillStyle = '#fffdf6'; x.fillRect(40, y, 1220, 380); x.fillStyle = '#14201F'; x.textBaseline = 'alphabetic'; x.font = '800 78px Pretendard';
    const w = r.s.split(' '), L = ['']; w.forEach(q => { const z = (L[L.length - 1] + ' ' + q).trim(); if (x.measureText(z).width > 1180 && L[L.length - 1]) L.push(q); else L[L.length - 1] = z; });
    L.slice(0, 2).forEach((l, k) => x.fillText(l, 60, y + 100 + k * 96));
    x.font = '900 82px Pretendard'; x.fillStyle = color; x.fillText(`${won(r.a)}`, 60, y + 310); x.textAlign = 'right'; x.fillStyle = '#14201F'; x.fillText(`${r.n}명`, 1240, y + 310); x.textAlign = 'left'; x.fillStyle = '#14201F'; x.fillRect(50, y + 362, 1200, 5);
  });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function bookScene(){
  const s = studio({ range:12, pos:[-5, 10, 12] }), cam = new T.PerspectiveCamera(30, 16 / 9, .1, 100), cover = gloss('#1E3433', { clearcoat:.5 }), W0 = 7.4, H0 = 8.54;
  const leaf = k => { // 가운데가 살짝 들린 종이
    const g = new T.PlaneGeometry(W0, H0, 24, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++){ const u = (p.getX(i) * k + W0 / 2) / W0; p.setZ(i, Math.sin(Math.min(1, u * 1.15) * Math.PI) * .32 + .2); } g.computeVertexNormals();
    const m = mesh(g, new T.MeshStandardMaterial({ roughness:.95, envMapIntensity:.35 }), k * W0 / 2, 0, 0), b = mesh(rbox(W0 + .35, H0 + .4, .2, .2), cover, k * (W0 / 2 + .1), 0, -.12), pp = mesh(box(W0 - .05, H0 - .05, .18), mat('#efe8d8'), k * W0 / 2, 0, .03); const q = group(b, pp, m); q.userData.m = m; return q; };
  const L = leaf(-1), R = leaf(1), book = group(L, R); book.position.set(0, 5.3, 0); s.add(book);
  const coins = coinMesh(26); for (let i = 0; i < 26; i++){ const k = i < 13 ? -1 : 1, j = i % 13; E.set(0, j, 0); M.compose(V(k * (8.6 + (j > 7 ? 1.1 : 0)), .1 + (j > 7 ? j - 8 : j) * .16, 1.6 + (j > 7 ? .5 : 0)), Q.setFromEuler(E), V(1.2, 1.2, 1.2)); coins.setMatrixAt(i, M); } s.add(coins);
  let at = 0, key = '';
  return { s, cam, set(){ at = -1; }, data(cnt, fonts){
      const k = cnt.join() + fonts; if (k === key) return; key = k; const rows = BANK.map((b, i) => ({ s:b[0], a:b[1], n:cnt[i] || 0 })).sort((a, b) => b.n - a.n || Math.abs(b.a) - Math.abs(a.a));
      [[L, '가장 많이 들어온 마음', rows.filter(r => r.a > 0), '#1B6FC2'], [R, '가장 많이 빠져나간 마음', rows.filter(r => r.a < 0), '#C9252B']].forEach(([p, t, r, c]) => { const m = p.userData.m.material; m.map?.dispose(); m.map = page(t, r.slice(0, 3), c); m.needsUpdate = true; }); },
    tick(t, dt, W, H){ if (at < 0) at = t; const e = ease((t - at) / 1.1); L.rotation.y = (1 - e) * 1.45 + .07; R.rotation.y = -(1 - e) * 1.45 - .07; book.rotation.x = -.13 + Math.sin(t * .7) * .012; book.rotation.y = Math.sin(t * .5) * .035; cam.position.set(0, 5.7, 19.4); cam.lookAt(0, 5.05, 0); cam.setViewOffset(W, H, 0, 0, W, H); } };
}

// 색 구슬 9개: 색채심리 설명과 강사 소개 배경
export function orbScene(){
  const s = studio({ range:12 }), cam = new T.PerspectiveCamera(32, 16 / 9, .1, 100), g = new T.Group(); s.add(g);
  const P = [[0, 2, 0, 2], [-3.4, 1.5, .8, 1.5], [3.2, 1.45, .9, 1.45], [-1.6, 1.05, 2.9, 1.05], [1.5, 1.1, 2.8, 1.1], [-5.1, .95, 2.4, .95], [4.9, .95, 2.5, .95], [-2.2, 4.1, -.3, 1.2], [2.1, 4.2, -.4, 1.25]];
  const os = ORDER.map((c, i) => { const r = P[i][3], cap = group(mesh(cyl(r * .2, r * .24, r * .22), gold(), 0, r * 1.02), mesh(new T.TorusGeometry(r * .13, r * .035, 10, 24), gold(), 0, r * 1.22)), o = group(mesh(sph(r, 56), gloss(hexOf(c), { envMapIntensity:1.5 })), cap); cap.rotation.z = (i % 3 - 1) * .4; o.position.set(...P[i].slice(0, 3)); g.add(o); return o; });
  let shift = 0, down = 0, z = 18, at = 0;
  return { s, cam, set(o){ shift = o.shift ?? 0; z = o.z ?? 18; down = o.down ?? 0; at = -1; }, tick(t, dt, W, H){ if (at < 0) at = t; os.forEach((o, i) => { const u = t - at - i * .09, b = u < 1.2 ? Math.abs(Math.cos(u * 5)) * Math.exp(-u * 3.2) : 0; o.position.y = P[i][1] + (u < 0 ? 9 : b * 4); o.rotation.y = Math.sin(t * .5 + i) * .5; }); cam.position.set(Math.sin(t * .2) * 1.2, 4.6, z); cam.lookAt(0, 2.6, 0); cam.setViewOffset(W, H, -shift * W, -down * H, W, H); } };
}
