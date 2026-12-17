// 나의 색 결과지: A4 두 장을 폰에서 직접 그림(서버로 보내지 않음). 문구는 정경 대표의 익산 결과지 기준
import { COLORS, DEEP, READ, PRAISE, ADVICE, HEALX, pairSay, spentOf, spentSay } from './content.js?v=d1217z';
const logo = new Image(); logo.src = 'img/logo_w.svg';
const W = 1240, H = 1754, K = '#223b38', SF = '"Noto Serif KR"';
function paper(){
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); x.fillStyle = '#faf6ee'; x.fillRect(0, 0, W, H);
  const T = (s, px, X, y, col = K, wt = 800, max = 1060, f = 'Pretendard') => { do { x.font = `${wt} ${px}px ${f}, sans-serif`; px -= 1; } while (x.measureText(s).width > max && px > 18); x.fillStyle = col; x.fillText(s, X, y); return x.measureText(s).width; };
  const P = (s, px, X, y, max, lh = 1.45, col = K, wt = 700) => { x.font = `${wt} ${px}px Pretendard, sans-serif`; x.fillStyle = col; let l = ''; s.split(' ').forEach(w => { const z = (l + ' ' + w).trim(); if (x.measureText(z).width > max && l){ x.fillText(l, X, y); y += px * lh; l = w; } else l = z; }); x.fillText(l, X, y); return y + px * lh; };
  const R = (X, y, a, b, r, col) => { x.fillStyle = col; x.beginPath(); if (x.roundRect) x.roundRect(X, y, a, b, r); else x.rect(X, y, a, b); x.fill(); };
  const win = (X, y, w, h, col) => { const a = p => { x.beginPath(); x.moveTo(X - p, y + h + p); x.lineTo(X - p, y + w / 2); x.arc(X + w / 2, y + w / 2, w / 2 + p, Math.PI, 0); x.lineTo(X + w + p, y + h + p); x.closePath(); }; const g = x.createRadialGradient(X + w / 2, y + h / 2, 30, X + w / 2, y + h / 2, 420); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)'); x.globalAlpha = .4; x.fillStyle = g; x.fillRect(X - 400, 0, W - X + 400, 520); x.globalAlpha = 1; a(16); x.fillStyle = '#c9a468'; x.fill(); a(0); x.fillStyle = col; x.fill(); x.fillStyle = '#c9a468'; x.fillRect(X + w / 2 - 5, y, 10, h); x.fillRect(X, y + h * .44, w, 10); };
  const foot = n => { x.fillStyle = '#2f4d4a'; x.fillRect(0, H - 110, W, 110); T('2026. 12. 17. 메이필드데이, 온티어 기업교육연구소 소장 정경', 30, 80, H - 62, '#fff', 800); T('검사나 진단이 아니라 나를 들여다보는 질문입니다', 26, 80, H - 24, '#fff', 700, 760); T(`${n} / 2`, 32, 860, H - 44, '#f4d097', 900); if (logo.naturalWidth) x.drawImage(logo, 960, H - 88, 200, 200 * logo.naturalHeight / logo.naturalWidth); };
  return { cv, x, T, P, R, win, foot };
}
export async function sheets(me){
  await Promise.all(['700 120px "Noto Serif KR"', '900 40px Pretendard', '800 40px Pretendard', '700 40px Pretendard'].map(f => document.fonts.load(f, '나의 색 결과지 힐링 컬러')));
  const id = me.color, c = COLORS[id], h = COLORS[c.heal], rd = READ[id], HX = HEALX[c.heal];
  // ---------- 1쪽: 나의 색 ----------
  const a = paper(); { const { x, T, P, R, win, foot } = a;
    x.fillStyle = '#f0e7d6'; x.fillRect(0, 0, W, 520); win(890, 90, 230, 330, c.glow);
    T('나의 색 결과지', 38, 80, 100, '#8f6427', 900); T(`${me.name} 님의 색`, 56, 80, 200, K, 700, 720, SF); T(c.ko, 170, 76, 370, DEEP[id], 700, 720, SF); T(c.light, 46, 80, 460, K, 900, 720);
    T(rd.slice(0, 5).map(k => '#' + k).join('  '), 38, 80, 595, K, 900); P(rd[5], 34, 80, 655, 1080);
    const two = (X, y, t, l) => { R(X, y, 530, 270, 6, '#fff'); T(t, 32, X + 34, y + 58, K, 900); l.forEach((s, i) => T(s, 36, X + 34, y + 122 + i * 56, K, 800, 462)); };
    two(80, 765, '밝은 면', c.lt); two(630, 765, '지치면 나오는 그늘', [...c.sd, c.tired]);
    R(80, 1060, 1080, 120, 6, '#fff'); T('지치면 나타나는 신호', 30, 114, 1106, K, 900); T(rd[6], 36, 114, 1156, K, 800, 1010);
    R(80, 1205, 1080, 225, 6, c.hex); T('셀프 칭찬', 30, 114, 1256, c.on, 900); T(`“${PRAISE[id][0]}”`, 42, 110, 1318, c.on, 900, 1010); T(`“${PRAISE[id][1]}”`, 42, 110, 1380, c.on, 900, 1010);
    const s = me.m ? spentOf(me.m) : null; R(80, 1455, 530, 150, 6, '#fff'); T('올해 쓴 마음', 30, 114, 1506, K, 900); if (s == null) T('통장을 정리하지 않았어요', 34, 114, 1568, K, 800, 462); else { T(`${s}%`, 62, 112, 1578, '#8f6427', 900); P(spentSay(s), 25, 280, 1540, 310, 1.35, K, 800); }
    R(630, 1455, 530, 150, 6, '#fff'); T(`오늘 끌린 색, ${COLORS[me.now].ko}`, 30, 664, 1506, K, 900); P(pairSay(me.fav, me.now), 31, 664, 1554, 470, 1.35, K, 800); foot(1);
  }
  // ---------- 2쪽: 힐링 컬러와 2027년의 나 ----------
  const b = paper(); { const { x, T, P, R, win, foot } = b;
    x.fillStyle = '#f0e7d6'; x.fillRect(0, 0, W, 520); win(890, 90, 230, 330, h.glow);
    T(`지친 날, ${c.ko}의 힐링 컬러`, 46, 80, 130, '#8f6427', 900, 740); T(h.ko, 170, 76, 310, DEEP[c.heal], 700, 720, SF); T(c.hl, 46, 80, 400, K, 900, 740); T(HX[0], 34, 80, 460, K, 800, 740);
    R(80, 560, 1080, 170, 6, h.hex); T('먼저 이것부터', 30, 114, 610, h.on, 900); T(c.act.join(', '), 44, 112, 682, h.on, 900, 1010);
    [['눈으로 채우기', HX[1]], ['몸으로 쉬기', HX[2]], ['마음으로 쉬기', HX[3]]].forEach(([t, l], i) => { const y = 755 + i * 165; R(80, y, 1080, 145, 6, '#fff'); T(t, 34, 114, y + 84, K, 900, 250); l.forEach((s, k) => T(s, 36, 390, y + 62 + k * 52, K, 800, 740)); });
    R(80, 1250, 1080, 140, 6, '#fff'); T('3분 힐링', 34, 114, 1332, K, 900, 250); P(HX[4], 34, 390, 1305, 740, 1.45, K, 800);
    const w = me.w, wc = w ? COLORS[w.c] : c; R(80, 1415, 1080, 195, 6, '#2f4d4a'); T(w ? '2027년 나의 소원' : '나에게 해 줄 말', 32, 114, 1468, '#f4d097', 900); T(w ? w.t : ADVICE[id], 64, 112, 1540, '#fffaf0', 700, 1010, SF); if (w) T(`“${ADVICE[id]}”`, 32, 112, 1588, '#fff', 800, 1010); foot(2);
  }
  return [a.cv, b.cv];
}
export async function toPDF(jpgs, w, h){
  const e = new TextEncoder(), out = [], off = [], N = jpgs.length; let n = 0; const total = 2 + N * 3, draw = 'q 595.28 0 0 841.89 0 0 cm /I Do Q';
  const add = b => { if (typeof b === 'string') b = e.encode(b); out.push(b); n += b.length; }, obj = (i, s) => { off[i] = n; add(`${i} 0 obj\n${s}`); };
  add('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>\nendobj\n'); obj(2, `<</Type/Pages/Kids[${jpgs.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]/Count ${N}>>\nendobj\n`);
  for (let i = 0; i < N; i++){
    const img = new Uint8Array(await jpgs[i].arrayBuffer()), p = 3 + i * 3;
    obj(p, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${p + 1} 0 R>>>>/Contents ${p + 2} 0 R>>\nendobj\n`);
    obj(p + 1, `<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${img.length}>>\nstream\n`); add(img); add('\nendstream\nendobj\n');
    obj(p + 2, `<</Length ${draw.length}>>\nstream\n${draw}\nendstream\nendobj\n`);
  }
  const x = n; add(`xref\n0 ${total + 1}\n0000000000 65535 f \n${Array.from({ length:total }, (_, i) => String(off[i + 1]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${total + 1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(out, { type:'application/pdf' });
}
