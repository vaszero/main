// 나의 쉼 카드: A4 한 장을 폰에서 직접 그림(서버로 보내지 않음)
import { COLORS } from './content.js';
const logo = new Image(); logo.src = 'img/logo_w.svg';
export async function sheet(me){
  await Promise.all(['900 120px Hahmlet', '900 40px Pretendard', '800 40px Pretendard'].map(f => document.fonts.load(f, '나의 쉼 카드 색을 켜세요')));
  const W = 1240, H = 1754, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'), c = COLORS[me.color], h = COLORS[c.heal], S = 'Hahmlet', K = '#1a1630';
  const T = (s, px, X, y, col = K, wt = 800, max = 1060, f = 'Pretendard') => { do { x.font = `${wt} ${px}px ${f}, sans-serif`; px -= 1; } while (x.measureText(s).width > max && px > 18); x.fillStyle = col; x.fillText(s, X, y); };
  const R = (X, y, a, b, r, col) => { x.fillStyle = col; x.beginPath(); if (x.roundRect) x.roundRect(X, y, a, b, r); else x.rect(X, y, a, b); x.fill(); };
  x.fillStyle = '#fff8ea'; x.fillRect(0, 0, W, H); x.fillStyle = '#0c1630'; x.fillRect(0, 0, W, 800);
  // 불 켜진 내 방의 창문
  const wx = 830, wy = 130, ww = 300, wh = 420, arc = p => { x.beginPath(); x.moveTo(wx - p, wy + wh + p); x.lineTo(wx - p, wy + ww / 2); x.arc(wx + ww / 2, wy + ww / 2, ww / 2 + p, Math.PI, 0); x.lineTo(wx + ww + p, wy + wh + p); x.closePath(); };
  const g = x.createRadialGradient(980, 340, 40, 980, 340, 460); g.addColorStop(0, h.glow); g.addColorStop(1, 'rgba(12,22,48,0)'); x.globalAlpha = .6; x.fillStyle = g; x.fillRect(480, 0, 760, 800); x.globalAlpha = 1;
  arc(20); x.fillStyle = '#e9cf9f'; x.fill(); arc(0); x.fillStyle = h.glow; x.fill(); x.fillStyle = '#e9cf9f'; x.fillRect(wx + ww / 2 - 7, wy, 14, wh); x.fillRect(wx, wy + 180, ww, 14);
  T('나의 쉼 카드', 42, 90, 110, '#ffd27a', 900); T(`지친 ${c.ko},`, 78, 88, 250, '#fff', 900, 690, S); T(`${h.ko}의`, 150, 84, 420, h.glow, 900, 690, S); T('불을 켜세요', 104, 86, 550, '#fff', 900, 690, S); T(c.need, 50, 90, 690, '#ffd27a', 900, 1060);
  let y = 890; T(`${me.name} 님은 ${c.light}`, 46, 90, y, K, 900); y += 40;
  R(80, y, 1080, 190, 28, '#fff'); T('나에게 해 줄 말', 32, 120, y + 60, K, 900); T(`“${c.say}”`, 50, 116, y + 136, K, 900, 1000, S); y += 220;
  R(80, y, 1080, 270, 28, h.hex); T('이렇게 쉬어 보세요', 32, 120, y + 60, h.on, 900); c.todo.forEach((s, i) => T(`${i + 1}. ${s}`, 54, 118, y + 140 + i * 82, h.on, 900, 1000)); y += 345;
  T(`“${me.name}, ${c.praise}”`, 48, 90, y + 12, K, 900, 1060, S);
  x.fillStyle = '#0c1630'; x.fillRect(0, H - 130, W, 130); T('2026. 12. 17. 메이필드데이, 강사 정경', 30, 90, H - 74, '#fff', 800); T('성격 검사가 아니라 나를 들여다보는 질문입니다', 26, 90, H - 34, '#fff', 700, 760);
  if (logo.naturalWidth) x.drawImage(logo, 940, H - 106, 220, 220 * logo.naturalHeight / logo.naturalWidth);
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
