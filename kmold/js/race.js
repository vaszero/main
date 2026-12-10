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
  .race { display:grid; grid-template-columns: 1fr 430px; gap:34px; height:760px; }
  .race .track { position:relative; background:#1d2338; border-radius:26px; padding:18px 26px 18px 210px; overflow:hidden; }
  .race .track:before { content:''; position:absolute; right:70px; top:0; bottom:0; width:14px;
     background:repeating-linear-gradient(0deg,#fff 0 14px,#111 14px 28px); opacity:.8; }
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
  .race .ctl button.go { background:#ffc928; color:#1b1e2b; flex:1; }
  .race .stat { font-size:26px; color:#aab3cc; }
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
      '<rect x="-30" y="-22" width="60" height="50" rx="12" fill="#9aa6bf"/><rect x="-30" y="-22" width="60" height="22" rx="12" fill="#b8c3da"/>' +
      '<rect x="-20" y="-16" width="40" height="24" rx="7" fill="#1b2236"/>' +
      (hurt ? '<text x="0" y="1" font-size="14" text-anchor="middle" fill="#ff6b6b" font-weight="bold">× ×</text>'
            : '<circle cx="-7" cy="-4" r="3.6" fill="#5ff0ff"/><circle cx="7" cy="-4" r="3.6" fill="#5ff0ff"/><path d="M-5 1 Q0 6 5 1" stroke="#5ff0ff" stroke-width="2" fill="none"/>') +
      '<path d="M-30 -24 A30 18 0 0 1 30 -24 Z" fill="#ffc928"/><rect x="-36" y="-26" width="72" height="6" fill="#ffc928"/><rect x="-4" y="-41" width="8" height="16" fill="#e0a800"/>' +
      '<line x1="-12" y1="28" x2="-16" y2="42" stroke="#3a4260" stroke-width="8" stroke-linecap="round"/><line x1="12" y1="28" x2="16" y2="42" stroke="#3a4260" stroke-width="8" stroke-linecap="round"/>' +
      '</svg>';
  }

  box.innerHTML =
    '<div class="race">' +
      '<div class="track"><div class="lanes"></div><div class="empty">' +
        '<div>📱 QR을 찍고 닉네임을 넣으면<br>여기에 캐릭터가 나타나요</div></div></div>' +
      '<div class="side">' +
        '<div class="stat">참가 <b data-n>0</b>명 · <span data-st>대기 중</span></div>' +
        '<div class="board"><h3>🏆 실시간 순위</h3><ol></ol></div>' +
        '<div class="ctl"><button data-a="lobby">🔄 대기실 열기</button><button class="go" data-a="go">▶ 출발!</button>' +
        '<button data-a="end">🏁 결과 발표</button><button data-a="bots" title="리허설용">🤖 연습</button></div>' +
      '</div>' +
    '</div>';
  const lanesEl = box.querySelector('.lanes'), emptyEl = box.querySelector('.empty');
  const boardEl = box.querySelector('ol'), nEl = box.querySelector('[data-n]'), stEl = box.querySelector('[data-st]');
  const trackEl = box.querySelector('.track');

  let ref = null, players = {}, state = {}, laneOrder = [], botTimer = null;

  function toast(t) { const el = document.querySelector('.toast'); if (!el) return alert(t); el.textContent = t; el.classList.add('show'); setTimeout(function () { el.classList.remove('show'); }, 2200); }
  const best = p => Math.max(p.score || 0, p.best || 0);

  function render() {
    const ids = Object.keys(players);
    nEl.textContent = ids.length;
    stEl.textContent = state.status === 'run' ? '🏃 경주 중!' : state.status === 'end' ? '🏁 경주 끝' : '대기 중 (출발 전)';
    emptyEl.style.display = ids.length ? 'none' : 'flex';
    ids.forEach(function (id) { if (laneOrder.indexOf(id) < 0) laneOrder.push(id); });
    laneOrder = laneOrder.filter(function (id) { return players[id]; });
    const show = laneOrder.slice(0, 40);
    const rankOf = {};
    ids.slice().sort(function (a, b) { return best(players[b]) - best(players[a]); }).forEach(function (id, i) { rankOf[id] = i + 1; });
    // 줄 만들기
    while (lanesEl.children.length < show.length) {
      const d = document.createElement('div'); d.className = 'lane';
      d.innerHTML = '<span class="nm"></span><span class="rn"></span><span class="sc"></span>'; lanesEl.appendChild(d);
    }
    while (lanesEl.children.length > show.length) lanesEl.lastChild.remove();
    const trackW = trackEl.clientWidth - 236 - 70;
    const sz = Math.max(26, Math.min(64, (trackEl.clientHeight - 36) / Math.max(1, show.length) - 4));
    show.forEach(function (id, i) {
      const p = players[id], row = lanesEl.children[i];
      const prog = p.done ? 1 : Math.min(1, (p.round || 0) / ROUNDS);
      const x = 20 + prog * (trackW - 20);
      row.className = 'lane' + (p.done && (p.hearts || 0) <= 0 ? ' out' : '') + (p.done && p.hearts > 0 ? ' fin' : '');
      const rk = rankOf[id];
      row.querySelector('.nm').textContent = rk ? (rk <= 3 ? ['🥇', '🥈', '🥉'][rk - 1] : rk + '위') : '';
      row.querySelector('.nm').style.fontSize = Math.min(34, sz * .6) + 'px';
      const rn = row.querySelector('.rn'); rn.style.left = x + 'px';
      const hurt = p.hurtAt && Date.now() - p.hurtAt < 1500;
      const key = sz + '|' + (hurt ? 1 : 0);
      if (rn.dataset.k !== key) { rn.innerHTML = mascot(sz, hurt); rn.dataset.k = key; }
      const sc = row.querySelector('.sc'); sc.style.left = (x + sz / 2) + 'px'; sc.style.fontSize = Math.min(26, sz * .42) + 'px';
      sc.innerHTML = esc(p.name) + '<i>' + (p.score || 0).toLocaleString() + (p.combo > 1 ? ' 🔥' : '') + '</i>';
    });
    // 순위표
    const rank = ids.map(function (id) { return players[id]; }).sort(function (a, b) { return best(b) - best(a) || (a.t || 0) - (b.t || 0); }).slice(0, 10);
    boardEl.innerHTML = rank.map(function (p, i) {
      return '<li><span class="k">' + (i + 1) + '</span><span class="n">' + esc(p.name) + '</span><span class="p">' + best(p).toLocaleString() + '</span></li>';
    }).join('');
    if (state.status === 'end') showPodium(rank); else hidePodium();
  }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  let podiumShown = false;
  function showPodium(rank) {
    if (podiumShown) return; podiumShown = true;
    const pd = document.createElement('div'); pd.className = 'podium';
    const col = function (p, k) { return p ? '<div class="col c' + k + '">' + mascot(k === 1 ? 140 : 110) + '<div class="who">' + esc(p.name) + '</div><div class="pt">' + best(p).toLocaleString() + '점</div><div class="blk">' + k + '</div></div>' : '<div class="col c' + k + '" style="opacity:0"><div class="blk">' + k + '</div></div>'; };
    pd.innerHTML = '<h2>🏆 오늘의 AI 공장장</h2><div class="pd">' + col(rank[1], 2) + col(rank[0], 1) + col(rank[2], 3) + '</div>';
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
      if (Object.keys(players).length && !confirm('참가자 기록을 모두 지우고 대기실을 새로 열까요?')) return;
      stopBots(); laneOrder = [];
      ref.set({ state: { status: 'lobby', t: Date.now() } });
      toast('대기실을 열었어요. QR로 들어오게 해 주세요');
    }
    if (a === 'go') { ref.child('state').set({ status: 'run', startAt: Date.now() + 3500, t: Date.now() }); toast('3초 뒤 모두 출발!'); if (botTimer) runBots(); }
    if (a === 'end') ref.child('state/status').set('end');
    if (a === 'bots') addBots();
  }
  box.querySelectorAll('[data-a]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.stopPropagation(); b.blur(); act(b.dataset.a); });
  });

  // 리허설용 가짜 참가자
  const BOTN = ['김반장', '이주임', '박대리', '최기사', '정과장', '금형왕', '사출맨', '품질지킴이', '오공장장', '한신입', '윤선배', '장인정신', '드릴킹', '볼트요정', '크레인짱', '안전제일', '버제로', '파팅라인', '게이트', '러너'];
  function addBots() {
    const n = +prompt('연습용 가짜 참가자 몇 명 넣을까요?', '12') || 0;
    for (let i = 0; i < n; i++) ref.child('players/bot' + i).set({ name: BOTN[i % BOTN.length] + (i >= BOTN.length ? i : ''), score: 0, round: 0, hearts: 3, right: 0, combo: 0, t: Date.now(), bot: 1 });
    botTimer = 1; toast('가짜 참가자 ' + n + '명 입장! [출발]을 누르면 달려요');
  }
  function runBots() {
    stopBots();
    botTimer = setInterval(function () {
      Object.keys(players).forEach(function (id) {
        const p = players[id]; if (!p.bot || p.done || Math.random() < .4) return;
        const ok = Math.random() < .78, combo = ok ? (p.combo || 0) + 1 : 0;
        const upd = { round: (p.round || 0) + 1, combo: combo, score: (p.score || 0) + (ok ? 100 * Math.min(5, combo) : 0) + Math.floor(Math.random() * 3) * 10, right: (p.right || 0) + (ok ? 1 : 0), hearts: (p.hearts || 3) - (ok ? 0 : 1), t: Date.now() };
        if (!ok) upd.hurtAt = Date.now();
        if (upd.round >= ROUNDS || upd.hearts <= 0) { upd.done = true; if (upd.hearts > 0) upd.score += upd.hearts * 50; }
        ref.child('players/' + id).update(upd);
      });
    }, 1400);
  }
  function stopBots() { if (botTimer && botTimer !== 1) clearInterval(botTimer); botTimer = null; }

  setInterval(render, 700);
  window.addEventListener('resize', render);
  let tries = 0;
  (function wait() {
    const live = window.Store && Store.mode === 'firebase' && Store.db;
    if (!live && tries++ < 30) return setTimeout(wait, 300);
    if (!live) { emptyEl.innerHTML = '<div>⚠️ 실시간 연결이 꺼져 있어요<br><small>js/config.js의 firebase 설정 확인</small></div>'; return; }
    ref = Store.db.ref(Store.room + '/game');
    ref.child('players').on('value', function (s) { players = s.val() || {}; render(); });
    ref.child('state').on('value', function (s) { state = s.val() || {}; if (state.status !== 'run') stopBots(); render(); });
  })();
})();
