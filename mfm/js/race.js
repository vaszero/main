/* =========================================================
   크리 대작전 · 선생님 화면 (실시간 경주)
   - 학생마다 레인 하나, 점수가 높을수록 캐릭터가 앞으로 달려요 (레벨·악플 처치)
   - 대마왕 처치·필살 신고는 화면 가운데 크게 뜨고, 오른쪽 소식판에 쌓여요
   - 버튼: [▶ 시작 5분] [🏁 끝내기] [🔄 기록 지우기] [🤖 연습]
   ========================================================= */
(function () {
  const box = document.querySelector('[data-race]');
  if (!box) return;
  const DURATION = 4 * 60 * 1000;
  const COLORS = ['#e8453c', '#2f7de1', '#34a853', '#ff8a2a', '#8b5cf6', '#ff6fa8', '#12a5b0', '#d4a20b', '#6d4c41', '#3949ab', '#c2185b', '#00897b'];

  const css = document.createElement('style');
  css.textContent = `
  .rc { display:grid; grid-template-columns:1fr 400px; gap:26px; height:850px; font-family:'Gowun Dodum',sans-serif; }
  .rc .arena { position:relative; background:#fff; border:5px solid #2b2622; border-radius:30px 24px 34px 22px / 24px 32px 22px 30px; overflow:hidden; display:flex; flex-direction:column; }
  .rc .bar { display:flex; align-items:center; gap:18px; padding:12px 24px; border-bottom:4px dashed #e2d6bc; }
  .rc .bar .tm { font-family:Jua,sans-serif; font-size:56px; line-height:1; color:#2b2622; min-width:150px; }
  .rc .bar .tm.hurry { color:#e8453c; animation:rcBlink .6s infinite; }
  @keyframes rcBlink { 50% { opacity:.35; } }
  .rc .bar .st { font-family:Jua,sans-serif; font-size:30px; color:#4a433c; flex:1; }
  .rc .bar .st b { color:#e8453c; font-weight:400; }
  .rc .bar .fin { font-family:Jua,sans-serif; font-size:26px; color:#8a8076; }
  .rc .lanes { flex:1; min-height:0; display:grid; gap:0 18px; padding:6px 20px 10px; position:relative; align-content:start; }
  .rc .lane { position:relative; border-bottom:2px dashed #eadfca; min-height:0; }
  .rc .lane .nm { position:absolute; left:0; top:50%; transform:translateY(-50%); width:150px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; color:#2b2622; }
  .rc .lane .road { position:absolute; left:156px; right:200px; top:0; bottom:0; }
  .rc .lane .rn { position:absolute; top:50%; transform:translate(-50%,-50%); transition:left 1.1s cubic-bezier(.3,1.35,.5,1); }
  .rc .lane .rn svg { display:block; height:100%; }
  .rc .lane .sc { position:absolute; right:-196px; top:50%; transform:translateY(-50%); width:192px; white-space:nowrap; text-align:right; font-family:Jua,sans-serif; color:#e8453c; }
  .rc .lane.gain .rn { animation:rcHop .5s; }
  @keyframes rcHop { 40% { transform:translate(-50%,-90%) rotate(-10deg); } }
  .rc .lane.hurt .rn { animation:rcHurt .7s; }
  @keyframes rcHurt { 20%,60% { transform:translate(-62%,-50%) rotate(-12deg); filter:drop-shadow(0 0 8px #e8453c); } 40%,80% { transform:translate(-38%,-50%) rotate(12deg); } }
  .rc .lane .sc i { font-style:normal; color:#2f7de1; margin-right:6px; }
  .rc .lane.down .rn { filter:grayscale(1) opacity(.5); }
  .rc .lane .crown { position:absolute; top:0; left:50%; transform:translate(-50%,-75%); line-height:1; }
  .rc .empty { position:absolute; inset:90px 0 0; display:grid; place-items:center; text-align:center; font-family:Jua,sans-serif; font-size:42px; color:#8a8076; line-height:1.5; }
  .rc .empty img { width:280px; mix-blend-mode:multiply; display:block; margin:0 auto 6px; }
  .rc .big { position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); z-index:4; background:#fffbe9; border:6px solid #2b2622; border-radius:26px; padding:22px 40px; text-align:center;
     font-family:Jua,sans-serif; font-size:58px; line-height:1.25; box-shadow:10px 12px 0 rgba(43,38,34,.25); animation:rcPop .45s cubic-bezier(.3,1.6,.5,1); white-space:nowrap; pointer-events:none; }
  .rc .big small { display:block; font-size:36px; color:#4a433c; }
  .rc .big.boss { background:#fff0b8; } .rc .big.ult { background:#ffe1dd; } .rc .big.kill { background:#e3f7e7; }
  @keyframes rcPop { from { transform:translate(-50%,-50%) scale(.3); opacity:0; } }
  .rc .side { display:flex; flex-direction:column; gap:14px; min-height:0; }
  .rc .top3 { background:#fffbe9; border:4px dashed #2b2622; border-radius:22px; padding:14px 20px; }
  .rc .top3 h4, .rc .news h4 { font-family:Jua,sans-serif; font-weight:400; font-size:30px; margin:0 0 6px; }
  .rc .top3 li { list-style:none; display:flex; gap:10px; font-size:27px; padding:3px 0; }
  .rc .top3 li .n { flex:1; font-weight:700; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
  .rc .top3 li .p { font-family:Jua,sans-serif; color:#e8453c; }
  .rc .news { flex:1; min-height:0; overflow:hidden; background:#fff; border:4px solid #2b2622; border-radius:22px; padding:14px 18px; }
  .rc .news ul { margin:0; padding:0; }
  .rc .news li { list-style:none; font-size:23px; line-height:1.35; padding:7px 10px; margin-bottom:7px; border-radius:12px; background:#f6f1e6; animation:rcIn .4s; }
  .rc .news li.boss { background:#fff0b8; } .rc .news li.ult { background:#ffe1dd; } .rc .news li.lv { background:#e4efff; } .rc .news li.down { background:#eaeaea; } .rc .news li.kill { background:#e3f7e7; }
  .rc .news li b { font-family:Jua,sans-serif; font-weight:400; }
  @keyframes rcIn { from { transform:translateX(40px); opacity:0; } }
  .rc .ctl { display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px; }
  .rc .ctl button { font-family:Jua,sans-serif; font-size:22px; padding:11px 6px; border:4px solid #2b2622; border-radius:14px; background:#fff; cursor:pointer; box-shadow:3px 4px 0 #2b2622; color:#2b2622; }
  .rc .ctl button.go { grid-column:1 / -1; background:#e8453c; color:#fff; font-size:30px; }
  .rc .ctl button.go.stop { background:#ffcc33; color:#2b2622; }
  .rc .podium { position:absolute; inset:0; display:none; flex-direction:column; align-items:center; justify-content:flex-end; padding-bottom:40px; background:rgba(255,253,246,.97); z-index:6; }
  .rc .podium.on { display:flex; }
  .rc .podium h3 { font-family:Jua,sans-serif; font-weight:400; font-size:64px; margin:0 0 24px; }
  .rc .podium h3 em { font-style:normal; color:#e8453c; background:linear-gradient(transparent 60%, rgba(255,204,51,.85) 60%); }
  .rc .s3 { display:flex; align-items:flex-end; gap:26px; }
  .rc .pc { display:flex; flex-direction:column; align-items:center; width:250px; animation:rcUp .7s both; }
  .rc .pc svg { height:120px; } .rc .pc.p1 svg { height:160px; }
  .rc .pc.p1 { animation-delay:1.2s; } .rc .pc.p2 { animation-delay:.6s; }
  @keyframes rcUp { from { opacity:0; transform:translateY(60px); } }
  .rc .pc .who { font-family:Jua,sans-serif; font-size:38px; margin-top:4px; }
  .rc .pc .sc { font-family:Jua,sans-serif; font-size:30px; color:#e8453c; margin-bottom:8px; }
  .rc .pc .blk { width:100%; border:5px solid #2b2622; border-bottom:0; border-radius:16px 16px 0 0; display:grid; place-items:center; font-family:Jua,sans-serif; font-size:80px; color:#fff; -webkit-text-stroke:3px #2b2622; }
  .rc .p1 .blk { height:250px; background:#ffcc33; } .rc .p2 .blk { height:180px; background:#cfd8e3; } .rc .p3 .blk { height:130px; background:#f0b27a; }
  .rc .rain { position:absolute; inset:0; pointer-events:none; overflow:hidden; }
  .rc .rain i { position:absolute; top:-60px; font-style:normal; font-size:42px; animation:rcFall 3.2s linear infinite; }
  @keyframes rcFall { to { transform:translateY(950px) rotate(360deg); } }
  `;
  document.head.appendChild(css);

  function ava(color) {
    return '<svg viewBox="-40 -60 80 122"><path data-c="1" d="M-18 -26 L0 -56 L18 -26 Z" fill="' + color + '" stroke="#2b2622" stroke-width="4" stroke-linejoin="round"/>' +
      '<rect data-c="1" x="-22" y="-28" width="44" height="74" rx="9" fill="' + color + '" stroke="#2b2622" stroke-width="4"/>' +
      '<rect x="-22" y="-12" width="44" height="34" fill="#fff" opacity=".78" stroke="#2b2622" stroke-width="3"/>' +
      '<circle cx="-8" cy="0" r="3.8" fill="#2b2622"/><circle cx="8" cy="0" r="3.8" fill="#2b2622"/>' +
      '<circle cx="-14" cy="9" r="4" fill="#ff8fa8" opacity=".85"/><circle cx="14" cy="9" r="4" fill="#ff8fa8" opacity=".85"/>' +
      '<path d="M-6 8 Q0 15 6 8" stroke="#2b2622" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M-10 46 L-14 58 M10 46 L14 58" stroke="#2b2622" stroke-width="5" stroke-linecap="round"/></svg>';
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = n => Math.round(n || 0).toLocaleString();

  box.innerHTML =
    '<div class="rc">' +
      '<div class="arena">' +
        '<div class="bar"><span class="tm">4:00</span><span class="st"></span><span class="fin"></span></div>' +
        '<div class="lanes"></div>' +
        '<div class="empty"><div><img src="images/kri/joy.gif" alt="">QR을 찍고 크리에이터 이름을 넣으면<br>여기에 내 캐릭터가 나타나요!</div></div>' +
        '<div class="podium"><div class="rain"></div><h3>🏆 오늘의 <em>악플 퇴치 왕</em></h3><div class="s3"></div></div>' +
      '</div>' +
      '<div class="side">' +
        '<div class="top3"><h4>⭐ 지금 1·2·3등</h4><ol style="margin:0;padding:0"></ol></div>' +
        '<div class="news"><h4>🔥 실시간 소식</h4><ul></ul></div>' +
        '<div class="ctl"><button class="go" data-a="go">▶ 게임 시작 (4분)</button><button data-a="end">🏁 끝내기</button><button data-a="reset">🔄 지우기</button><button data-a="bots">🤖 연습</button></div>' +
      '</div>' +
    '</div>';

  const q = s => box.querySelector(s);
  const lanesEl = q('.lanes'), arena = q('.arena'), podium = q('.podium');
  let ref = null, players = {}, state = {}, off = 0, prev = {}, order = [], botTimer = null, seenFeed = 0;
  const colorOf = {};
  const now = () => Date.now() + off;

  function render() {
    const ids = Object.keys(players).filter(id => players[id] && players[id].name);
    ids.forEach(id => { if (order.indexOf(id) < 0) order.push(id); colorOf[id] = players[id].color || colorOf[id] || COLORS[order.indexOf(id) % COLORS.length]; });
    order = order.filter(id => players[id] && players[id].name);
    q('.empty').style.display = ids.length ? 'none' : '';
    const n = ids.length, cols = n > 14 ? 2 : 1, rows = Math.max(1, Math.ceil(n / cols));
    const avail = (lanesEl.clientHeight || 700) - 16;
    const laneH = Math.min(110, avail / rows);
    lanesEl.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
    lanesEl.style.gridTemplateRows = 'repeat(' + rows + ', ' + laneH + 'px)';
    lanesEl.style.gridAutoFlow = 'column';
    const fs = Math.max(15, Math.min(28, laneH * .42));
    const sorted = ids.slice().sort((a, b) => (players[b].score || 0) - (players[a].score || 0));
    const max = Math.max(200, players[sorted[0]] ? players[sorted[0]].score || 0 : 0);

    lanesEl.querySelectorAll('.lane').forEach(l => { if (order.indexOf(l.dataset.id) < 0) l.remove(); });
    order.forEach(id => {
      const p = players[id];
      let l = lanesEl.querySelector('.lane[data-id="' + id + '"]');
      if (!l) {
        l = document.createElement('div'); l.className = 'lane'; l.dataset.id = id;
        l.innerHTML = '<span class="nm"></span><div class="road"><div class="rn">' + ava(colorOf[id]) + '</div><span class="sc"></span></div>';
        lanesEl.appendChild(l);
      }
      const s = p.score || 0;
      const nm = l.querySelector('.nm'); nm.textContent = p.name; nm.style.fontSize = fs + 'px';
      l.querySelector('.rn svg').querySelectorAll('[data-c]').forEach(x => x.setAttribute('fill', colorOf[id]));
      l.classList.toggle('down', p.hp === 0 && state.status === 'play');
      const sc = l.querySelector('.sc'); sc.innerHTML = '<i>Lv' + (p.lv || 1) + '</i>⭐ ' + fmt(s); sc.style.fontSize = (fs + 2) + 'px';
      const rn = l.querySelector('.rn'); rn.style.height = Math.max(22, laneH * .86) + 'px';
      rn.style.left = (4 + 92 * s / max) + '%';
      const r = sorted.indexOf(id);
      let cr = rn.querySelector('.crown');
      if (r < 3 && s > 0) { if (!cr) { cr = document.createElement('span'); cr.className = 'crown'; rn.appendChild(cr); } cr.textContent = ['👑', '🥈', '🥉'][r]; cr.style.fontSize = Math.max(14, laneH * .4) + 'px'; }
      else if (cr) cr.remove();
      if (prev[id] !== undefined && s !== prev[id]) {
        l.classList.remove('gain', 'hurt'); void l.offsetWidth; l.classList.add(s > prev[id] ? 'gain' : 'hurt');
      }
      prev[id] = s;
    });

    q('.top3 ol').innerHTML = sorted.filter(id => (players[id].score || 0) > 0).slice(0, 3).map((id, i) => '<li><span>' + ['👑', '🥈', '🥉'][i] + '</span><span class="n">' + esc(players[id].name) + '</span><span class="p">' + fmt(players[id].score) + '</span></li>').join('');
    q('.fin').textContent = n ? '참가 ' + n + '명' : '';
    const go = q('[data-a=go]');
    go.textContent = state.status === 'play' ? '⏱ 게임 중…' : state.status === 'end' ? '▶ 한 판 더 (4분)' : '▶ 게임 시작 (4분)';
    go.classList.toggle('stop', state.status === 'play');
    if (state.status === 'end') showPodium(sorted); else podium.classList.remove('on');
  }

  function tick() {
    const tm = q('.tm'), st = q('.st');
    if (state.status === 'play' && state.endAt) {
      const left = Math.max(0, state.endAt - now()), s = Math.ceil(left / 1000);
      tm.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
      tm.classList.toggle('hurry', s <= 30);
      st.innerHTML = s <= 30 ? '<b>마지막 30초! 끝까지 버텨요!</b>' : s <= 70 ? '😈 <b>악플 대마왕</b> 등장! 힘을 모아요!' : '악플을 물리치고 <b>💡배운 것</b>을 모아요!';
      if (left <= 0 && ref) ref.child('state').update({ status: 'end' });
    } else {
      tm.classList.remove('hurry');
      tm.textContent = state.status === 'end' ? '끝!' : '4:00';
      st.innerHTML = state.status === 'end' ? '<b>시상식!</b>' : '📱 QR 찍고 입장! <b>시작 버튼을 누르면 출발</b>';
    }
  }

  function showPodium(sorted) {
    if (podium.classList.contains('on')) return;
    const top = sorted.slice(0, 3).map(id => ({ p: players[id], c: colorOf[id] }));
    const col = (t, k) => t ? '<div class="pc p' + k + '">' + ava(t.c) + '<div class="who">' + esc(t.p.name) + '</div><div class="sc">⭐ ' + fmt(t.p.score) + '점 · Lv' + (t.p.lv || 1) + '</div><div class="blk">' + k + '</div></div>' : '<div class="pc p' + k + '" style="visibility:hidden"><div class="blk">' + k + '</div></div>';
    podium.querySelector('.s3').innerHTML = col(top[1], 2) + col(top[0], 1) + col(top[2], 3);
    podium.querySelector('.rain').innerHTML = Array.from({ length: 26 }, (_, i) => '<i style="left:' + (i * 3.9) + '%;animation-delay:' + (Math.random() * 3).toFixed(2) + 's">' + ['💡', '⭐', '✨', '✍️'][i % 4] + '</i>').join('');
    podium.classList.add('on');
  }

  function onFeed(f) {
    if (!f || !f.t || f.t < seenFeed) return;
    const a = '<b>' + esc(f.a) + '</b>';
    const line = f.kind === 'boss' ? '👑 ' + a + ' 악플 대마왕을 물리쳤다!'
      : f.kind === 'ult' ? '🚨 ' + a + ' ' + esc(f.txt)
      : f.kind === 'down' ? '😵 ' + a + ' 쓰러졌다가 다시 일어남!'
      : f.kind === 'kill' ? '🔥 ' + a + ' ' + esc(f.txt)
      : '⭐ ' + a + ' ' + esc(f.txt);
    const li = document.createElement('li'); li.className = f.kind; li.innerHTML = line;
    const ul = q('.news ul'); ul.prepend(li); while (ul.children.length > 9) ul.lastChild.remove();
    if (f.kind === 'boss' || f.kind === 'ult' || f.kind === 'kill') {
      arena.querySelectorAll('.big').forEach(x => x.remove());
      const d = document.createElement('div'); d.className = 'big ' + f.kind;
      d.innerHTML = f.kind === 'boss' ? '👑 ' + esc(f.a) + '<small>악플 대마왕 신고 완료!!</small>'
        : f.kind === 'ult' ? '🚨 ' + esc(f.a) + '<small>' + esc(f.txt) + '</small>'
        : '🔥 ' + esc(f.a) + '<small>' + esc(f.txt) + '</small>';
      arena.appendChild(d); setTimeout(() => d.remove(), 2200);
    }
  }

  /* 연습용 가짜 학생 */
  const BOTN = ['필기덕후', '라면연구소', '줄넘기왕', '그림한장', '책벌레', '고양이집사', '문구탐험대', '하루한컷'];
  const TS = () => firebase.database.ServerValue.TIMESTAMP;
  const SKN = ['✍️ 내 말로 펜', '🛡️ 개인정보 방패', '🤖 AI 편집자 친구', '💬 공감 오라', '🔍 검색 자석', '⚡ 빠른 손'];
  function addBots() {
    BOTN.forEach((n, i) => ref.child('players/bot' + i).set({ name: n, score: 0, lv: 1, kills: 0, hp: 100, bot: 1, color: COLORS[(i + 3) % COLORS.length], t: now() + i }));
    clearInterval(botTimer);
    botTimer = setInterval(() => {
      if (state.status !== 'play') return;
      Object.keys(players).forEach(id => {
        const p = players[id]; if (!p || !p.bot || Math.random() < .3) return;
        const k = 2 + (Math.random() * 6 | 0), lvUp = Math.random() < .12, lv = (p.lv || 1) + (lvUp ? 1 : 0);
        const upd = { kills: (p.kills || 0) + k, score: (p.score || 0) + k * 12 + (lvUp ? 100 : 0), lv, hp: Math.max(0, Math.min(100, (p.hp || 100) + (Math.random() < .5 ? -12 : 8))) };
        if (upd.hp === 0) { upd.hp = 100; upd.score = Math.floor(upd.score * .85); ref.child('feed').push({ kind: 'down', a: p.name, t: TS() }); }
        ref.child('players/' + id).update(upd);
        if (lvUp && lv % 3 === 0) ref.child('feed').push({ kind: 'lv', a: p.name, txt: 'Lv' + lv + ' ' + SKN[Math.random() * SKN.length | 0], t: TS() });
        if (Math.random() < .025) ref.child('feed').push({ kind: 'ult', a: p.name, txt: '악플 ' + (8 + (Math.random() * 20 | 0)) + '개 한 번에 신고!', t: TS() });
      });
    }, 1000);
  }

  function act(a) {
    if (!ref) { const t = document.getElementById('toast'); if (t) { t.textContent = '실시간 연결이 안 되어 있어요'; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2000); } return; }
    if (a === 'go') {
      if (state.status === 'play') return;
      if (state.status === 'end') Object.keys(players).forEach(id => ref.child('players/' + id).update({ score: 0, lv: 1, kills: 0, hp: 100, done: null }));
      ref.child('feed').remove(); q('.news ul').innerHTML = ''; seenFeed = now() - 1000;
      ref.child('state').set({ status: 'play', startAt: now(), endAt: now() + DURATION });
    }
    if (a === 'end') ref.child('state').update({ status: 'end', endAt: now() });
    if (a === 'reset') {
      if (Object.keys(players).length && !confirm('게임 기록(참가자·점수)을 모두 지울까요?')) return;
      clearInterval(botTimer); order = []; prev = {}; lanesEl.innerHTML = ''; q('.news ul').innerHTML = '';
      ref.set({ state: { status: 'lobby', t: now() } });
    }
    if (a === 'bots') addBots();
  }
  box.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); b.blur(); act(b.dataset.a); }));
  box.addEventListener('keydown', e => e.stopPropagation());

  setInterval(tick, 250);
  setInterval(render, 1000);
  tick();
  let tries = 0;
  (function wait() {
    const live = window.Store && Store.mode === 'firebase' && Store.db;
    if (!live && tries++ < 30) return setTimeout(wait, 300);
    if (!live) { q('.empty').innerHTML = '<div>⚠️ 실시간 연결이 꺼져 있어요</div>'; return; }
    Store.db.ref('.info/serverTimeOffset').on('value', s => off = s.val() || 0);
    ref = Store.db.ref(Store.room + '/game');
    seenFeed = Date.now() - 5000;
    ref.child('players').on('value', s => { players = s.val() || {}; render(); });
    ref.child('state').on('value', s => { state = s.val() || {}; if (state.status !== 'end') podium.classList.remove('on'); render(); tick(); });
    ref.child('feed').limitToLast(12).on('child_added', s => onFeed(s.val()));
  })();
})();
