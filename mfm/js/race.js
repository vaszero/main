/* =========================================================
   올릴까 말까? 크리 챌린지 · 선생님 화면 "좋아요 탑"
   - 학생 휴대폰(game.html)이 {room}/game/players 에 점수를 올리면
     학생마다 크레용 탑이 쑥쑥 올라가고 순위가 바뀝니다
   - 버튼: [🏁 지금 시상] [🔄 기록 지우기] [🤖 연습]
   ========================================================= */
(function () {
  const box = document.querySelector('[data-race]');
  if (!box) return;
  const ROUNDS = 15;
  const COLORS = ['#e8453c', '#2f7de1', '#34a853', '#ff8a2a', '#8b5cf6', '#ff6fa8', '#12a5b0', '#d4a20b', '#6d4c41', '#3949ab'];

  const css = document.createElement('style');
  css.textContent = `
  .tw { display:grid; grid-template-columns:1fr 380px; gap:30px; height:820px; }
  .tw .arena { position:relative; isolation:isolate; padding:30px 24px 0; display:flex; align-items:flex-end; gap:10px; overflow:hidden; }
  .tw .arena::before { content:''; position:absolute; inset:0; z-index:-1; background:#fff; border:5px solid #2b2622; border-radius:30px 24px 34px 22px / 24px 32px 22px 30px; }
  .tw .ground { position:absolute; left:20px; right:20px; bottom:96px; height:6px; background:#2b2622; border-radius:4px; opacity:.85; }
  .tw .empty { position:absolute; inset:0; display:grid; place-items:center; text-align:center; font-family:Jua, sans-serif; font-size:44px; color:#8a8076; line-height:1.5; }
  .tw .empty img { width:300px; mix-blend-mode:multiply; display:block; margin:0 auto 10px; }
  .tw .col { flex:1; min-width:0; max-width:150px; height:100%; display:flex; flex-direction:column; justify-content:flex-end; align-items:center; position:relative; }
  .tw .ava { width:70%; max-width:84px; transition:transform .3s; }
  .tw .col.hit .ava { animation:twHop .45s; }
  @keyframes twHop { 40% { transform:translateY(-26px) rotate(-8deg); } }
  .tw .pt { font-family:Jua, sans-serif; font-size:26px; color:#2b2622; margin:2px 0 4px; }
  .tw .bar { width:72%; border:4px solid #2b2622; border-bottom:0; border-radius:14px 14px 0 0; height:0; transition:height .8s cubic-bezier(.2,.9,.3,1.15); min-height:6px; }
  .tw .nm { height:96px; display:flex; align-items:flex-start; justify-content:center; padding-top:12px; font-family:Jua, sans-serif; font-size:24px; line-height:1.1; text-align:center; word-break:break-all; color:#2b2622; }
  .tw .crown { position:absolute; font-size:40px; transform:translateY(-6px); }
  .tw .heart { position:absolute; font-family:Jua, sans-serif; font-size:30px; color:#e8453c; pointer-events:none; animation:twUp 1s ease-out forwards; }
  @keyframes twUp { from { opacity:1; transform:translateY(0) scale(.6); } to { opacity:0; transform:translateY(-120px) scale(1.2); } }
  .tw .done .pt::after { content:' ✔'; color:#34a853; }
  .tw .side { display:flex; flex-direction:column; gap:14px; min-height:0; }
  .tw .stat { font-family:Jua, sans-serif; font-size:30px; color:#4a433c; }
  .tw .stat b { color:#e8453c; font-size:44px; font-weight:400; }
  .tw .rank { flex:1; position:relative; isolation:isolate; padding:22px 24px; overflow:hidden; }
  .tw .rank::before { content:''; position:absolute; inset:0; z-index:-1; background:#fffbe9; border:5px dashed #2b2622; border-radius:26px; }
  .tw .rank h4 { font-family:Jua, sans-serif; font-weight:400; font-size:32px; margin-bottom:8px; }
  .tw .rank ol { list-style:none; }
  .tw .rank li { display:grid; grid-template-columns:44px 1fr auto; gap:8px; align-items:center; font-size:26px; padding:5px 0; border-bottom:2px dashed #e2d6bc; }
  .tw .rank li .k { font-family:Jua, sans-serif; color:#8a8076; } .tw .rank li:nth-child(-n+3) .k { color:#e8453c; }
  .tw .rank li .n { overflow:hidden; white-space:nowrap; text-overflow:ellipsis; font-weight:700; }
  .tw .rank li .p { font-family:Jua, sans-serif; }
  .tw .ctl { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
  .tw .ctl button { font-family:Jua, sans-serif; font-size:24px; padding:12px; border:4px solid #2b2622; border-radius:16px; background:#fff; cursor:pointer; box-shadow:3px 4px 0 #2b2622; }
  .tw .ctl button.go { grid-column:1 / -1; background:#ffcc33; font-size:28px; }
  .tw .podium { position:absolute; inset:0; display:none; flex-direction:column; align-items:center; justify-content:flex-end; padding-bottom:40px; background:rgba(255,253,246,.96); z-index:3; }
  .tw .podium.on { display:flex; animation:twIn .5s; }
  @keyframes twIn { from { opacity:0; transform:scale(.9); } }
  .tw .podium h3 { font-family:Jua, sans-serif; font-weight:400; font-size:64px; margin-bottom:24px; }
  .tw .podium h3 em { font-style:normal; color:#e8453c; background:linear-gradient(transparent 60%, rgba(255,204,51,.8) 60%); }
  .tw .steps3 { display:flex; align-items:flex-end; gap:26px; }
  .tw .pc { display:flex; flex-direction:column; align-items:center; width:250px; }
  .tw .pc svg { width:110px; } .tw .pc.p1 svg { width:150px; }
  .tw .pc .who { font-family:Jua, sans-serif; font-size:36px; margin-top:6px; text-align:center; }
  .tw .pc .sc { font-size:26px; color:#4a433c; margin-bottom:8px; }
  .tw .pc .blk { width:100%; border:5px solid #2b2622; border-bottom:0; border-radius:16px 16px 0 0; display:grid; place-items:center; font-family:Jua, sans-serif; font-size:80px; color:#fff; -webkit-text-stroke:3px #2b2622; }
  .tw .p1 .blk { height:260px; background:#ffcc33; } .tw .p2 .blk { height:190px; background:#cfd8e3; } .tw .p3 .blk { height:140px; background:#f0b27a; }
  .tw .podium .rain { position:absolute; inset:0; pointer-events:none; overflow:hidden; }
  .tw .podium .rain i { position:absolute; top:-60px; font-style:normal; font-size:40px; animation:twFall 3s linear infinite; }
  @keyframes twFall { to { transform:translateY(900px) rotate(360deg); } }
  `;
  document.head.appendChild(css);

  function ava(color, size) { // 작은 크레용 친구 (색만 다름)
    return '<svg class="ava" viewBox="-40 -60 80 120"' + (size ? ' width="' + size + '"' : '') + '>' +
      '<path d="M-18 -26 L0 -56 L18 -26 Z" fill="' + color + '" stroke="#2b2622" stroke-width="4" stroke-linejoin="round"/>' +
      '<rect x="-22" y="-28" width="44" height="74" rx="9" fill="' + color + '" stroke="#2b2622" stroke-width="4"/>' +
      '<rect x="-22" y="-12" width="44" height="34" fill="#fff" opacity=".75" stroke="#2b2622" stroke-width="3"/>' +
      '<circle cx="-8" cy="0" r="3.6" fill="#2b2622"/><circle cx="8" cy="0" r="3.6" fill="#2b2622"/>' +
      '<circle cx="-14" cy="9" r="4" fill="#ff8fa8" opacity=".8"/><circle cx="14" cy="9" r="4" fill="#ff8fa8" opacity=".8"/>' +
      '<path d="M-6 8 Q0 15 6 8" stroke="#2b2622" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M-10 46 L-12 58 M10 46 L12 58" stroke="#2b2622" stroke-width="5" stroke-linecap="round"/></svg>';
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  box.innerHTML =
    '<div class="tw">' +
      '<div class="arena"><div class="ground"></div>' +
        '<div class="empty"><div><img src="images/kri/joy.gif" alt="">📱 QR을 찍고 크리에이터 이름을 넣으면<br>여기에 내 탑이 생겨요!</div></div>' +
        '<div class="podium"><div class="rain"></div><h3>🏆 오늘의 <em>안전 크리에이터 왕</em></h3><div class="steps3"></div></div>' +
      '</div>' +
      '<div class="side">' +
        '<div class="stat">참가 <b class="nP">0</b>명 · 끝 <b class="nD">0</b>명</div>' +
        '<div class="rank"><h4>♥ 좋아요 순위</h4><ol></ol></div>' +
        '<div class="ctl"><button class="go" data-a="end">🏁 지금 시상!</button><button data-a="reset">🔄 기록 지우기</button><button data-a="bots">🤖 연습</button></div>' +
      '</div>' +
    '</div>';

  const arena = box.querySelector('.arena'), emptyEl = box.querySelector('.empty'), podium = box.querySelector('.podium');
  let ref = null, players = {}, state = {}, order = [], prev = {}, botTimer = null, doneSince = 0;
  const colorOf = {};
  const best = p => Math.max(p.score || 0, p.best || 0);

  function render() {
    const ids = Object.keys(players).filter(id => players[id] && players[id].name);
    ids.forEach(id => { if (order.indexOf(id) < 0) order.push(id); if (!colorOf[id]) colorOf[id] = COLORS[(order.indexOf(id)) % COLORS.length]; });
    order = order.filter(id => players[id]);
    emptyEl.style.display = ids.length ? 'none' : '';
    box.querySelector('.nP').textContent = ids.length;
    const fin = ids.filter(id => players[id].done).length;
    box.querySelector('.nD').textContent = fin;

    const sorted = ids.slice().sort((a, b) => best(players[b]) - best(players[a]) || (players[a].t || 0) - (players[b].t || 0));
    const shown = order.filter(id => sorted.indexOf(id) < 32);
    const max = Math.max(800, ...ids.map(id => (players[id].score || 0))) * 1.12;
    const H = arena.clientHeight - 96 - 150;
    arena.querySelectorAll('.col').forEach(c => { if (shown.indexOf(c.dataset.id) < 0) c.remove(); });
    shown.forEach(id => {
      const p = players[id];
      let c = arena.querySelector('.col[data-id="' + id + '"]');
      if (!c) {
        c = document.createElement('div'); c.className = 'col'; c.dataset.id = id;
        c.innerHTML = ava(colorOf[id]) + '<div class="pt">0</div><div class="bar"></div><div class="nm"></div>';
        c.querySelector('.bar').style.background = 'repeating-linear-gradient(-55deg,' + colorOf[id] + ' 0 12px, ' + colorOf[id] + 'bb 12px 19px)';
        arena.insertBefore(c, podium);
      }
      const s = p.score || 0;
      c.querySelector('.pt').textContent = s.toLocaleString();
      c.querySelector('.nm').textContent = p.name;
      c.querySelector('.bar').style.height = Math.max(6, H * s / max) + 'px';
      c.classList.toggle('done', !!p.done);
      const r = sorted.indexOf(id);
      let cr = c.querySelector('.crown');
      if (r < 3 && s > 0) { if (!cr) { cr = document.createElement('div'); cr.className = 'crown'; c.prepend(cr); } cr.textContent = ['👑', '🥈', '🥉'][r]; cr.style.bottom = (Math.max(6, H * s / max) + 96 + 120) + 'px'; }
      else if (cr) cr.remove();
      if (prev[id] !== undefined && s > prev[id]) {
        c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit');
        const h = document.createElement('div'); h.className = 'heart'; h.textContent = '♥+' + (s - prev[id]);
        h.style.bottom = (Math.max(6, H * s / max) + 96 + 110) + 'px'; c.appendChild(h); setTimeout(() => h.remove(), 1000);
      }
      prev[id] = s;
    });

    box.querySelector('.rank ol').innerHTML = sorted.slice(0, 10).map((id, i) => '<li><span class="k">' + (i + 1) + '</span><span class="n">' + esc(players[id].name) + '</span><span class="p">' + best(players[id]).toLocaleString() + '</span></li>').join('');

    const allDone = ids.length > 0 && fin === ids.length;
    if (allDone) { if (!doneSince) doneSince = Date.now(); } else doneSince = 0;
    if (state.status === 'end' || (allDone && Date.now() - doneSince > 2500)) showPodium(sorted);
    else podium.classList.remove('on');
  }

  function showPodium(sorted) {
    if (podium.classList.contains('on')) return;
    const top = sorted.slice(0, 3).map(id => ({ p: players[id], c: colorOf[id] }));
    const col = (t, k) => t ? '<div class="pc p' + k + '">' + ava(t.c) + '<div class="who">' + esc(t.p.name) + '</div><div class="sc">' + best(t.p).toLocaleString() + '점</div><div class="blk">' + k + '</div></div>' : '<div class="pc p' + k + '" style="opacity:0"><div class="blk">' + k + '</div></div>';
    podium.querySelector('.steps3').innerHTML = col(top[1], 2) + col(top[0], 1) + col(top[2], 3);
    podium.querySelector('.rain').innerHTML = Array.from({ length: 24 }, (_, i) => '<i style="left:' + (i * 4.2) + '%;animation-delay:' + (Math.random() * 3).toFixed(2) + 's">' + ['♥', '⭐', '✨', '🖍️'][i % 4] + '</i>').join('');
    podium.classList.add('on');
  }

  /* 연습용 봇 */
  const BOTN = ['필기덕후', '라면연구소', '줄넘기왕', '그림한장', '책벌레', '고양이집사', '문구탐험대', '하루한컷'];
  function addBots() {
    if (!ref) return;
    BOTN.forEach((n, i) => ref.child('players/bot' + i).set({ name: n, score: 0, round: 0, right: 0, bot: 1, t: Date.now() + i }));
    clearInterval(botTimer);
    botTimer = setInterval(() => {
      Object.keys(players).forEach(id => {
        const p = players[id]; if (!p || !p.bot || p.done || Math.random() < .45) return;
        const ok = Math.random() < .8, round = (p.round || 0) + 1;
        ref.child('players/' + id).update({ round, right: (p.right || 0) + (ok ? 1 : 0), score: (p.score || 0) + (ok ? 120 + (Math.random() * 120 | 0) : 0), done: round >= ROUNDS ? 1 : 0, t: Date.now() });
      });
    }, 900);
  }
  function act(a) {
    if (!ref) { toast('실시간 연결이 안 되어 있어요'); return; }
    if (a === 'reset') {
      if (Object.keys(players).length && !confirm('게임 기록을 모두 지울까요?')) return;
      clearInterval(botTimer); order = []; prev = {}; arena.querySelectorAll('.col').forEach(c => c.remove());
      ref.set({ state: { status: 'open', t: Date.now() } });
    }
    if (a === 'end') ref.child('state').set({ status: 'end', endAt: Date.now() });
    if (a === 'bots') { if (state.status === 'end') ref.child('state').set({ status: 'open', t: Date.now() }); addBots(); }
  }
  function toast(m) { const t = document.getElementById('toast'); if (!t) return; t.textContent = m; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2000); }
  box.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); b.blur(); act(b.dataset.a); }));
  box.addEventListener('keydown', e => e.stopPropagation());

  setInterval(render, 800);
  let tries = 0;
  (function wait() {
    const live = window.Store && Store.mode === 'firebase' && Store.db;
    if (!live && tries++ < 30) return setTimeout(wait, 300);
    if (!live) { emptyEl.innerHTML = '<div>⚠️ 실시간 연결이 꺼져 있어요<br><small>js/config.js의 firebase 설정 확인</small></div>'; return; }
    ref = Store.db.ref(Store.room + '/game');
    ref.child('players').on('value', s => {
      const before = players; players = s.val() || {};
      // 시상 뒤에 새로 들어온 학생이 있으면 다시 경기 중으로
      if (state.status === 'end' && Object.keys(players).some(id => !before[id] && players[id] && players[id].t > (state.endAt || 0))) ref.child('state').set({ status: 'open', t: Date.now() });
      render();
    });
    ref.child('state').on('value', s => { state = s.val() || {}; if (state.status !== 'end') podium.classList.remove('on'); render(); });
  })();
})();
