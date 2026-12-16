// 폰 게임 「메이필드 불 켜기」: 등불을 손가락으로 끌어 내 쉬는 색의 빛은 받고 먹구름은 피하기
import { COLORS, CLOUDS } from './content.js';
import { Store } from './store.js';
import { DUR, drops } from './game-core.js';

export function createGame({ me }){
  const wrap = document.querySelector('#game'), cv = wrap.querySelector('canvas'), x = cv.getContext('2d'), G = { on:false }; let W = 1, H = 1;
  const T = () => (Store.now() - G.t0) / 1000, rr = (a, b, w, h, r) => { x.beginPath(); if (x.roundRect) x.roundRect(a, b, w, h, r); else x.rect(a, b, w, h); };
  function size(){ const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); }
  addEventListener('resize', () => { if (G.on) size(); });
  const to = e => { G.to = Math.max(.07, Math.min(.93, e.clientX / W)); };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch { /* 일부 브라우저 */ } to(e); }); cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) to(e); });
  const send = () => { try { sessionStorage.setItem('mrestg', JSON.stringify({ t0:G.t0, s:G.s, c:G.c, p:G.p })); } catch { /* 저장 불가 */ } if (me().id) Store.set('g/' + me().id, { t0:G.t0, s:G.s, c:G.c, p:+(G.p / Math.max(1, G.s)).toFixed(4) }); G.sent = G.s; G.at = T(); };
  function orb(px, py, r, c){ const g = x.createRadialGradient(px, py, 0, px, py, r * 2.1); g.addColorStop(0, '#fff'); g.addColorStop(.28, c); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, r * 2.1, 0, 7); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(px - r * .3, py - r * .32, r * .3, 0, 7); x.fill(); }
  function cloud(px, py, r, s){ x.fillStyle = '#8f98ad'; x.beginPath(); for (const [a, b, q] of [[-1.05, .15, .72], [0, -.35, 1], [1.05, .1, .76], [.1, .35, .85]]){ x.moveTo(px + a * r + q * r, py + b * r); x.arc(px + a * r, py + b * r, q * r, 0, 7); } x.fill(); x.fillStyle = '#0b1022'; x.font = `900 ${r * .82}px Pretendard,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, px, py + 1); }
  function lantern(px, py, w, c, lit){
    if (lit > 0){ const g = x.createRadialGradient(px, py, 0, px, py, w * 2.2); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = .55 * lit; x.fillStyle = g; x.beginPath(); x.arc(px, py, w * 2.2, 0, 7); x.fill(); x.globalAlpha = 1; }
    x.strokeStyle = '#e9cf9f'; x.lineWidth = w * .09; x.beginPath(); x.arc(px, py - w * .62, w * .42, Math.PI, 0); x.stroke(); x.fillStyle = '#e9cf9f'; rr(px - w * .62, py - w * .62, w * 1.24, w * .2, 6); x.fill(); rr(px - w * .62, py + w * .6, w * 1.24, w * .2, 6); x.fill();
    x.fillStyle = lit > .5 ? '#fffbe9' : '#39415c'; rr(px - w * .5, py - w * .42, w, w * 1.02, 8); x.fill(); if (lit > .5){ x.fillStyle = c; x.globalAlpha = .75; rr(px - w * .5, py - w * .42, w, w * 1.02, 8); x.fill(); x.globalAlpha = 1; } x.fillStyle = '#e9cf9f'; x.fillRect(px - w * .04, py - w * .42, w * .08, w * 1.02);
  }
  function frame(){
    if (!G.on) return; requestAnimationFrame(frame); const t = T(), c = COLORS[COLORS[me().color].heal].glow, ly = H * .8, w = Math.min(W * .19, 92), r = Math.min(W * .068, 32);
    const now = performance.now(), dt = Math.min(.05, (now - G.last) / 1000); G.last = now; G.x += (G.to - G.x) * Math.min(1, dt * 22);
    const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0a1230'); bg.addColorStop(1, '#23315f'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 34; i++) x.fillRect((i * 97.3 % 1) * W + (i * 61 % 100) / 100 * W * .98, (i * 37 % 100) / 100 * H * .74, 2, 2);
    const dark = t < G.out;
    if (t >= 0 && t < DUR + .2) G.d.forEach((o, i) => {
      const u = (t - o.t) / o.f; if (u < 0 || G.done[i]) return; const px = o.x * W, py = -r * 2 + (ly - w * .35 + r * 2) * u;
      if (u >= 1){ const dx = Math.abs(px - G.x * W), near = dx < w * .5 + r * .75;
        if (near && u < 1.12){ G.done[i] = 1; if (o.k){ G.c++; G.out = t + .9; G.fx.push({ x:px, y:ly - w, b:t, s:`앗, ${CLOUDS[o.n]}!`, c:'#cfd6e6' }); navigator.vibrate?.(80); } else if (!dark){ G.s++; G.p += dx / W; G.fx.push({ x:px, y:ly - w, b:t, s:'+1', c }); navigator.vibrate?.(15); } return; }
        if (u > 1.3){ G.done[i] = 1; return; } }
      if (o.k) cloud(px, py, r * 1.15, CLOUDS[o.n]); else orb(px, py, r, c);
    });
    lantern(G.x * W + (dark ? Math.sin(t * 60) * 5 : 0), ly, w, c, dark ? 0 : 1);
    G.fx = G.fx.filter(f => t - f.b < .8); x.textAlign = 'center'; x.textBaseline = 'middle'; G.fx.forEach(f => { const u = (t - f.b) / .8; x.globalAlpha = 1 - u; x.fillStyle = f.c; x.font = '900 34px Pretendard,sans-serif'; x.fillText(f.s, Math.max(80, Math.min(W - 80, f.x)), f.y - u * 60); x.globalAlpha = 1; });
    x.fillStyle = 'rgba(6,12,30,.86)'; x.fillRect(0, 0, W, 74); x.fillStyle = '#fff'; x.font = '900 30px Pretendard,sans-serif'; x.textAlign = 'left'; x.fillText(`불빛 ${G.s}`, 20, 38); x.textAlign = 'right'; x.fillText(`${Math.max(0, Math.ceil(Math.min(DUR, DUR - t)))}초`, W - 20, 38);
    x.textAlign = 'center'; const say = (a, b) => { x.fillStyle = 'rgba(6,12,30,.9)'; rr(W * .06, H * .3, W * .88, 190, 24); x.fill(); x.fillStyle = '#ffd27a'; x.font = `900 ${b ? 64 : Math.min(40, W * .085)}px Pretendard,sans-serif`; x.fillText(a, W / 2, H * .3 + 72); x.fillStyle = '#fff'; x.font = `800 ${Math.min(22, W * .052)}px Pretendard,sans-serif`; x.fillText(b || '큰 화면에서 1, 2, 3등을 발표합니다', W / 2, H * .3 + 140); };
    if (t < 0) say(String(Math.min(5, Math.ceil(-t))), '등불을 좌우로 밀어 보세요'); else if (t > DUR) say(`불빛 ${G.s}개를 켰어요`);
    if (t >= 0 && t < 4){ x.fillStyle = '#fff'; x.font = '900 23px Pretendard,sans-serif'; x.fillText('← 손가락으로 밀기 →', W / 2, H * .93); }
    if (t > 0 && t < DUR && G.s !== G.sent && t - G.at > 1.1) send(); if (t >= DUR && !G.fin){ G.fin = true; send(); }
  }
  return {
    start(g){ if (G.on && G.t0 === g.t0) return; const was = G.on; let old = null; try { old = JSON.parse(sessionStorage.getItem('mrestg')); } catch { /* 없음 */ } const back = old && old.t0 === g.t0 ? old : { s:0, c:0, p:0 };
      Object.assign(G, { on:true, t0:g.t0, d:drops(g.t0), done:[], s:back.s, c:back.c, p:back.p, x:.5, to:.5, out:-9, fx:[], sent:back.s, at:-9, fin:false, last:performance.now() }); const t = T(); G.d.forEach((o, i) => { if (o.t + o.f < t) G.done[i] = 1; });
      wrap.style.display = 'block'; size(); if (!was) requestAnimationFrame(frame); },
    stop(){ if (!G.on) return; G.on = false; wrap.style.display = 'none'; },
    state:() => G,
  };
}
