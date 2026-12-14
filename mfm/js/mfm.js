/* =========================================================
   평범한 나, 콘텐츠가 되다 — 이 강의에만 쓰는 동작
   N: 강사 노트 · 활동 타이머 · 정답 카드 · 발행 카운트다운 · 여권 피날레
   ========================================================= */
(function () {
  /* ▼ 강사님: 오늘 만든 볼펜 콘텐츠 주소 (비워 두면 카드만 보여요) */
  const LINKS = { blog: 'demo/blog.html', tistory: 'demo/tistory.html', clip: 'demo/clip.html' };   // 실제 발행 주소가 생기면 여기만 바꾸세요

  /* ---------- 소리 ---------- */
  let actx = null;
  function audio() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (actx && actx.state === 'suspended') actx.resume(); return actx; }
  function thump(big) {
    const ctx = audio(); if (!ctx) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(big ? 150 : 190, t); o.frequency.exponentialRampToValueAtTime(42, t + .18);
    g.gain.setValueAtTime(big ? .9 : .6, t); g.gain.exponentialRampToValueAtTime(.001, t + .25);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .26);
    const len = ctx.sampleRate * .08, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const n = ctx.createBufferSource(), ng = ctx.createGain(), f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 1200; n.buffer = buf; ng.gain.value = big ? .5 : .35;
    n.connect(f).connect(ng).connect(ctx.destination); n.start(t);
  }
  document.addEventListener('keydown', audio); document.addEventListener('click', audio);

  /* ---------- 강사 노트 (N) ---------- */
  const notes = document.getElementById('notes');
  let curSlide = null;
  function showNote() {
    if (!curSlide) return;
    const n = curSlide.querySelector('aside.notes');
    notes.innerHTML = '<b>' + (curSlide.dataset.title || '') + '</b> · ' + (n && n.innerHTML.trim() ? n.innerHTML : '(노트 없음)');
  }
  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input, textarea')) return;
    if (e.key === 'n' || e.key === 'N') notes.classList.toggle('on');
  });

  /* ---------- 볼펜 콘텐츠 링크 ---------- */
  document.querySelectorAll('[data-link]').forEach(function (a) {
    const url = LINKS[a.dataset.link];
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
    else a.addEventListener('click', function (e) { e.preventDefault(); });
  });

  /* ---------- 눌러서 정답 ---------- */
  document.querySelectorAll('.quiz').forEach(function (c) { c.addEventListener('click', function (e) { e.stopPropagation(); c.classList.add('shown'); }); });

  /* ---------- 활동 타이머 ---------- */
  document.querySelectorAll('.atimer').forEach(function (t) {
    let left = +t.dataset.sec, iv = null;
    const span = t.querySelector('span'), sm = t.querySelector('small');
    const draw = function () { span.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0'); };
    t.addEventListener('click', function (e) {
      e.stopPropagation();
      if (iv) { clearInterval(iv); iv = null; sm.textContent = '일시정지 · 누르면 계속'; return; }
      if (left <= 0) { left = +t.dataset.sec; t.classList.remove('done'); draw(); }
      sm.textContent = '진행 중 · 누르면 멈춤';
      iv = setInterval(function () { left--; draw(); if (left <= 0) { clearInterval(iv); iv = null; t.classList.add('done'); sm.textContent = '끝! · 누르면 다시'; thump(true); } }, 1000);
    });
  });

  /* ---------- 색종이 ---------- */
  function confetti(host) {
    const cols = ['#38e1ff', '#8b5cff', '#ff5ca8', '#3ee8a0', '#ffc928', '#ff7a3c'];
    for (let i = 0; i < 120; i++) {
      const c = document.createElement('div'); c.className = 'conf';
      c.style.left = Math.random() * 1920 + 'px'; c.style.background = cols[i % cols.length];
      c.style.animationDuration = (1.8 + Math.random() * 1.8) + 's'; c.style.animationDelay = (Math.random() * .6) + 's';
      host.appendChild(c); setTimeout(function () { c.remove(); }, 4500);
    }
  }

  /* ---------- 발행 카운트다운 ---------- */
  const cd = document.getElementById('cd');
  function resetCd() { if (cd) { cd.className = ''; cd.textContent = '3'; } }
  const cdBtn = document.getElementById('cdBtn');
  if (cdBtn) cdBtn.addEventListener('click', function (e) {
    e.stopPropagation(); cdBtn.blur(); audio();
    let n = 3; resetCd(); thump(false);
    const iv = setInterval(function () {
      n--;
      if (n > 0) { cd.textContent = n; thump(false); }
      else { clearInterval(iv); cd.className = 'go'; cd.textContent = '발행!'; thump(true); confetti(document.getElementById('launch')); }
    }, 1000);
  });

  /* ---------- 여권 피날레 ---------- */
  const STAMPS = [
    ['①', 'CHECK-IN', '체크인', '#2D5B8C', -14], ['②', 'DISCOVER', '주제 발견', '#C8372D', 9], ['③', 'IDENTITY', '정체성', '#2F7A4F', -6],
    ['④', 'DETECTIVE', '콘텐츠 탐정', '#5B4BC4', 12], ['⑤', 'WRITER', '첫 원고', '#C8372D', -10], ['⑥', 'EDITOR', '편집 완료', '#2D5B8C', 7],
    ['⑦', 'SAFETY', '안전 검수', '#2F7A4F', -12], ['⑧', 'LAUNCH', '첫 콘텐츠', '#E0602E', 10], ['⑨', 'FIRST READER', '첫 독자', '#C8372D', -8]
  ];
  let TOMORROW = ['EXPERT', 'DIRECTOR', 'CLIP', 'PORTFOLIO', 'LAUNCH'];
  if ((window.LECTURE_CONFIG || {}).day === 2) {   // 2일차: 내일 칸 대신 진짜 도장 5개
    STAMPS.push(['⑩', 'EXPERT', '정보글', '#E0602E', 8], ['⑪', 'DIRECTOR', '영상 감독', '#5B4BC4', -11], ['⑫', 'CLIP', '클립 등록', '#2F7A4F', 6],
      ['⑬', 'PORTFOLIO', '포트폴리오', '#2D5B8C', -7], ['⑭', 'LAUNCH', '미디어 전시', '#C8372D', 12]);
    TOMORROW = [];
  }
  const slotsEl = document.getElementById('slots');
  if (slotsEl) {
    STAMPS.forEach(function (s) {
      const d = document.createElement('div'); d.className = 'slot';
      d.innerHTML = '<div class="stamp" style="color:' + s[3] + ';--r:' + s[4] + 'deg"><div class="n">' + s[0] + '</div><div class="en">' + s[1] + '</div><div class="ko">' + s[2] + '</div></div>';
      slotsEl.appendChild(d);
    });
    TOMORROW.forEach(function (t) { const d = document.createElement('div'); d.className = 'slot tomorrow'; d.textContent = 'DAY 02 · ' + t; slotsEl.appendChild(d); });
  }
  let ft = [];
  function runFinale() {
    ft.forEach(clearTimeout); ft = [];
    const pp = document.getElementById('passport'), seal = document.getElementById('seal'), cap = document.getElementById('cap');
    const st = document.querySelectorAll('#slots .stamp');
    st.forEach(function (s) { s.classList.remove('hit'); });
    seal.classList.remove('hit'); cap.classList.remove('on');
    const shake = function () { pp.classList.remove('shake'); void pp.offsetWidth; pp.classList.add('shake'); };
    st.forEach(function (s, i) {
      ft.push(setTimeout(function () { s.classList.add('hit'); ft.push(setTimeout(function () { thump(false); shake(); }, 250)); }, 900 + i * 480));
    });
    const end = 900 + STAMPS.length * 480 + 500;
    ft.push(setTimeout(function () { seal.classList.add('hit'); ft.push(setTimeout(function () { thump(true); shake(); }, 380)); }, end));
    ft.push(setTimeout(function () { cap.classList.add('on'); }, end + 1200));
    ft.push(setTimeout(function () { confetti(document.getElementById('finale')); }, end + 500));
  }
  const replay = document.getElementById('replay');
  if (replay) replay.addEventListener('click', function (e) { e.stopPropagation(); replay.blur(); audio(); runFinale(); });

  /* ---------- 장이 바뀔 때 ---------- */
  document.addEventListener('slidechange', function (e) {
    const s = e.detail.slide; curSlide = s; showNote();
    if (s.querySelector('.mini-stamp')) setTimeout(function () { if (curSlide === s) thump(false); }, 1150);
    if (s.id === 'finale') runFinale(); else { ft.forEach(clearTimeout); ft = []; }
    if (s.id === 'launch') resetCd();
  });
})();
