// 3D 공용 도구: 유광 재질, 반사 환경, 그림자 조명, 이름표
import * as T from './three.module.min.js';
import { COLORS } from './content.js';
export { T };
export const V = (x, y, z) => new T.Vector3(x, y, z);
export const mat = (c, o = {}) => new T.MeshStandardMaterial({ color:c, roughness:.45, metalness:.05, ...o });
export const gloss = (c, o = {}) => new T.MeshPhysicalMaterial({ color:c, roughness:.22, metalness:.02, clearcoat:1, clearcoatRoughness:.12, envMapIntensity:1.1, ...o });
export const gold = (o = {}) => mat('#ffc933', { metalness:.55, roughness:.26, envMapIntensity:1.4, ...o });
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = !m.transparent; return o; };
export const sph = (r, s = 24) => new T.SphereGeometry(r, s, Math.round(s * .7));
export const cyl = (a, b, h, s = 32) => new T.CylinderGeometry(a, b, h, s);
export const box = (a, b, c) => new T.BoxGeometry(a, b, c);
export const rbox = (w, h, d, r = .15) => {                       // 모서리가 둥근 상자
  const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2);
  const b = Math.min(.06, d * .2), g = new T.ExtrudeGeometry(s, { depth:d - b * 2, bevelSize:b, bevelThickness:b, bevelSegments:3, curveSegments:8 }); g.translate(0, 0, -d / 2 + b); return g;
};
export const group = (...a) => { const g = new T.Group(); g.add(...a); return g; };
export const hexOf = c => COLORS[c]?.hex || '#f3c13a';
export const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c);
})();
export function label(text, { fg = '#14201F', bg = '#fff', px = 56, h = 1 } = {}){
  const c = document.createElement('canvas'), x = c.getContext('2d'), font = `800 ${px}px Pretendard, sans-serif`;
  x.font = font; c.width = x.measureText(text).width + px; c.height = px * 1.55; x.font = font;
  x.fillStyle = bg; x.beginPath(); x.roundRect(0, 0, c.width, c.height, px * .4); x.fill();
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, c.width / 2, c.height / 2 + px * .05);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const s = new T.Sprite(new T.SpriteMaterial({ map:t, transparent:true, depthWrite:false })); s.scale.set(h * c.width / c.height, h, 1); return s;
}
// 유광 재질에 비칠 스튜디오 조명(밝은 판 여러 장)
let env = null;
export function makeEnv(r){
  const s = new T.Scene(); s.background = new T.Color('#6d7478');
  [[0, 9, 0, 9, .1, 9, 5], [-9, 3, 3, .1, 6, 7, 3], [9, 4, -2, .1, 5, 6, 2.4], [0, 3, 10, 8, 3, .1, 2], [0, -8, 0, 20, .1, 20, .35]].forEach(([x, y, z, a, b, c, i]) => { const m = new T.Mesh(box(a, b, c), new T.MeshBasicMaterial({ color:new T.Color(i, i * .97, i * .92) })); m.position.set(x, y, z); s.add(m); });
  const p = new T.PMREMGenerator(r); env = p.fromScene(s, .04).texture; p.dispose(); return env;
}
export function lights(s, { sky = .55, sun = 1.9, range = 14, pos = [6, 12, 9], env:e = .75, shadow = true } = {}){
  s.add(new T.HemisphereLight('#eef4ff', '#7a7466', sky)); const d = new T.DirectionalLight('#fff3df', sun); d.position.set(...pos); s.add(d, d.target);
  if (shadow){ d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left:-range, right:range, top:range, bottom:-range, near:1, far:60 }); d.shadow.bias = -.0006; d.shadow.normalBias = .03; d.shadow.radius = 6; }
  s.environment = env; s.userData.env = e; s.traverse(() => {}); return d;
}
export function floor(s, c, y = 0, rough = .75){ const f = mesh(new T.CircleGeometry(90, 64), mat(c, { roughness:rough, envMapIntensity:.35 }), 0, y, 0); f.rotation.x = -Math.PI / 2; f.castShadow = false; s.add(f); return f; }
export function snow(s, n, w, h){
  const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([(Math.random() - .5) * w, Math.random() * h, (Math.random() - .5) * w], i * 3);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
  s.add(new T.Points(g, new T.PointsMaterial({ map:glowTex, size:.17, transparent:true, depthWrite:false, color:'#fff' })));
  return dt => { for (let i = 0; i < n; i++){ p[i * 3 + 1] -= dt * (.5 + (i % 5) * .12); p[i * 3] += Math.sin(p[i * 3 + 1] + i) * dt * .15; if (p[i * 3 + 1] < 0) p[i * 3 + 1] = h; } g.attributes.position.needsUpdate = true; };
}
export const bellGeo = r => new T.LatheGeometry([[0, 1], [.28, .97], [.5, .75], [.58, .3], [.68, -.2], [.95, -.6], [1, -.72], [.9, -.74]].map(p => new T.Vector2(p[0] * r, p[1] * r)), 32);
export function bell(r, x = 0, y = 0, z = 0){ const m = gold({ side:T.DoubleSide }), g = group(mesh(bellGeo(r), m), mesh(sph(r * .2, 14), m, 0, -r * .78)); g.position.set(x, y, z); return g; }
export function starGeo(R, d = .2){ const s = new T.Shape(); for (let i = 0; i < 10; i++){ const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? R * .45 : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const g = new T.ExtrudeGeometry(s, { depth:d, bevelSize:R * .09, bevelThickness:R * .09, bevelSegments:2 }); g.translate(0, 0, -d / 2); return g; }
export function heartGeo(R, d = .2){ const s = new T.Shape(); s.moveTo(0, -R); s.bezierCurveTo(-R * 1.5, 0, -R * .9, R * 1.15, 0, R * .4); s.bezierCurveTo(R * .9, R * 1.15, R * 1.5, 0, 0, -R); const g = new T.ExtrudeGeometry(s, { depth:d, bevelSize:R * .1, bevelThickness:R * .1, bevelSegments:3, curveSegments:14 }); g.translate(0, 0, -d / 2); return g; }
export function gift(w, c, rib = '#fff'){ const r = gloss(rib), b1 = mesh(new T.TorusGeometry(w * .2, w * .055, 10, 24), r, -w * .19, w * .62), b2 = b1.clone(); b1.rotation.z = .5; b2.position.x = w * .19; b2.rotation.z = -.5; return group(mesh(rbox(w, w, w, w * .06), gloss(c)), mesh(box(w * .18, w * 1.03, w * 1.03), r), mesh(box(w * 1.03, w * 1.03, w * .18), r), b1, b2); }
// 메이필드의 종탑을 단순하게 옮긴 건물
export function tower(){
  const wall = mat('#f0dfc0', { roughness:.9 }), roof = mat('#6b4033', { roughness:.8 }), win = new T.MeshBasicMaterial({ color:'#ffd27a' }), sn = mat('#f5f9fb', { roughness:1 });
  const g = group(mesh(box(3, 10, 3), wall, 0, 5), mesh(box(3.5, .35, 3.5), wall, 0, 10), mesh(box(9, 4.4, 4), wall, 5.4, 2.2, -.4));
  [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]].forEach(([x, z]) => g.add(mesh(box(.5, 2.2, .5), wall, x, 11.2, z)));
  const r = mesh(new T.ConeGeometry(2.9, 2.6, 4), roof, 0, 13.6); r.rotation.y = Math.PI / 4; g.add(r); const c = mesh(new T.ConeGeometry(1.4, 1.25, 4), sn, 0, 14.4); c.rotation.y = Math.PI / 4; g.add(c);
  const r2 = mesh(cyl(1.6, 2.9, 1.5, 4), roof, 5.4, 5.1, -.4); r2.rotation.y = Math.PI / 4; r2.scale.x = 2.2; r2.scale.z = 1; g.add(r2);
  g.add(bell(.75, 0, 11));
  for (let y = 2; y < 9; y += 2.3) g.add(mesh(box(.7, 1.2, .1), win, 0, y, 1.53));
  for (let x = 3; x < 10; x += 1.6) g.add(mesh(box(.7, 1.2, .1), win, x, 2.6, 1.63));
  return g;
}
export const ease = u => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
