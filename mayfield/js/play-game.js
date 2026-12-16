// 폰 눈싸움: 위로 밀면 던지기, 피하기 버튼으로 피하기. 가장 적게 맞은 사람이 1등
import { COLORS, ORDER } from './content.js';
import { Store } from './store.js';
import { DUR, FLY, LOAD, DODGE, COOL, GAP, hash, hatOf, faceOf } from './game-core.js';
import { drawMan } from './snowman.js';

export function createGame({ me, save }){
  const G = { on:false }, wrap = document.querySelector('#game'), cv = wrap.querySelector('canvas'), cx = cv.getContext('2d');
  const T = () => (Store.now() - G.t0) / 1000;
  let roster = null, heard = false;
  function size(){ const d = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); }
  addEventListener('resize', () => { if (G.on) size(); });
  // ty 상대가 선 높이, my 내 눈사람 발끝, dy 피하기 버튼 위쪽
  const F = () => { const W = innerWidth, H = innerHeight, r = Math.min(W * .105, H * .052); return { W, H, r, ty:H * .38, my:H * .815, dy:H * .85, dh:H * .115, sy:H * .38 + r * 2.3 }; };

  // ---------- 상대 ----------
  const list = () => roster?.t0 === G.t0 ? Object.entries(roster.l || {}).filter(([, a]) => Array.isArray(a) && COLORS[a[1]]).map(([id, a]) => ({ id, n:String(a[0]).slice(0, 8), c:a[1], h:hatOf(id, a[2]), f:faceOf(id, a[3]), team:a[4] ? 1 : 0 })) : [];
  const isBot = id => id.startsWith('bot');
  function pool(){
    const a = list(), mine = a.find(p => p.id === me().id)?.team ?? hash(me().id) % 2, rest = a.filter(p => p.id !== me().id), foe = rest.filter(p => p.team !== mine), out = foe.length ? foe : rest;
    for (let i = out.length; i < 3; i++) out.push({ id:'bot' + i, n:['눈돌이', '눈순이', '눈송이'][i], c:ORDER[i * 2], h:i % 3, f:i });   // 사람이 적을 때 빈자리
    return out;
  }
  function fill(i, t, who){ const a = G.pool.filter(p => !G.slots.some(s => s?.p.id === p.id)), p = who || a[Math.floor(Math.random() * a.length)] || G.pool[i % G.pool.length]; G.slots[i] = { p, born:t, hit:0, side:0, rev:!!who, life:5 + Math.random() * 3 }; }
  const sx = (i, t, f) => f.W * (1 + i * 2) / 6 + Math.sin(t * 1.1 + i * 2) * f.W * .02;

  // ---------- 손가락 ----------
  cv.addEventListener('pointerdown', e => {
    const t = T(), f = F(), x = e.clientX, y = e.clientY; if (t < 0 || t > DUR) return;
    if (y > f.dy - 8) return dodge(t);
    if (Math.abs(x - f.W / 2) < 100 && Math.abs(y - f.sy) < 22){ [0, 1, 2].forEach(i => { G.old = G.slots[i]?.p.id; const s = G.slots[i]; if (!s || s.wait) return; G.slots[i] = null; const a = G.pool.filter(p => p.id !== G.old && !G.slots.some(q => q?.p.id === p.id)); fill(i, t); if (a.length) G.slots[i].p = a[Math.floor(Math.random() * a.length)]; }); return; }
    G.drag = { x0:x, y0:y, x, y, id:e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
  });
  cv.addEventListener('pointermove', e => { if (G.drag?.id === e.pointerId){ G.drag.x = e.clientX; G.drag.y = e.clientY; } });
  // 손가락이 상대 높이까지 올라갔으면 그 자리, 아니면 민 방향을 이어서 계산. 상대를 바로 눌러도 됨
  function aimX(){
    const d = G.drag, f = F(); if (!d) return null; const dx = d.x - d.x0, dy = d.y - d.y0;
    if (d.y < f.ty + f.r * 1.4 && (dy < -14 || Math.hypot(dx, dy) < 14)) return d.x;
    return dy < -18 ? Math.max(0, Math.min(f.W, f.W / 2 + dx / -dy * (f.my - f.r * 2 - f.ty))) : null;
  }
  function up(e){
    if (G.drag?.id !== e.pointerId) return; const x = aimX(), t = T(); G.drag = null; if (e.type !== 'pointerup' || t < 0 || t > DUR - .2) return;
    if (x == null){ G.hint = t; return; } if (t - G.last > LOAD) shoot(Math.max(0, Math.min(2, Math.floor(x / F().W * 3))), t);
  }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

  // ---------- 던지기, 맞기, 피하기 ----------
  function post(to){ const m = me(), g = { t0:G.t0, n:G.n, s:G.s, r:G.r, d:G.d, l:+T().toFixed(1) }; if (to) g.to = to; m.g = g; save(); Store.set('g/' + m.id, g); }
  function shoot(i, t){
    const s = G.slots[i]; if (!s) return; G.last = t; G.n++; s.wait = G.n; G.balls.push({ i, t }); post(s.p.id);
    if (isBot(s.p.id)) setTimeout(() => result(s.p.id, G.n, Math.random() < .6), FLY * 1000); else Store.set(`h/${s.p.id}/${me().id}`, { t0:G.t0, a:+(t + FLY).toFixed(2), k:G.n });
    setTimeout(() => { if (s.wait) s.wait = 0; }, FLY * 1000 + 900);
  }
  function result(id, k, ok){      // 상대 폰이 알려 준 결과
    if (!G.on) return; const i = G.slots.findIndex(s => s?.p.id === id), t = T(); if (ok){ G.s++; navigator.vibrate?.(25); if (t > DUR - 3) post(); }
    if (i >= 0){ const s = G.slots[i]; s.wait = 0; if (ok) s.hit = t; else s.side = t; } G.pops.push({ i:Math.max(0, i), ok, say:ok ? '명중!' : '피했어요', t });
  }
  function incoming(from, n, c, a, k){ const t = T(); if (t < 0 || a > DUR + 1) return; a = Math.max(a, t + .75);
    if (a - G.lastA >= GAP){ G.lastA = a; G.in.push({ from, n, c, k, t, a }); } else if (!isBot(from)) Store.set(`e/${from}/${me().id}`, { t0:G.t0, k, ok:0 }); }   // 한꺼번에 몰리면 하나만 날아옴
  function land(b, t){
    const safe = t - G.dodge < DODGE || t - G.hurtAt < .9; if (!safe){ G.r++; G.hurtAt = t; G.hurt = b.n; navigator.vibrate?.([60, 40, 60]); post(); const p = G.pool.find(q => q.id === b.from); if (p && !G.slots.some(s => s?.p.id === p.id) && !G.slots[1]?.wait) fill(1, t, p); } else G.miss = t;
    if (!isBot(b.from)) Store.set(`e/${b.from}/${me().id}`, { t0:G.t0, k:b.k, ok:safe ? 0 : 1 });
  }
  function dodge(t){ if (t - G.dodge < COOL) return; G.dodge = t; G.dir = -G.dir; G.d++; post(); }

  // ---------- 그리기 ----------
  const dot = (x, y, r) => { cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); };
  const rr = (x, y, w, h, r) => { cx.beginPath(); if (cx.roundRect) cx.roundRect(x, y, w, h, r); else cx.rect(x, y, w, h); cx.fill(); };
  const txt = (s, px, x, y, w = 900) => { cx.font = `${w} ${px}px Pretendard, sans-serif`; cx.fillText(s, x, y); };
  const pill = (s, px, x, y, bg, fg) => { cx.font = `900 ${px}px Pretendard, sans-serif`; const w = cx.measureText(s).width + px * 1.1; cx.fillStyle = bg; rr(x - w / 2, y - px * .92, w, px * 1.6, px * .5); cx.fillStyle = fg; cx.fillText(s, x, y + px * .24); };
  const snowball = (x, y, r) => { cx.fillStyle = 'rgba(20,32,31,.2)'; dot(x + 2, y + r * .25, r); const g = cx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.6, '#f1f7fa'); g.addColorStop(1, '#a9c0cc'); cx.fillStyle = g; dot(x, y, r); };
  function loop(){
    if (!G.on) return; requestAnimationFrame(loop);
    const f = F(), t = T(), live = t < DUR, m = me(); cx.textAlign = 'center';
    const g = cx.createLinearGradient(0, 0, 0, f.ty); g.addColorStop(0, '#12303c'); g.addColorStop(1, '#3d6476'); cx.fillStyle = g; cx.fillRect(0, 0, f.W, f.H);
    cx.fillStyle = '#e9d5b0'; cx.fillRect(f.W * .12, f.ty - f.r * 4.6, f.W * .76, f.r * 5); cx.fillStyle = '#fff'; rr(f.W * .09, f.ty - f.r * 4.8, f.W * .82, f.r * .4, 8); cx.fillStyle = '#ffcf7a'; for (let i = 0; i < 6; i++) rr(f.W * (.17 + i * .122), f.ty - f.r * 4.1, f.W * .055, f.r * .9, 3);
    const gr = cx.createLinearGradient(0, f.ty, 0, f.H); gr.addColorStop(0, '#cddbe2'); gr.addColorStop(1, '#edf3f5'); cx.fillStyle = gr; cx.fillRect(0, f.ty - 8, f.W, f.H); cx.fillStyle = '#fff'; for (let i = 0; i < 26; i++) dot((i * 97 % 100) / 100 * f.W, ((i * 53 % 100) / 100 * f.ty + t * 34 * (1 + i % 3 * .3)) % f.ty, 2 + i % 3);
    if (roster?.t0 === G.t0 && !G.ready){ G.ready = true; G.pool = pool(); G.slots = []; }
    if (!G.pool.length && t > 0) G.pool = pool();
    if (live && G.pool.length){
      for (let i = 0; i < 3; i++){ const s = G.slots[i]; if (!s || (s.hit && t - s.hit > .8) || (!s.wait && !s.hit && t - s.born > s.life && G.pool.length > 3)){ G.slots[i] = null; fill(i, t); } }
      if (G.pool.some(p => isBot(p.id)) && t > 2 && t - G.botAt > 2.6){ G.botAt = t; const b = G.pool.find(p => isBot(p.id)); incoming(b.id, b.n, b.c, t + FLY, 0); }
      G.in = G.in.filter(b => { if (t < b.a) return true; land(b, t); return false; });
    }
    // 상대 세 명
    const ax = live ? aimX() : null, pick = ax == null ? -1 : Math.max(0, Math.min(2, Math.floor(ax / f.W * 3)));
    if (live) G.slots.forEach((s, i) => { const h = s.hit ? t - s.hit : 9, q = s.side ? t - s.side : 9, x = sx(i, t, f) + (q < .6 ? Math.sin(q / .6 * Math.PI) * f.r * 1.3 : 0), b = Math.min(1, (t - s.born) / .25);
      cx.save(); cx.translate(x, f.ty + f.r * .4); if (h < .8) cx.rotate(Math.sin(h * 26) * .3 * Math.exp(-h * 3)); cx.scale(b, b); drawMan(cx, 0, 0, f.r, { c:COLORS[s.p.c].hex, h:s.p.h, f:s.p.f, team:COLORS[s.p.c].hex }); cx.restore();
      pill(s.p.n, s.p.n.length > 5 ? 17 : 21, f.W * (1 + i * 2) / 6, f.ty + f.r * 1.05, pick === i ? '#14201F' : '#fff', pick === i ? '#fff' : '#14201F'); if (s.rev) pill('나를 맞힌 사람', 15, f.W * (1 + i * 2) / 6, f.ty - f.r * 3.7, '#C9252B', '#fff'); });
    if (live) pill('다른 사람 보기', 17, f.W / 2, f.sy, '#1E3433', '#fff');
    // 내 눈사람
    const dq = t - G.dodge, hq = t - G.hurtAt, off = dq < DODGE ? Math.sin(dq / DODGE * Math.PI) ** .5 * f.W * .3 * G.dir : 0, mx = f.W / 2 + off, R = f.r * 1.15;
    if (live && pick >= 0){ cx.fillStyle = '#1E78E0'; const X = sx(pick, t, f), y0 = f.my - R * 3.8; for (let i = 1; i < 7; i++) dot(f.W / 2 + (X - f.W / 2) * i / 7, y0 + (f.ty + f.r * 2 - y0) * i / 7, 5); }
    if (live){ cx.save(); cx.translate(mx, f.my); cx.rotate(hq < .8 ? Math.sin(hq * 26) * .25 * Math.exp(-hq * 3) : off / f.W * .5); drawMan(cx, 0, 0, R, { c:COLORS[m.color].hex, h:hatOf(m.id, m.hat), f:faceOf(m.id, m.face), team:COLORS[m.color].hex }); cx.restore();
      const load = Math.min(1, (t - G.last) / LOAD); if (load > .1) snowball(mx + R * 1.55, f.my - R * 2, R * .42 * load); }
    // 내가 던진 눈, 나에게 오는 눈
    G.balls = G.balls.filter(b => t - b.t < FLY); G.balls.forEach(b => { const u = (t - b.t) / FLY, X = sx(b.i, t, f); snowball(f.W / 2 + (X - f.W / 2) * u, f.my - R * 2 + (f.ty - f.r - f.my + R * 2) * u - Math.sin(u * Math.PI) * 60, f.r * (.7 - u * .35)); });
    if (live) G.in.forEach((b, i) => { const u = Math.max(0, Math.min(1, 1 - (b.a - t) / Math.max(.3, b.a - b.t))), x0 = f.W * (.2 + (hash(b.from) % 7) / 10); snowball(x0 + (f.W / 2 - x0) * u, f.ty + f.r * 2 + (f.my - R * 1.8 - f.ty - f.r * 2) * u * u - Math.sin(u * Math.PI) * 30, f.r * (.3 + u * .75)); if (!i && !(t - G.miss < .7)) pill(`${b.n} 님이 던졌어요!`, 22, f.W / 2, f.sy + 46, '#F57C00', '#14201F'); });
    G.pops = G.pops.filter(p => t - p.t < .8); G.pops.forEach(p => { const u = Math.max(0, (t - p.t) / .8), x = f.W * (1 + p.i * 2) / 6, y = f.ty - f.r * 1.4; cx.globalAlpha = 1 - u * u; cx.fillStyle = '#fff'; if (p.ok) for (let i = 0; i < 12; i++) dot(x + Math.cos(i * .524) * 70 * u, y + Math.sin(i * .524) * 70 * u, 10 * (1 - u) + 2);
      cx.font = '900 26px Pretendard, sans-serif'; const X = Math.max(64, Math.min(f.W - 64, x)), Y = y - f.r * 1.6 - u * 18; cx.lineWidth = 7; cx.strokeStyle = '#14201F'; cx.strokeText(p.say, X, Y); cx.fillText(p.say, X, Y); cx.globalAlpha = 1; });
    if (live && t > 0){
      const near = G.in.some(b => b.a - t < 1.1), cool = Math.min(1, dq / COOL); cx.fillStyle = '#7f918f'; rr(14, f.dy, f.W - 28, f.dh, 22); cx.fillStyle = near && cool === 1 ? '#F57C00' : '#1E3433'; if (cool > .06) rr(14, f.dy, (f.W - 28) * cool, f.dh, 22);
      cx.fillStyle = near && cool === 1 ? '#14201F' : '#fff'; txt(cool < 1 ? '숨 고르는 중' : near ? '지금 피하기!' : '피하기', 32, f.W / 2, f.dy + f.dh / 2 + 11);
      cx.fillStyle = '#14201F'; if (!G.in.length && (t - G.hint < 1.5 || (!G.n && !G.drag))) pill('던질 사람 쪽으로 밀어 올리세요', 19, f.W / 2, f.sy + 46, '#fff', '#14201F');
      if (t - G.miss < .8 && hq > .8) pill('잘 피했어요!', 24, f.W / 2, f.sy + 46, '#1B7F46', '#fff');
    }
    cx.fillStyle = 'rgba(8,26,32,.9)'; cx.fillRect(0, 0, f.W, 60); cx.fillStyle = '#fff'; cx.textAlign = 'left'; txt(`맞은 눈 ${G.r}번`, 25, 16, 39); cx.textAlign = 'right'; txt(Math.max(0, Math.ceil(Math.min(DUR, DUR - t))) + '초', 25, f.W - 16, 39); cx.textAlign = 'center';
    if (live && hq < 1.5){ cx.globalAlpha = Math.min(1, (1.5 - hq) * 1.6); cx.fillStyle = '#fff'; [[-.01, .14, 34], [1.01, .13, 36], [.02, .6, 46], [.98, .66, 44]].forEach(([x, y, r]) => { dot(x * f.W, y * f.H + hq * 14, r); dot(x * f.W + r * .8, y * f.H + r * .5 + hq * 20, r * .4); dot(x * f.W - r * .8, y * f.H - r * .4 + hq * 26, r * .35); }); pill(`${G.hurt} 님에게 맞았어요!`, 21, f.W / 2, 92, '#C9252B', '#fff'); cx.globalAlpha = 1; }
    if (t < 0){ cx.lineWidth = 16; cx.strokeStyle = '#14201F'; cx.font = '900 120px Pretendard, sans-serif'; cx.strokeText(Math.ceil(-t), f.W / 2, f.H * .6); cx.fillStyle = '#fff'; txt(Math.ceil(-t), 120, f.W / 2, f.H * .6); pill('눈을 적게 맞을수록 이깁니다', 22, f.W / 2, f.H * .68, '#fff', '#14201F'); }
    if (!live){ cx.fillStyle = 'rgba(16,32,31,.94)'; cx.fillRect(0, 0, f.W, f.H); cx.fillStyle = '#fff'; txt('맞은 눈', 26, f.W / 2, f.H * .34, 800); txt(G.r + '번', 84, f.W / 2, f.H * .46); txt(`내가 맞힌 눈 ${G.s}번`, 26, f.W / 2, f.H * .54, 800); txt('큰 화면에서 순위를 확인하세요', 20, f.W / 2, f.H * .62, 700); }
  }
  if (Store.test) window.__mf = () => G.on ? { t:T(), n:G.n, s:G.s, r:G.r, d:G.d, next:G.in[0] ? G.in[0].a - T() : null, ty:F().ty, dy:F().dy + 20, my:F().my, slots:G.slots.map(s => s && s.p.n) } : null;   // 시험 방에서만
  return {
    start(g){
      if (!heard){
        heard = true; const id = me().id; Store.on('r', v => { roster = v; });
        Store.onChild('h/' + id, (from, v) => { if (!v || !G.on || v.t0 !== G.t0) return; const p = list().find(q => q.id === from); incoming(from, p?.n || '누군가', p?.c, +v.a || 0, v.k); });
        Store.onChild('e/' + id, (from, v) => { if (v && G.on && v.t0 === G.t0) result(from, v.k, !!v.ok); });
      }
      if (G.on && G.t0 === g.t0) return; const was = G.on, m = me();
      Object.assign(G, { on:true, t0:g.t0, n:0, s:0, r:0, d:0, drag:null, balls:[], in:[], pops:[], slots:[], pool:[], ready:false, last:-9, hint:-9, hurtAt:-9, hurt:'', dodge:-9, dir:1, miss:-9, lastA:-9, botAt:0 });
      if (m.g?.t0 === g.t0) ['n', 's', 'r', 'd'].forEach(k => { G[k] = m.g[k] | 0; });     // 새로고침해도 기록 유지
      wrap.style.display = 'block'; size(); if (!was) requestAnimationFrame(loop);
    },
    stop(){ G.on = false; wrap.style.display = 'none'; },
  };
}
