// 폰에 그리는 눈사람. x 가운데, y 발끝, r 몸통 반지름. o = { c 모자 색, h 모자, f 표정, team 목도리 색 }
export function drawMan(cx, x, y, r, o){
  const dot = (a, b, q) => { cx.beginPath(); cx.arc(a, b, q, 0, 7); cx.fill(); };
  const ball = (a, b, q) => { const g = cx.createRadialGradient(a - q * .35, b - q * .4, q * .1, a, b, q); g.addColorStop(0, '#fff'); g.addColorStop(.65, '#eef5f8'); g.addColorStop(1, '#b9ccd6'); cx.fillStyle = g; dot(a, b, q); };
  const rr = (a, b, w, h, q) => { cx.beginPath(); if (cx.roundRect) cx.roundRect(a, b, w, h, q); else cx.rect(a, b, w, h); cx.fill(); };
  const R = r * .74, hy = y - r * 2.35, ink = '#14201F';
  cx.save(); cx.lineCap = 'round';
  cx.strokeStyle = '#6B4A2B'; cx.lineWidth = r * .11; cx.beginPath(); cx.moveTo(x - r * .8, y - r * 1.2); cx.lineTo(x - r * 1.45, y - r * 1.85); cx.moveTo(x + r * .8, y - r * 1.2); cx.lineTo(x + r * 1.45, y - r * 1.85); cx.stroke();
  ball(x, y - r * .92, r); ball(x, hy, R);
  cx.fillStyle = ink; dot(x, y - r * 1.05, r * .08); dot(x, y - r * .7, r * .08);
  cx.fillStyle = o.team; rr(x - R * .92, hy + R * .62, R * 1.84, R * .42, R * .2); rr(x + R * .25, hy + R * .75, R * .42, R * 1.05, R * .14);
  // 표정
  const ex = R * .34, ey = hy - R * .08; cx.fillStyle = cx.strokeStyle = ink; cx.lineWidth = R * .1;
  const heart = (a, b, q) => { cx.fillStyle = '#E0272D'; cx.beginPath(); cx.moveTo(a, b + q); cx.bezierCurveTo(a - q * 1.6, b - q * .1, a - q * .8, b - q * 1.2, a, b - q * .35); cx.bezierCurveTo(a + q * .8, b - q * 1.2, a + q * 1.6, b - q * .1, a, b + q); cx.fill(); cx.fillStyle = ink; };
  if (o.f === 3){ heart(x - ex, ey, R * .2); heart(x + ex, ey, R * .2); }
  else { dot(x - ex, ey, R * .11); if (o.f === 1){ cx.beginPath(); cx.arc(x + ex, ey + R * .06, R * .15, 3.5, 5.9); cx.stroke(); } else dot(x + ex, ey, R * .11); }
  cx.fillStyle = '#F57C00'; cx.beginPath(); cx.moveTo(x, hy + R * .08); cx.lineTo(x + R * .55, hy + R * .22); cx.lineTo(x, hy + R * .3); cx.fill();
  cx.beginPath(); cx.arc(x - R * .05, hy + R * .22, R * .34, .35, 2.5); cx.stroke();
  if (o.f === 2){ cx.fillStyle = '#F0668A'; rr(x - R * .22, hy + R * .52, R * .26, R * .3, R * .12); }
  // 모자
  const t = hy - R * .55; cx.fillStyle = o.c;
  if (o.h === 1){ rr(x - R * .95, t - R * .12, R * 1.9, R * .22, R * .1); rr(x - R * .58, t - R * 1.05, R * 1.16, R * 1.05, R * .1); cx.fillStyle = '#fff'; cx.fillRect(x - R * .58, t - R * .38, R * 1.16, R * .22); }
  else {
    if (o.h === 0){ cx.beginPath(); cx.moveTo(x - R * .78, t); cx.quadraticCurveTo(x - R * .1, t - R * 1.2, x + R * .55, t - R * 1.15); cx.quadraticCurveTo(x + R * .75, t - R * .5, x + R * .78, t); cx.fill(); }
    else { cx.beginPath(); cx.arc(x, t, R * .8, Math.PI, 0); cx.fill(); }
    cx.fillStyle = '#fff'; rr(x - R * .92, t - R * .14, R * 1.84, R * .32, R * .16); if (o.h === 0) dot(x + R * .6, t - R * 1.12, R * .2); else dot(x, t - R * .88, R * .22);
  }
  cx.restore();
}
