// 폰과 강사 화면이 함께 쓰는 게임 규칙. 모두에게 같은 순서로 빛과 먹구름이 내려옵니다.
export const DUR = 40, LEAD = 5;
function rng(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// [{t 떨어지기 시작, f 떨어지는 시간, x 0~1, k 0 빛 / 1 먹구름, n 이름 번호}]
export function drops(seed){
  const r = rng(seed % 1e9), out = []; let t = 0, x = .5;
  while (true){
    const u = t / DUR, f = 2.5 - u; if (t + f > DUR - .2) return out;
    const cloud = out.length > 2 && r() < .34; let nx = x + (r() < .5 ? -1 : 1) * (.16 + r() * .34);
    if (nx < .12) nx = .24 - nx; if (nx > .88) nx = 1.76 - nx; nx = Math.max(.12, Math.min(.88, nx));
    out.push({ t, f, x:nx, k:cloud ? 1 : 0, n:Math.floor(r() * 8) }); if (!cloud) x = nx; t += .62 - u * .24;
  }
}
// 빛을 많이 받은 순, 같으면 먹구름에 덜 닿은 순, 그다음은 가운데로 정확히 받은 순
export const rank = a => a.filter(p => p.s > 0).sort((a, b) => b.s - a.s || a.c - b.c || a.p - b.p);
