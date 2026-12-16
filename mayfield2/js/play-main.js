// 폰 화면. 강사 화면이 넘어가면 따라 바뀝니다. 폰이 할 일은 색 찾기와 게임 두 가지뿐입니다.
import { ORDER, COLORS, WORDS, diagnose } from './content.js';
import { Store, ROOM } from './store.js';
import { sheet, toPDF } from './sheet.js';
import { createGame } from './play-game.js';

const $ = s => document.querySelector(s), app = $('#app'), KEY = 'mrest_' + ROOM;
let me = {}; try { me = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* 저장 불가 브라우저 */ }
if (!me.id) me = { id:'u' + Math.random().toString(36).slice(2, 10) };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch { /* 저장 불가 브라우저 */ } };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const words18 = WORDS.map(w => [Math.random(), w]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
let st = { k:'cover' }, shown = '', fav = null, words = [], redo = false;
const pushMe = () => Store.set('p/' + me.id, { n:me.name, c:me.color || null });
const bar = n => `<div class="bar">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>`;
const game = createGame({ me:() => me });
save();

function join(){
  app.innerHTML = `<h1>내 방의 불,<br>무슨 색일까요?</h1><p class="p">질문 3개로 나의 색과<br>나를 쉬게 하는 색을 찾습니다.</p><input type="text" id="nm" maxlength="8" placeholder="이름 또는 별명" aria-label="이름 또는 별명" autocomplete="off"><button class="big" id="go" disabled>불 켜러 가기</button><p class="note">이름은 게임 화면에만 나옵니다. 기록은 강의가 끝나면 지웁니다.</p>`;
  const n = $('#nm'), g = $('#go'); n.oninput = () => { g.disabled = !n.value.trim(); };
  g.onclick = () => { me.name = n.value.trim().slice(0, 8); save(); pushMe(); render(); };
}
function swatches(n, title, cb){
  scrollTo(0, 0); app.innerHTML = bar(n) + `<h1>${title}</h1><div class="sw">${ORDER.map(c => `<button data-c="${c}" aria-label="${COLORS[c].ko}" style="background:${COLORS[c].hex}"></button>`).join('')}</div>`;
  let hit = false; app.querySelectorAll('.sw button').forEach(b => { b.onclick = () => { if (hit) return; hit = true; b.classList.add('on'); setTimeout(() => cb(b.dataset.c), 220); }; });
}
function check(){
  swatches(1, '평소에<br>좋아하는 색은?', c => { fav = c; scrollTo(0, 0);
    app.innerHTML = bar(2) + `<h1>나를 설명하는 단어<br>3개를 골라 주세요</h1><div class="wd">${words18.map((w, i) => `<button data-i="${i}">${w[0]}</button>`).join('')}</div><button class="big" id="nx" disabled>0 / 3</button>`;
    const pick = [], go = $('#nx');
    app.querySelectorAll('.wd button').forEach(b => { b.onclick = () => { const i = +b.dataset.i, at = pick.indexOf(i); if (at >= 0) pick.splice(at, 1); else if (pick.length < 3) pick.push(i); else return; b.classList.toggle('on', at < 0); go.disabled = pick.length !== 3; go.textContent = pick.length === 3 ? '다음' : `${pick.length} / 3`; }; });
    go.onclick = () => { words = pick.map(i => words18[i][1]); swatches(3, '지금 이 순간<br>끌리는 색은?', c2 => { me.want = c2; me.color = diagnose(fav, words); redo = false; save(); pushMe(); shown = ''; render(); }); };
  });
}
const eul = w => (w.charCodeAt(w.length - 1) - 44032) % 28 ? '을' : '를';
const room = (c, s, t) => `<div class="room"><div class="win" style="background:${c.glow};box-shadow:0 0 70px ${c.glow}"></div><small>${s}</small><b style="color:${c.glow}">${c.ko}</b><span>${t}</span></div>`;
const LOCKED = ['cover','okay','self','me','check','guess','c1','c2','c3','rare','power'];
const open = () => !LOCKED.includes(st.k) && !(st.k === 'rest' && !(st.s > 0));
function result(){                       // 쉬게 하는 색은 강사 화면에서 공개할 때 함께 열림
  const c = COLORS[me.color];
  app.innerHTML = room(c, `${esc(me.name)} 님의 색`, c.light) + `<div class="box"><small>이럴 때 빛나요</small>${c.sun.join('<br>')}</div><div class="box"><small>지치면 이렇게 돼요</small>${c.sha.join('<br>')}<br>${c.tired}</div>
  <div class="box lock">나를 쉬게 하는 색은<br>잠시 뒤 함께 공개합니다</div><button class="ghost" id="re">색 다시 찾기</button><p class="note">성격 검사가 아니라 나를 들여다보는 질문입니다.</p>`;
  $('#re').onclick = () => { redo = true; check(); };
}
const saveBtns = '<button class="big" id="img">사진으로 저장</button><button class="ghost" id="pdf">PDF로 받기</button>';
function rest(){
  const c = COLORS[me.color], h = COLORS[c.heal];
  app.innerHTML = room(h, `지친 ${c.ko}${eul(c.ko)} 쉬게 하는 색`, c.need) + `<div class="box"><small>나에게 해 줄 말</small>${c.say}</div><div class="box"><small>이렇게 쉬어 보세요</small>${c.todo.join('<br>')}</div>${saveBtns}`; bindSave();
}
function praise(){ const c = COLORS[me.color]; $('#full').innerHTML = `<h1 style="line-height:1.5">${st.s ? c.praise : `${esc(me.name)},<br>올해 참 애썼다`}</h1>`; full(st.s ? c.hex : '#fff3dc', st.s ? c.on : '#1a1630'); }
function full(bg, fg){ const f = $('#full'); f.style.background = bg; f.style.color = fg; f.style.display = 'flex'; }
function card(){ app.innerHTML = `<h1>${st.k === 'end' ? '올 한 해,<br>참 애쓰셨습니다' : '나의 쉼 카드를<br>받아 두세요'}</h1><p class="p">지친 날 꺼내 볼 한 장입니다.</p>${saveBtns}<p class="note">강의가 끝난 뒤에도 이 화면에서 받을 수 있습니다.</p>`; bindSave(); }
function ready(){ const h = COLORS[COLORS[me.color].heal]; app.innerHTML = `<h1>메이필드 불 켜기</h1><p class="p">등불을 좌우로 밀어<br>내 빛은 받고, 먹구름은 피하세요.</p>${room(h, '내가 받을 빛', '빛 하나에 호텔이 밝아집니다')}<p class="p" style="font-weight:900;margin-top:22px">40초 동안 가장 많이 받은 분이 1등!</p>`; app.querySelector('.room').style.cssText = 'margin:0;border-radius:24px'; }

// ---------- 쉼 카드 저장 ----------
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), INAPP = /KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line\//i.test(navigator.userAgent);
async function keep(kind, btn){
  const old = btn.textContent, pdf = kind === 'pdf'; btn.disabled = true; btn.textContent = '만드는 중입니다';
  try {
    const cv = await sheet(me), jpg = await new Promise(r => cv.toBlob(r, 'image/jpeg', .92)), blob = pdf ? await toPDF(jpg, cv.width, cv.height) : jpg;
    const f = new File([blob], `나의_쉼_카드_${me.name.replace(/[^0-9A-Za-z가-힣]/g, '')}.${pdf ? 'pdf' : 'jpg'}`, { type:blob.type }), v = $('#sheet'), a = v.querySelector('a');
    v.querySelector('img').src = URL.createObjectURL(jpg); a.href = URL.createObjectURL(blob); a.download = f.name; a.textContent = '다시 받기';
    v.querySelector('p').textContent = INAPP || !pdf ? '저장이 안 보이면 아래 그림을 길게 눌러 저장해 주세요.' : 'PDF가 안 보이면 폰의 다운로드 폴더를 확인해 주세요.'; v.style.display = 'block'; v.scrollTop = 0;
    if (IOS && navigator.canShare?.({ files:[f] })){ try { await navigator.share({ files:[f] }); } catch { /* 취소하면 화면만 남김 */ } } else a.click();
    btn.textContent = old;
  } catch { btn.textContent = '다시 눌러 주세요'; }
  btn.disabled = false;
}
$('#sheet button').onclick = () => { $('#sheet').style.display = 'none'; };
function bindSave(){ $('#img').onclick = e => keep('img', e.currentTarget); $('#pdf').onclick = e => keep('pdf', e.currentTarget); }

// ---------- 강사 화면에 맞춰 바꾸기 ----------
function render(){
  $('#who').textContent = me.name || ''; $('#full').style.display = 'none';
  const playing = st.k === 'game' && st.g; if (!playing || !me.color) game.stop();
  if (!me.name){ if (shown !== 'join'){ shown = 'join'; join(); } return; }
  if (!me.color){ if (shown !== 'check'){ shown = 'check'; check(); } return; }
  if (playing){ shown = 'game'; $('#sheet').style.display = 'none'; return game.start(st.g); }
  if (st.k === 'care' || st.k === 'breath'){ shown = 'full'; redo = false; $('#sheet').style.display = 'none'; $('#full').innerHTML = '<h1>폰은 잠시 내려놓고<br>큰 화면을 보세요</h1>'; return full('#0c1630', '#ffd27a'); }
  if (st.k === 'praise'){ shown = 'full'; redo = false; return praise(); }
  const name = st.k === 'game' ? 'ready' : st.k === 'card' ? 'card' : st.k === 'end' ? 'end' : open() ? 'rest' : 'result';
  if (name === shown || (redo && name === 'result')) return;          // 다시 찾는 중이면 그대로 둠
  if (name === 'ready') $('#sheet').style.display = 'none';
  shown = name; redo = false; scrollTo(0, 0); ({ ready, card, end:card, rest, result })[name]();
}
let timer; Store.onConn = ok => { clearTimeout(timer); if (ok) $('#off').style.display = 'none'; else timer = setTimeout(() => { $('#off').style.display = 'block'; }, 3000); };
Store.init().then(() => Store.on('state', s => {
  st = s || { k:'cover' };
  if (st.r && me.r !== st.r){ if (me.r){ me = { id:me.id }; shown = ''; redo = false; } me.r = st.r; save(); }      // 강사가 새로 시작하면 연습 기록을 지움
  if (me.name && !me.sent){ me.sent = 1; save(); pushMe(); }
  render();
})).catch(() => { app.innerHTML = '<h1>연결하지 못했어요</h1><p class="p">인터넷 연결을 확인하고 새로고침해 주세요.</p>'; });
