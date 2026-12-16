// 강사 화면. 조작 주소는 index.html?go=1217 (go가 없으면 보기 전용이라 폰에 영향을 주지 않음)
import { ORDER, COLORS, WORDS, BANK, OPEN, LEVELS, levelOf, won, WISHES } from './content.js';
import { Store, DEMO, ROOM } from './store.js';
import { DUR, LEAD, FLY, rank, teams } from './game-core.js';
import { createStage } from './scene.js';
import * as snd from './sound.js';
import { sheet } from './sheet.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const HOST = DEMO || new URLSearchParams(location.search).get('go') === '1217';
const SEQ = ['cover','me','bank','balance','top','science','check','result','c1','c2','c3','praise','breath','gift','game','wish','end'];
const stage = $('#stage');
function fit(){ const k = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `scale(${k}) translate(-50%,-50%)`; }
addEventListener('resize', fit); fit();
const gl = createStage($('#gl')), game3 = gl.S.game;

let i = 0, people = {}, bank = {}, wish = {}, scores = {}, roster = null, frozen = null, extra = null, run = null, ended = false, breathAt = 0, rid = null, ready = false, fontsOk = 0;
const key = () => SEQ[i];

// ---------- 집계 ----------
const done = () => Object.entries(people).filter(([, p]) => p && COLORS[p.c]);
function tally(){ const n = {}; ORDER.forEach(c => { n[c] = 0; }); done().forEach(([, p]) => n[p.c]++); return ORDER.map(c => ({ c, n:n[c] })).sort((a, b) => b.n - a.n); }
const rankName = (list, k) => { const n = list[k].n, pos = list.findIndex(o => o.n === n) + 1, tie = list.filter(o => o.n === n).length > 1; return n ? `${tie ? '공동 ' : ''}${pos}위` : '함께 알아 두면 좋은 색'; };

// ---------- 장면 그리기 ----------
function drawPeople(){
  const d = done(), list = tally(), max = Math.max(1, list[0].n);
  $('#lit').textContent = d.length; drawTree(); game3.people(d.map(([id, p]) => ({ id, n:p.n || '손님', c:p.c, h:p.h, f:p.f })));
  $('#rt').textContent = d.length ? `우리 ${d.length}명의 색` : '우리의 색';
  if (!$('#rk').children.length) $('#rk').innerHTML = ORDER.map(() => '<div><span></span><i></i><b></b></div>').join('');
  [...$('#rk').children].forEach((r, k) => { const o = list[k], c = COLORS[o.c]; r.children[0].textContent = c.ko; r.children[1].style.width = o.n / max * 100 + '%'; r.children[1].style.background = c.hex; r.children[2].textContent = o.n; });
}
function drawTree(){        // 색을 찾을 때는 구슬, 소망 장에서는 각자 고른 장식
  const k = key(), ws = Object.entries(wish).filter(([, w]) => w && COLORS[w.c]);
  if (k === 'wish') return gl.S.tree.items(ws.map(([, w]) => ({ c:w.c, s:w.s | 0 })), gl.time());
  const balls = done().filter(([id]) => k !== 'end' || !wish[id]).map(([, p]) => ({ c:p.c, s:0 }));
  if (k === 'cover' && !balls.length) ORDER.concat(ORDER, ORDER, ORDER).forEach((c, i) => balls.push({ c, s:i % 5 }));
  gl.S.tree.items(k === 'end' ? [...ws.map(([, w]) => ({ c:w.c, s:w.s | 0 })), ...balls] : balls, gl.time());
}
function drawBank(){
  const a = Object.values(bank).filter(b => b && Number.isFinite(b.b)), n = [0, 0, 0, 0], cnt = BANK.map(() => 0);
  a.forEach(b => { n[levelOf(b.b)]++; BANK.forEach((_, i) => { if (b.m >> i & 1) cnt[i]++; }); });
  $('#bn1').textContent = a.length; gl.S.pig.count(a.length, gl.time()); gl.S.tower.data(n); gl.S.book.data(cnt, fontsOk);
  const avg = a.length ? Math.round(a.reduce((x, b) => x + b.b, 0) / a.length / 1000) * 1000 : 0; $('#avg').textContent = a.length ? won(avg) : '아직 정리 중'; $('#avg').style.color = avg < 0 ? '#C9252B' : '#14201F';
  $('#lv').innerHTML = LEVELS.map((l, i) => `<div style="left:${[352, 757, 1163, 1568][i]}px"><b>${n[i]}명</b>${l.ko}</div>`).join('');
}
function drawColor(k){
  const list = frozen || tally(), c = extra || list[k].c, o = COLORS[c], idx = list.findIndex(x => x.c === c), n = list[idx].n;
  $('#cn').textContent = o.ko; $('#cn').style.color = o.on; $('#cc').textContent = n ? `우리 중 ${n}명` : '';
  const h = COLORS[o.heal];
  $('#cp').innerHTML = `<small>${rankName(list, idx)}</small><h2>${o.light}</h2>
   <div class="ls"><div class="lu"><b>빛</b>${o.sun.map(s => `<p>${s}</p>`).join('')}</div><div class="sh"><b>그림자</b>${o.sha.map(s => `<p>${s}</p>`).join('')}</div></div>
   <div class="hl" style="background:${h.hex};color:${h.on}"><b>힐링 컬러 ${h.ko}, ${o.why}</b>${['지금 1분', '퇴근 후'].map((t, i) => `<div><span>${t}</span>${o.care[i * 2]}</div>`).join('')}</div>`;
  gl.show('obj', { c });
}
function drawPraise(){       // 아홉 색의 칭찬을 한 장에. 카드를 누르면 그 색을 크게
  $('#nine').innerHTML = ORDER.map(k => { const c = COLORS[k]; return `<button data-c="${k}" style="background:${c.hex};color:${c.on}"><b>${c.ko}</b><p>“${c.praise[0]}”</p></button>`; }).join('');
  $$('#nine button').forEach(b => { b.onclick = e => { e.stopPropagation(); extra = b.dataset.c; show(); }; });
}
// 소망 카드: 새로 온 것부터 하나씩 크게, 다 보여 주면 처음부터 다시
let seen = new Set(), cards = [], wishAt = 0, loopI = 0;
function wishTick(t){
  if (t - wishAt < 4) return; const all = Object.entries(wish).filter(([, w]) => w && w.t && COLORS[w.c]); if (!all.length) return; wishAt = t;
  let nx = all.find(([id, w]) => !seen.has(id + w.t)); if (!nx){ if (all.length < 4 && cards.length === all.length) return; nx = all[loopI++ % all.length]; if (cards[0]?.id === nx[0]) return; }
  seen.add(nx[0] + nx[1].t); cards = [{ id:nx[0], ...nx[1] }, ...cards.filter(c => c.id !== nx[0])].slice(0, 3); drawWish();
}
function drawWish(){
  $('#wn').textContent = Object.values(wish).filter(w => w && COLORS[w.c]).length; cards = cards.filter(c => wish[c.id]);
  $('#wc').innerHTML = cards.map(c => `<div style="background:${COLORS[c.c].hex};color:${COLORS[c.c].on}">${esc(c.t)}</div>`).join('');
}

// ---------- 호흡 ----------
const IN = 4, OUT = 6, CYC = 6;
function breathTick(t){
  if (!breathAt){ gl.S.breath.level(.35 + Math.sin(t * .9) * .12); return; }
  const a = (performance.now() - breathAt) / 1000;
  if (a < 3){ $('#bt').textContent = '준비'; $('#bn').textContent = ''; gl.S.breath.level(.1); return; }
  const b = a - 3, k = Math.floor(b / (IN + OUT)), u = b % (IN + OUT);
  if (k >= CYC){ $('#bt').textContent = '잘하셨어요'; $('#bn').textContent = '어깨가 조금 내려갔나요?'; gl.S.breath.level(.35 + Math.sin(t * .9) * .12); return; }
  const inn = u < IN, p = inn ? u / IN : 1 - (u - IN) / OUT; gl.S.breath.level(.1 + .9 * (.5 - Math.cos(p * Math.PI) / 2));
  $('#bt').textContent = inn ? '들이쉬고' : '천천히 내쉬고'; $('#bn').textContent = `${k + 1} / ${CYC}`;
}

// ---------- 게임 ----------
let lastCount = null;
const gt = () => run ? (Store.now() - run.t0) / 1000 : -99;
gl.gameClock(gt);
function startGame(){
  if (!HOST || (run && !ended)) return; run = { t0: Math.round(Store.now() + LEAD * 1000) };
  const a = done().map(([id, p]) => ({ id, ...p })), tm = teams(a), l = {}; a.forEach(p => { l[p.id] = [p.n || '손님', p.c, p.h ?? -1, p.f ?? -1, tm[p.id]]; });
  roster = { t0:run.t0, l }; Store.set('r', roster); push(); beginGame();   // 이름과 자리 명단은 시작할 때 한 번만 보냄
}
const tmap = () => roster && run && roster.t0 === run.t0 ? Object.fromEntries(Object.entries(roster.l || {}).map(([id, a]) => [id, a[4] ? 1 : 0])) : {};
let tm = {};
function beginGame(){
  ended = false; lastCount = null; scores = {}; tm = tmap(); game3.start(tm); $('#gr').style.display = 'none'; $('#gh').style.display = 'block'; $('#win').style.display = 'none';
  $('#ld').innerHTML = ''; $('#gc').textContent = '';
}
const board = () => Object.entries(scores).filter(([id, s]) => s && run && s.t0 === run.t0 && COLORS[people[id]?.c]).map(([id, s]) => ({ id, s:s.s | 0, n:s.n | 0, r:s.r | 0, d:s.d | 0, l:+s.l || 0, name:people[id].n || '손님', c:people[id].c, h:people[id].h, f:people[id].f }));
let ldAt = 0, sayAt = 0;
function gameTick(t){
  if (!run){ return; }
  const g = gt(), cd = $('#cd');
  if (g < 0){ const n = Math.ceil(-g); cd.style.display = 'flex'; cd.textContent = Math.min(LEAD, n); if (n !== lastCount){ lastCount = n; snd.beep(false); } }
  else if (lastCount !== 'go'){ lastCount = 'go'; cd.style.display = 'none'; snd.beep(true); if (g < 3) snd.jingle(DUR - g); }
  $('#gt').textContent = Math.max(0, Math.ceil(Math.min(DUR, DUR - g))) + '초';
  if (t - ldAt > .4 && !ended){ ldAt = t; const b = rank(board(), Math.min(DUR, g)); $('#ld').innerHTML = b.slice(0, 3).map((p, k) => `<div>${k + 1}<i style="background:${COLORS[p.c].hex}"></i><span>${esc(p.name)}</span><b>${p.r}번</b></div>`).join(''); }
  if (g > DUR + 1.8 && !ended){ ended = true; finish(); }
}
function finish(){
  const b = rank(board(), DUR).slice(0, 3), w = $('#win'), say = b.length ? '피하기의 달인' : '다음 기회에 만나요'; $('#gh').style.display = 'none'; w.style.display = 'block'; snd.fanfare(); game3.podium(b, gl.time());
  w.innerHTML = `<h1 class="ab lt" style="left:50%;transform:translateX(-50%);top:30px;font-size:84px;white-space:nowrap;background:rgba(8,26,32,.9);border-radius:28px;padding:12px 54px 18px">${say}</h1>` + b.map((p, k) => `<div class="wn" style="left:${[960, 590, 1330][k]}px;bottom:26px"><b>${k + 1}등 ${esc(p.name)}</b><span>${p.r}번 맞고 ${p.s}번 맞힘</span></div>`).join('');
}
function onScore(id, s){
  if (!s || !run || s.t0 !== run.t0) return; const old = scores[id] || { n:0, d:0, r:0 }; scores[id] = s; const t = gl.time();
  if (key() !== 'game' || gt() < 0 || gt() > DUR + 1.5) return;
  if (s.n > old.n && s.to) game3.throwFrom(id, s.to, t);
  if (s.d > old.d) game3.dodge(id, t);
  if (s.r > old.r){ game3.hit(id, s.r, t); snd.pop(); }
  if (s.n > old.n && s.to && people[id] && people[s.to] && t - sayAt > 1.2){ sayAt = t; $('#gc').textContent = `${people[id].n}, ${people[s.to].n}에게 슝!`; }
}

// ---------- 넘기기 ----------
// 감정서 견본: 실제로 받는 종이와 같은 그림
let sample = false;
function drawGift(){ if (sample) return; sample = true; sheet({ name:'김메이', color:'green', want:'yellow', wantSay:'오늘은 호기심이 더 필요한 날일 수 있어요', b:210000, m:0, items:[2, 5, 12, 13], wish:'하루에 한 번은 크게 웃기' }).then(cv => $('#gs2').replaceChildren(cv)).catch(() => { sample = false; }); }
function push(){ if (HOST && ready) Store.set('state', { k: key().startsWith('c') && key().length === 2 ? 'color' : key(), i, s: breathAt ? 1 : 0, g: key() === 'game' ? run : null, top: (frozen || tally()).slice(0, 3).map(o => o.c), r: rid, at: Math.round(Store.now()) }); }
function show(){
  const k = key(), view = extra || /^c\d$/.test(k) ? 'color' : k;
  $$('.s').forEach(s => s.classList.toggle('on', s.dataset.k === view));
  if (k !== 'breath' && k !== 'game') snd.stop();
  if (k !== 'breath') { breathAt = 0; }
  drawTree();
  if (view === 'color') drawColor(+k[1] - 1);
  else if (k === 'cover' || k === 'end') gl.show('tree', { shift:.2 });
  else if (k === 'me') gl.show('orb', { shift:.2, z:36, down:.37 });
  else if (k === 'bank') { gl.show('pig'); drawBank(); }
  else if (k === 'balance') { gl.show('tower'); drawBank(); }
  else if (k === 'top') { gl.show('book'); drawBank(); }
  else if (k === 'science') gl.show('orb', { shift:-.27, z:24 });
  else if (k === 'wish') { gl.show('tree', { shift:.23, close:true }); drawWish(); }
  else if (k === 'check') gl.show('tree', { shift:.13, close:true });
  else if (k === 'gift') gl.show('orb', { shift:0, z:40, down:.4 });
  else if (k === 'result') { gl.show('tree', { shift:-.24 }); }
  else if (k === 'breath') { gl.show('breath'); $('#bt').innerHTML = '1분만<br>같이 숨 쉬기'; $('#bn').textContent = '폰은 내려놓고, 어깨에 힘을 빼세요'; }
  else if (k === 'game') { gl.show('game'); if (!run){ game3.stop(); $('#gr').style.display = 'block'; $('#gh').style.display = 'none'; $('#win').style.display = 'none'; $('#cd').style.display = 'none'; } }
  else gl.show(null);
  if (k === 'praise') drawPraise(); if (k === 'gift') drawGift();
}
function go(n){
  if (n < 0 || n >= SEQ.length) return; const from = key();
  extra = null; i = n; const k = key();
  if (from === 'game' && k !== 'game'){ run = null; ended = false; }
  if (k === 'result' || k === 'check') frozen = null;               // 순위는 설명을 시작할 때 고정
  if (/^c\d$/.test(k) && !frozen) frozen = tally();
  show(); push();
}
// 게임 중에는 한 번 누르면 안내, 4초 안에 한 번 더 누르면 넘어감. 어떤 장면에서도 막히지 않음
let armed = -9e9;
function hold(){
  if (key() !== 'game' || !run || ended || performance.now() - armed < 4000) return false;
  armed = performance.now(); flash('한 번 더 누르면 게임을 건너뜁니다', 4000); return true;
}
function next(){
  if (key() === 'breath' && !breathAt){ breathAt = performance.now(); snd.calm(3 + (IN + OUT) * CYC); return push(); }
  if (key() === 'game' && !run) return startGame();
  if (hold()) return;
  go(i + 1);
}
function prev(){ if (extra){ extra = null; return show(); } if (hold()) return; go(i - 1); }
addEventListener('keydown', async e => {
  snd.unlock(); if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (['ArrowRight','PageDown',' ','Enter','ArrowDown'].includes(e.key)){ e.preventDefault(); if (!e.repeat) next(); }
  else if (['ArrowLeft','PageUp','ArrowUp'].includes(e.key)){ e.preventDefault(); if (!e.repeat) prev(); }
  else if (e.code === 'KeyF') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  else if (e.code === 'KeyG' && key() === 'game' && ended){ run = null; ended = false; show(); push(); }      // 게임 한 번 더
  else if (e.code === 'KeyN' && key() === 'game') go(i + 1);                                                                  // 시간이 없을 때 게임 건너뛰기
  else if (e.code === 'KeyC' && HOST && saved){ resume(saved); push(); }                                                       // 하던 장면부터 이어서
  else if (e.code === 'KeyX' && HOST && key() === 'wish' && cards[0]){ Store.set('w/' + cards[0].id, null); }                 // 부적절한 소망 지우기
  else if (e.code === 'KeyR' && e.shiftKey && HOST && confirm('연습 기록을 모두 지우고 처음부터 시작할까요?')) await reset();
});
async function reset(){ await Store.clear(); people = {}; bank = {}; wish = {}; seen = new Set(); cards = []; scores = {}; run = null; ended = false; frozen = null; rid = 'r' + Date.now().toString(36); drawPeople(); drawBank(); drawWish(); go(0); }
stage.addEventListener('click', () => { snd.unlock(); next(); });
$('#gs').onclick = e => { e.stopPropagation(); snd.unlock(); startGame(); };

// ---------- 시작 ----------
gl.onFrame(t => { if (key() === 'breath') breathTick(t); if (key() === 'game') gameTick(t); if (key() === 'wish') wishTick(t); });
const tag = s => { const t = $('#tag'); t.textContent = s || ''; t.style.display = s ? 'block' : 'none'; };
const baseTag = DEMO ? '연습용 가상 참가자' : !HOST ? '보기 전용: 휴대폰은 따라오지 않습니다' : ROOM === 'mayfieldtest' ? '시험 방' : '';
tag(baseTag);
let flashId; const flash = (s, ms) => { clearTimeout(flashId); tag(s); flashId = setTimeout(() => tag(baseTag), ms); };
let lost, off = false; Store.onConn = ok => { clearTimeout(lost); if (!ok) lost = setTimeout(() => { off = true; tag('인터넷 연결을 확인해 주세요'); }, 4000); else if (off){ off = false; tag(baseTag); } };
let pending = false; const redraw = () => { if (pending) return; pending = true; setTimeout(() => { pending = false; drawPeople(); }, 250); };
drawPeople(); drawBank(); show();
Promise.all([document.fonts?.load('900 84px Pretendard', '통장'), document.fonts?.ready]).finally(() => { fontsOk = 1; game3.key = ''; drawPeople(); drawBank(); });
let saved = null;
function resume(s){ saved = null; i = Math.min(SEQ.length - 1, s.i); if (s.g && Store.now() - s.g.t0 < (DUR + 2) * 1000){ run = s.g; beginGame(); } if (/^c\d$/.test(key())) frozen = tally(); show(); }
Store.init().then(() => {
  let first = true;
  Store.on('state', s => {
    if (!first) return; first = false; ready = true; rid = s?.r || 'r' + Date.now().toString(36);
    // 새로 열면 항상 표지부터. 강의 중 새로고침(10분 안)만 하던 장면으로 돌아감
    const again = !DEMO && performance.getEntriesByType('navigation')[0]?.type === 'reload', recent = s && s.at && Store.now() - s.at < 6e5;
    if (HOST && s && s.i > 0 && i === 0){
      if (again && recent) resume(s);
      else { saved = s; flash('하던 장면부터 이어 가려면 C', 8000); if (recent) return; }   // 다른 창에서 강의 중일 수 있으니 첫 조작 전에는 폰을 바꾸지 않음
    }
    push();
  });
  Store.on('p', v => { people = v || {}; redraw(); if (/^c\d$/.test(key()) && frozen && frozen.every(o => !o.n)){ frozen = tally(); show(); } });
  Store.on('b', v => { bank = v || {}; drawBank(); });
  Store.on('w', v => { wish = v || {}; drawWish(); drawTree(); });
  Store.on('r', v => { if (v && v !== roster){ roster = v; if (run && !ended && v.t0 === run.t0 && !Object.keys(tm).length){ tm = tmap(); game3.start(tm); } } });
  Store.onChild('g', onScore);
  if (DEMO) bots();
}).catch(() => tag('실시간 연결에 실패했습니다. 인터넷 확인 후 새로고침해 주세요'));

// ---------- 연습용 가상 참가자 ----------
function bots(){
  const pool = ['blue','blue','blue','blue','green','green','green','orange','orange','pink','pink','red','red','yellow','magenta','navy','purple'];
  const all = [...Array(70)].map((_, k) => ({ id:'bot' + k, n:WORDS[k % 18][0] + (Math.floor(k / 18) + 1), c:pool[Math.floor(Math.random() * pool.length)], s:0, k:0 }));
  const fill = (from, put) => { let n = 0; return () => { if (i < SEQ.indexOf(from) || n > 69) return; do put(all[n++]); while (i > SEQ.indexOf(from) && n < 70); }; };
  const jobs = [fill('bank', b => { let m = 0, s = OPEN; BANK.forEach((q, k) => { if (Math.random() < [.62,.4,.6,.3,.5,.7,.45,.5,.66,.4,.2,.5,.4,.6,.35,.3,.7,.25,.3,.55][k]){ m |= 1 << k; s += q[1]; } }); Store.set('b/' + b.id, { b:s, m }); }),
    fill('check', b => Store.set('p/' + b.id, { n:b.n, c:b.c })), fill('wish', b => Store.set('w/' + b.id, { t:WISHES[Math.floor(Math.random() * 5)], c:b.c, s:Math.floor(Math.random() * 5) }))];
  setInterval(() => jobs.forEach(f => f()), 220);
  setInterval(() => { if (key() === 'game' && !run){ const b = all[Math.floor(Math.random() * 70)]; b.h = Math.floor(Math.random() * 3); Store.set('p/' + b.id, { n:b.n, c:b.c, h:b.h, f:b.k % 4 }); } }, 1500);
  setInterval(() => {
    const g = gt(); if (key() !== 'game' || !run || g < 0 || g > DUR - .5) return;
    const put = b => Store.set('g/' + b.id, { t0:run.t0, n:b.n2, s:b.s, r:b.r, d:b.d, l:Math.max(0, gt()), ...(b.to ? { to:b.to } : {}) }), init = b => { if (b.t0 !== run.t0) Object.assign(b, { t0:run.t0, n2:0, s:0, r:0, d:0, to:null, luck:.25 + Math.random() * .6 }); };
    for (let q = 0; q < 3; q++){
      const b = all[Math.floor(Math.random() * 70)], foe = all.filter(o => tm[o.id] !== tm[b.id]), o = foe[Math.floor(Math.random() * foe.length)]; if (!o) continue; init(b); init(o); b.n2++; b.to = o.id; put(b);
      const run0 = run, safe = Math.random() < o.luck; setTimeout(() => { if (run !== run0) return; if (safe) o.d++; else { o.r++; b.s++; } o.to = null; put(o); }, FLY * 1000 - (safe ? 350 : 0));
    }
  }, 90);
}
