/* =========================================================
   큰 화면 시연 — 가짜 Claude 화면 위로 커서·강조가 움직입니다
   슬라이드 안 .demo[data-steps] 의 단계(JSON)를 차례로 보여 줍니다
   단계: {s:장면번호, cap:설명, ring:강조할 요소, box:[x,y,w,h 비율], click:true,
          type:글자 칠 요소, add:[클래스 붙일 요소], show:[나타낼 요소], ms:머무는 시간}
   ========================================================= */
(function () {
  const stage = document.querySelector('.stage');
  const scale = function () { return stage.getBoundingClientRect().width / 1920 || 1; };
  const CUR = '<svg viewBox="0 0 24 24"><path d="M4 2 L4 20 L9 15 L12.5 22 L15.5 20.6 L12 13.8 L19 13.8 Z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';

  function setup(d) {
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
    const a = d.getBoundingClientRect(), b = el.getBoundingClientRect(), k = scale();
    return { x: (b.left - a.left) / k, y: (b.top - a.top) / k, w: b.width / k, h: b.height / k };
  }
  function applyState(d, st) {
    (st.add || []).forEach(function (sel) { const el = d.querySelector(sel); if (el) el.dataset.add.split(' ').forEach(function (c) { el.classList.add(c); }); });
    (st.show || []).forEach(function (sel) { d.querySelectorAll(sel).forEach(function (el) { el.style.visibility = 'visible'; }); });
  }
  function reset(d) {
    d.querySelectorAll('.scene').forEach(function (s) { s.classList.remove('on'); });
    d.querySelectorAll('[data-add]').forEach(function (el) { el.dataset.add.split(' ').forEach(function (c) { el.classList.remove(c); }); });
    d.querySelectorAll('[data-show]').forEach(function (el) { el.style.visibility = 'hidden'; });
    d.querySelectorAll('[data-type]').forEach(function (el) { el.textContent = ''; });
    d._ring.classList.remove('on'); d._cur.classList.remove('on');
  }
  function step(d, i) {
    const st = d._steps[i];
    d._i = i;
    d.querySelectorAll('.scene').forEach(function (s) { s.classList.toggle('on', s.dataset.s == st.s); });
    applyState(d, st);
    if (d._cap) d._cap.innerHTML = '<small>STEP ' + (i + 1) + ' / ' + d._steps.length + '</small>' + st.cap;
    Array.from(d._dots.children).forEach(function (dot, k) { dot.className = k < i ? 'done' : k === i ? 'on' : ''; });
    let ms = st.ms || 3400;
    clearInterval(d._typer);
    if (st.type) {
      const el = d.querySelector(st.type);
      const full = d._orig[el.dataset.tid]; let k = 0; el.textContent = '';
      d._typer = setInterval(function () { k += 2; el.textContent = full.slice(0, k); if (k >= full.length) clearInterval(d._typer); }, 28);
      ms = Math.max(ms, full.length * 14 + 2200);
    }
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
        else { const el = d.querySelector(st.ring || st.point); if (el) { const r = rectOf(d, el); x = r.x + Math.min(r.w * .55, 260); y = r.y + r.h * .6; } }
        if (x != null) {
          Object.assign(d._cur.style, { left: x + 'px', top: y + 'px' });
          d._cur.classList.add('on');
          if (st.click) setTimeout(function () { d._cur.classList.remove('click'); void d._cur.offsetWidth; d._cur.classList.add('click'); }, 700);
        }
      } else d._cur.classList.remove('on');
    });
    clearTimeout(d._t);
    d._t = setTimeout(function () {
      if (i + 1 < d._steps.length) step(d, i + 1);
      else d._t = setTimeout(function () { reset(d); step(d, 0); }, 2600);
    }, ms);
  }
  function stopAll() {
    document.querySelectorAll('.demo[data-steps]').forEach(function (d) { clearTimeout(d._t); clearInterval(d._typer); });
  }
  let curSlide = null;
  function start(s) {
    s.querySelectorAll('.demo[data-steps]').forEach(function (d) {
      setup(d); reset(d);
      d._t = setTimeout(function () { step(d, 0); }, 900);   // 장 넘김 애니메이션이 끝난 뒤
    });
  }
  function nudge(dir) {
    const d = curSlide && curSlide.querySelector('.demo[data-steps]'); if (!d) return false;
    clearTimeout(d._t);
    const n = Math.max(0, Math.min(d._steps.length - 1, (d._i || 0) + dir));
    reset(d);
    for (let k = 0; k < n; k++) {
      const st = d._steps[k]; applyState(d, st);
      if (st.type) { const el = d.querySelector(st.type); el.textContent = d._orig[el.dataset.tid]; }
    }
    step(d, n);
    return true;
  }

  // 녹화 영상: 파일이 없으면 "영상 자리" 표시
  document.querySelectorAll('.vid video').forEach(function (v) {
    v.addEventListener('error', function () { v.parentNode.classList.add('missing'); }, true);
    fetch(v.getAttribute('src'), { method: 'HEAD' }).then(function (r) { if (!r.ok) v.parentNode.classList.add('missing'); })
      .catch(function () { v.parentNode.classList.add('missing'); });
  });

  // [ ] 키: 시연 한 단계씩
  document.addEventListener('keydown', function (e) {
    if (e.key === ']') nudge(1); else if (e.key === '[') nudge(-1);
  });

  window.Demo = {
    onSlide: function (s) { stopAll(); curSlide = s; if (s) start(s); },
    has: function () { return !!(curSlide && curSlide.querySelector('.demo[data-steps]')); },
    replay: function () { if (curSlide) { stopAll(); start(curSlide); } }
  };
})();
