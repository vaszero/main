/* =========================================================
   강사용 슬라이드 제어
   ========================================================= */
(function () {
  const cfg = window.LECTURE_CONFIG || {};
  const QUIZZES = window.QUIZZES || {};
  const stage = document.querySelector('.stage');
  const slides = Array.from(document.querySelectorAll('.slide'));
  let cur = -1;

  /* ---------- 화면 크기 맞추기 ---------- */
  function fit() {
    const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = 'scale(' + s + ')';
  }
  window.addEventListener('resize', fit);
  fit();

  /* ---------- 설정값 채우기 ---------- */
  document.querySelectorAll('[data-cfg]').forEach(function (el) {
    const v = cfg[el.dataset.cfg];
    if (v != null && v !== '') el.innerHTML = v;
  });
  document.title = (cfg.title || '강의').replace(/<br\s*\/?>/g, ' ');

  /* ---------- QR ---------- */
  function hubUrl() {
    if (cfg.hubUrl) return cfg.hubUrl;
    return new URL('hub.html', location.href.split('#')[0]).href;
  }
  // 허브 주소 표시 + 강사용 복사 버튼
  document.querySelectorAll('[data-hub-url]').forEach(function (e) { e.textContent = hubUrl(); });
  document.querySelectorAll('[data-copy-hub]').forEach(function (b) {
    b.addEventListener('click', function (ev) {
      ev.stopPropagation(); b.blur();
      const text = hubUrl();
      const done = function () { b.textContent = '✓ 복사됨'; b.classList.add('ok'); setTimeout(function () { b.textContent = '주소 복사'; b.classList.remove('ok'); }, 2000); };
      const legacy = function () { const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) {} t.remove(); done(); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, legacy);
      else legacy();
    });
  });
  function qrSvg(text) {
    if (!window.qrcode) return '<div class="qr-empty">QR 생성 도구를<br>불러오지 못했습니다<br>(인터넷 연결 확인)</div>';
    const q = qrcode(0, 'M');
    q.addData(text);
    q.make();
    return q.createSvgTag({ cellSize: 8, margin: 2, scalable: true });
  }
  const isLocalFile = location.protocol === 'file:';
  document.querySelectorAll('[data-qr]').forEach(function (wrap) {
    const kind = wrap.dataset.qr;
    const box = wrap.querySelector('.qr');
    const urlEl = wrap.querySelector('.qr-url');
    const warn = wrap.querySelector('.qr-warn');
    let url = '';
    if (kind === 'chat') {
      url = cfg.chatUrl;
      if (!url && cfg.chatQrImage) {
        box.innerHTML = '<img src="' + cfg.chatQrImage + '" alt="채팅방 QR" style="width:100%;height:100%;object-fit:contain;display:block" ' +
          'onerror="this.parentNode.innerHTML=\'<div class=qr-empty>채팅방 QR 그림을<br><b>' + cfg.chatQrImage + '</b><br>에 넣어주세요</div>\'">';
        return;
      }
      if (!url) { box.innerHTML = '<div class="qr-empty">채팅방 링크를<br><b>js/config.js</b>의<br>chatUrl에 넣어주세요</div>'; return; }
    } else {
      url = hubUrl();
      if (kind === 'game') url = url.replace(/hub\.html.*$/, 'game.html');
      if (kind === 'doll') url = url.replace(/hub\.html.*$/, 'doll.html');
      if (kind === 'post') url = url.replace(/hub\.html.*$/, 'post.html');
      if (isLocalFile && warn) warn.textContent = '※ 지금은 내 컴퓨터 미리보기라 휴대폰에서는 열리지 않습니다. GitHub에 올리면 실제 주소 QR로 바뀝니다.';
    }
    box.innerHTML = qrSvg(url);
    if (urlEl) urlEl.textContent = url.replace(/^https?:\/\//, '');
  });

  /* ---------- 결과 그리기 ---------- */
  function buildBars(el, quiz) {
    el.innerHTML = '';
    const only = el.dataset.only ? el.dataset.only.split(',').map(Number) : null;   // 일부 문항만: data-only="0,1,2"
    quiz.questions.forEach(function (q, qi) {
      if (only && only.indexOf(qi) < 0) return;
      const box = document.createElement('div');
      box.className = 'rq';
      let html = el.classList.contains('one') ? '' : '<h4>' + q.q + '</h4>';
      q.options.forEach(function (o, oi) {
        html += '<div class="bar" data-q="' + qi + '" data-o="' + oi + '"><span>' + o + '</span>' +
          '<div class="track"><div class="fill"></div></div><span class="num">0%</span></div>';
      });
      box.innerHTML = html;
      el.appendChild(box);
    });
    el.dataset.built = '1';
  }
  function renderResults(el, all) {
    const qid = el.dataset.results;
    const quiz = QUIZZES[qid];
    if (!quiz) return;
    if (!el.dataset.built) buildBars(el, quiz);
    const r = window.tallyQuiz(quiz, all[qid]);
    r.counts.forEach(function (arr, qi) {
      const total = arr.reduce(function (a, b) { return a + b; }, 0);
      const max = Math.max.apply(null, arr);
      arr.forEach(function (c, oi) {
        const bar = el.querySelector('.bar[data-q="' + qi + '"][data-o="' + oi + '"]');
        if (!bar) return;
        const pct = total ? Math.round(c / total * 100) : 0;
        bar.querySelector('.fill').style.width = pct + '%';
        bar.querySelector('.num').textContent = pct + '% · ' + c;
        bar.classList.toggle('top', total > 0 && c === max);
      });
    });
  }
  function score(quiz, byUser) {
    const r = window.tallyQuiz(quiz, byUser);
    return r.counts.map(function (arr, qi) {
      const n = arr.reduce(function (a, b) { return a + b; }, 0);
      const maxV = quiz.questions[qi].options.length - 1;
      const sum = arr.reduce(function (a, c, i) { return a + c * i; }, 0);
      return n ? Math.round(sum / (n * maxV) * 100) : 0;
    });
  }
  function renderCompare(el, all) {
    // data-from="pre,pre2" data-to="post2" 처럼 바꿔 쓸 수 있어요 (기본: pre → post)
    const froms = (el.dataset.from || 'pre').split(','), toId = el.dataset.to || 'post', post = QUIZZES[toId];
    // post 문항마다 from 퀴즈들에서 short가 같은 문항을 찾아 비교
    const pairs = post.questions.map(function (q, i) {
      for (let f = 0; f < froms.length; f++) {
        const pq = QUIZZES[froms[f]]; if (!pq) continue;
        const j = pq.questions.findIndex(function (p) { return (p.short || p.q) === (q.short || q.q); });
        if (j > -1) return { label: q.short || q.q, from: froms[f], pre: j, post: i };
      }
      return { pre: -1 };
    }).filter(function (p) { return p.pre > -1; });
    if (!el.dataset.built) {
      el.innerHTML = pairs.map(function (p, i) {
        return '<div class="cmp"><h4>' + p.label + '</h4><div class="pair">' +
          '<div class="ln pre"><span>수업 전</span><div class="track"><div class="fill" data-pre="' + i + '"></div></div><span class="v" data-prev="' + i + '">0</span></div>' +
          '<div class="ln post"><span>' + (el.dataset.after || '수업 후') + '</span><div class="track"><div class="fill" data-post="' + i + '"></div></div><span class="v" data-postv="' + i + '">0</span></div>' +
          '</div></div>';
      }).join('');
      el.dataset.built = '1';
    }
    const b = score(post, all[toId]);
    pairs.forEach(function (p, i) {
      const a = score(QUIZZES[p.from], all[p.from]);
      el.querySelector('[data-pre="' + i + '"]').style.width = a[p.pre] + '%';
      el.querySelector('[data-prev="' + i + '"]').textContent = a[p.pre] + '점';
      el.querySelector('[data-post="' + i + '"]').style.width = b[p.post] + '%';
      el.querySelector('[data-postv="' + i + '"]').textContent = b[p.post] + '점';
    });
  }
  function renderAll(all) {
    all = all || {};
    document.querySelectorAll('[data-results]').forEach(function (el) { renderResults(el, all); });
    document.querySelectorAll('[data-compare]').forEach(function (el) { renderCompare(el, all); });
    document.querySelectorAll('[data-count]').forEach(function (el) {
      el.textContent = Object.keys(all[el.dataset.count] || {}).length;
    });
  }

  /* ---------- 타이머 ---------- */
  let timerId = null;
  function startTimer(el) {
    clearInterval(timerId);
    let left = (cfg.breakMinutes || 10) * 60;
    el.classList.remove('done');
    function tick() {
      if (left <= 0) { clearInterval(timerId); el.textContent = '다시 시작합니다!'; el.classList.add('done'); return; }
      const m = Math.floor(left / 60), s = left % 60;
      el.textContent = m + ':' + (s < 10 ? '0' : '') + s;
      left--;
    }
    tick();
    timerId = setInterval(tick, 1000);
  }

  /* ---------- 장 이동 ---------- */
  function stepFor(n) {
    for (let i = n; i >= 0; i--) if (slides[i].dataset.step) return slides[i].dataset.step;
    return '';
  }
  function go(n) {
    n = Math.max(0, Math.min(slides.length - 1, n));
    if (n === cur) return;
    const prev = slides[cur];
    if (prev) prev.querySelectorAll('video').forEach(function (v) { v.pause(); });
    slides.forEach(function (s, i) {
      s.classList.toggle('active', i === n);
      s.classList.toggle('past', i < n);
    });
    cur = n;
    const s = slides[n];
    history.replaceState(null, '', '#' + (n + 1));
    document.querySelector('.progress').style.width = ((n + 1) / slides.length * 100) + '%';
    document.querySelector('.counter').textContent = (n + 1) + ' / ' + slides.length;
    if (window.Bg) Bg.setScene(s.dataset.scene || 'particles');
    document.body.classList.toggle('bg-full', s.classList.contains('zoom') || s.dataset.bg === 'full');   // 메인 표지·1부·2부 표지는 입체 배경을 화면 가득
    const t = s.querySelector('[data-timer]');
    if (t && !t.dataset.started) { t.dataset.started = '1'; startTimer(t); }
    s.querySelectorAll('.video-box:not(.missing) video').forEach(function (v) {
      const p = v.play(); if (p && p.catch) p.catch(function () {});
    });
        // 결과 막대가 장에 들어올 때 다시 차오르게
    s.querySelectorAll('.fill').forEach(function (f) {
      const w = f.style.width; f.style.transition = 'none'; f.style.width = '0';
      void f.offsetWidth; f.style.transition = ''; f.style.width = w;
    });
    Store.setCurrent({ slide: n + 1, step: stepFor(n), title: s.dataset.title || '' });
    document.dispatchEvent(new CustomEvent('slidechange', { detail: { slide: s, index: n } }));
  }
  const next = function () { go(cur + 1); };
  const prev = function () { go(cur - 1); };

  /* ---------- 데모 응답 ---------- */
  function inject(qid, k, up) {
    const quiz = QUIZZES[qid];
    if (!quiz) return;
    for (let i = 0; i < k; i++) {
      const a = quiz.questions.map(function (q) {
        const L = q.options.length;
        let v = Math.floor(Math.random() * L);
        if (up === 1) v = Math.min(L - 1, v + (Math.random() < 0.75 ? 1 : 0));
        if (up === -1) v = Math.max(0, v - (Math.random() < 0.5 ? 1 : 0));
        return v;
      });
      Store.submit(qid, 'demo-' + Math.random().toString(36).slice(2, 9), a);
    }
  }
  function demo() {
    const q = slides[cur].dataset.quiz;
    if (!q) { toast('퀴즈·결과 장에서 D를 누르면 가짜 응답이 들어갑니다'); return; }
    const cmp = slides[cur].querySelector('[data-compare]');
    if (q === 'compare' && cmp) {
      (cmp.dataset.from || 'pre').split(',').forEach(function (f) { inject(f, 10, -1); });
      inject(cmp.dataset.to || 'post', 10, 1);
    }
    else inject(q, 8, /^pre/.test(q) ? -1 : /^post/.test(q) ? 1 : 0);
    toast('데모 응답을 추가했습니다');
  }

  /* ---------- 알림·도움말 ---------- */
  let toastT;
  function toast(msg) {
    const t = document.querySelector('.toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  const help = document.querySelector('.help');
  const black = document.querySelector('.blackout');

  /* ---------- 키보드 (프레젠터 리모컨 포함) ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input, textarea')) return;
    const k = e.key;
    if (help.classList.contains('on') && k !== 'h' && k !== 'H' && k !== '?') { help.classList.remove('on'); return; }
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].indexOf(k) > -1) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].indexOf(k) > -1) { e.preventDefault(); prev(); }
    else if (k === 'Home') go(0);
    else if (k === 'End') go(slides.length - 1);
    else if (k === 'f' || k === 'F' || k === 'F5') {
      e.preventDefault();
      if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () {});
      else document.exitFullscreen();
    }
    else if (k === 'b' || k === 'B' || k === '.') black.classList.toggle('on');
    else if (k === 'd' || k === 'D') demo();
    else if (k === 'R' && e.shiftKey) {
      if (confirm('모든 퀴즈 응답을 지울까요? (리허설 후 실제 강의 전에 사용)')) { Store.resetAnswers(); toast('응답을 모두 지웠습니다'); }
    }
    else if (k === 'p' || k === 'P') {
      const v = slides[cur].querySelector('.video-box:not(.missing) video');
      if (v) { if (v.paused) v.play(); else v.pause(); }
          }
    else if (k === 't' || k === 'T') {
      const t = slides[cur].querySelector('[data-timer]');
      if (t) { startTimer(t); toast('타이머를 다시 시작했습니다'); }
    }
    else if (k === 'h' || k === 'H' || k === '?') help.classList.toggle('on');
  });
  document.querySelector('[data-nav=prev]').addEventListener('click', prev);
  document.querySelector('[data-nav=next]').addEventListener('click', next);
  document.querySelector('[data-nav=help]').addEventListener('click', function () { help.classList.toggle('on'); });
  help.addEventListener('click', function () { help.classList.remove('on'); });

  /* ---------- 시작 ---------- */
  Store.onAnswers(renderAll);
  Store.init().then(function () {
    const m = document.querySelector('.mode');
    if (Store.mode === 'firebase') { m.textContent = '● 실시간 연결됨'; m.classList.add('live'); }
    else m.textContent = '● 데모 모드 (이 컴퓨터 안에서만 공유) · H: 도움말';
    renderAll(Store.answers);
    const h = parseInt(location.hash.slice(1), 10);
    go(isNaN(h) ? 0 : h - 1);
  });
})();
