// 폰 화면. 강사 화면이 넘어가면 따라 바뀝니다. 감정 통장 → 색 찾기 → 2027년의 나 → 결과지
import { ORDER, COLORS, DEEP, WORDS, SEQ, at, BANK, WANT, PRAISE, spentOf, sums, spentSay, diagnose, pairSay } from './content.js?v=d1217z';
import { Store, ROOM } from './store.js?v=d1217z';
import { sheets, toPDF } from './sheet.js?v=d1217z';

const $ = s => document.querySelector(s), app = $('#app'), KEY = 'mglow_' + ROOM;
let me = {}; try { me = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* 저장 불가 브라우저 */ }
if (!me.id) me = { id:'u' + Math.random().toString(36).slice(2, 10) };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch { /* 저장 불가 브라우저 */ } };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const words18 = WORDS.map(w => [Math.random(), w]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
// QR마다 열리는 화면이 정해져 있음(b 통장, c 색 찾기, t 트리, e 결과지). 막 찍었을 때는 무조건 그 활동을 열고, 강사가 다음으로 넘기면 그때부터 강사 화면을 따름
let FLOOR = { b:'bank', c:'check', t:'tree', e:'end' }[new URLSearchParams(location.search).get('p') || new URLSearchParams(location.search).get('q')]; let tabRun = history.state?.r;
const first = { pin:!!FLOOR && !history.state?.seen, sig:null }, now = s => { if (s && first.pin){ const g = s.k + s.s; if (first.sig === null) first.sig = g; else if (first.sig !== g) first.pin = false; } if (first.pin) return { ...(s || {}), k:FLOOR, s:0 }; const v = s && SEQ.includes(s.k) ? s : { k:'cover', s:0 }; return FLOOR && at(v.k) < at(FLOOR) ? { ...v, k:FLOOR, s:0 } : v; };
try { history.replaceState({ seen:1 }, ''); } catch { /* 새로고침 구분만 못 함 */ }      // 새로고침하면 고정하지 않고 강사 화면을 따름
let st = now(null), shown = '', redo = '';
const send = { b:() => Store.set('b/' + me.id, me.m), p:() => Store.set('p/' + me.id, { c:me.color }), w:() => Store.set('w/' + me.id, me.w) };
const bar = (n, t) => `<div class="bar">${[...Array(t)].map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`;
const put = h => { scrollTo(0, 0); app.innerHTML = h; };
save();

function join(){
  put((me.color ? `<h1>내 색을<br>찾았습니다</h1><p class="p">이름을 쓰면 결과가 열립니다.</p>` : `<h1>올 한 해,<br>참 애쓰셨습니다</h1><p class="p">오늘은 내 마음을 들여다보는 30분입니다.</p>`) + `<input type="text" id="nm" maxlength="8" placeholder="이름 또는 별명" aria-label="이름 또는 별명" autocomplete="off"><button class="big" id="go" disabled>${me.color ? '결과 보기' : '시작하기'}</button><p class="note">이름은 내 폰의 결과지에만 들어갑니다. 큰 화면에는 나오지 않습니다.</p>`);
  const n = $('#nm'), g = $('#go'); n.oninput = () => { g.disabled = !n.value.trim(); };
  g.onclick = () => { me.name = n.value.trim().slice(0, 8); save(); render(); };
}
const hold = () => put(`<h1>${esc(me.name)} 님,<br>반갑습니다</h1><p class="p">큰 화면을 봐 주세요.<br>차례가 되면 이 화면이 저절로 바뀝니다.</p>`);

// ---------- 감정 통장 ----------
const pageOf = p => BANK.map((_, i) => i).filter(i => i < 7 ? !p : p);
let pick = new Set();
function bankPick(p){
  put(bar(p + 1, 2) + `<h1>올해 나에게<br>있었던 일을 모두 고르세요</h1><div class="ls">${pageOf(p).map(i => `<button data-i="${i}" class="${pick.has(i) ? 'on' : ''}" aria-pressed="${pick.has(i)}">${BANK[i][0]}</button>`).join('')}</div><button class="big" id="nx"></button>`);
  const nx = $('#nx'), lab = () => { nx.textContent = p ? '통장 정리하기' : '다음'; nx.disabled = !!p && !pick.size; }; lab();
  app.querySelectorAll('.ls button').forEach(b => { b.onclick = () => { const i = +b.dataset.i, on = !pick.has(i); on ? pick.add(i) : pick.delete(i); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); lab(); }; });
  nx.onclick = () => { if (!p) return bankPick(1); me.m = [...pick].reduce((m, i) => m | 1 << i, 0); redo = ''; save(); send.b(); shown = ''; render(); };
}
function bankDone(){
  const s = spentOf(me.m), l = 100 - s, { p, n } = sums(me.m);
  put(`<div class="room"><small>${esc(me.name)} 님의 감정 통장</small><div class="cdl"><u></u><i style="height:${Math.max(10, l * 1.3)}px"></i></div><small>올해 쓴 마음</small><b style="color:#8f6427">${s}%</b></div><div class="box"><p>채운 마음 ${p}만 원<br>쓴 마음 ${n}만 원</p></div><div class="box">${spentSay(s)}</div><button class="ghost" id="re">다시 고르기</button>`);
  $('#re').onclick = () => { redo = 'bank'; bankPick(0); };
}

// ---------- 나의 색 찾기 ----------
function swatches(n, title, cb){
  put(bar(n, 3) + `<h1>${title}</h1><div class="sw">${ORDER.map(c => `<button data-c="${c}" aria-label="${COLORS[c].ko}" style="background:${COLORS[c].hex}"></button>`).join('')}</div>`);
  let hit = false; app.querySelectorAll('.sw button').forEach(b => { b.onclick = () => { if (hit) return; hit = true; b.classList.add('on'); setTimeout(() => cb(b.dataset.c), 220); }; });
}
function check(){
  swatches(1, '평소에<br>좋아하는 색은?', fav => {
    put(bar(2, 3) + `<h1>나를 설명하는 단어<br>3개를 골라 주세요</h1><div class="wd">${words18.map((w, i) => `<button data-i="${i}">${w[0]}</button>`).join('')}</div><button class="big" id="nx" disabled>0 / 3</button>`);
    const got = [], go = $('#nx');
    app.querySelectorAll('.wd button').forEach(b => { b.onclick = () => { const i = +b.dataset.i, k = got.indexOf(i); if (k >= 0) got.splice(k, 1); else if (got.length < 3) got.push(i); else return; b.classList.toggle('on', k < 0); go.disabled = got.length !== 3; go.textContent = got.length === 3 ? '다음' : `${got.length} / 3`; }; });
    go.onclick = () => swatches(3, '지금 이 순간<br>끌리는 색은?', now => { me.fav = fav; me.words = got.map(i => words18[i][0]); me.now = now; me.color = diagnose(fav, got.map(i => words18[i][1])); redo = ''; save(); send.p(); shown = ''; render(); });
  });
}
const deep = c => DEEP[ORDER.find(k => COLORS[k] === c)];
const room = (c, s, t) => `<div class="room"><div class="win" style="background:${c.glow};box-shadow:0 0 70px ${c.glow}"></div><small>${s}</small><b style="color:${deep(c)}">${c.ko}</b><span>${t}</span></div>`;
const colorBox = c => `<div class="box"><small>밝은 면</small>${c.lt.join('<br>')}</div><div class="box"><small>지치면 나오는 그늘</small>${c.sd.join('<br>')}<br>${c.tired}</div><div class="box"><small>오늘 끌린 색, ${COLORS[me.now].ko}</small>${pairSay(me.fav, me.now)}</div>`;
const saveBtns = '<button class="big" id="pdf">PDF로 받기</button><button class="ghost" id="img">사진으로 저장</button>';
const again = '<button class="ghost" id="re">색 다시 찾기</button><p class="note">검사나 진단이 아니라 나를 들여다보는 질문입니다.</p>', bindSave = () => { $('#img').onclick = e => keep('img', e.currentTarget); $('#pdf').onclick = e => keep('pdf', e.currentTarget); }, bindAgain = () => { bindSave(); $('#re').onclick = () => { redo = 'color'; check(); }; };
// 힐링 컬러는 큰 화면에서 내 색을 설명할 때 열림
const opened = () => { const n = at(st.k), mine = at('x_' + me.color); return n > mine || (n === mine && st.s === 2); };
function result(){ const c = COLORS[me.color]; put(room(c, `${esc(me.name)} 님의 색`, c.light) + saveBtns + colorBox(c) + `<div class="box lock">나의 힐링 컬러는<br>큰 화면에서 함께 열립니다</div>` + again); bindAgain(); }
function rest(){
  const c = COLORS[me.color], h = COLORS[c.heal];
  put(room(h, `${c.ko}의 힐링 컬러`, c.hl) + saveBtns + `<div class="box"><small>이렇게 쉬어 보세요</small>${c.act.join('<br>')}</div>` + `<div class="box"><small>${esc(me.name)} 님의 색</small>${c.ko}, ${c.light}</div>` + colorBox(c) + again); bindAgain();
}

// ---------- 2027년의 나 ----------
function wishPick(){
  let c = me.w?.c || me.color || 'yellow';
  put(`<h1>2027년,<br>소원 한마디</h1><p class="p" style="margin-bottom:0">소원이나 다짐을 쓰고, 불빛을 고르세요.</p><input type="text" id="tx" maxlength="16" placeholder="예: 온 가족 건강" aria-label="2027년 소원이나 다짐" autocomplete="off" style="margin:20px 0 0"><div class="dots">${ORDER.map(k => `<button data-c="${k}" aria-label="${COLORS[k].ko}" style="background:${COLORS[k].glow}"></button>`).join('')}</div><div class="wd" id="sg"></div><button class="big" id="go" disabled>트리에 달기</button><p class="note">쓴 글은 이름 없이 큰 화면에 잠깐 보이고, 트리에는 내 불빛만 달립니다.</p>`);
  const tx = $('#tx'), go = $('#go'), sync = () => { const v = tx.value.trim(); go.disabled = !v; app.querySelectorAll('#sg button').forEach(b => b.classList.toggle('on', b.textContent === v)); };
  const draw = () => { app.querySelectorAll('.dots button').forEach(b => b.classList.toggle('on', b.dataset.c === c)); $('#sg').innerHTML = WANT[c].map(w => `<button>${w}</button>`).join(''); $('#sg').querySelectorAll('button').forEach(b => { b.onclick = () => { tx.value = b.textContent; sync(); }; }); sync(); };
  app.querySelectorAll('.dots button').forEach(b => { b.onclick = () => { c = b.dataset.c; draw(); }; }); tx.oninput = sync; if (me.w) tx.value = me.w.t; draw();
  go.onclick = () => { tx.blur(); me.w = { c, t:tx.value.trim().slice(0, 16) }; redo = ''; save(); send.w(); shown = ''; render(); };
}
function wishDone(){ const c = COLORS[me.w.c]; put(`<div class="room" style="padding-bottom:40px"><div class="win" style="width:150px;height:150px;border-radius:50%;background:${c.glow};box-shadow:0 0 80px ${c.glow}"></div><small>나의 2027년 소원</small><b style="color:${deep(c)};font-size:40px;margin-top:8px">${esc(me.w.t)}</b></div><p class="p" style="font-weight:900">큰 화면을 보세요.<br>마법봉이 내 불빛을 달러 갑니다.</p><button class="ghost" id="re">다시 쓰기</button>`); $('#re').onclick = () => { redo = 'wish'; wishPick(); }; }
function end(){ put(`<h1>${esc(me.name)} 님의<br>색 결과지</h1><p class="p">지친 날 꺼내 볼 두 장입니다.${me.w ? `<br>2027년 소원, “${esc(me.w.t)}”도 들어 있습니다.` : ''}</p>${saveBtns}<p class="note">강의가 끝난 뒤에도 이 화면에서 받을 수 있습니다.</p>`); bindSave(); }

// ---------- 결과지 저장 ----------
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), INAPP = /KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line\//i.test(navigator.userAgent);
async function keep(kind, btn){
  const old = btn.textContent, pdf = kind === 'pdf'; btn.disabled = true; btn.textContent = '만드는 중입니다';
  try {
    const cvs = await sheets(me), jpgs = await Promise.all(cvs.map(cv => new Promise(r => cv.toBlob(r, 'image/jpeg', .9)))), nm = `나의_색_결과지_${me.name.replace(/[^0-9A-Za-z가-힣]/g, '')}`;
    const files = pdf ? [new File([await toPDF(jpgs, cvs[0].width, cvs[0].height)], nm + '.pdf', { type:'application/pdf' })] : jpgs.map((b, i) => new File([b], `${nm}_${i + 1}.jpg`, { type:'image/jpeg' }));
    const v = $('#sheet'), im = v.querySelectorAll('img'), a = v.querySelector('a'), get = f => { const x = document.createElement('a'); x.href = URL.createObjectURL(f); x.download = f.name; document.body.appendChild(x); x.click(); setTimeout(() => { URL.revokeObjectURL(x.href); x.remove(); }, 60000); };
    jpgs.forEach((b, i) => { im[i].src = URL.createObjectURL(b); }); a.href = '#'; a.textContent = '다시 받기'; a.onclick = e => { e.preventDefault(); files.forEach((f, i) => setTimeout(() => get(f), i * 600)); };
    v.querySelector('p').textContent = INAPP || !pdf ? '저장이 안 보이면 아래 그림을 길게 눌러 한 장씩 저장해 주세요.' : 'PDF가 안 보이면 폰의 다운로드 폴더를 확인해 주세요.'; v.style.display = 'block'; v.scrollTop = 0;
    if (IOS && navigator.canShare?.({ files })){ try { await navigator.share({ files }); } catch { /* 취소하면 화면만 남김 */ } } else files.forEach((f, i) => setTimeout(() => get(f), i * 600));
    btn.textContent = old;
  } catch { btn.textContent = '다시 눌러 주세요'; }
  btn.disabled = false;
}
$('#sheet button').onclick = () => { $('#sheet').style.display = 'none'; };
function full(html, bg, fg){ const f = $('#full'); f.innerHTML = html; f.style.background = bg; f.style.color = fg; f.style.display = 'flex'; }

// ---------- 강사 화면에 맞춰 바꾸기 ----------
function screen(){
  const n = at(st.k); if (st.k === 'tree') return me.w ? 'wishDone' : 'wish';      // 소원은 이름도 색도 묻지 않음
  if (n >= at('check') && !me.color) return 'check';      // 늦게 온 사람은 언제든 색부터
  if (!me.name) return 'join';
  if (n < at('bank')) return 'hold';
  if (n < at('check')) return me.m ? 'bankDone' : 'bank';
  if (st.k === 'end') return 'end';
  return opened() ? 'rest' : 'result';
}
const VIEW = { join, hold, bank:() => { pick = new Set(); bankPick(0); }, bankDone, check, result, rest, wish:wishPick, wishDone, end };
function render(){
  $('#who').textContent = me.name || ''; $('#full').style.display = 'none'; const name = screen();
  if (['join', 'bank', 'check', 'wish'].includes(name)) $('#sheet').style.display = 'none';
  if (me.color && me.name && ['cushion', 'breath', 'kid', 'voice'].includes(st.k)) full('<h1>폰은 잠시 내려놓고<br>큰 화면을 보세요</h1>', '#2f4d4a', '#f4d097');
  else if (me.color && me.name && st.k === 'praise') full(`<div><h1 style="line-height:1.5">${esc(me.name)},<br>애썼어. 사랑해</h1>${st.s ? `<p class="p" style="font-size:22px;margin-top:34px">${PRAISE[me.color].join('<br>')}</p>` : ''}</div>`, '#faf6ee', '#223b38');
  const keepRedo = (redo === 'bank' && name === 'bankDone') || (redo === 'color' && (name === 'result' || name === 'rest')) || (redo === 'wish' && name === 'wishDone');      // 다시 고르는 중이면 그대로 둠
  if (name === shown || keepRedo) return; shown = name; redo = ''; VIEW[name]();
}
window.up = 1; try { sessionStorage.removeItem('mgr'); } catch { /* 저장 불가 브라우저 */ }      // 무사히 켜짐
let timer; Store.onConn = ok => { clearTimeout(timer); if (ok) $('#off').style.display = 'none'; else timer = setTimeout(() => { $('#off').style.display = 'block'; }, 3000); };
Store.init().then(() => Store.on('state', s => {
  if (s?.r){ if (tabRun && tabRun !== s.r){ FLOOR = null; first.pin = false; } tabRun = s.r; try { history.replaceState({ seen:1, r:s.r }, ''); } catch { /* 저장 못 해도 진행 */ } }      // 지난 강의 때 열어 둔 창은 새 강의를 처음부터 따라감
  st = now(s);
  if (st.r && me.r !== st.r){ if (me.r){ me = { id:me.id }; shown = ''; redo = ''; } me.r = st.r; save(); }
  if (st.r) Store.setRun(st.r);      // 강사가 새로 시작하면 연습 기록을 지움
  render();
})).catch(() => { app.innerHTML = '<h1>연결하지 못했어요</h1><p class="p">인터넷 연결을 확인하고 새로고침해 주세요.</p>'; });
