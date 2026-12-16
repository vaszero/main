// 「메이필드 눈싸움」 폰과 강사 화면이 함께 쓰는 규칙
import { ORDER } from './content.js';
// 던진 눈은 FLY초 뒤 도착. 그 순간 피하는 중(DODGE초)이면 안 맞음. 피한 뒤 COOL초 동안은 다시 못 피함
export const DUR = 45, LEAD = 5, FLY = 1.2, LOAD = .9, DODGE = .75, COOL = 1.3, GAP = 1.4;
export const HATS = ['산타 모자', '신사 모자', '털모자'], FACES = ['방긋', '윙크', '메롱', '하트'];
export const hash = s => { let h = 7; for (const c of String(s)) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0; return h; };
export const hatOf = (id, h) => Number.isInteger(h) && HATS[h] ? h : hash(id) % 3;
export const faceOf = (id, f) => Number.isInteger(f) && FACES[f] ? f : (hash(id) >> 3) % 4;
// 왼쪽(0)과 오른쪽(1)으로 나눔: 인원은 한 명 차이 안, 색도 양쪽에 고르게
export function teams(list){
  const m = {}; [...list].sort((a, b) => ORDER.indexOf(a.c) - ORDER.indexOf(b.c) || (a.id < b.id ? -1 : 1)).forEach((p, i) => { m[p.id] = i % 2; }); return m;
}
// 적게 맞은 순서. 같으면 많이 맞힌 순서. 끝까지 던진 사람만(숨어만 있으면 빠짐)
export function rank(list, t){
  const ok = list.filter(p => p.n >= Math.min(5, t / 6) && p.l > t - 15), a = ok.length ? ok : list.filter(p => p.n > 0);
  return a.sort((x, y) => x.r - y.r || y.s - x.s || x.n - y.n);
}
