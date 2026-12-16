// 폰 화면. 강사 화면이 넘어가면 따라 바뀝니다.
import { ORDER, COLORS, WORDS, BANK, OPEN, LEVELS, levelOf, won, SHAPES, WISHES, diagnose } from './content.js';
import { Store, ROOM } from './store.js';
import { sheet, toPDF } from './sheet.js';
import { createGame } from './play-game.js';
import { HATS, FACES, hatOf, faceOf } from './game-core.js';
import { drawMan } from './snowman.js';

const $ = s => document.querySelector(s), app = $('#app');
const KEY = 'mf2_' + ROOM;
let me = {};
try { me = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* 저장 불가 브라우저 */ }
if (!me.id) me = { id: 'u' + Math.random().toString(36).slice(2, 10) };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch { /* 저장 불가 브라우저 */ } };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
let st = { k:'cover' }, shown = '', step = 0, fav = null, words = [], redo = false;
const mix = a => a.map(w => [Math.random(), w]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const shuffled = mix(WORDS), ten = [...Array(10).keys()], pages = [mix(ten), mix(ten.map(i => i + 10))], picked = new Set();
const pushMe = () => Store.set('p/' + me.id, { n: me.name, c: me.color || null, h: me.hat ?? null, f: me.face ?? null });
const bar = (i, n) => `<div class="bar"><i style="width:${i / n * 100}%"></i></div>`;
const later = f => setTimeout(f, 220);
const game = createGame({ me:() => me, save });

// ---------- 이름 ----------
function join(){
  app.innerHTML = `<h1>올해 내 마음에는<br>얼마가 남았을까?</h1><p class="p">감정 통장을 정리하고, 나를 쉬게 하는 색까지 찾아봅니다.</p>
  <input type="text" id="nm" maxlength="8" placeholder="이름 또는 별명" aria-label="이름 또는 별명" autocomplete="off"><button class="big" id="go" disabled>통장 만들기</button>
  <p class="note">이름은 게임에만 나옵니다. 통장 잔고와 소망은 이름 없이 보이고, 강의가 끝나면 모두 지웁니다.</p>`;
  const n = $('#nm'), g = $('#go');
  n.oninput = () => { g.disabled = !n.value.trim(); };
  g.onclick = () => { me.name = n.value.trim().slice(0, 8); save(); pushMe(); render(); };
}

// ---------- 감정 통장 ----------
function bankPick(pg){
  scrollTo(0, 0);
  app.innerHTML = bar(pg + 1, 2) + `<h1>${pg ? '올해 일상에서<br>있었던 일은?' : '올해 일터에서<br>있었던 일은?'}</h1><p class="p">내 이야기다 싶으면 모두 눌러 주세요. 금액은 마지막에 나옵니다.</p>
  <div class="ls tight">${pages[pg].map(i => `<button data-i="${i}" class="${picked.has(i) ? 'on' : ''}" aria-pressed="${picked.has(i)}">${BANK[i][0]}</button>`).join('')}</div><button class="big" id="nx">${pg ? '통장 정리하기' : '다음'}</button>`;
  app.querySelectorAll('.ls button').forEach(b => { b.onclick = () => { const i = +b.dataset.i, on = !picked.has(i); if (on) picked.add(i); else picked.delete(i); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }; });
  $('#nx').onclick = () => {
    if (!pg) return bankPick(1);
    me.m = [...picked].reduce((m, i) => m | 1 << i, 0); me.b = [...picked].reduce((s, i) => s + BANK[i][1], OPEN); save();
    Store.set('b/' + me.id, { b:me.b, m:me.m }); shown = ''; render(true);
  };
}
const mine = () => [...Array(BANK.length).keys()].filter(i => me.m >> i & 1);
function book(print){
  scrollTo(0, 0); let s = OPEN; const l = LEVELS[levelOf(me.b)], n = mine().length;
  const rows = mine().map((i, k) => { const a = BANK[i][1]; s += a; return `<li style="--k:${k + 1}"><p>${BANK[i][0]}</p><b class="${a > 0 ? 'in' : 'out'}">${a > 0 ? '+' : ''}${won(a)}</b><span>${won(s)}</span></li>`; }).join('');
  app.innerHTML = `<div class="pass ${print ? 'print' : ''}" style="--n:${n + 1}"><header><small>2026 감정 통장</small><strong>${esc(me.name)} 님</strong></header>
   <ul><li style="--k:0"><p>작년에서 넘어온 마음</p><b class="in">+${won(OPEN)}</b><span>${won(OPEN)}</span></li>${rows}</ul>
   <footer><small>올해 남은 잔고</small><strong class="${me.b < 0 ? 'out' : ''}">${won(me.b)}</strong><em>${l.ko}</em><p>${l.say}</p></footer></div>
   <p class="p" style="text-align:center;font-weight:700">잠시 뒤 큰 화면에서 모두의 잔고를 봅니다.</p><button class="ghost" id="rb">다시 정리하기</button>`;
  $('#rb').onclick = () => { picked.clear(); bankPick(0); };
  if (print) setTimeout(() => app.querySelector('.pass footer')?.scrollIntoView({ behavior:'smooth', block:'center' }), 400 + n * 140);
}

// ---------- 색 찾기 ----------
function swatches(title, p, i, cb){
  app.innerHTML = bar(i, 3) + `<h1>${title}</h1><p class="p">${p}</p><div class="sw">${ORDER.map(c => `<button data-c="${c}" aria-label="${COLORS[c].ko}" style="background-color:${COLORS[c].hex}"></button>`).join('')}</div>`;
  app.querySelectorAll('.sw button').forEach(b => { b.onclick = () => { b.classList.add('on'); later(() => cb(b.dataset.c)); }; });
}
function check(){
  scrollTo(0, 0);
  if (step === 0) return swatches('평소에 좋아하는 색은?', '옷이나 물건을 고를 때 손이 가는 색', 1, c => { fav = c; step = 1; check(); });
  if (step === 1){
    app.innerHTML = bar(2, 3) + `<h1>나를 설명하는 단어<br>3개를 골라 주세요</h1><div class="wd">${shuffled.map((w, i) => `<button data-i="${i}">${w[0]}</button>`).join('')}</div><button class="big" disabled>0 / 3</button>`;
    const pick = [], go = app.querySelector('.big');
    app.querySelectorAll('.wd button').forEach(b => { b.onclick = () => {
      const i = +b.dataset.i, at = pick.indexOf(i);
      if (at >= 0) pick.splice(at, 1); else if (pick.length < 3) pick.push(i); else return;
      b.classList.toggle('on', at < 0); go.disabled = pick.length !== 3; go.textContent = pick.length === 3 ? '다음' : `${pick.length} / 3`;
    }; });
    go.onclick = () => { words = pick.map(i => shuffled[i][1]); step = 2; check(); };
    return;
  }
  swatches('지금 이 순간<br>끌리는 색은?', '생각하지 말고 바로 눌러 주세요', 3, c => { me.want = c; me.color = diagnose(fav, words); redo = false; save(); pushMe(); shown = ''; render(); });
}
const wantSay = () => { const w = COLORS[me.want || me.color]; return me.want === me.color ? '요즘 나답게 지내고 있어요' : `오늘은 ${w.word}${w.word === '신뢰' ? '가' : '이'} 더 필요한 날일 수 있어요`; };
const saveBtns = '<button class="big" id="pdf">나의 감정서 PDF 받기</button><button class="ghost" id="img">사진으로 저장하기</button>';
function result(){
  const c = COLORS[me.color], h = COLORS[c.heal], w = COLORS[me.want || me.color];
  app.innerHTML = `<div class="hero" style="background-color:${c.hex};color:${c.on}"><i style="background-color:${c.hex}"></i><small>${esc(me.name)} 님의 색</small><b>${c.ko}</b><span>${c.light}</span></div>
  <dl><dt>나의 힘</dt><dd>${c.good.join('<br>')}</dd><dt>지치면 이렇게 돼요</dt><dd>${c.stress}</dd><dt>그럴 때 나에게 해 줄 말</dt><dd>${c.tip}</dd>
  <dt>지금 끌린 색은 ${w.ko}</dt><dd>${wantSay()}</dd></dl>
  <div class="heal" style="background-color:${h.hex};color:${h.on}"><b>힐링 컬러 ${h.ko}</b>${c.why}${['지금 1분', '일터에서', '퇴근 후'].map((t, i) => `<p><span>${t}</span>${c.care[i]}</p>`).join('')}</div>${saveBtns}<button class="ghost" id="re">색 다시 찾기</button>
  <p class="note">성격 검사가 아니라 나를 들여다보는 질문입니다.</p>`;
  bindSave(); $('#re').onclick = () => { redo = true; step = 0; check(); };
}

// ---------- 감정서 저장 ----------
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), INAPP = /KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line\//i.test(navigator.userAgent);
async function keep(kind, btn){
  const old = btn.textContent, pdf = kind === 'pdf'; btn.disabled = true; btn.textContent = '만드는 중입니다';
  try {
    const cv = await sheet({ ...me, items:mine(), wantSay:wantSay() }), jpg = await new Promise(r => cv.toBlob(r, 'image/jpeg', .9));
    const blob = pdf ? await toPDF(jpg, cv.width, cv.height) : jpg, f = new File([blob], `나의_감정서_${me.name.replace(/[^0-9A-Za-z가-힣]/g, '')}.${pdf ? 'pdf' : 'jpg'}`, { type: blob.type });
    const view = $('#sheet'), a = view.querySelector('a'); view.querySelector('img').src = URL.createObjectURL(jpg); a.href = URL.createObjectURL(blob); a.download = f.name; a.textContent = pdf ? 'PDF 다시 받기' : '사진 다시 받기';
    view.querySelector('p').textContent = INAPP ? '저장이 안 되면 아래 그림을 길게 눌러 저장하거나, 메뉴에서 다른 브라우저로 열어 주세요.' : pdf ? 'PDF가 안 보이면 폰의 다운로드 폴더를 확인해 주세요.' : '사진이 안 보이면 아래 그림을 길게 눌러 저장해 주세요.';
    view.style.display = 'block'; view.scrollTop = 0;
    if (IOS && navigator.canShare?.({ files:[f] })){ try { await navigator.share({ files:[f] }); } catch { /* 취소하면 화면만 남김 */ } } else a.click();
    btn.textContent = old;
  } catch { btn.textContent = '다시 눌러 주세요'; }
  btn.disabled = false;
}
$('#sheet button').onclick = () => { $('#sheet').style.display = 'none'; };
function bindSave(){ $('#pdf').onclick = e => keep('pdf', e.currentTarget); $('#img').onclick = e => keep('img', e.currentTarget); }

// ---------- 소망 장식 ----------
const ICON = [
  '<circle cx="12" cy="14" r="8"/><rect x="10" y="3" width="4" height="4" rx="1"/>',
  '<path d="M12 2l3 6.6 7.2.8-5.4 4.9 1.5 7.2-6.3-3.6-6.3 3.6 1.5-7.2L1.8 9.4 9 8.6z"/>',
  '<path d="M12 21C5 15.5 2.5 12 2.5 8.3A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.3C21.5 12 19 15.5 12 21z"/>',
  '<path d="M12 2.5c-4.5 0-6 3.5-6 8 0 3.5-1.5 5-2.5 6.5h17c-1-1.5-2.5-3-2.5-6.5 0-4.5-1.5-8-6-8z"/><circle cx="12" cy="19.5" r="2.3"/>',
  '<path d="M3 11h8v10H3zM13 11h8v10h-8zM2 6.5h9V10H2zM13 6.5h9V10h-9z"/><circle cx="9" cy="4" r="2"/><circle cx="15" cy="4" r="2"/>',
].map(p => `<svg viewBox="0 0 24 24" width="38" height="38" fill="currentColor" aria-hidden="true">${p}</svg>`);
let shape = 1, wcol = null;
function wishForm(){
  wcol ||= me.color; const draft = $('#tx')?.value ?? me.wish ?? '';
  app.innerHTML = `<h1>2027년은<br>어떤 해였으면 좋겠나요?</h1><p class="p">소망을 적으면 내 장식이 되어 큰 트리에 달립니다.</p>
  <textarea id="tx" rows="2" maxlength="24" aria-label="내년 소망" placeholder="예) 하루에 한 번은 크게 웃기">${esc(draft)}</textarea>
  <div class="chips">${WISHES.map(w => `<button>${w}</button>`).join('')}</div>
  <div class="shp" style="color:${COLORS[wcol].hex}">${SHAPES.map((n, i) => `<button data-s="${i}" class="${i === shape ? 'on' : ''}">${ICON[i]}<span>${n}</span></button>`).join('')}</div>
  <div class="dots">${ORDER.map(c => `<button data-c="${c}" class="${c === wcol ? 'on' : ''}" aria-label="${COLORS[c].ko}" style="background-color:${COLORS[c].hex}"></button>`).join('')}</div><button class="big" id="sd">트리에 달기</button>`;
  app.querySelectorAll('.chips button').forEach(b => { b.onclick = () => { $('#tx').value = b.textContent; }; });
  app.querySelectorAll('.shp button').forEach(b => { b.onclick = () => { shape = +b.dataset.s; wishForm(); }; });
  app.querySelectorAll('.dots button').forEach(b => { b.onclick = () => { wcol = b.dataset.c; wishForm(); }; });
  $('#sd').onclick = () => { const t = $('#tx').value.replace(/\s+/g, ' ').trim(); if (!t) return $('#tx').focus(); me.wish = t; save(); Store.set('w/' + me.id, { t, c:wcol, s:shape }); wishDone(); };
}
function wishDone(){
  scrollTo(0, 0); const c = COLORS[wcol || me.color];
  app.innerHTML = `<h1>${me.wish ? '트리에 달았어요' : '올 한 해<br>참 애쓰셨습니다'}</h1><p class="p">${me.wish ? '큰 화면에서 내 장식을 찾아보세요. 감정서에도 소망이 함께 들어갑니다.' : '감정서를 받아 두고 지친 날에 꺼내 보세요.'}</p>${me.wish ? `<div class="heal" style="background-color:${c.hex};color:${c.on}"><b>${esc(me.wish)}</b></div>` : ''}${saveBtns}<button class="ghost" id="rw">${me.wish ? '소망 고치기' : '소망 적기'}</button>`;
  bindSave(); $('#rw').onclick = wishForm;
}
function praise(){           // 셀프 칭찬: 다 같이 소리 내어 읽기
  const c = COLORS[me.color];
  app.innerHTML = `<p class="p" style="font-weight:800;color:#14201F">하나, 둘, 셋! 하면<br>소리 내어 읽어 주세요</p><div class="heal" style="background-color:${c.hex};color:${c.on};padding:44px 26px"><b style="font-size:36px;line-height:1.4;word-break:keep-all;text-wrap:balance">${c.praise[0]}</b></div><p class="p" style="margin-top:26px">지친 날에는 이 말도 꺼내 보세요.<br><b>${c.praise[1]}</b><br><b>${c.praise[2]}</b></p>`;
}
function gift(){
  app.innerHTML = `<h1>나의 감정서를<br>지금 받아 두세요</h1><p class="p">올해의 감정 통장과 나의 색, 쉬는 방법이 한 장에 들어 있습니다.</p>${saveBtns}<p class="note">지금 못 받아도 강의 끝에 다시 받을 수 있습니다. 소망을 적은 뒤에 받으면 소망도 함께 들어갑니다.</p>`; bindSave();
}
function ready(){
  const man = (cv, w, h, r, hat, face) => { const d = 2, x = cv.getContext('2d'); cv.width = w * d; cv.height = h * d; x.scale(d, d); drawMan(x, w / 2, h - 6, r, { c:COLORS[me.color].hex, h:hat, f:face, team:COLORS[me.color].hex }); };
  app.innerHTML = `<h1>내 눈사람을 꾸며 주세요</h1><p class="p">내 대표 색 ${COLORS[me.color].ko} 모자를 썼어요. 고르면 큰 화면에서도 바로 바뀝니다.</p>
  <div class="man"><canvas id="mn" style="width:220px;height:214px"></canvas><b>${esc(me.name)}</b></div>
  <div class="pk" id="hp" style="grid-template-columns:repeat(3,1fr)">${HATS.map(n => `<button><canvas style="width:70px;height:72px"></canvas><span>${n}</span></button>`).join('')}</div>
  <div class="pk" id="fp" style="grid-template-columns:repeat(4,1fr)">${FACES.map(n => `<button><canvas style="width:70px;height:72px"></canvas><span>${n}</span></button>`).join('')}</div>
  <p class="p" style="margin-top:24px;font-weight:800;color:#14201F">곧 눈싸움을 시작합니다.<br>위로 밀면 던지기, 눈이 오면 피하기 버튼!<br>가장 적게 맞은 사람이 1등입니다.<br>단, 다섯 번은 던지고 끝까지 움직여야 순위에 들어요.</p>`;
  const draw = () => { const h = hatOf(me.id, me.hat), f = faceOf(me.id, me.face); man($('#mn'), 220, 214, 56, h, f);
    [...$('#hp').children].forEach((b, i) => { b.classList.toggle('on', i === h); man(b.firstChild, 70, 72, 18, i, f); }); [...$('#fp').children].forEach((b, i) => { b.classList.toggle('on', i === f); man(b.firstChild, 70, 72, 18, h, i); }); };
  [['#hp', 'hat'], ['#fp', 'face']].forEach(([q, k]) => [...$(q).children].forEach((b, i) => { b.onclick = () => { me[k] = i; save(); pushMe(); draw(); }; })); draw();
}

// ---------- 강사 화면 장면에 맞춰 폰 화면 바꾸기 ----------
const BANKS = ['cover', 'me', 'bank', 'balance', 'top', 'science'];
function render(print){
  $('#who').textContent = me.name || '';
  const b = $('#breath'); b.style.display = 'none';
  const playing = st.k === 'game' && st.g; if (!playing || !me.color) game.stop();
  if (!me.name){ if (shown !== 'join'){ shown = 'join'; join(); } return; }
  if (BANKS.includes(st.k)){ if (shown === 'bank') return; shown = 'bank'; if (me.b == null) bankPick(0); else book(print === true); return; }
  if (!me.color){ if (shown !== 'check'){ shown = 'check'; step = 0; check(); } return; }
  if (playing){ shown = 'game'; $('#sheet').style.display = 'none'; return game.start(st.g); }
  if (st.k === 'breath'){
    const h = COLORS[COLORS[me.color].heal]; shown = 'breath'; redo = false; $('#sheet').style.display = 'none';
    b.style.background = h.hex; b.style.color = h.on; b.style.display = 'flex'; b.innerHTML = '<h1>폰은 잠시 내려놓고<br>큰 화면을 보세요</h1>'; return;
  }
  const name = { game:'ready', wish:'wish', end:'end', praise:'praise', gift:'gift' }[st.k] || 'result';
  if (name === shown || (redo && name === 'result')) return;   // 다시 찾는 중이면 그대로 둠
  if (name === 'end' && $('#tx')) return;                       // 소망을 쓰는 중이면 마저 쓰게 둠
  shown = name; redo = false; scrollTo(0, 0);
  ({ ready, wish:me.wish ? wishDone : wishForm, end:wishDone, result, praise, gift })[name]();
}
let timer;
Store.onConn = ok => { clearTimeout(timer); if (ok) $('#off').style.display = 'none'; else timer = setTimeout(() => { $('#off').style.display = 'block'; }, 3000); };
Store.init().then(() => {
  Store.on('state', s => {
    st = s || { k:'cover' };
    if (st.r && me.r !== st.r){            // 강사가 새로 시작하면 연습 기록을 지움
      if (me.r){ me = { id: me.id }; shown = ''; picked.clear(); wcol = null; }
      me.r = st.r; save();
    }
    if (me.name && !me.sent){ me.sent = 1; pushMe(); }
    render();
  });
}).catch(() => { app.innerHTML = '<h1>연결하지 못했어요</h1><p class="p">인터넷 연결을 확인하고 새로고침해 주세요.</p>'; });
