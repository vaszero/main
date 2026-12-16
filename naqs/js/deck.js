{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const stage = $('#stage'), slides = $$('.slide'), N = slides.length;
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } } };

/* 강의 일정: 14:00 시작 기준 분 */
const PLAN = [[0,10,'여는 이야기'],[10,35,'AI 첫걸음'],[35,50,'개인 설정'],[50,60,'휴식'],[60,85,'질문하는 법'],[85,110,'챗GPT'],[110,120,'휴식'],[120,147,'제미나이'],[147,170,'클로드'],[170,180,'휴식'],[180,202,'일하는 AI'],[202,217,'네이버웍스'],[217,227,'안전·퀴즈'],[227,240,'자료집·질문']];
const AG = [0,1,2,4,5,7,8,10,11,12];
const TOTAL = 240 * 60;

function fit() { const s = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `scale(${s})`; }
addEventListener('resize', fit); fit();

/* ---------- 이동 ---------- */
let i = -1;
const titles = slides.map(s => s.dataset.title || ($('h1,h2', s) || {}).textContent || '');
function go(k) {
  k = Math.max(0, Math.min(N - 1, k));
  if (k === i) return;
  if (i >= 0) { const o = slides[i]; o.classList.remove('on'); $$('video', o).forEach(v => v.pause()); stopAnim(o); }
  $$('.rv', slides[k]).forEach(r => r.classList.toggle('sh', k < i)); i = k; zoomOff(); zi = -1; const s = slides[i];
  void s.offsetWidth; s.classList.add('on');
  $$('video', s).forEach(v => { try { v.currentTime = 0; } catch (e) { } v.play().catch(() => { }); });
  window.Bg.set(s.dataset.scene || 'none'); window.gmShow && window.gmShow(s);
  const B = document.body; B.dataset.seg = s.dataset.seg || 0; B.toggleAttribute('data-op', s.classList.contains('op')); B.toggleAttribute('data-rest', s.classList.contains('rest')); B.toggleAttribute('data-cover', i === 0); B.toggleAttribute('data-svy', s.classList.contains('svy'));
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

/* 정답 하나씩 보이기 → 영상 크게 보기 → 다음 장 */
const GM = $('.gm iframe'); let gmOk = false;
const gmSay = m => GM.contentWindow && GM.contentWindow.postMessage({ game: m }, '*');
window.gmShow = s => { const on = s === GM.closest('.slide'); if (on || s.dataset.title === '산타 배달 방법') { if (!GM.src) GM.src = GM.dataset.src; } if (gmOk) gmSay(on ? 'show' : 'hide'); };
addEventListener('message', e => { if (e.source !== GM.contentWindow || !e.data) return; if (e.data.game === 'ready') { gmOk = true; gmSay(slides[i] === GM.closest('.slide') ? 'show' : 'hide'); } if (slides[i] !== GM.closest('.slide')) return; if (e.data.game === 'go') go(i + 1); if (e.data.deckKey) dispatchEvent(new KeyboardEvent('keydown', { key: String(e.data.deckKey) })); });
function nextStep() { if (gmOk && slides[i] === GM.closest('.slide')) { gmSay('next'); return; } const r = slides[i] && $('.rv:not(.sh)', slides[i]); if (r) r.classList.add('sh'); else if (!zoomNext()) go(i + 1); }

/* 시연 영상 크게 보기: 다음을 한 번 누르면 영상이 화면 가득, 한 번 더 누르면 다음 장 */
let zi = -1, zv = null;
const zb = document.createElement('div'); zb.id = 'zoom'; $('#view').append(zb);
function vids() { return $$('video:not([data-nz])', slides[i]); }
function zoomOff() { if (zv) { zv.pause(); zb.replaceChildren(); zv = null; } zb.classList.remove('on'); document.body.classList.remove('zooming'); }
function zoomAt(k) {
  zoomOff(); zi = k;
  const o = vids()[k], src = o.getAttribute('src'), n = src.split('/').pop().split('.')[0];
  const lab = $('.phl', o.parentElement), ph = window.CAM && window.CAM[n];
  $$('video', slides[i]).forEach(v => v.pause());
  zv = document.createElement('video'); zv.muted = true; zv.loop = true; zv.playsInline = true; zv.src = src;
  zv.className = ph ? 'zp' : 'zl'; zb.append(zv);
  if (lab) { const p = document.createElement('p'); p.textContent = lab.textContent; zb.append(p); }
  zv.play().catch(() => { }); zb.classList.add('on');
  if (ph) camera(zv, ph); else if (PAN[n]) pan(zv, PAN[n]);
  document.body.classList.add('zooming');
}
function camera(v, ph) {
  if (zv !== v && !v.closest('.slide.on')) { v._c = 0; return; }
  const t = v.currentTime; let a = ph[0], b = ph[ph.length - 1];
  for (const p of ph) { if (p[0] <= t) a = p; else { b = p; break; } }
  const r = b[0] > a[0] ? Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))) : 1, u = r * r * (3 - 2 * r);
  v.style.objectPosition = '50% ' + (a[1] + (b[1] - a[1]) * u) * 100 + '%';
  requestAnimationFrame(() => camera(v, ph));
}
/* 글씨가 작은 웍스 화면: [시작 초, 배율, 가로 %, 세로 %] */
const PAN = { w1: [[0, 1.7, 0, 0], [12.7, 1, 50, 50], [17, 1.45, 30, 12], [25.6, 1.45, 30, 22]], w2: [[0, 1.4, 25, 100], [6.2, 1.5, 25, 12], [15, 1.15, 50, 50], [22, 1.6, 8, 8]], w3: [[0, 1, 50, 50], [2, 1.75, 0, 8], [10, 1.75, 0, 45], [14.2, 1.5, 30, 70]], w4: [[0, 1.5, 15, 20], [2.4, 1.6, 100, 100], [6, 1.5, 5, 5]] };
function pan(v, P) {
  if (zv !== v && !v.closest('.slide.on')) { v._p = 0; return; }
  let a = P[0]; for (const p of P) if (p[0] <= v.currentTime) a = p;
  v.style.transformOrigin = a[2] + '% ' + a[3] + '%'; v.style.transform = 'scale(' + a[1] + ')';
  requestAnimationFrame(() => pan(v, P));
}
function zoomNext() { if (zi + 1 < vids().length) { zoomAt(zi + 1); return true; } return false; }
function prevStep() { if (zv) { zoomOff(); zi = -1; $$('video', slides[i]).forEach(v => v.play().catch(() => { })); } else go(i - 1); }
zb.onclick = prevStep;
$$('.slide video').forEach(v => v.addEventListener('click', () => { const k = vids().indexOf(v); if (k >= 0) zoomAt(k); }));

/* 장 안의 휴대폰 영상도 크게 잘라 보여 주고, 영상에 맞춰 번호에 불을 켬 */
$$('.slide video.ph').forEach(v => { const c = window.CAM && window.CAM[v.getAttribute('src').split('/').pop().split('.')[0]]; if (c) v.addEventListener('timeupdate', () => { if (!v._c) { v._c = 1; camera(v, c); } }); });
$$('.slide .vw video').forEach(v => { const P = PAN[v.getAttribute('src').split('/').pop().split('.')[0]]; if (P) v.addEventListener('timeupdate', () => { if (!v._p) { v._p = 1; pan(v, P); } }); });
$$('.slide [data-sync]').forEach(b => { const T = b.dataset.sync.split(',').map(Number), v = $('video', b.closest('.slide')); v.addEventListener('timeupdate', () => { let k = 0; T.forEach((t, j) => { if (v.currentTime >= t) k = j; }); [...b.children].forEach((e, j) => e.classList.toggle('now', j === k)); }); });

/* ---------- 강의 시계 ---------- */
const ck = $('#clock'); let start = +store.get('lec1216naqs_start') || 0, armed = 0;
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
  if (!start) { start = Date.now(); store.set('lec1216naqs_start', start); }
  else if (!armed) { armed = 1; setTimeout(() => { armed = 0; clockRender(); }, 3000); }
  else { armed = 0; start = 0; store.set('lec1216naqs_start', null); }
  clockRender();
});
setInterval(clockRender, 1000);
function agenda(m) { $$('.ag .seg').forEach((el, j) => el.classList.toggle('now', m >= 0 && m >= PLAN[AG[j]][0] && m < (j === 9 ? 240 : PLAN[AG[j]][1]))); }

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
$('#prev').onclick = prevStep; $('#next').onclick = nextStep;
$('#fs').onclick = fsT;
function fsT() { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { }); }
$$('.copy').forEach(b => b.onclick = e => { e.stopPropagation(); navigator.clipboard.writeText(b.dataset.copy).then(() => { b.textContent = '복사됨'; setTimeout(() => b.textContent = '주소 복사', 1500); }).catch(() => { }); });
addEventListener('keydown', e => {
  const k = e.key;
  if (e.target.closest && e.target.closest('video') && k === ' ') return;
  if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); nextStep(); }
  else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); prevStep(); }
  else if (k === 'Home') go(0); else if (k === 'End') go(N - 1);
  else if (/^[nN]$/.test(k)) toggle('notes');
  else if (/^[gG]$/.test(k)) toggle('grid');
  else if (/^[fF]$/.test(k)) fsT();
  else if (/^[tT]$/.test(k)) { const b = slides.slice(i).find(s => s.dataset.break); if (b) { go(slides.indexOf(b)); breakEnter(b, true); } }
  else if (k === '?' || /^[hH]$/.test(k)) toggle('help');
  else if (k === 'Escape') { toggle('grid', false); toggle('help', false); }
});
/* 설문 결과 화면: 거기서 누른 포인터 키와 응답 수를 받음 */
addEventListener('message', e => { const f = $('.svy iframe'); if (!f || e.source !== f.contentWindow || !e.data) return; if (e.data.deckKey) dispatchEvent(new KeyboardEvent('keydown', { key: String(e.data.deckKey) })); if (Number.isInteger(e.data.count)) $('#svn').textContent = e.data.count; });
let sx = null;
addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
addEventListener('touchend', e => { if (sx == null) return; const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) go(i + (d < 0 ? 1 : -1)); sx = null; });
let idle; addEventListener('mousemove', () => { document.body.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => document.body.classList.add('idle'), 2600); });
addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1)); if (!isNaN(n)) go(n - 1); });
const h0 = parseInt(location.hash.slice(1)); go(isNaN(h0) ? 0 : h0 - 1);
}
