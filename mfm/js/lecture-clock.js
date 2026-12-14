/* =========================================================
   상단 강의 시계
   - [▶ 강의 시작]을 누르면 그때부터 경과 시간을 잽니다
   - 새로고침하거나 창을 닫았다 열어도 시작 시각은 유지됩니다
   - 시계를 다시 누르면 "처음부터 다시 잴까요?"를 묻습니다
   ========================================================= */
(function () {
  const btn = document.getElementById('lclock');
  if (!btn) return;
  const cfg = window.LECTURE_CONFIG || {};
  const total = (cfg.lectureMinutes || 120) * 60;
  const KEY = 'lec_start_' + (cfg.clockKey || cfg.roomId || 'default');
  let start = +localStorage.getItem(KEY) || 0;

  const pad = function (n) { return String(n).padStart(2, '0'); };
  function render() {
    if (!start) { btn.classList.remove('run', 'late'); btn.textContent = '▶ 강의 시작'; return; }
    const sec = Math.max(0, Math.floor((Date.now() - start) / 1000));
    const m = Math.floor(sec / 60), s = sec % 60;
    const left = Math.ceil((total - sec) / 60);
    btn.classList.add('run');
    btn.classList.toggle('late', left <= 10);
    btn.innerHTML = '⏱ <b>' + m + '분 ' + pad(s) + '초</b> 경과' +
      '<span class="lc-left">' + (left > 0 ? '남은 ' + left + '분' : (-left) + '분 초과') + '</span>' +
      '<i class="lc-bar" style="width:' + Math.min(100, sec / total * 100) + '%"></i>';
  }

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    btn.blur();   // 스페이스·엔터로 슬라이드 넘길 때 버튼이 눌리지 않게
    if (!start) {
      start = Date.now();
      localStorage.setItem(KEY, start);
    } else if (confirm('강의 시간을 처음부터 다시 잴까요?')) {
      start = 0;
      localStorage.removeItem(KEY);
    }
    render();
  });

  render();
  setInterval(render, 1000);
})();
