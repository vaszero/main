// 나의 감정서: A4 한 장을 폰에서 직접 그리고 PDF로 묶음(서버로 보내지 않음)
import { COLORS, BANK, LEVELS, levelOf, won } from './content.js';
const logo = new Image(); logo.src = 'img/logo_w.svg';
export async function sheet(me){
  await Promise.all(['900 120px "Noto Serif KR"', '900 40px Pretendard', '800 40px Pretendard', '700 40px Pretendard'].map(f => document.fonts.load(f, '나의 감정서')));
  const W = 1240, H = 1754, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d'), c = COLORS[me.color], h = COLORS[c.heal], w = COLORS[me.want || me.color], S = '"Noto Serif KR"', K = '#14201F';
  const T = (s, px, X, y, col = K, wt = 700, max = 1080, f = 'Pretendard') => { do { x.font = `${wt} ${px}px ${f}, sans-serif`; px -= 1; } while (x.measureText(s).width > max && px > 18); x.fillStyle = col; x.fillText(s, X, y); };
  const R = (X, y, a, b, r, col) => { x.fillStyle = col; x.beginPath(); if (x.roundRect) x.roundRect(X, y, a, b, r); else x.rect(X, y, a, b); x.fill(); };
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = c.hex; x.fillRect(0, 0, W, 430);
  x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 50; x.shadowOffsetY = 24; x.fillStyle = c.hex; x.beginPath(); x.arc(1000, 215, 170, 0, 7); x.fill(); x.restore();
  const g = x.createRadialGradient(940, 140, 8, 1000, 215, 175); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.3, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(0,0,0,.28)'); x.fillStyle = g; x.beginPath(); x.arc(1000, 215, 170, 0, 7); x.fill();
  T('나의 감정서', 40, 80, 92, c.on, 800); T(`${me.name} 님은`, 50, 80, 176, c.on, 800, 700); T(c.ko, 130, 76, 306, c.on, 900, 700, S); T(c.light, 48, 80, 384, c.on, 800, 700);
  let y = 470;
  if (me.b != null){
    const l = LEVELS[levelOf(me.b)], it = me.items.map(i => BANK[i]), p = it.filter(b => b[1] > 0).sort((a, b) => b[1] - a[1])[0], m = it.filter(b => b[1] < 0).sort((a, b) => a[1] - b[1])[0];
    R(70, y, 1100, 270, 26, '#f7f1e2'); T('올해의 감정 통장', 30, 110, y + 54, K, 800); T(won(me.b), 78, 108, y + 144, me.b < 0 ? '#C0202A' : K, 900, 480); T(l.ko, 34, 110, y + 196, K, 900);
    T('가장 큰 입금', 26, 620, y + 54, '#1458A6', 900); T(p ? p[0] : '올해는 아껴 둔 해', 31, 620, y + 98, K, 700, 520);
    T('가장 큰 출금', 26, 620, y + 152, '#C0202A', 900); T(m ? m[0] : '크게 새어 나간 마음 없음', 31, 620, y + 196, K, 700, 520); T(l.say, 28, 110, y + 244, K, 700, 1020); y += 320;
  } else y += 14;
  const sec = (t, X, v) => T(t, 30, X, v, '#4A3F2A', 900);
  sec('나의 힘', 80, y + 30); c.good.forEach((s, i) => T(s, 35, 80, y + 82 + i * 50, K, 700, 500)); sec('지치면 이렇게 돼요', 650, y + 30); T(c.stress, 35, 650, y + 82, K, 700, 520); T(c.tip, 35, 650, y + 132, K, 800, 520); y += 200;
  sec('나에게 보내는 칭찬', 80, y); c.praise.forEach((s, i) => T(s, 35, 80, y + 52 + i * 50, K, 700, 520)); sec(`지금 끌린 색은 ${w.ko}`, 650, y); T(me.wantSay, 35, 650, y + 52, K, 700, 520); y += 196;
  R(70, y, 1100, 372, 30, h.hex); T(`힐링 컬러 ${h.ko}`, 50, 110, y + 74, h.on, 900, 520, S); x.textAlign = 'right'; T(c.why, 34, 1130, y + 72, h.on, 800, 520); x.textAlign = 'left';
  ['지금 1분', '일터에서', '퇴근 후'].forEach((t, i) => { R(100, y + 104 + i * 84, 1040, 72, 16, '#fff'); T(t, 32, 126, y + 151 + i * 84, K, 900); T(c.care[i], 34, 300, y + 151 + i * 84, K, 700, 820); }); y += 424;
  y += 12;
  T(me.wish ? `2027년 나의 소망: ${me.wish}` : `나 ${me.name}, 지칠 때는 “${c.care[2]}”부터`, 42, 80, y, K, 900, 1080, S);
  x.fillStyle = '#1E3433'; x.fillRect(0, H - 112, W, 112); T('2026. 12. 17. 메이필드데이, 강사 정경', 28, 80, H - 62, '#fff', 800); T('성격 검사가 아니라 나를 들여다보는 질문입니다', 23, 80, H - 27, '#fff', 600, 800);
  if (logo.naturalWidth) x.drawImage(logo, 950, H - 92, 210, 210 * logo.naturalHeight / logo.naturalWidth);
  return cv;
}
export async function toPDF(jpg, w, h){
  const img = new Uint8Array(await jpg.arrayBuffer()), e = new TextEncoder(), out = [], off = []; let n = 0;
  const add = b => { if (typeof b === 'string') b = e.encode(b); out.push(b); n += b.length; }, obj = (i, s) => { off[i] = n; add(`${i} 0 obj\n${s}`); }, draw = 'q 595.28 0 0 841.89 0 0 cm /I Do Q';
  add('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>\nendobj\n'); obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>\nendobj\n');
  obj(3, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>\nendobj\n');
  obj(4, `<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${img.length}>>\nstream\n`); add(img); add('\nendstream\nendobj\n');
  obj(5, `<</Length ${draw.length}>>\nstream\n${draw}\nendstream\nendobj\n`);
  const at = n; add(`xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map(i => String(off[i]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${at}\n%%EOF`);
  return new Blob(out, { type:'application/pdf' });
}
