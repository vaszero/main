// 강사 화면. 조작 주소는 index.html?go=1217 (go가 없으면 보기 전용이라 폰에 영향을 주지 않음)
import { ORDER, COLORS, DEEP, SEQ, at, BANK, spentOf, WANT } from './content.js?v=d1217z';
import { Store, DEMO } from './store.js?v=d1217z';
import { createStage } from './world.js?v=d1217z';
import * as snd from './sound.js?v=d1217z';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const HOST = DEMO || new URLSearchParams(location.search).get('go') === '1217';
const STEPS = { many:2, mask:3, spent:2, dark:3, house:2, cushion:2, kid:3, voice:2, praise:2, tree:3 };       // 한 장 안에서 [다음]을 누르는 횟수
ORDER.forEach(c => { STEPS['x_' + c] = 3; });
const stage = $('#stage');
function fit(){ const k = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `scale(${k}) translate(-50%,-50%)`; }
addEventListener('resize', fit); fit();
const gl = createStage($('#gl')), { hall, facade:hotel, garden } = gl.S, tree = hall.tree, H = (at, o) => gl.show('hall', { at, ...o });
document.fonts.load('700 100px "Noto Serif KR"', '괜찮습니다감정통장').finally(() => hall.letters()); setTimeout(() => hall.letters(), 5000);      // 카드와 통장의 글씨
let i = 0, step = 0, people = {}, bank = {}, wish = {}, hid = {}, breathAt = 0, rid = null, ready = false, saved = null, fin = false, kidDone = false;
const key = () => SEQ[i], last = k => (STEPS[k] || 1) - 1;

// ---------- 집계 ----------
const done = () => Object.entries(people).filter(([, p]) => p && COLORS[p.c]).map(([id, p]) => ({ id, c:p.c }));
function tally(){ const n = {}; ORDER.forEach(c => { n[c] = 0; }); done().forEach(p => n[p.c]++); return ORDER.map(c => ({ c, n:n[c] })).sort((a, b) => b.n - a.n); }
function drawPeople(){
  const d = done(); hotel.people(d); $('#cn1').textContent = d.length;
  if (!growing) house(d);
}
// 색 막대: 한 명 답할 때마다 막대가 늘어남. 줄 순서(l)는 자라는 동안 고정
let growing = null;
function graph(box, d, W, l){
  if (!box.firstChild) box.innerHTML = ORDER.map((c, k) => `<div data-c="${c}" style="--r:${k}"><span>${COLORS[c].ko}</span><p><i style="background:${COLORS[c].glow};width:6px"></i><b>0</b></p></div>`).join('');
  const n = {}; ORDER.forEach(c => { n[c] = 0; }); d.forEach(p => n[p.c]++); const max = Math.max(10, ...Object.values(n));
  l.forEach((c, r) => { const e = box.querySelector(`[data-c=${c}]`), b = e.querySelector('b'); e.style.setProperty('--r', r); e.querySelector('i').style.width = Math.max(6, n[c] / max * W) + 'px'; if (+b.textContent !== n[c]){ if (n[c] > +b.textContent){ e.classList.remove('up'); void e.offsetWidth; e.classList.add('up'); } b.textContent = n[c]; } });
}
function house(d){ $('#rt').textContent = d.length ? `우리 ${d.length}명의 색` : '우리의 색'; graph($('#rk'), d, 420, tally().map(o => o.c)); }
function grow(){      // 모두의 색 장: 0명부터 다시 차오르고, 그 뒤로는 들어오는 대로 늘어남
  clearInterval(growing); house([]); const t0 = performance.now(); growing = setInterval(() => { const d = done(), u = Math.min(1, Math.max(0, (performance.now() - t0 - 700) / 4500)); house(d.slice(0, Math.round(d.length * u))); if (u === 1){ clearInterval(growing); growing = null; } }, 90);
}
const masks = () => Object.values(bank).filter(m => Number.isInteger(m) && m > 0);
const avg = () => { const a = masks(); return a.length ? Math.round(a.reduce((s, m) => s + spentOf(m), 0) / a.length) : null; };
function drawBank(){ const n = masks().length; $('#bn1').textContent = n; hall.count(n, gl.time()); }
let burnId = null;
function drawSpent(burn){
  clearTimeout(burnId); burnId = null; const p = step ? 2 : burn ? 1 : 0; if (!p) burnId = setTimeout(() => drawSpent(true), 2600);      // 질문이 뜬 뒤 저절로, [다음]을 누르면 바로
  const a = avg(), m = masks(), box = $('#sp'); if (p === 1) box.animate([{ opacity:0 }, { opacity:1 }], { duration:900, easing:'ease-out' }); H('candle', p === 0 ? { from:1, level:1 } : p === 1 ? { from:1, level:1 - (a ?? 60) / 100 } : { level:1 - (a ?? 60) / 100 });
  if (p === 0) box.innerHTML = '<h1 style="font-size:146px;margin-top:130px">우리 마음,<br>얼마나<br><span class="g">남았을까요?</span></h1>';
  else if (p === 1) box.innerHTML = a == null ? '<h1 style="font-size:146px;margin-top:130px">반도 안 남은 분,<br><span class="g">손 들어 볼까요?</span></h1>' : `<div class="st" style="display:block;padding-top:70px"><p style="font-size:62px;font-weight:700">우리 ${m.length}명의 감정 소진</p><h1 style="font-size:340px;line-height:1.15"><span class="g" id="pc">0</span>%</h1><p style="font-size:60px;font-weight:700;margin-top:10px">${a > 50 ? '채운 마음보다 쓴 마음이 큽니다' : '그래도 채운 마음이 남았습니다'}</p></div>`;
  else {
    const n = BANK.map((b, k) => ({ t:b[0], v:b[1], n:m.filter(x => x >> k & 1).length })).sort((x, y) => y.n - x.n), out = n.filter(b => b.v < 0).slice(0, 3), inn = n.find(b => b.v > 0), row = (b, c) => `<div class="row ${c}">${m.length ? `<b>${b.n}명</b>` : ''}<span>${b.t}</span></div>`;
    box.innerHTML = `<div class="st" style="display:block"><h2 style="font-size:84px">마음이 많이 나간 순간</h2>${out.map(b => row(b, '')).join('')}</div><div class="st" style="display:block;margin-top:54px"><h2 style="font-size:84px;color:#bfe6cf">마음이 채워진 순간</h2>${row(inn, 'in')}</div>`;
  }
  if (p === 1 && a != null){ const e = $('#pc'), t0 = performance.now(); (function f(){ if (!e.isConnected) return; const u = Math.min(1, Math.max(0, (performance.now() - t0 - 900) / 2200)); e.textContent = Math.round(a * (1 - (1 - u) ** 3)); if (u < 1) requestAnimationFrame(f); })(); }
}

// ---------- 색 아홉 가지: 밝은 면 → 그늘 → 쉬게 하는 색 ----------
function drawColor(k){
  const id = k.slice(2), c = COLORS[id], h = COLORS[c.heal], ink = DEEP[id], n = done().filter(p => p.c === id).length, R = 'display:block;left:900px;right:60px;'; H('lamp', { c:id, m:step });
  $('#cc').innerHTML = step === 0 ? `<div class="ab st" style="${R}top:80px"><h1 style="font-size:180px;line-height:1.2;color:${ink}">${c.ko}${n ? `<span style="font:700 56px Pretendard;color:#223b38;margin-left:34px;letter-spacing:0">우리 중 ${n}명</span>` : ''}</h1><h2 style="font-size:78px;margin-top:22px">${c.light}</h2><div style="margin-top:16px">${c.lt.map(s => `<p class="li">${s}</p>`).join('')}</div><p class="d" style="font-size:64px;margin-top:60px">${c.talk}</p></div>`
    : step === 1 ? `<div class="ab st" style="${R}top:190px"><h2 style="font-size:112px">${c.ko}도 지치면</h2><div style="margin-top:20px">${c.sd.map(s => `<p class="li">${s}</p>`).join('')}</div><p class="d" style="font-size:80px;margin-top:84px;color:${ink}">${c.tired}</p></div>`
    : `<div class="ab st" style="${R}left:1010px;top:130px"><p style="font-size:58px;font-weight:700">${c.ko}의 힐링 컬러</p><h1 style="font-size:200px;line-height:1.15;color:${DEEP[c.heal]}">${h.ko}</h1><h2 style="font-size:74px;margin-top:16px">${c.hl}</h2><div style="margin-top:30px">${c.act.map(s => `<p class="li" style="font-size:60px">${s}</p>`).join('')}</div></div>`;
}

// ---------- 어린 시절의 칭찬 ----------
function drawKid(){
  if (step || kidDone) { kidDone = kidDone && step > 0; if (step) return; }
  kidDone = true; const W = ['잘 먹네!', '걸었다!', '웃었다!', '아이고 예뻐', '최고!', '잘한다!', '대단해!', '씩씩하네!'], P = [[110, 90], [480, 190], [840, 70], [1180, 150], [130, 830], [500, 930], [760, 800], [1010, 910]];
  $('#baby').innerHTML = W.map((w, k) => `<b style="left:${P[k][0]}px;top:${P[k][1]}px;font-size:${52 + k % 3 * 6}px;rotate:${(k * 7 % 5 - 2) * 1.6}deg;animation-delay:${.5 + k * .22}s">${w}</b>`).join('');
}

// ---------- 호흡: 유리구슬이 숨을 쉼 ----------
const IN = 4, OUT = 6, CYC = 6;
function breathTick(t){
  if (!breathAt){ garden.breath(.5 + Math.sin(t * .9) * .15); return; }
  const a = (performance.now() - breathAt) / 1000, B = $('#bt'), N = $('#bn');
  if (a < 3){ B.textContent = '준비'; N.textContent = ''; garden.breath(.15); return; }
  const b = a - 3, k = Math.floor(b / (IN + OUT)), u = b % (IN + OUT);
  if (k >= CYC){ B.textContent = '잘하셨어요'; N.textContent = '어깨가 조금 내려갔나요?'; garden.breath(1); return; }
  const inn = u < IN, p = inn ? u / IN : 1 - (u - IN) / OUT; garden.breath(.08 + .92 * (.5 - Math.cos(p * Math.PI) / 2)); B.textContent = inn ? '들이쉬고' : '천천히 내쉬고'; N.textContent = `${k + 1} / ${CYC}`;
}

// ---------- 2027년의 나: 트리 ----------
const clean = w => w && COLORS[w.c] && typeof w.t === 'string' && w.t.trim() ? { c:w.c, t:w.t.trim().slice(0, 16) } : null, hung = new Map(); let firstWish = true;
function drawWish(){
  const now = Object.entries(wish).map(([id, w]) => [id, clean(w)]).filter(([id, w]) => w && !hid[id]), keep = new Set(now.map(x => x[0]));
  [...hung.keys()].forEach(id => { if (!keep.has(id)){ tree.remove(id); hung.delete(id); } });
  const fresh = []; now.forEach(([id, w]) => { const sig = w.c + w.t; if (hung.get(id) === sig) return; if (hung.has(id)) tree.remove(id); hung.set(id, sig); fresh.push({ id, ...w }); });
  tree.size(Math.max(done().length, hung.size) + 1);
  if (firstWish || key() !== 'tree') tree.place(fresh); else fresh.forEach(o => tree.send(o));      // 새로고침했을 때는 이미 걸린 채로 시작
  firstWish = false; $('#wn').textContent = hung.size;
}
tree.onHang(f => { if (key() === 'tree') snd.chime(ORDER.indexOf(f.c)); });
function light(){ if (fin) return; fin = true; tree.finale(true); snd.glow(); }
let fullAt = 0; setInterval(() => { if (key() !== 'tree' || fin || step > 1){ fullAt = 0; return; } const d = done().length, w = Object.values(wish).filter(clean).length; if (d < 3 || w < d){ fullAt = 0; return; } fullAt ||= performance.now(); if (tree.idle() || performance.now() - fullAt > 9000) { step = 2; show(); push(); } }, 700);      // 마지막 사람까지 쓰면 저절로 반짝임

// ---------- 넘기기 ----------
function push(){ if (HOST && ready) Store.set('state', { k:key(), i, s:step, r:rid, at:Math.round(Store.now()) }); }
let drainId;
function show(){
  bar();
  const k = key(), view = k.startsWith('x_') ? 'color' : k; clearTimeout(drainId); clearTimeout(burnId); burnId = null;
  $$('.s').forEach(s => { s.classList.toggle('on', s.dataset.k === view); s.dataset.s = step; }); stage.style.background = $('.s.on').classList.contains('dk') ? 'linear-gradient(#35574f,#223b38)' : 'linear-gradient(#faf6ee,#e9e1d3)';
  if (k !== 'breath'){ snd.stop(); breathAt = 0; } if (k !== 'tree' && k !== 'end') fin = false; if (k !== 'kid') kidDone = false;
  if (k !== 'tree' && k !== 'end') tree.finale(false);
  snd.carol(k === 'tree' ? (step === 2 ? 'bright' : 'soft') : k === 'end' ? (step ? 'soft' : 'bright') : null);      // 캐롤: 쓰는 동안 잔잔하게, 켜지면 밝게
  if (k === 'house' && step === 1) grow(); else { clearInterval(growing); growing = null; }
  if (view === 'color') drawColor(k);
  else if (k === 'ask') H('bell');
  else if (k === 'many') H('rain');
  else if (k === 'mask'){ H('mask', { turn:step === 2 ? 1 : 0 }); if (step === 2) snd.drop(); }
  else if (k === 'bank'){ H('bank'); drawBank(); }
  else if (k === 'spent') drawSpent();
  else if (k === 'dark'){ const d = { mode:'drain', keep:1 - (avg() ?? 60) / 100, dusk:.95, y:7.2, d:37 }; if (step === 0){ gl.show('facade', { mode:'all', dusk:.55, y:7.2, d:37 }); drainId = setTimeout(() => { gl.show('facade', d); snd.drop(); }, 1900); } else if (step === 1){ gl.show('facade', { ...d, mode:'all', slow:2.6 }); snd.glow(); } else gl.show('facade', { ...d, mode:'random' }); }      // 꺼졌던 창문이 하나씩 다시 켜짐
  else if (k === 'check') gl.show('facade', { mode:'live', shift:.2, d:46, dusk:.85, y:8.8 });
  else if (k === 'house') gl.show('facade', step ? { mode:'people', d:40, shift:-.22, dusk:.85, y:7.4 } : { mode:'people', dusk:.85, y:8.8, d:46 });
  else if (k === 'hue') H('away');
  else if (k === 'cushion') H('chair');
  else if (k === 'breath'){ gl.show('garden'); $('#bt').textContent = '1분만, 같이 숨 쉬기'; $('#bn').textContent = '폰은 내려놓고, 어깨에 힘을 빼세요'; }
  else if (k === 'kid'){ H('jar', { stars:[130, 0, 14][step] }); drawKid(); }
  else if (k === 'voice') { H('mirror', { waves:step === 1 }); if (step === 1) snd.chime(4); }
  else if (k === 'praise') H('mirror', { waves:true });
  else if (k === 'tree'){ if (step < 2) fin = false; tree.size(done().length + 1); H(step ? 'treec' : 'tree', { fin:step === 2 }); if (step === 2) light(); }
  else if (k === 'end'){ H('end', { fin:true }); fin = true; }
  else H('cover');
}
function go(n, s = 0){ if (n < 0 || n >= SEQ.length) return; i = n; step = s; show(); push(); }
function next(){      // 어떤 장면에서도 막히지 않음
  const k = key(); if (k === 'breath' && !breathAt){ breathAt = performance.now(); snd.calm(3 + (IN + OUT) * CYC); return; }
  if (k === 'spent' && burnId) return drawSpent(true);
  if (step < last(k)){ step++; show(); return push(); } go(i + 1);
}
function prev(){ if (step > 0){ step--; show(); return push(); } if (i) go(i - 1, last(SEQ[i - 1])); }
addEventListener('keydown', async e => {
  snd.unlock(); if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (['ArrowRight','PageDown',' ','Enter','ArrowDown'].includes(e.key)){ e.preventDefault(); if (!e.repeat) next(); }
  else if (['ArrowLeft','PageUp','ArrowUp'].includes(e.key)){ e.preventDefault(); if (!e.repeat) prev(); }
  else if (e.key === 'F5'){ e.preventDefault(); if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); }      // 포인터의 쇼 시작 버튼: 새로고침 대신 전체 화면(새로고침은 Ctrl+R)
  else if (e.code === 'KeyF') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  else if (e.code === 'KeyN') go(i + 1);                                                                       // 지금 장면 전체 건너뛰기
  else if (e.code === 'KeyT') go(at('tree'));                                                                  // 시간이 모자랄 때 바로 트리로
  else if (e.code === 'KeyE') go(SEQ.length - 1);                                                              // 바로 마무리로
  else if (e.code === 'KeyM') flash(snd.toggle() ? '캐롤 끔' : '캐롤 켬', 1500);
  else if (e.code === 'KeyX' && HOST && hung.size){ const id = [...hung.keys()].pop(); hid[id] = 1; Store.set('hide/' + id, 1); drawWish(); flash('마지막 글을 내렸습니다', 2500); }      // 띄우기 곤란한 글
  else if (e.code === 'KeyC' && HOST && saved){ resume(saved); push(); }                                       // 하던 장면부터 이어서
  else if (e.code === 'KeyR' && e.shiftKey && HOST && confirm('처음부터 새로 시작할까요?')) reset();
});
function run(r){ rid = r || 'r' + Date.now().toString(36); firstWish = true; fin = false; Store.setRun(rid); }      // 회차 바꾸기. 새 회차는 0명부터, 전 기록은 그대로 남음
function reset(){ run(); go(0); }
stage.addEventListener('click', () => { if ($('#pn').className) return panel(); snd.unlock(); next(); });      // 목록이 열려 있으면 닫기만
// ---------- 아래 막대: 커서를 화면 아래에 대면 나오고, 떼면 사라짐 ----------
const NAME = { cover:'표지', me:'강사 소개', ask:'몇 번 하셨어요?', many:'괜찮습니다', mask:'웃는 가면', bank:'감정 통장 QR', spent:'감정 소진', dark:'회복탄력성', check:'색 찾기 QR', house:'우리 호텔의 색', hue:'색채심리학', cushion:'쿠션 언어', breath:'1분 호흡', kid:'어릴 땐 칭찬', voice:'바로 나!', praise:'셀프 칭찬', tree:'2027 소원 QR', end:'마무리' }, nameOf = k => NAME[k] || COLORS[k.slice(2)].ko;
const PAGES = SEQ.flatMap((k, n) => [...Array(last(k) + 1)].map((_, q) => [n, q])), B = document.body.classList, panel = c => { const p = $('#pn'), open = c && !p.classList.contains(c); p.className = open ? c : ''; if (!open) return; p.innerHTML = c === 'all' ? '<div class="g4">' + SEQ.map((k, n) => `<button type="button" tabindex="-1" data-n="${n}"${n === i ? ' class="now"' : ''}>${nameOf(k)}</button>`).join('') + '</div>' : '<dl><dt>다음 장</dt><dd>포인터 [다음], → 키, 화면 클릭</dd><dt>이전 장</dt><dd>포인터 [이전], ← 키</dd><dt>N</dt><dd>지금 장면 건너뛰기</dd><dt>T</dt><dd>바로 트리로</dd><dt>E</dt><dd>바로 마무리로</dd><dt>C</dt><dd>창을 다시 열었을 때 하던 강의 이어 가기</dd><dt>M</dt><dd>캐롤 끄고 켜기</dd><dt>X</dt><dd>방금 올라온 소원 글 내리기</dd></dl>'; };
function bar(){ const n = PAGES.findIndex(p => p[0] === i && p[1] === step); $('#pg').textContent = `${n + 1} / ${PAGES.length}`; $('#pt').textContent = nameOf(key()); $('#pb b').style.width = (n + 1) / PAGES.length * 100 + '%'; }
let still, mx, my; const hideBar = () => { B.remove('bar', 'mv'); panel(); };
addEventListener('mousemove', e => {
  const moved = mx !== undefined && (e.screenX !== mx || e.screenY !== my); mx = e.screenX; my = e.screenY; if (!moved) return;
  const r = stage.getBoundingClientRect(), y = (e.clientY - r.top) / r.height, low = y > (B.contains('bar') ? .9 : .88); B.add('mv'); clearTimeout(still);
  if (low || e.target.closest('#pn')) B.add('bar'); else if (!$('#pn').className) B.remove('bar');
  if (!B.contains('bar')) still = setTimeout(() => B.remove('mv'), 2500);
});
document.documentElement.addEventListener('mouseleave', () => { if (!$('#pn').className) hideBar(); }); addEventListener('keydown', hideBar);      // 포인터나 키보드로 넘기면 바로 숨음
$('#nav').addEventListener('mousedown', e => e.preventDefault()); $('#pn').addEventListener('mousedown', e => e.preventDefault());      // 포커스를 잡지 않아 누른 뒤에도 포인터가 그대로 먹음
$('#nav').addEventListener('click', e => {
  e.stopPropagation(); snd.unlock(); const q = e.target.closest('button,#pb')?.id; if (!q) return;
  if (q === 'al') return panel('all'); if (q === 'hp') return panel('help'); panel();
  if (q === 'bk') prev(); else if (q === 'fw') next(); else if (q === 'fs') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
  else { const r = $('#pb').getBoundingClientRect(), p = PAGES[Math.max(0, Math.min(PAGES.length - 1, Math.floor((e.clientX - r.left) / r.width * PAGES.length)))]; go(...p); }
});
$('#pn').addEventListener('click', e => { e.stopPropagation(); const q = e.target.closest('button'); if (q){ panel(); go(+q.dataset.n); } });
bar();

// ---------- 시작 ----------
gl.onLost(bad => { if (!bad) show(); });
gl.onFrame(t => { if (key() === 'breath') breathTick(t); });
const tag = s => { const t = $('#tag'); t.textContent = s || ''; t.style.display = s ? 'block' : 'none'; };
const baseTag = DEMO ? '연습용 가상 참가자' : !HOST ? '보기 전용: 휴대폰은 따라오지 않습니다' : Store.test ? '시험 방' : '';
tag(baseTag); let flashId; const flash = (s, ms) => { clearTimeout(flashId); tag(s); flashId = setTimeout(() => tag(baseTag), ms); };
let lost, off = false; Store.onConn = ok => { clearTimeout(lost); if (!ok) lost = setTimeout(() => { off = true; tag('인터넷 연결을 확인해 주세요'); }, 4000); else if (off){ off = false; tag(baseTag); } };
const later = f => { let p = false; return () => { if (p) return; p = true; setTimeout(() => { p = false; f(); }, 250); }; }, rPeople = later(drawPeople), rBank = later(drawBank), rWish = later(drawWish);
if (DEMO) window.gl3 = gl;
if (DEMO || Store.test){ $$('.qr img').forEach(m => { m.src = m.src.replace('.svg', '_demo.svg'); }); }      // 연습용 QR은 시험 방으로
setTimeout(() => { if (key() === 'cover') gl.warm(); }, 2500);      // 첫 전환이 끊기지 않게 미리 준비
drawPeople(); show();
window.up = 1; try { sessionStorage.removeItem('mgr'); } catch { /* 저장 불가 브라우저 */ }      // 무사히 켜짐
function resume(s){ saved = null; run(s.r); i = Math.max(0, SEQ.indexOf(s.k)); step = Math.min(last(key()), s.s | 0); show(); }
Store.init().then(() => {
  let first = true;
  Store.on('state', s => {
    if (!first){ if (!HOST) Store.setRun(s?.r); return !HOST; } first = false; ready = true;
    // 주소를 열면 언제나 표지에서 새 회차로 시작. 강의 중 새로고침(10분 안)만 하던 장면과 답을 그대로 이어감
    const again = !DEMO && performance.getEntriesByType('navigation')[0]?.type === 'reload', recent = s && s.r && s.at && Store.now() - s.at < 6e5;
    if (!HOST){ if (s?.r) Store.setRun(s.r); return; }
    if (again && recent && s.i > 0 && i === 0) resume(s); else { run(); if (!DEMO && recent && s.i > 0){ saved = s; flash('하던 강의를 이어 가려면 C', 8000); return false; } }      // 첫 조작 전에는 폰을 바꾸지 않음
    push(); return false;      // 강사 화면은 장면을 보내기만 하므로 처음 한 번만 읽음
  });
  Store.on('p', v => { people = v || {}; rPeople(); });
  Store.on('b', v => { bank = v || {}; rBank(); });
  Store.on('hide', v => { hid = v || {}; rWish(); });
  Store.on('w', v => { wish = v || {}; rWish(); }); if (DEMO) bots();
}).catch(() => tag('실시간 연결에 실패했습니다. 인터넷 확인 후 새로고침해 주세요'));

// ---------- 연습용 가상 참가자 ----------
function bots(){
  const pool = ['blue','blue','blue','blue','green','green','green','orange','orange','pink','pink','red','red','red','yellow','yellow','magenta','purple','navy'], pick = a => a[Math.floor(Math.random() * a.length)], all = [...Array(70)].map((_, k) => ({ id:'bot' + k, c:pick(pool) })), n = { b:0, p:0, w:0 };
  const put = { b:o => { let m = 0; BANK.forEach((b, k) => { if (Math.random() < (b[1] < 0 ? .56 : .42)) m |= 1 << k; }); Store.set('b/' + o.id, m || 4); }, p:o => Store.set('p/' + o.id, { c:o.c }), w:o => Store.set('w/' + o.id, { c:o.c, t:pick(WANT[o.c]) }) };
  const fill = (q, from, ms) => setInterval(() => { if (i < from || n[q] > 69) return; do put[q](all[n[q]++]); while (i > from && n[q] < 70); }, ms);
  fill('b', at('bank'), 130); fill('p', at('check'), 130); fill('w', at('tree'), 420);
}
