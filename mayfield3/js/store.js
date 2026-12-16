// 실시간 저장소. 강의실 폰과 강사 화면이 같은 방(room)을 봅니다.
const DB = 'https://kmold-ai-lecture-default-rtdb.asia-southeast1.firebasedatabase.app';
const q = new URLSearchParams(location.search);
export const DEMO = q.has('demo');                       // 서버 없이 가상 참가자로 연습
export const ROOM = { test:'mayglowtest', dev:'mayglowdev' }[q.get('room')] || 'mayglow1217';      // test 연습, dev 개발 시험(서로 섞이지 않음)
const BASE = 'kmold-2026/' + ROOM;
let db = null, offset = 0;
const mem = {}, subs = [];

const get = p => p.split('/').reduce((o, k) => (o == null ? o : o[k]), mem);
function put(p, v){
  const ks = p.split('/'), last = ks.pop(); let o = mem;
  ks.forEach(k => { o = (o[k] && typeof o[k] === 'object') ? o[k] : (o[k] = {}); });
  if (v === null) delete o[last]; else o[last] = v;
  subs.forEach(s => {
    if (s.child){
      if (!p.startsWith(s.p + '/')) return;
      const k = p.slice(s.p.length + 1).split('/')[0], cv = get(s.p + '/' + k);
      if (cv != null) s.f(k, cv);
    } else if (p === s.p || p.startsWith(s.p + '/') || s.p.startsWith(p + '/')) s.f(get(s.p) ?? null);
  });
}
// 연습 화면에서도 내 폰으로 해 볼 수 있게 시험 방을 함께 봄(처음부터 있던 기록은 무시)
const TEST = DB + '/kmold-2026/' + (q.get('room') === 'dev' ? 'mayglowdev' : 'mayglowtest');
const seen = {};
async function phones(){
  const r = Store.run; if (r) try { const v = await (await fetch(TEST + '/s/' + r + '.json')).json() || {}; ['b', 'p', 'w'].forEach(q => Object.entries(v[q] || {}).forEach(([id, x]) => { const k = `s/${r}/${q}/${id}`, g = JSON.stringify(x); if (seen[k] !== g){ seen[k] = g; put(k, x); } })); } catch { /* 인터넷이 없으면 가상 참가자만 */ }
  setTimeout(phones, 1500);
}
const inRun = p => /^(b|p|w|hide)(\/|$)/.test(p), full = p => inRun(p) ? `s/${Store.run}/${p}` : p, runSubs = [], wait = {};
function script(src){
  return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
}

function watch(q, f){
  if (DEMO){ const o = { p:q, f }; subs.push(o); f(get(q) ?? null); return () => { const k = subs.indexOf(o); if (k >= 0) subs.splice(k, 1); }; }
  const ref = db.ref(BASE + '/' + q), h = s => f(s.val()); ref.on('value', h); return () => ref.off('value', h);
}
export const Store = {
  onConn: null, test: ROOM !== 'mayglow1217',
  async init(){
    if (DEMO){ phones(); return; }
    const v = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-';
    await script(v + 'app-compat.js'); await script(v + 'database-compat.js');
    firebase.initializeApp({ databaseURL: DB }); db = firebase.database();
    db.ref('.info/serverTimeOffset').on('value', s => { offset = s.val() || 0; });
    db.ref('.info/connected').on('value', s => this.onConn?.(!!s.val()));
  },
  now: () => Date.now() + offset,
  run: null,
  set(p, v){
    if (inRun(p) && !this.run){ wait[p] = v; return Promise.resolve(); }      // 회차를 아직 모르면 알게 되는 순간 보냄
    const q = full(p); if (DEMO){ put(q, v); if (p === 'state') fetch(TEST + '/state.json', { method:'PUT', body:JSON.stringify(v) }).catch(() => {}); return Promise.resolve(); }
    return db ? db.ref(BASE + '/' + q).set(v) : Promise.resolve();
  },
  on(p, f){ if (inRun(p)){ const o = { p, f, off:null }; runSubs.push(o); if (this.run) o.off = watch(full(p), f); } else watch(p, f); },
  setRun(r){
    if (!r || r === this.run) return; this.run = r; runSubs.forEach(o => { o.off?.(); o.off = watch(full(o.p), o.f); });
    Object.keys(wait).forEach(p => { const v = wait[p]; delete wait[p]; this.set(p, v); });
  },
};
