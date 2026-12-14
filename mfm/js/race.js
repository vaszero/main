/* =========================================================
   복습 게임 · 실시간 경주 중계 (강사 화면)
   - 수강생 휴대폰(game.html)이 {room}/game/players 에 점수를 올리면
     이 화면에서 캐릭터가 달리고 순위가 바뀝니다
   - 버튼: [대기실 열기] → [출발!] → [결과 발표]
   ========================================================= */
(function () {
  const box = document.querySelector('[data-race]');
  if (!box) return;
  const ROUNDS = 15;

  const css = document.createElement('style');
  css.textContent = `
  .race { display:grid; grid-template-columns: 1fr 400px; grid-template-rows: minmax(0,1fr); gap:28px; height:800px; }
  .race .side { min-height:0; }
  .race .board { min-height:0; overflow:hidden; }
  .race .track { position:relative; background:#1d2338; border-radius:26px; overflow:hidden; }
  .race .tv { position:absolute; inset:0; width:100%; height:100%; display:block; }
  .race .lanes { position:relative; height:100%; display:flex; flex-direction:column; }
  .race .lane { flex:1; position:relative; border-bottom:2px dashed rgba(255,255,255,.07); min-height:0; }
  .race .lane .nm { position:absolute; left:-196px; top:50%; transform:translateY(-50%); width:184px; text-align:right;
     font-weight:800; color:#e8ecff; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .race .lane .rn { position:absolute; top:50%; transition:left 1.2s cubic-bezier(.3,1.4,.5,1); transform:translate(-50%,-50%); }
  .race .lane .rn svg { display:block; }
  .race .lane .sc { position:absolute; top:50%; transform:translateY(-50%); margin-left:6px; font-weight:900; color:#1b1e2b; background:#fff;
     border:3px solid #ffc928; border-radius:12px; padding:1px 12px; white-space:nowrap; transition:left 1.2s; box-shadow:0 3px 0 rgba(0,0,0,.35); }
  .race .lane .sc i { font-style:normal; color:#c47f00; margin-left:8px; }
  .race .lane.out .rn { filter:grayscale(1) opacity(.45); }
  .race .lane.out .nm { color:#7d86a6; text-decoration:line-through; }
  .race .lane.fin .nm { color:#7dffb0; }
  .race .side { display:flex; flex-direction:column; gap:16px; }
  .race .board { background:#1d2338; border-radius:26px; padding:22px 26px; flex:1; }
  .race .board h3 { margin:0 0 12px; font-size:32px; }
  .race .board ol { margin:0; padding:0; list-style:none; }
  .race .board li { display:flex; align-items:center; gap:12px; font-size:28px; padding:7px 0; border-bottom:1px solid rgba(255,255,255,.07); transition:all .4s; }
  .race .board li .k { width:44px; font-weight:900; color:#8b93b3; }
  .race .board li:nth-child(1) .k { color:#ffd23f; } .race .board li:nth-child(2) .k { color:#d6dbe8; } .race .board li:nth-child(3) .k { color:#e0a26a; }
  .race .board li .n { flex:1; font-weight:800; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .race .board li .p { font-weight:900; color:#ffc928; }
  .race .ctl { display:flex; gap:10px; flex-wrap:wrap; }
  .race .ctl button { font:inherit; font-size:24px; font-weight:800; padding:14px 18px; border-radius:16px; border:0; cursor:pointer; background:#2b3350; color:#fff; }
  .race .ctl button.go { background:#ffc928; color:#1b1e2b; flex:1 1 100%; }
  .race .ctl button:not(.go) { flex:1; font-size:21px; }
  .race .stat { font-size:24px; color:#aab3cc; line-height:1.5; }
  .race .stat b { color:#fff; font-size:34px; }
  .race .empty { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; flex-direction:column; color:#8b93b3; font-size:34px; gap:10px; text-align:center; }
  .race .qrmini { width:220px; height:220px; background:#fff; border-radius:18px; padding:10px; }
  .race .qrmini svg { width:100%; height:100%; display:block; }
  .podium { position:absolute; inset:0; background:rgba(12,15,28,.94); display:flex; flex-direction:column; align-items:center; justify-content:center; z-index:5; border-radius:26px; }
  .podium h2 { font-size:64px; margin:0 0 30px; }
  .podium .pd { display:flex; align-items:flex-end; gap:40px; }
  .podium .col { display:flex; flex-direction:column; align-items:center; gap:10px; animation:popup .7s both; }
  .podium .col .who { font-size:40px; font-weight:900; } .podium .col .pt { font-size:32px; color:#ffc928; font-weight:800; }
  .podium .col .blk { width:240px; border-radius:18px 18px 0 0; display:flex; align-items:flex-start; justify-content:center; font-size:80px; font-weight:900; color:#1b1e2b; padding-top:10px; }
  .podium .c1 .blk { height:260px; background:#ffd23f; } .podium .c2 .blk { height:190px; background:#d6dbe8; } .podium .c3 .blk { height:140px; background:#e0a26a; }
  .podium .c1 { animation-delay:1.2s; } .podium .c2 { animation-delay:.6s; } .podium .c3 { animation-delay:0s; }
  @keyframes popup { from { opacity:0; transform:translateY(60px) scale(.8); } to { opacity:1; transform:none; } }
  .confetti { position:absolute; width:14px; height:22px; top:-30px; animation:fall linear forwards; z-index:6; }
  @keyframes fall { to { transform:translateY(1150px) rotate(720deg); } }
  `;
  document.head.appendChild(css);

  function mascot(size, hurt) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="-40 -48 80 96">' +
      '<rect x="-30" y="-22" width="60" height="50" rx="12" fill="#8b5cff"/><rect x="-30" y="-22" width="60" height="22" rx="12" fill="#a585ff"/>' +
      '<rect x="-20" y="-16" width="40" height="24" rx="7" fill="#1b2236"/>' +
      (hurt ? '<text x="0" y="1" font-size="14" text-anchor="middle" fill="#ff6b6b" font-weight="bold">× ×</text>'
            : '<circle cx="-7" cy="-4" r="3.6" fill="#5ff0ff"/><circle cx="7" cy="-4" r="3.6" fill="#5ff0ff"/><path d="M-5 1 Q0 6 5 1" stroke="#5ff0ff" stroke-width="2" fill="none"/>') +
      '<path d="M-30 -14 A32 32 0 0 1 30 -14" stroke="#ff5ca8" stroke-width="7" fill="none"/><rect x="-40" y="-20" width="13" height="22" rx="5" fill="#ff5ca8"/><rect x="27" y="-20" width="13" height="22" rx="5" fill="#ff5ca8"/>' +
      '<line x1="-12" y1="28" x2="-16" y2="42" stroke="#3a4260" stroke-width="8" stroke-linecap="round"/><line x1="12" y1="28" x2="16" y2="42" stroke="#3a4260" stroke-width="8" stroke-linecap="round"/>' +
      '</svg>';
  }

  box.innerHTML =
    '<div class="race">' +
      '<div class="track"><canvas class="tv"></canvas><div class="empty">' +
        '<div>📱 QR을 찍고 크리에이터 이름을 넣으면<br>여기에 캐릭터가 나타나요</div></div></div>' +
      '<div class="side">' +
        '<div class="stat">참가 <b data-n>0</b>명 · <span data-st>대기 중</span></div>' +
        '<div class="board"><h3>🏆 실시간 순위</h3><ol></ol></div>' +
        '<div class="ctl"><button class="go" data-a="end">🏁 지금 바로 시상</button>' +
        '<button data-a="lobby">🔄 기록 지우기</button><button data-a="bots" title="리허설용">🤖 연습</button></div>' +
      '</div>' +
    '</div>';
  const tv = box.querySelector('.tv'), emptyEl = box.querySelector('.empty');
  const boardEl = box.querySelector('ol'), nEl = box.querySelector('[data-n]'), stEl = box.querySelector('[data-st]');
  const trackEl = box.querySelector('.track');

  let ref = null, players = {}, state = {}, laneOrder = [], botTimer = null, rankOf = {}, views = {};

  function toast(t) { const el = document.querySelector('.toast'); if (!el) return alert(t); el.textContent = t; el.classList.add('show'); setTimeout(function () { el.classList.remove('show'); }, 2200); }
  const best = p => Math.max(p.score || 0, p.best || 0);

  function render() {
    const ids = Object.keys(players).filter(function (id) { return players[id] && players[id].name; });
    const fin = ids.filter(function (id) { return players[id].done; }).length;
    nEl.textContent = ids.length;
    stEl.textContent = !ids.length ? '입장 기다리는 중' : fin === ids.length ? '🏁 모두 완주!' : '🏃 달리는 중 ' + (ids.length - fin) + '명 · 완주 ' + fin + '명';
    emptyEl.style.display = ids.length ? 'none' : 'flex';
    ids.forEach(function (id) { if (laneOrder.indexOf(id) < 0) laneOrder.push(id); });
    laneOrder = laneOrder.filter(function (id) { return players[id]; });
    rankOf = {};
    ids.slice().sort(function (a, b) { return best(players[b]) - best(players[a]); }).forEach(function (id, i) { rankOf[id] = i + 1; });
    // 순위표
    const rank = ids.map(function (id) { return players[id]; }).sort(function (a, b) { return best(b) - best(a) || (a.t || 0) - (b.t || 0); }).slice(0, 10);
    boardEl.innerHTML = rank.map(function (p, i) {
      return '<li><span class="k">' + (i + 1) + '</span><span class="n">' + esc(p.name) + '</span><span class="p">' + best(p).toLocaleString() + '</span></li>';
    }).join('');
    // 모두 완주하면 3초 뒤 자동 시상 (늦게 들어온 사람이 달리기 시작하면 다시 경주 화면)
    const allDone = ids.length > 0 && fin === ids.length;
    if (state.status === 'end' && !allDone && state.endAt && state.endAt < lastJoin) ref.child('state/status').set('open');
    if (state.status === 'end' || allDone) {
      if (!doneSince) doneSince = Date.now();
      if (state.status === 'end' || Date.now() - doneSince > 3000) showPodium(rank);
    } else { doneSince = 0; hidePodium(); }
  }
  let doneSince = 0, lastJoin = 0;
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  let podiumShown = false;
  function showPodium(rank) {
    if (podiumShown) return; podiumShown = true;
    const pd = document.createElement('div'); pd.className = 'podium';
    const col = function (p, k) { return p ? '<div class="col c' + k + '">' + mascot(k === 1 ? 140 : 110) + '<div class="who">' + esc(p.name) + '</div><div class="pt">' + best(p).toLocaleString() + '점</div><div class="blk">' + k + '</div></div>' : '<div class="col c' + k + '" style="opacity:0"><div class="blk">' + k + '</div></div>'; };
    pd.innerHTML = '<h2>🏆 오늘의 크리에이터왕</h2><div class="pd">' + col(rank[1], 2) + col(rank[0], 1) + col(rank[2], 3) + '</div>';
    trackEl.appendChild(pd);
    setTimeout(function () {
      for (let i = 0; i < 90; i++) {
        const c = document.createElement('i'); c.className = 'confetti';
        c.style.left = Math.random() * 100 + '%'; c.style.background = ['#ffd23f', '#5ff0ff', '#ff6b9a', '#7dffb0', '#fff'][i % 5];
        c.style.animationDuration = (2 + Math.random() * 2.5) + 's'; c.style.animationDelay = Math.random() * 1.2 + 's';
        trackEl.appendChild(c); setTimeout(function () { c.remove(); }, 6000);
      }
    }, 1500);
  }
  function hidePodium() { podiumShown = false; trackEl.querySelectorAll('.podium,.confetti').forEach(function (e) { e.remove(); }); }

  function act(a) {
    if (!ref) { toast('실시간 연결이 안 되어 있어요 (js/config.js의 firebase 확인)'); return; }
    if (a === 'lobby') {
      if (Object.keys(players).length && !confirm('참가자 기록을 모두 지울까요?')) return;
      stopBots(); laneOrder = [];
      ref.set({ state: { status: 'open', t: Date.now() } });
      toast('기록을 지웠어요. QR로 들어오면 바로 달려요');
    }
    if (a === 'end') ref.child('state').set({ status: 'end', endAt: Date.now() });
    if (a === 'bots') addBots();
  }
  box.querySelectorAll('[data-a]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.stopPropagation(); b.blur(); act(b.dataset.a); });
  });

  // 리허설용 가짜 참가자
  const BOTN = ['필기덕후', '라면연구소', '줄넘기왕', '그림한장', '게임초보', '책벌레', '고양이집사', '운동일기', '문구탐험대', '하루한컷', '맛집메모', '공부요정', '별보기', '레고장인', '산책러', '노래방짱', '요리새싹', '여행지도', '사진한장', '꿈꾸는펜'];
  function addBots() {
    const n = +prompt('연습용 가짜 참가자 몇 명 넣을까요?', '12') || 0;
    for (let i = 0; i < n; i++) ref.child('players/bot' + i).set({ name: BOTN[i % BOTN.length] + (i >= BOTN.length ? i : ''), score: 0, round: 0, hearts: 3, right: 0, combo: 0, t: Date.now(), bot: 1 });
    toast('가짜 참가자 ' + n + '명 입장! 바로 달려요');
  }
  function stopBots() { bots = {}; }

  /* ---------- 연습용 봇: 이 화면 안에서 진짜처럼 게임을 돌림 ---------- */
  const BQ = [['경험을 기록하는 채널?', '블로그', '티스토리'], ['AI의 역할은?', '편집자', '작가'], ['올리기 전 지울 것?', '학교 이름', '내 생각'], ['위 빵은?', '제목+사진', '마무리'], ['좋은 댓글?', '공감한 부분', '잘했어'], ['퍼 온 사진은?', '안 돼요', '괜찮아요']];
  let bots = {};
  function botStep(id, p, dt) {
    let b = bots[id];
    if (!b) b = bots[id] = { l: 0, o: [], next: 1 + Math.random() * 2, sp: .33, r: 0, s: 0, h: 3, c: 0, right: 0, hurt: 0, wait: 0, q: '' };
    if (b.end) return;
    const PYB = .8;
    b.hurt = Math.max(0, b.hurt - dt); b.next -= dt;
    if (b.next <= 0 && !b.o.some(o => o[0] === 'g' && !o[3])) {
      const q = BQ[Math.floor(Math.random() * BQ.length)], cl = Math.random() < .5 ? 0 : 1;
      b.o.push(['g', cl, -.08, 0, cl ? q[2] : q[1], cl ? q[1] : q[2]]); b.q = q[0]; b.next = 99;
      b.plan = Math.random() < (b.skill || (b.skill = .8 + Math.random() * .17)) ? cl : 1 - cl;
      [.35, .9, 1.45].forEach(function (t) { b.o.push([Math.random() < .5 ? 'b' : 'c', Math.random() < .5 ? 0 : 1, -.08 - t * b.sp - 1.4 * b.sp]); });
    }
    b.o.forEach(function (o) {
      o[2] += b.sp * dt;
      if (o[0] === 'g' && !o[3]) { if (o[2] > .45) b.l = b.plan; if (o[2] >= PYB - .02) {
        o[3] = 1; b.r++; b.sp += .014; b.q = '';
        if (b.l === o[1]) { b.c++; b.right++; b.s += 100 * Math.min(5, b.c); } else { b.c = 0; b.h--; b.hurt = .6; }
        b.next = 1.6;
        const upd = { round: b.r, score: b.s, combo: b.c, right: b.right, hearts: b.h, t: Date.now() };
        if (b.r >= ROUNDS || b.h <= 0) { upd.done = true; if (b.h > 0) { b.s += b.h * 50; upd.score = b.s; } b.end = 1; }
        ref.child('players/' + id).update(upd);
      } }
      if (o[0] === 'b' && !o.dec && o[2] > PYB - .3 && o[1] === b.l) { o.dec = 1; if (Math.random() < .96) b.l = 1 - b.l; }
      if (o[0] === 'b' && !o.hit && o[1] === b.l && Math.abs(o[2] - PYB) < .04) { o.hit = 1; b.h--; b.c = 0; b.hurt = .6; if (b.h <= 0) { b.end = 1; ref.child('players/' + id).update({ hearts: 0, done: true, t: Date.now() }); } }
      if (o[0] === 'c' && !o.hit && o[1] === b.l && Math.abs(o[2] - PYB) < .04) { o.hit = 1; b.s += 10; }
    });
    b.o = b.o.filter(function (o) { return o[2] < 1.1 && !o.hit; });
    views[id] = { l: b.l, h: b.h, s: b.s, c: b.c, r: b.r, q: b.q, v: 0, u: b.hurt > 0 ? 1 : 0, d: b.end ? 1 : 0, o: b.o, at: performance.now() };
  }

  /* ---------- 관전 화면: 참가자마다 작은 게임 창 ---------- */
  const g = tv.getContext('2d');
  let lastT = performance.now(), px = {};
  function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function fit(t, x, y, maxW, size, color) {
    let s = size; g.fillStyle = color || '#fff';
    do { g.font = 'bold ' + s + 'px Malgun Gothic, sans-serif'; s--; } while (g.measureText(t).width > maxW && s > 9);
    if (g.measureText(t).width > maxW && t.length > 6) { const m = Math.ceil(t.length / 2); g.fillText(t.slice(0, m), x, y - s * .6); g.fillText(t.slice(m), x, y + s * .6); }
    else g.fillText(t, x, y);
  }
  function bot(x, y, s, hurt, t) {
    g.save(); g.translate(x, y + Math.sin(t * 14) * 2 * s); g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(0, 44, 26, 7, 0, 0, 7); g.fill();
    g.strokeStyle = '#3a4260'; g.lineWidth = 8; g.lineCap = 'round';
    const k = Math.sin(t * 16) * 5; g.beginPath(); g.moveTo(-12, 26); g.lineTo(-14 + k, 40); g.moveTo(12, 26); g.lineTo(14 - k, 40); g.stroke();
    g.fillStyle = '#8b5cff'; rr(-30, -22, 60, 50, 12); g.fill();
    g.fillStyle = '#1b2236'; rr(-20, -16, 40, 24, 7); g.fill();
    if (hurt) { g.fillStyle = '#ff6b6b'; g.font = 'bold 14px sans-serif'; g.textAlign = 'center'; g.fillText('× ×', 0, 2); }
    else { g.fillStyle = '#5ff0ff'; g.beginPath(); g.arc(-7, -5, 3.6, 0, 7); g.arc(7, -5, 3.6, 0, 7); g.fill(); }
    g.strokeStyle = '#ff5ca8'; g.lineWidth = 7; g.beginPath(); g.arc(0, -16, 32, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    g.fillStyle = '#ff5ca8'; rr(-40, -20, 13, 22, 5); g.fill(); rr(27, -20, 13, 22, 5); g.fill();
    g.restore();
  }
  function cell(id, x, y, w, h, now, t) {
    const p = players[id], v = views[id];
    g.save(); rr(x, y, w, h, 12); g.clip();
    g.fillStyle = '#2a2350'; g.fillRect(x, y, w, h); g.fillStyle = '#352c66'; g.fillRect(x + w * .06, y, w * .88, h);
    const el = v ? (now - v.at) / 1000 : 0, sp = v && !v.d ? (v.v || 0) : 0;
    const scroll = (t * (sp || .33) * h) % (h * .12);
    g.fillStyle = '#ffc928'; for (let yy = -h * .12 + scroll; yy < h; yy += h * .12) g.fillRect(x + w / 2 - 2, y + yy, 4, h * .05);
    const LX = l => x + w * (l ? .72 : .28), PYC = y + h * .8;
    if (v) (v.o || []).forEach(function (o) {
      const oy = y + (o[2] + sp * Math.min(el, .5)) * h;
      if (oy < y - 40 || oy > y + h + 30) return;
      if (o[0] === 'c') { g.fillStyle = '#ff7eb6'; g.beginPath(); g.arc(LX(o[1]), oy, w * .045, 0, 7); g.fill(); }
      if (o[0] === 'b') { const s = w * .16; g.fillStyle = '#4a3b6b'; g.fillRect(LX(o[1]) - s / 2, oy - s / 2, s, s); g.fillStyle = '#ff5a5a'; g.textAlign = 'center'; g.textBaseline = 'middle'; fit('악플', LX(o[1]), oy + s * .2, s, Math.max(9, w * .05), '#ff5a5a'); }
      if (o[0] === 'g') for (let l = 0; l < 2; l++) {
        const x0 = x + (l ? w * .51 : w * .07), gw = w * .42, gh = h * .1;
        g.fillStyle = o[3] ? (l === o[1] ? '#2ecc71' : '#ff5a5a') : '#3d5afe'; rr(x0, oy - gh / 2, gw, gh, 8); g.fill();
        g.textAlign = 'center'; g.textBaseline = 'middle'; fit(String(o[4 + l] || ''), x0 + gw / 2, oy, gw - 6, Math.max(10, w * .065));
      }
    });
    const tx = v ? LX(v.l) : LX(0); px[id] = px[id] == null ? tx : px[id] + (tx - px[id]) * .25;
    const hurt = v && v.u;
    if (!(hurt && Math.floor(t * 12) % 2)) bot(px[id], PYC, w / 260, hurt, v && !v.d ? t : 0);
    // 문제 띠
    if (v && v.q) { g.fillStyle = 'rgba(255,201,40,.95)'; rr(x + 4, y + h * .09, w - 8, h * .1, 8); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; fit(v.q, x + w / 2, y + h * .14, w - 16, Math.max(10, w * .06), '#1b1e2b'); }
    // 위: 이름·점수·하트
    g.fillStyle = 'rgba(10,12,22,.85)'; g.fillRect(x, y, w, h * .08);
    const rk = rankOf[id], fs = Math.max(11, Math.min(22, w * .075));
    g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = 'bold ' + fs + 'px Malgun Gothic, sans-serif';
    g.fillStyle = rk === 1 ? '#ffd23f' : rk === 2 ? '#d6dbe8' : rk === 3 ? '#e0a26a' : '#8b93b3';
    g.fillText(rk ? rk + '위' : '', x + 6, y + h * .04);
    const rw = g.measureText((rk || '') + '위 ').width;
    g.fillStyle = '#fff'; fit(p.name, x + 6 + rw + (w * .5 - rw) / 2, y + h * .04, w * .5 - rw, fs);
    g.textAlign = 'right'; g.fillStyle = '#ffc928'; g.font = 'bold ' + fs + 'px Malgun Gothic, sans-serif';
    g.fillText(((v ? v.s : p.score) || 0).toLocaleString(), x + w - 6, y + h * .04);
    const hearts = v ? v.h : (p.hearts == null ? 3 : p.hearts);
    g.textAlign = 'left'; g.font = Math.max(9, fs * .75) + 'px sans-serif';
    g.fillText('❤️'.repeat(Math.max(0, hearts)), x + 6, y + h - fs * .8);
    if (v && v.c > 1) { g.textAlign = 'right'; g.fillStyle = '#ff9f43'; g.fillText('🔥x' + Math.min(5, v.c), x + w - 6, y + h - fs * .8); }
    // 끝남 / 준비
    if (p.done || (v && v.d)) {
      const out = (p.hearts || 0) <= 0;
      g.fillStyle = out ? 'rgba(20,20,30,.72)' : 'rgba(20,60,40,.6)'; g.fillRect(x, y + h * .08, w, h * .92);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      fit(out ? '😵 탈락' : '🏁 완주!', x + w / 2, y + h * .42, w - 10, Math.max(14, w * .12), out ? '#ff9a9a' : '#7dffb0');
      fit((p.score || 0).toLocaleString() + '점', x + w / 2, y + h * .55, w - 10, Math.max(12, w * .09), '#ffc928');
    } else if (!v) { g.textAlign = 'center'; g.textBaseline = 'middle'; fit('곧 출발…', x + w / 2, y + h * .45, w - 10, Math.max(12, w * .08), '#aab3cc'); }
    g.restore();
    g.strokeStyle = rk && rk <= 3 ? ['#ffd23f', '#d6dbe8', '#e0a26a'][rk - 1] : 'rgba(255,255,255,.12)'; g.lineWidth = rk && rk <= 3 ? 4 : 2; rr(x, y, w, h, 12); g.stroke();
  }
  function frame(now) {
    const dt = Math.min(.1, (now - lastT) / 1000); lastT = now;
    const t = now / 1000;
    if (ref) Object.keys(players).forEach(function (id) { const p = players[id]; if (p && p.bot && !p.done) botStep(id, p, dt); });
    const W = tv.clientWidth, H = tv.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (!W || !box.closest('.slide.active')) return requestAnimationFrame(frame);
    if (tv.width !== Math.round(W * dpr)) { tv.width = Math.round(W * dpr); tv.height = Math.round(H * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const ids = laneOrder.filter(function (id) { return players[id] && players[id].name; }).slice(0, 40), n = ids.length;
    if (n) {
      const gap = 10, AR = .62; let bestS = 0, cols = 1;
      for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c); const cw = (W - gap * (c + 1)) / c, ch = (H - gap * (r + 1)) / r; const s = Math.min(cw, ch * AR); if (s > bestS) { bestS = s; cols = c; } }
      const rows = Math.ceil(n / cols), cw = bestS, ch = bestS / AR;
      const ox = (W - cols * cw - (cols - 1) * gap) / 2, oy = (H - rows * ch - (rows - 1) * gap) / 2;
      ids.forEach(function (id, i) { cell(id, ox + (i % cols) * (cw + gap), oy + Math.floor(i / cols) * (ch + gap), cw, ch, now, t); });
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  setInterval(render, 700);
  window.addEventListener('resize', render);
  let tries = 0;
  (function wait() {
    const live = window.Store && Store.mode === 'firebase' && Store.db;
    if (!live && tries++ < 30) return setTimeout(wait, 300);
    if (!live) { emptyEl.innerHTML = '<div>⚠️ 실시간 연결이 꺼져 있어요<br><small>js/config.js의 firebase 설정 확인</small></div>'; return; }
    ref = Store.db.ref(Store.room + '/game');
    ref.child('players').on('value', function (s) {
      players = s.val() || {};
      Object.keys(players).forEach(function (id) { const p = players[id]; if (p && !p.done && (p.round || 0) === 0 && p.t > lastJoin) lastJoin = p.t; });
      render();
    });
    ref.child('state').on('value', function (s) { state = s.val() || {}; render(); });
    const vref = ref.child('view');
    const setV = function (s) { const d = s.val(); if (d) { d.at = performance.now(); views[s.key] = d; } };
    vref.on('child_added', setV); vref.on('child_changed', setV);
    vref.on('child_removed', function (s) { delete views[s.key]; });
  })();
})();
