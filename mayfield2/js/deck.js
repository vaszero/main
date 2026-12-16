// 강사 화면. 조작 주소는 index.html?go=1217 (go가 없으면 보기 전용이라 폰에 영향을 주지 않음)
import { ORDER, COLORS, CARE } from './content.js';
import { Store, DEMO, ROOM } from './store.js';
import { DUR, LEAD, rank } from './game-core.js';
import { createStage } from './hotel.js';
import * as snd from './sound.js';
import { sheet } from './sheet.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const HOST = DEMO || new URLSearchParams(location.search).get('go') === '1217';
const SEQ = ['cover','okay','self','me','check','guess','c1','c2','c3','rare','power','rest','care','breath','praise','card','game','end'];
const STEPS = { okay:2, self:2, guess:2, c1:3, c2:2, c3:2, power:2, rest:3, care:3, praise:2, end:2 };       // 한 장 안에서 [다음]을 누르는 횟수
const stage = $('#stage');
function fit(){ const k = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `scale(${k}) translate(-50%,-50%)`; }
addEventListener('resize', fit); fit();
const gl = createStage($('#gl')), hotel = gl.S.hotel;
let i = 0, step = 0, people = {}, scores = {}, run = null, ended = false, frozen = null, breathAt = 0, rid = null, ready = false, saved = null;
const key = () => SEQ[i], last = k => (STEPS[k] || 1) - 1;

// ---------- 집계 ----------
const done = () => Object.entries(people).filter(([, p]) => p && COLORS[p.c]).map(([id, p]) => ({ id, n:String(p.n || '손님').slice(0, 8), c:p.c }));
function tally(){ const n = {}; ORDER.forEach(c => { n[c] = 0; }); done().forEach(p => n[p.c]++); return ORDER.map(c => ({ c, n:n[c] })).sort((a, b) => b.n - a.n); }
const tops = () => frozen || tally();
function drawPeople(){
  const d = done(), l = tally(), max = Math.max(1, l[0].n); hotel.people(d); $('#cn1').textContent = d.length;
  $('#rt').textContent = d.length ? `우리 ${d.length}명의 색` : '내 색에 손 들어 주세요';
  $('#rk').innerHTML = l.map(o => `<div><span>${COLORS[o.c].ko}</span><p><i style="width:${d.length ? o.n / max * 400 : 400}px;background:${COLORS[o.c].glow}"></i>${d.length ? o.n : ''}</p></div>`).join('');
}

// ---------- 색 이야기: 세 색을 서로 다른 방식으로 ----------
const count = o => o.n ? `우리 중 ${COLORS[o.c].ko} ${o.n}명` : COLORS[o.c].ko;
const lamp = (c, on, x = {}) => gl.show('lamp', { c, on, shift:-.27, ...x });
function drawColor(k){
  const o = tops()[+k[1] - 1], c = COLORS[o.c], box = $('#cc'), R = 'left:900px;right:70px;';
  if (k === 'c1'){          // 말버릇으로 시작 → 빛 → 지쳤을 때
    lamp(o.c, step === 2 ? .16 : 1, { snap:step === 0 });
    box.innerHTML = step === 0 ? `<div class="ab glow" style="${R}top:150px"><p style="font-size:60px;font-weight:900">이런 말, 자주 하시죠?</p><h1 style="font-size:142px;margin:40px 0 60px;color:${c.glow}">${c.talk}</h1><p style="font-size:60px;font-weight:900">${count(o)}</p></div>`
      : step === 1 ? `<div class="ab glow st" style="display:block;${R}top:110px"><h2 style="font-size:104px;color:${c.glow}">${c.light}</h2>${c.sun.map(s => `<p class="li">${s}</p>`).join('')}</div>`
      : `<div class="ab glow st" style="display:block;${R}top:110px"><h2 style="font-size:104px">그런데 지치면</h2>${c.sha.map(s => `<p class="li">${s}</p>`).join('')}<p class="d" style="font-size:78px;margin-top:70px;color:${c.glow}">${c.tired}</p></div>`;
  } else if (k === 'c2'){   // 출근한 나와 퇴근한 나
    gl.show(null);
    box.innerHTML = `<div class="half" style="left:0;background:${c.hex};color:${c.on}"><p style="font-size:52px;font-weight:900;margin-bottom:10px">${count(o)}</p><h2>출근한 나</h2>${c.sun.map(s => `<p class="li">${s}</p>`).join('')}</div><div class="half st" style="display:block;left:960px;background:#0b1226">${step ? `<p style="font-size:52px;font-weight:900;margin-bottom:10px">불 꺼진 방에서</p><h2>퇴근한 나</h2>${c.sha.map(s => `<p class="li">${s}</p>`).join('')}<p class="d" style="font-size:66px;margin-top:90px;color:${c.glow};white-space:nowrap">${c.tired}</p>` : `<div class="mid"><h2 style="font-size:130px">퇴근하면?</h2></div>`}</div>`;
  } else {                  // 맞혀 보기
    lamp(step ? o.c : null, step ? 1 : .04, { snap:step === 0 });
    box.innerHTML = step === 0 ? `<div class="ab glow" style="${R}top:130px"><h2 style="font-size:104px">이 사람,<br>무슨 색일까요?</h2><p class="li" style="margin-top:56px">${c.scene}</p><p class="li">${c.sun[0]}</p><p class="li">${c.sha[1]}</p></div>`
      : `<div class="ab glow st" style="display:block;${R}top:150px"><h1 style="font-size:220px;color:${c.glow}">${c.ko}</h1><p style="font-size:68px;font-weight:900;margin-top:20px">${c.light}</p><p style="font-size:60px;font-weight:900;margin-top:14px">${o.n ? `우리 중 ${o.n}명` : '손 들어 볼까요?'}</p><p class="d" style="font-size:74px;margin-top:80px">${c.talk}</p></div>`;
  }
}
function drawRare(){
  const l = tops().filter(o => o.n), r = l[l.length - 1], box = $('#ra');
  if (!r){ gl.show('hotel', { mode:'one', d:54, y:15.5 }); box.innerHTML = '<h2 style="font-size:124px">가장 귀한 색은 <span class="warm">누구일까요?</span></h2>'; return; }
  const c = COLORS[r.c]; gl.show('hotel', { mode:'only', only:r.c, d:56, y:17 });
  box.innerHTML = `<h2 style="font-size:126px">우리에게 귀한 <span style="color:${c.glow}">${c.ko} ${r.n}명</span></h2><p style="font-size:58px;font-weight:900;margin-top:10px">${c.scene}</p>`;
}
function drawRest(){
  const o = tops()[0], c = COLORS[o.c], h = COLORS[c.heal], box = $('#re');
  if (step < 2){
    lamp(step ? c.heal : o.c, step ? 1 : .2, { snap:step === 0 });
    box.innerHTML = step ? `<div class="ab glow st" style="display:block;left:880px;right:60px;top:150px"><h1 style="font-size:210px;color:${h.glow}">${h.ko}</h1><h2 style="font-size:96px;margin-top:26px">${c.need}</h2><p style="font-size:60px;font-weight:800;line-height:1.4;margin-top:50px">${c.say}</p></div>`
      : `<div class="ab glow" style="left:880px;right:60px;top:230px"><h1 style="font-size:140px">지친 <span style="color:${c.glow}">${c.ko}</span>,<br>무슨 색이<br>쉬게 할까요?</h1></div>`;
    return;
  }
  gl.show(null);
  box.innerHTML = `<h2 class="ab" style="left:60px;top:30px;font-size:80px">내 색을 찾고, <span class="warm">쉬게 하는 색</span>을 보세요</h2><div class="pair ab" style="left:50px;right:50px;top:168px">${ORDER.map((k, n) => { const c = COLORS[k], h = COLORS[c.heal]; return `<div style="animation-delay:${n * .07}s;background:${h.hex};color:${h.on}"><b style="background:${c.hex};color:${c.on}">${c.ko}</b><p><em>${h.ko}</em><span>${c.need.replace(/[이가] 필요해요/, '')}</span></p></div>`; }).join('')}</div>`;
}
function drawCare(){ const [a, b] = CARE[step]; $('#ca').innerHTML = `<p style="font-size:70px;font-weight:900">지금 1분, ${['하나', '둘', '셋'][step]}</p><h2 style="font-size:126px;margin:36px 0 20px">${a}</h2><h1 style="font-size:${step ? 190 : 340}px;color:#b34f00;animation:pop .5s .9s both">${b}</h1>`; }
function drawMany(){
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, C = ['#e5322d', '#f57c00', '#2e9e4f', '#1786bb', '#7b3fb5', '#d0187f', '#1a1630'];
  $('#many').innerHTML = [...Array(46)].map((_, k) => `<b style="left:${rnd() * 1750 - 160}px;top:${rnd() * 1040 - 50}px;font-size:${50 + rnd() * 70}px;rotate:${rnd() * 30 - 15}deg;color:${C[k % 7]};animation-delay:${k * .04}s">괜찮습니다</b>`).join('') + '<i class="d" style="font-size:128px">정말,<br>괜찮으셨어요?</i>';
}
let sample = false;
function drawCard(){ if (sample) return; sample = true; sheet({ name:'김메이', color:'red' }).then(cv => { cv.style.cssText = 'height:940px;display:block;border-radius:18px;transform:rotate(3deg);box-shadow:0 40px 100px rgba(0,0,0,.6)'; $('#cs').replaceChildren(cv); }).catch(() => { sample = false; }); }

// ---------- 호흡: 호텔 전체의 불이 숨을 쉼 ----------
const IN = 4, OUT = 6, CYC = 6;
function breathTick(t){
  if (!breathAt){ hotel.breath(.5 + Math.sin(t * .9) * .15); return; }
  const a = (performance.now() - breathAt) / 1000, B = $('#bt'), N = $('#bn');
  if (a < 3){ B.textContent = '준비'; N.textContent = ''; hotel.breath(.15); return; }
  const b = a - 3, k = Math.floor(b / (IN + OUT)), u = b % (IN + OUT);
  if (k >= CYC){ B.textContent = '잘하셨어요'; N.textContent = '어깨가 조금 내려갔나요?'; hotel.breath(1); return; }
  const inn = u < IN, p = inn ? u / IN : 1 - (u - IN) / OUT; hotel.breath(.08 + .92 * (.5 - Math.cos(p * Math.PI) / 2)); B.textContent = inn ? '들이쉬고' : '천천히 내쉬고'; N.textContent = `${k + 1} / ${CYC}`;
}

// ---------- 게임 ----------
const GAME = { mode:'heal', names:true, d:36.5, y:9.8, x:0 };
let lastCount = null, ldAt = 0, dirty = false;
const gt = () => run ? (Store.now() - run.t0) / 1000 : -99;
function startGame(){ if (!HOST || run) return; run = { t0:Math.round(Store.now() + LEAD * 1000) }; push(); beginGame(); }
function beginGame(){ ended = false; lastCount = null; scores = {}; hotel.scores({}); $('#gr').style.display = 'none'; $('#gh').style.display = 'block'; $('#win').style.display = 'none'; $('#ld').innerHTML = ''; gl.show('hotel', GAME); }
const board = () => Object.entries(scores).filter(([id, s]) => s && run && s.t0 === run.t0 && COLORS[people[id]?.c]).map(([id, s]) => ({ id, s:s.s | 0, c:s.c | 0, p:+s.p || 0, n:String(people[id].n || '손님').slice(0, 8), col:COLORS[COLORS[people[id].c].heal] }));
function gameTick(t){
  if (!run) return; const g = gt(), cd = $('#cd');
  if (g < 0){ const n = Math.min(LEAD, Math.ceil(-g)); cd.style.display = 'flex'; cd.textContent = n; if (n !== lastCount){ lastCount = n; snd.beep(false); } }
  else if (lastCount !== 'go'){ lastCount = 'go'; cd.style.display = 'none'; snd.beep(true); if (g < 3) snd.jingle(DUR - g); }
  $('#gt').textContent = Math.max(0, Math.ceil(Math.min(DUR, DUR - g))) + '초';
  if (t - ldAt > .4 && !ended){ ldAt = t; const b = board(); $('#gl2').textContent = `불빛 ${b.reduce((a, p) => a + p.s, 0)}개`; $('#ld').innerHTML = rank(b).slice(0, 3).map((p, k) => `<div>${k + 1}등 ${esc(p.n)} <b>${p.s}</b></div>`).join(''); }
  if (g > DUR + 2.5 && !ended){ ended = true; finish(); }
}
function finish(){
  const all = board(), b = rank(all).slice(0, 3), sum = all.reduce((a, p) => a + p.s, 0), w = $('#win'); $('#gh').style.display = 'none'; $('#cd').style.display = 'none'; w.style.display = 'block'; snd.fanfare(); gl.show('hotel', { mode:'full', d:50, y:11.5 });
  w.innerHTML = `<h1 class="ab glow" style="left:0;right:0;top:40px;text-align:center;font-size:112px">${sum ? `우리가 켠 불빛 <span class="warm">${sum}개</span>` : '호텔에 불이 켜졌습니다'}</h1>` + b.map((p, k) => `<div class="pd" style="left:${[710, 180, 1240][k]}px;height:${[470, 380, 330][k]}px;background:${p.col.hex};color:${p.col.on};animation-delay:${[1.5, .8, .2][k]}s"><em>${k + 1}등</em><b>${esc(p.n)}</b><span>불빛 ${p.s}개</span></div>`).join('');
}
function onScore(id, s){
  if (!s || !run || s.t0 !== run.t0) return; const old = scores[id]; scores[id] = s; if (key() !== 'game' || ended) return; const c = COLORS[people[id]?.c]; if (!c) return;
  const d = Math.min(3, (s.s | 0) - (old?.s | 0)); for (let q = 0; q < d; q++) setTimeout(() => hotel.send(id, c.heal), q * 160); if (d > 0) snd.pop(); dirty = true;
}
setInterval(() => { if (!dirty) return; dirty = false; const m = {}; Object.entries(scores).forEach(([id, s]) => { m[id] = s.s | 0; }); hotel.scores(m); }, 500);

// ---------- 넘기기 ----------
function push(){ if (HOST && ready) Store.set('state', { k:key(), i, s:key() === 'breath' ? (breathAt ? 1 : 0) : step, g:key() === 'game' ? run : null, r:rid, at:Math.round(Store.now()) }); }
function show(){
  const k = key(), view = /^c\d$/.test(k) ? 'color' : k;
  $$('.s').forEach(s => { s.classList.toggle('on', s.dataset.k === view); s.dataset.s = step; });
  if (k !== 'breath' && k !== 'game') snd.stop(); if (k !== 'breath') breathAt = 0;
  if (view === 'color') drawColor(k);
  else if (k === 'cover') gl.show('hotel', { mode:'few', d:66, y:17.5, x:0, shift:.12 });
  else if (k === 'okay'){ gl.show(null); if (step) drawMany(); else $('#many').innerHTML = ''; }
  else if (k === 'self') gl.show('hotel', { mode:step ? 'one' : 'all', d:step ? 60 : 56, y:step ? 18 : 16 });
  else if (k === 'check') gl.show('hotel', { mode:'count', d:62, y:8.5, shift:.19 });
  else if (k === 'guess') gl.show('hotel', step ? { mode:'people', d:66, y:8, shift:-.22 } : { mode:'random', d:52, y:14.5 });
  else if (k === 'rare') drawRare();
  else if (k === 'power') gl.show('hotel', { mode:step ? 'all' : 'dark', d:step ? 60 : 53, y:step ? 18 : 15 });
  else if (k === 'rest') drawRest();
  else if (k === 'care'){ gl.show(null); drawCare(); }
  else if (k === 'breath'){ gl.show('hotel', { mode:done().length ? 'full' : 'all', d:60, y:18 }); $('#bt').textContent = '1분만, 같이 숨 쉬기'; $('#bn').textContent = '폰은 내려놓고, 어깨에 힘을 빼세요'; }
  else if (k === 'praise'){ gl.show(null); $('#pg').innerHTML = ORDER.map(c => `<div style="background:${COLORS[c].hex};color:${COLORS[c].on};padding:40px 46px;display:flex;flex-direction:column;justify-content:center"><b style="font-size:48px;font-weight:900">${COLORS[c].ko}</b><p class="d" style="font-size:66px;margin-top:8px">${COLORS[c].praise}</p></div>`).join(''); }
  else if (k === 'card'){ gl.show(null); drawCard(); }
  else if (k === 'game'){ if (ended) return; gl.show('hotel', GAME); if (!run){ $('#gr').style.display = 'block'; $('#gh').style.display = $('#win').style.display = $('#cd').style.display = 'none'; hotel.scores({}); } }
  else if (k === 'end') gl.show('hotel', { mode:'full', d:64, y:18.5, x:3 });
  else gl.show(null);
}
function go(n, s = 0){
  if (n < 0 || n >= SEQ.length) return; const from = key(); i = n; step = s; const k = key();
  if (from === 'game' && k !== 'game'){ run = null; ended = false; }
  if (k === 'guess' || k === 'check') frozen = null; if (k === 'c1' && !frozen) frozen = tally();      // 순위는 설명을 시작할 때 고정
  show(); push();
}
let armed = -9e9;           // 게임 중에는 한 번 누르면 안내, 4초 안에 한 번 더 누르면 넘어감. 어떤 장면에서도 막히지 않음
function hold(){ if (key() !== 'game' || !run || ended || performance.now() - armed < 4000) return false; armed = performance.now(); flash('한 번 더 누르면 게임을 건너뜁니다', 4000); return true; }
function next(){
  const k = key(); if (k === 'breath' && !breathAt){ breathAt = performance.now(); snd.calm(3 + (IN + OUT) * CYC); return push(); }
  if (k === 'game' && !run && HOST) return startGame(); if (hold()) return;
  if (step < last(k)){ step++; show(); return push(); } go(i + 1);
}
function prev(){ if (hold()) return; if (step > 0){ step--; show(); return push(); } if (i) go(i - 1, last(SEQ[i - 1])); }
addEventListener('keydown', async e => {
  snd.unlock(); if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (['ArrowRight','PageDown',' ','Enter','ArrowDown'].includes(e.key)){ e.preventDefault(); if (!e.repeat) next(); }
  else if (['ArrowLeft','PageUp','ArrowUp'].includes(e.key)){ e.preventDefault(); if (!e.repeat) prev(); }
  else if (e.code === 'KeyF') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  else if (e.code === 'KeyG' && key() === 'game' && ended){ run = null; ended = false; show(); push(); }      // 게임 한 번 더
  else if (e.code === 'KeyN') go(i + 1);                                                                       // 지금 장면 전체 건너뛰기
  else if (e.code === 'KeyE') go(SEQ.length - 1);                                                              // 바로 마무리로
  else if (e.code === 'KeyC' && HOST && saved){ resume(saved); push(); }                                       // 하던 장면부터 이어서
  else if (e.code === 'KeyR' && e.shiftKey && HOST && confirm('연습 기록을 모두 지우고 처음부터 시작할까요?')) await reset();
});
async function reset(){ await Store.clear(); people = {}; scores = {}; run = null; ended = false; frozen = null; rid = 'r' + Date.now().toString(36); drawPeople(); go(0); }
stage.addEventListener('click', () => { snd.unlock(); next(); });
$('#gs').onclick = e => { e.stopPropagation(); snd.unlock(); startGame(); };

// ---------- 시작 ----------
gl.onFrame(t => { if (key() === 'breath') breathTick(t); if (key() === 'game') gameTick(t); });
const tag = s => { const t = $('#tag'); t.textContent = s || ''; t.style.display = s ? 'block' : 'none'; };
const baseTag = DEMO ? '연습용 가상 참가자' : !HOST ? '보기 전용: 휴대폰은 따라오지 않습니다' : ROOM === 'mayresttest' ? '시험 방' : '';
tag(baseTag); let flashId; const flash = (s, ms) => { clearTimeout(flashId); tag(s); flashId = setTimeout(() => tag(baseTag), ms); };
let lost, off = false; Store.onConn = ok => { clearTimeout(lost); if (!ok) lost = setTimeout(() => { off = true; tag('인터넷 연결을 확인해 주세요'); }, 4000); else if (off){ off = false; tag(baseTag); } };
let pending = false; const redraw = () => { if (pending) return; pending = true; setTimeout(() => { pending = false; drawPeople(); }, 250); };
drawPeople(); show(); document.fonts?.ready.then(() => hotel.retag());
function resume(s){ saved = null; i = Math.min(SEQ.length - 1, s.i); step = Math.min(last(key()), key() === 'breath' ? 0 : s.s | 0); if (/^(c\d|rare|power|rest)$/.test(key())) frozen = tally(); show(); if (s.g && Store.now() - s.g.t0 < (DUR + 2) * 1000){ run = s.g; beginGame(); } }
Store.init().then(() => {
  let first = true;
  Store.on('state', s => {
    if (!first) return; first = false; ready = true; rid = s?.r || 'r' + Date.now().toString(36);
    // 새로 열면 항상 표지부터. 강의 중 새로고침(10분 안)만 하던 장면으로 돌아감
    const again = !DEMO && performance.getEntriesByType('navigation')[0]?.type === 'reload', recent = s && s.at && Store.now() - s.at < 6e5;
    if (HOST && s && s.i > 0 && i === 0){ if (again && recent) resume(s); else { saved = s; flash('하던 장면부터 이어 가려면 C', 8000); if (recent) return; } }      // 다른 창에서 강의 중일 수 있으니 첫 조작 전에는 폰을 바꾸지 않음
    push();
  });
  Store.on('p', v => { people = v || {}; redraw(); if (frozen && frozen.every(o => !o.n) && done().length){ frozen = tally(); show(); } });
  Store.onChild('g', onScore); if (DEMO) bots();
}).catch(() => tag('실시간 연결에 실패했습니다. 인터넷 확인 후 새로고침해 주세요'));

// ---------- 연습용 가상 참가자 ----------
function bots(){
  const pool = ['blue','blue','blue','blue','green','green','green','orange','orange','pink','pink','red','red','red','red','red','yellow','magenta','purple'], A = '김이박최정강조윤장임', B = ['서연','민준','지우','도윤','하은','수빈','현우'];
  const all = [...Array(70)].map((_, k) => ({ id:'bot' + k, n:A[k % 10] + B[k % 7], c:k === 5 ? 'navy' : pool[Math.floor(Math.random() * pool.length)], q:.45 + Math.random() * .5 })); let n = 0;
  setInterval(() => { if (i < 4 || n > 69) return; do { const b = all[n++]; Store.set('p/' + b.id, { n:b.n, c:b.c }); } while (i > 4 && n < 70); }, 170);
  setInterval(() => { const g = gt(); if (key() !== 'game' || !run || g < 1 || g > DUR) return; for (let q = 0; q < 9; q++){ const b = all[Math.floor(Math.random() * 70)], s = Math.floor(g * 1.35 * b.q); if (s) Store.set('g/' + b.id, { t0:run.t0, s, c:Math.floor(g * .1), p:b.q }); } }, 150);
}
