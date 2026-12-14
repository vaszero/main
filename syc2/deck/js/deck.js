{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const stage = $('#stage'), slides = $$('.slide'), N = slides.length;
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } } };

/* 강의 일정: 19:00 시작 기준 분 */
const PLAN = [[0, 10, '오프닝'], [10, 18, '설치'], [18, 30, '플러그인'], [30, 40, '프로젝트'], [40, 70, '스킬'], [70, 75, '휴식'], [75, 100, '에고 브라우저'], [100, 110, 'AI 회의실'], [110, 115, '영상'], [115, 120, '마무리']];
const TOTAL = 120 * 60;

function fit() { const s = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `scale(${s})`; }
addEventListener('resize', fit); fit();

/* ---------- 이동 ---------- */
let i = -1;
const titles = slides.map(s => s.dataset.title || ($('h1,h2', s) || {}).textContent || '');
function go(k) {
  k = Math.max(0, Math.min(N - 1, k));
  if (k === i) return;
  if (i >= 0) { const o = slides[i]; o.classList.remove('on'); $$('video', o).forEach(v => v.pause()); stopAnim(o); }
  i = k; const s = slides[i];
  void s.offsetWidth; s.classList.add('on');
  $$('video', s).forEach(v => { try { v.currentTime = 0; } catch (e) { } v.play().catch(() => { }); });
  window.Bg.set(s.dataset.scene || 'none');
  startAnim(s);
  if (s.dataset.break) breakEnter(s);
  $('#prog i').style.width = ((i + 1) / N * 100) + '%';
  $('#cnt').textContent = (i + 1) + ' / ' + N;
  $('#where').textContent = titles[i];
  const a = $('aside', s); $('#ntx').textContent = a ? a.textContent.trim() : '노트 없음';
  $$('#grid button').forEach((b, j) => b.classList.toggle('cur', j === i));
  if (location.hash !== '#' + (i + 1)) history.replaceState(null, '', '#' + (i + 1));
  clockRender();
}

/* ---------- 강의 시계 ---------- */
const ck = $('#clock'); let start = +store.get('lec1215_start') || 0, armed = 0;
const pad = n => String(n).padStart(2, '0');
function clockRender() {
  if (!start) { ck.className = ''; ck.innerHTML = '▶ 강의 시작'; agenda(-1); return; }
  const sec = Math.max(0, Math.floor((Date.now() - start) / 1000)), m = Math.floor(sec / 60), left = Math.ceil((TOTAL - sec) / 60);
  const seg = +(slides[i] && slides[i].dataset.seg || 0), end = PLAN[seg][1];
  const late = m - end; let pl = '', cls = 'ok';
  if (late > 0) { pl = '계획보다 ' + late + '분 늦음'; cls = 'late'; } else if (m < PLAN[seg][0] - 1) pl = (PLAN[seg][0] - m) + '분 여유'; else pl = '계획대로';
  ck.className = 'run' + (left <= 10 || late > 0 ? ' late' : '');
  ck.innerHTML = armed ? '처음부터 다시 잴까요? <b>한 번 더 누르기</b>' :
    `⏱ <b>${m}분 ${pad(sec % 60)}초</b><span class="lf">${left > 0 ? '남은 ' + left + '분' : (-left) + '분 초과'}</span><span class="pl ${cls}">${pl}</span><i style="width:${Math.min(100, sec / TOTAL * 100)}%"></i>`;
  agenda(m);
}
ck.addEventListener('click', e => {
  e.stopPropagation(); ck.blur();
  if (!start) { start = Date.now(); store.set('lec1215_start', start); }
  else if (!armed) { armed = 1; setTimeout(() => { armed = 0; clockRender(); }, 3000); }
  else { armed = 0; start = 0; store.set('lec1215_start', null); }
  clockRender();
});
setInterval(clockRender, 1000);
function agenda(m) { $$('.ag .seg').forEach((el, j) => el.classList.toggle('now', m >= 0 && m >= PLAN[j][0] && m < PLAN[j][1])); }

/* ---------- 쉬는 시간 타이머 ---------- */
let bEnd = 0, bTot = 0, bTimer = null;
function breakEnter(s, force) {
  bTot = (+s.dataset.break) * 60;
  if (force || !bEnd || Date.now() > bEnd + 60000) bEnd = Date.now() + bTot * 1000;
  clearInterval(bTimer); bTimer = setInterval(() => breakTick(s), 250); breakTick(s);
}
function breakTick(s) {
  const left = Math.ceil((bEnd - Date.now()) / 1000), r = $('.ringt', s), c = $('.fg', s), L = 2 * Math.PI * 260;
  c.style.strokeDasharray = L; c.style.strokeDashoffset = L * (1 - Math.max(0, left) / bTot);
  r.classList.toggle('over', left <= 0);
  $('.tt b', s).textContent = left > 0 ? Math.floor(left / 60) + ':' + pad(left % 60) : '0:00';
  const back = new Date(bEnd);
  $('.tt span', s).textContent = left > 0 ? pad(back.getHours()) + ':' + pad(back.getMinutes()) + ' 에 다시 시작' : '자리로 돌아와 주세요';
}

/* ---------- 슬라이드 안 애니메이션 ---------- */
let timers = [];
const later = (f, ms) => timers.push(setTimeout(f, ms));
function stopAnim() { timers.forEach(clearTimeout); timers = []; }
function startAnim(s) { stopAnim(); const a = $('[data-anim]', s); if (a && ANIM[a.dataset.anim] && !matchMedia('(prefers-reduced-motion: reduce)').matches) ANIM[a.dataset.anim](a); }
function pos(box, el) { const b = box.getBoundingClientRect(), r = el.getBoundingClientRect(), k = box.offsetWidth / b.width; return { x: (r.left - b.left + r.width * .5) * k, y: (r.top - b.top + r.height * .55) * k }; }
function moveCur(box, el, click) { const c = $('.cur', box), p = pos(box, el); c.style.transform = `translate(${p.x}px,${p.y}px)`; if (click) later(() => { c.classList.remove('click'); void c.offsetWidth; c.classList.add('click'); }, 900); }
function typeIn(el, text, ms) { let n = 0; (function t() { el.textContent = text.slice(0, n++); if (n <= text.length) later(t, ms || 70); })(); }
const ANIM = {
  type(box) {
    const bs = $$('.bub', box), tx = $('.tx', box), card = $('.skc', box);
    bs.forEach(b => b.classList.remove('in')); card.classList.remove('in'); tx.textContent = '';
    later(() => bs[0].classList.add('in'), 300); later(() => bs[1].classList.add('in'), 1300);
    later(() => typeIn(tx, box.dataset.say || '방금 한 과정을 스킬로 만들어 줘', 75), 2400);
    later(() => { tx.textContent = ''; bs[2].classList.add('in'); }, 5200);
    later(() => bs[3].classList.add('in'), 6200);
    later(() => card.classList.add('in'), 6900);
    later(() => ANIM.type(box), 12500);
  },
  walk(box) {
    const cap = $('.cap', box), nav = $$('.cs nav p', box), sk = $$('.cs .sk', box), up = $('.cs .btn', box), zip = $('.zip', box), mainEl = $('.cs main', box);
    nav.forEach(n => n.classList.remove('sel')); nav[0].classList.add('sel'); mainEl.style.opacity = .25; sk.forEach(s => s.classList.remove('in', 'live')); zip.style.opacity = 0; zip.style.transform = 'translate(980px,620px)';
    const c = $('.cur', box); c.style.transition = 'none'; c.style.transform = 'translate(900px,500px)'; void c.offsetWidth; c.style.transition = '';
    const st = (h, ms) => later(() => cap.innerHTML = h, ms);
    st('① 설정 화면에서 <b>[기능]</b> 누르기', 200);
    later(() => moveCur(box, nav[3], 1), 500);
    later(() => { nav[0].classList.remove('sel'); nav[3].classList.add('sel'); mainEl.style.opacity = 1; }, 1500);
    st('② 스킬 칸의 <b>[업로드]</b> 누르기', 2600);
    later(() => moveCur(box, up, 1), 2800);
    st('③ 허브에서 받은 <b>zip 파일</b> 고르기', 4300);
    later(() => { zip.style.opacity = 1; zip.style.transform = 'translate(980px,420px)'; }, 4400);
    later(() => { const p = pos(box, $('.cs .box', box)); zip.style.transform = `translate(${p.x - 75}px,${p.y - 50}px) scale(.8)`; }, 5400);
    later(() => { zip.style.opacity = 0; sk[0].classList.add('in'); }, 6500);
    later(() => sk[1].classList.add('in'), 7000); later(() => sk[2].classList.add('in'), 7500);
    st('④ 스위치가 켜지면 <b>장착 완료</b>', 8000);
    sk.forEach((s, j) => later(() => { moveCur(box, $('.tg', s), 1); later(() => s.classList.add('live'), 900); }, 8200 + j * 1100));
    later(() => ANIM.walk(box), 13500);
  },
  ego(box) {
    const cap = $('.cap', box), sb = $('.sb span', box), go2 = $('.go', box), rows = $$('.rw', box);
    rows.forEach(r => r.classList.remove('in', 'hit')); sb.textContent = '';
    const c = $('.cur', box); c.style.transition = 'none'; c.style.transform = 'translate(1000px,520px)'; void c.offsetWidth; c.style.transition = '';
    later(() => cap.innerHTML = '🤖 AI가 기업마당을 열고 <b>검색창</b>을 누릅니다', 200);
    later(() => moveCur(box, $('.sb', box), 1), 500);
    later(() => typeIn(sb, 'AI', 260), 1600);
    later(() => { moveCur(box, go2, 1); cap.innerHTML = '검색 → 공고 31건을 <b>읽는 중</b>'; }, 2600);
    rows.forEach((r, j) => later(() => r.classList.add('in'), 3800 + j * 380));
    later(() => { cap.innerHTML = '마감일 순으로 <b>표 정리 완료</b>'; rows.slice(1, 4).forEach(r => r.classList.add('hit')); }, 3800 + rows.length * 380 + 500);
    later(() => ANIM.ego(box), 12000);
  }
};

/* ---------- 패널 ---------- */
const grid = $('#grid');
grid.innerHTML = titles.map((t, k) => `<button data-k="${k}"><small>${k + 1}</small></button>`).join('');
$$('#grid button').forEach((b, k) => { b.append(titles[k]); b.onclick = () => { go(k); toggle('grid', false); }; });
function toggle(id, f) { const on = $('#' + id).classList.toggle('show', f); const b = $(`[data-t="${id}"]`); if (b) b.setAttribute('aria-pressed', on); }
$$('[data-t]').forEach(b => b.onclick = () => toggle(b.dataset.t));
$('#prev').onclick = () => go(i - 1); $('#next').onclick = () => go(i + 1);
$('#fs').onclick = fsT;
function fsT() { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { }); }
$$('.copy').forEach(b => b.onclick = e => { e.stopPropagation(); navigator.clipboard.writeText(b.dataset.copy).then(() => { b.textContent = '복사됨'; setTimeout(() => b.textContent = '주소 복사', 1500); }).catch(() => { }); });
addEventListener('keydown', e => {
  const k = e.key;
  if (e.target.closest && e.target.closest('video') && k === ' ') return;
  if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); go(i + 1); }
  else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); go(i - 1); }
  else if (k === 'Home') go(0); else if (k === 'End') go(N - 1);
  else if (/^[nN]$/.test(k)) toggle('notes');
  else if (/^[gG]$/.test(k)) toggle('grid');
  else if (/^[fF]$/.test(k)) fsT();
  else if (/^[tT]$/.test(k)) { const b = slides.find(s => s.dataset.break); if (b) { go(slides.indexOf(b)); breakEnter(b, true); } }
  else if (k === '?' || /^[hH]$/.test(k)) toggle('help');
  else if (k === 'Escape') { toggle('grid', false); toggle('help', false); }
});
let sx = null;
addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
addEventListener('touchend', e => { if (sx == null) return; const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) go(i + (d < 0 ? 1 : -1)); sx = null; });
let idle; addEventListener('mousemove', () => { document.body.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => document.body.classList.add('idle'), 2600); });
addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1)); if (!isNaN(n)) go(n - 1); });
const h0 = parseInt(location.hash.slice(1)); go(isNaN(h0) ? 0 : h0 - 1);
}
