/* =========================================================
   따라하기 애니메이션 (ChatGPT 사용자 지정 지침)
   슬라이드 안의 .walk 요소를 찾아 단계별로 커서·화살표·클릭을 보여 줍니다
   단계는 아래 STEPS 배열만 고치면 됩니다
   ========================================================= */
(function () {
  const STEPS = [
    { scene: 1, target: '.t-profile', cap: '① 왼쪽 아래 <b>내 이름</b> 클릭' },
    { scene: 2, target: '.t-personal', cap: '② 메뉴에서 <b>[개인 설정]</b> 클릭' },
    { scene: 3, target: '.t-edit', cap: '③ 사용자 지정 지침 → ChatGPT <b>[편집]</b>' },
    { scene: 4, target: '.t-job', cap: '④ <b>[직업]</b> 칸에 허브 문장 ① 붙여넣기', type: '금형 제조업체 품질관리 담당 (사출금형)' },
    { scene: 4, target: '.t-more', cap: '⑤ <b>[More about you]</b>에 허브 문장 ②', type: '반복 업무: 불량 보고서, 거래처 메일, 엑셀 정리. AI 활용은 처음이야.' },
    { scene: 4, target: '.t-main', cap: '⑥ 맨 위 <b>큰 칸</b>에 허브 문장 ③ “이렇게 답해 줘”', type: '- 결론부터, 표로 정리\n- 현장 용어는 그대로, 어려운 말은 괄호로\n- 추측은 [추측] 표시' },
    { scene: 5, target: '.t-newchat', cap: '⑦ <b>[새 채팅]</b>에서 “나를 어떻게 알고 있어?” 확인!' }
  ];
  const STEP_MS = 5200;

  let timers = [], running = null;
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clear() { timers.forEach(clearTimeout); timers = []; }

  function rectIn(box, el) {
    const b = box.getBoundingClientRect(), r = el.getBoundingClientRect();
    const k = box.offsetWidth / b.width;           // 무대 축소 비율 보정
    return { x: (r.left - b.left) * k, y: (r.top - b.top) * k, w: r.width * k, h: r.height * k };
  }

  function typeInto(el, text) {
    el.textContent = '';
    el.classList.add('typing');
    let i = 0;
    (function tick() {
      if (i > text.length) { el.classList.remove('typing'); return; }
      el.textContent = text.slice(0, i++);
      later(tick, 38);
    })();
  }

  function reset(w) {
    w.querySelectorAll('[data-fill]').forEach(function (f) { f.textContent = f.dataset.fill; f.classList.remove('filled'); });
    w.querySelectorAll('.wdot').forEach(function (d) { d.classList.remove('on', 'done'); });
  }

  function play(w) {
    clear();
    reset(w);
    const cur = w.querySelector('.w-cursor'), ring = w.querySelector('.w-ring'), arrow = w.querySelector('.w-arrow'),
      ripple = w.querySelector('.w-ripple'), cap = w.closest('.slide').querySelector('.walk-cap'),
      dots = w.closest('.slide').querySelectorAll('.wdot');
    cur.style.transition = 'none'; cur.style.left = '70%'; cur.style.top = '45%';
    STEPS.forEach(function (st, i) {
      const t0 = i * STEP_MS;
      later(function () {
        w.querySelectorAll('.wscene').forEach(function (s) { s.classList.toggle('on', +s.dataset.scene === st.scene); });
        ring.classList.remove('on'); arrow.classList.remove('on'); ripple.classList.remove('go');
        cap.innerHTML = st.cap; cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in');
        dots.forEach(function (d, k) { d.classList.toggle('on', k === i); d.classList.toggle('done', k < i); });
      }, t0);
      later(function () {
        const tg = w.querySelector('.wscene.on ' + st.target);
        if (!tg) return;
        const r = rectIn(w, tg);
        cur.style.transition = 'left 1.5s cubic-bezier(.4,.1,.2,1), top 1.5s cubic-bezier(.4,.1,.2,1)';
        cur.style.left = (r.x + Math.min(r.w * 0.5, 160)) + 'px';
        cur.style.top = (r.y + r.h * 0.55) + 'px';
        ring.style.left = (r.x - 10) + 'px'; ring.style.top = (r.y - 10) + 'px';
        ring.style.width = (r.w + 20) + 'px'; ring.style.height = (r.h + 20) + 'px';
        // 화살표: 대상 오른쪽에 두고 왼쪽을 가리킴. 오른쪽 공간이 없으면 대상 왼쪽에서 오른쪽을 가리킴
        const room = w.offsetWidth - (r.x + r.w);
        const wide = r.w > w.offsetWidth * 0.6;
        let flip = false, ax;
        if (wide) ax = r.x + r.w - 170;                 // 넓은 칸: 칸 안쪽 오른쪽 끝
        else if (room > 170) ax = r.x + r.w + 28;
        else { flip = true; ax = r.x - 28; }
        arrow.classList.toggle('flip', flip);
        arrow.style.top = (r.y + r.h / 2) + 'px';
        arrow.style.left = ax + 'px';
      }, t0 + 500);
      later(function () {
        ring.classList.add('on'); arrow.classList.add('on');
        ripple.style.left = cur.style.left; ripple.style.top = cur.style.top;
        ripple.classList.remove('go'); void ripple.offsetWidth; ripple.classList.add('go');
        cur.classList.add('press'); later(function () { cur.classList.remove('press'); }, 220);
        if (st.type) {
          const f = w.querySelector('.wscene.on ' + st.target + ' [data-fill]');
          if (f) { f.classList.add('filled'); typeInto(f, st.type); }
        }
      }, t0 + 2100);
    });
    later(function () { play(w); }, STEPS.length * STEP_MS + 2500);   // 반복
  }

  // 쉬는 시간 공장: 사출 한 번(3초)마다 생산 수량 +1
  setInterval(function () {
    const el = document.querySelector('.slide.active [data-fac-count]');
    if (el) el.textContent = (+el.textContent + 1).toLocaleString();
  }, 3000);

  window.Walk = {
    onSlide: function (slide) {
      clear();
      const w = slide && slide.querySelector('.walk');
      running = w || null;
      if (w) setTimeout(function () { if (running === w) play(w); }, 700);
    },
    replay: function () { if (running) play(running); }
  };
})();
