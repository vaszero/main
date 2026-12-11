/* =========================================================
   강사용 슬라이드 + 큰 화면 따라하기 시연
   단축키: → Space PgDn 다음 · ← PgUp 이전 · F 전체화면 · B 검게
           P 시연 처음부터 · [ ] 시연 한 단계 · O 전체 목록 · H 도움말
   ========================================================= */
(function () {
  const cfg = window.LECTURE_CONFIG || {};
  const stage = document.querySelector('.stage');
  const slides = Array.from(document.querySelectorAll('.slide'));
  let cur = -1, scale = 1;

  function fit() {
    scale = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = 'scale(' + scale + ')';
  }
  addEventListener('resize', fit); fit();

  // 설정값 채우기
  document.querySelectorAll('[data-cfg]').forEach(function (el) {
    const v = cfg[el.dataset.cfg]; if (v) el.innerHTML = v;
  });
  document.title = (cfg.title || '강의').replace(/<[^>]+>/g, ' ');

  // 허브 QR
  function hubUrl() { return cfg.hubUrl || new URL('hub.html', location.href.split('#')[0]).href; }
  document.querySelectorAll('[data-qr]').forEach(function (w) {
    const box = w.querySelector('.qrbox'), u = w.querySelector('.qr-url');
    let url = w.dataset.qr === 'chat' ? cfg.chatUrl : hubUrl();
    if (w.dataset.qr === 'chat' && !url && cfg.chatQrImage) { box.innerHTML = '<img src="' + cfg.chatQrImage + '" alt="">'; if (u) u.textContent = cfg.chatName || ''; return; }
    if (window.qrcode && url) { const q = qrcode(0, 'M'); q.addData(url); q.make(); box.innerHTML = q.createSvgTag({ cellSize: 8, margin: 1, scalable: true }); }
    if (u) u.textContent = (url || '').replace(/^https?:\/\//, '');
  });


  // 허브 주소 크게 + 복사
  document.querySelectorAll('.hub-link').forEach(function (el) { el.textContent = hubUrl(); });
  document.querySelectorAll('.hub-copy').forEach(function (b) {
    b.addEventListener('click', function () {
      const t = hubUrl();
      const ok = function () { b.textContent = '복사됨 ✓'; setTimeout(function () { b.textContent = '복사'; }, 1800); };
      const old = function () { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); ok(); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, old); else old();
    });
  });

  // 녹화 영상: 파일이 없으면 자리 표시
  document.querySelectorAll('.vid video').forEach(function (v) {
    v.addEventListener('error', function () { v.parentNode.classList.add('missing'); }, true);
    const src = v.querySelector('source') || v;
    fetch(src.getAttribute('src'), { method: 'HEAD' }).then(function (r) { if (!r.ok) v.parentNode.classList.add('missing'); })
      .catch(function () { v.parentNode.classList.add('missing'); });
  });

  // 교시 표시
  const legEl = document.querySelector('.topbar .leg');
  const countEl = document.querySelector('.topbar .count');
  const bar = document.querySelector('.progress');

  function go(n) {
    n = Math.max(0, Math.min(slides.length - 1, n));
    if (n === cur) return;
    if (cur >= 0) { slides[cur].classList.remove('on'); stopDemo(slides[cur]); pauseVideos(slides[cur]); }
    cur = n;
    const s = slides[cur];
    s.classList.add('on');
    stage.classList.toggle('quiet', s.dataset.quiet !== undefined);
    if (legEl) legEl.textContent = s.dataset.leg || legOf(cur);
    if (countEl) countEl.textContent = String(cur + 1).padStart(2, '0') + ' / ' + slides.length;
    if (bar) bar.style.width = ((cur + 1) / slides.length * 100) + '%';
    history.replaceState(null, '', '#' + (cur + 1));
    startDemo(s);
    if (s.dataset.break !== undefined) startBreak(s);
  }
  function legOf(i) { for (let k = i; k >= 0; k--) if (slides[k].dataset.leg) return slides[k].dataset.leg; return '출항'; }
  function pauseVideos(s) { s.querySelectorAll('video').forEach(function (v) { v.pause(); }); }

  /* ---------- 큰 화면 시연 ---------- */
  const CUR = '<svg viewBox="0 0 24 24"><path d="M4 2l15 9-6.5 1.6L9.6 19z" fill="#fff" stroke="#13233F" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  function setupDemo(d) {
    if (d._steps) return;
    d._steps = JSON.parse(d.dataset.steps);
    d._ring = document.createElement('div'); d._ring.className = 'ring'; d.appendChild(d._ring);
    d._cur = document.createElement('div'); d._cur.className = 'cursor'; d._cur.innerHTML = CUR; d.appendChild(d._cur);
    const wrap = d.closest('.demo-wrap');
    d._cap = wrap.querySelector('.demo-cap');
    d._dots = wrap.querySelector('.dots');
    d._dots.innerHTML = d._steps.map(function () { return '<i></i>'; }).join('');
    d._orig = {};
    d.querySelectorAll('[data-type]').forEach(function (el, i) { el.dataset.tid = i; d._orig[i] = el.textContent; });
  }
  function rectOf(d, el) {
    const a = d.getBoundingClientRect(), b = el.getBoundingClientRect();
    return { x: (b.left - a.left) / scale, y: (b.top - a.top) / scale, w: b.width / scale, h: b.height / scale };
  }
  function resetDemo(d) {
    d.querySelectorAll('.scene').forEach(function (s) { s.classList.remove('on'); });
    d.querySelectorAll('[data-add]').forEach(function (el) { el.dataset.add.split(' ').forEach(function (c) { el.classList.remove(c); }); });
    d.querySelectorAll('[data-show]').forEach(function (el) { el.style.visibility = 'hidden'; });
    d.querySelectorAll('[data-type]').forEach(function (el) { el.textContent = ''; });
    d._ring.classList.remove('on'); d._cur.classList.remove('on');
  }
  function stepDemo(d, i) {
    const st = d._steps[i];
    d._i = i;
    d.querySelectorAll('.scene').forEach(function (s) { s.classList.toggle('on', s.dataset.s == st.s); });
    (st.add || []).forEach(function (sel) { const el = d.querySelector(sel); if (el) el.dataset.add.split(' ').forEach(function (c) { el.classList.add(c); }); });
    (st.show || []).forEach(function (sel) { d.querySelectorAll(sel).forEach(function (el) { el.style.visibility = 'visible'; }); });
    if (d._cap) d._cap.innerHTML = '<small>STEP ' + (i + 1) + ' / ' + d._steps.length + '</small>' + st.cap;
    Array.from(d._dots.children).forEach(function (dot, k) { dot.className = k < i ? 'done' : k === i ? 'on' : ''; });
    let ms = st.ms || 3200;
    clearInterval(d._typer);
    if (st.type) {
      const el = d.querySelector(st.type);
      const full = d._orig[el.dataset.tid]; let k = 0; el.textContent = '';
      d._typer = setInterval(function () { k += 2; el.textContent = full.slice(0, k); if (k >= full.length) clearInterval(d._typer); }, 28);
      ms = Math.max(ms, full.length * 14 + 2200);
    }
    // 강조·커서는 장면이 그려진 다음 위치 계산
    requestAnimationFrame(function () {
      if (st.ring) {
        const el = d.querySelector(st.ring);
        if (el) { const r = rectOf(d, el), p = st.pad || 10;
          Object.assign(d._ring.style, { left: r.x - p + 'px', top: r.y - p + 'px', width: r.w + p * 2 + 'px', height: r.h + p * 2 + 'px' });
          d._ring.classList.add('on'); }
      } else if (st.box) {
        const W = d.clientWidth, H = d.clientHeight, b = st.box;
        Object.assign(d._ring.style, { left: b[0] * W + 'px', top: b[1] * H + 'px', width: b[2] * W + 'px', height: b[3] * H + 'px' });
        d._ring.classList.add('on');
      } else d._ring.classList.remove('on');
      if (st.click || st.point) {
        let x, y;
        if (st.box) { x = (st.box[0] + st.box[2] * .5) * d.clientWidth; y = (st.box[1] + st.box[3] * .6) * d.clientHeight; }
        else { const el = d.querySelector(st.ring || st.point); if (el) { const r = rectOf(d, el); x = r.x + r.w * .55; y = r.y + r.h * .6; } }
        if (x != null) {
          Object.assign(d._cur.style, { left: x + 'px', top: y + 'px' });
          d._cur.classList.add('on');
          if (st.click) setTimeout(function () { d._cur.classList.remove('click'); void d._cur.offsetWidth; d._cur.classList.add('click'); }, 700);
        }
      } else d._cur.classList.remove('on');
    });
    clearTimeout(d._t);
    d._t = setTimeout(function () {
      if (i + 1 < d._steps.length) stepDemo(d, i + 1);
      else d._t = setTimeout(function () { resetDemo(d); stepDemo(d, 0); }, 2600);
    }, ms);
  }
  function startDemo(s) {
    s.querySelectorAll('.demo[data-steps]').forEach(function (d) { setupDemo(d); resetDemo(d); setTimeout(function () { stepDemo(d, 0); }, 500); });
  }
  function stopDemo(s) {
    s.querySelectorAll('.demo[data-steps]').forEach(function (d) { clearTimeout(d._t); clearInterval(d._typer); });
  }
  function nudge(dir) {
    const d = slides[cur].querySelector('.demo[data-steps]'); if (!d) return false;
    clearTimeout(d._t);
    const n = Math.max(0, Math.min(d._steps.length - 1, (d._i || 0) + dir));
    resetDemo(d);
    for (let k = 0; k < n; k++) { const st = d._steps[k]; (st.add || []).forEach(function (sel) { const el = d.querySelector(sel); if (el) el.dataset.add.split(' ').forEach(function (c) { el.classList.add(c); }); });
      (st.show || []).forEach(function (sel) { d.querySelectorAll(sel).forEach(function (el) { el.style.visibility = 'visible'; }); });
      if (st.type) { const el = d.querySelector(st.type); el.textContent = d._orig[el.dataset.tid]; } }
    stepDemo(d, n);
    return true;
  }

  /* ---------- 쉬는 시간 ---------- */
  let breakT;
  function startBreak(s) {
    const el = s.querySelector('.timer'); if (!el) return;
    let left = (cfg.breakMinutes || 10) * 60;
    clearInterval(breakT);
    const draw = function () { el.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0'); };
    draw();
    breakT = setInterval(function () { left = Math.max(0, left - 1); draw(); if (!left) clearInterval(breakT); }, 1000);
  }

  /* ---------- 시계 ---------- */
  const clock = document.querySelector('.topbar .clock');
  const t0 = Date.now();
  setInterval(function () {
    if (!clock) return;
    const d = new Date(); const m = Math.floor((Date.now() - t0) / 60000);
    clock.innerHTML = '<b>' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + '</b> · 진행 ' + m + '분';
  }, 1000);

  /* ---------- 목록 ---------- */
  const ov = document.getElementById('overview');
  function openOverview() {
    ov.innerHTML = '<div class="ov">' + slides.map(function (s, i) {
      return '<button data-i="' + i + '" class="' + (i === cur ? 'cur' : '') + '"><small>' + String(i + 1).padStart(2, '0') + ' · ' + legOf(i) + '</small>' + (s.dataset.title || '') + '</button>';
    }).join('') + '</div>';
    ov.style.display = 'block';
  }
  ov.addEventListener('click', function (e) { const b = e.target.closest('button'); if (b) go(+b.dataset.i); ov.style.display = 'none'; });

  /* ---------- 키 ---------- */
  addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input,textarea,video')) return;
    const k = e.key;
    if (ov.style.display === 'block' && k === 'Escape') { ov.style.display = 'none'; return; }
    if (['ArrowRight', ' ', 'PageDown', 'Enter'].includes(k)) { e.preventDefault(); go(cur + 1); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); go(cur - 1); }
    else if (k === 'Home') go(0);
    else if (k === 'End') go(slides.length - 1);
    else if (k === 'f' || k === 'F') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); }
    else if (k === 'b' || k === 'B') { const b = document.getElementById('black'); b.style.display = b.style.display === 'block' ? 'none' : 'block'; }
    else if (k === 'p' || k === 'P') { const v = slides[cur].querySelector('.vid:not(.missing) video'); if (v) { v.paused ? v.play() : v.pause(); } else { stopDemo(slides[cur]); startDemo(slides[cur]); } }
    else if (k === ']') nudge(1);
    else if (k === '[') nudge(-1);
    else if (k === 'o' || k === 'O') ov.style.display === 'block' ? (ov.style.display = 'none') : openOverview();
    else if (k === 'h' || k === 'H') { const h = document.getElementById('help'); h.style.display = h.style.display === 'block' ? 'none' : 'block'; }
  });
  stage.addEventListener('click', function (e) {
    if (e.target.closest('video,a,button')) return;
    go(cur + (e.clientX > innerWidth * 0.25 ? 1 : -1));
  });

  go((parseInt(location.hash.slice(1), 10) || 1) - 1);
})();
