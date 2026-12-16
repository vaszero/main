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
function phones(){
  let old = null; const seen = {};
  const look = async () => {
    try {
      const v = await (await fetch(TEST + '.json')).json() || {}, all = ['b', 'p', 'w'].flatMap(q => Object.entries(v[q] || {}).map(([id, x]) => [q + '/' + id, x]));
      if (!old) old = new Map(all.map(([k, x]) => [k, JSON.stringify(x)]));
      else all.forEach(([k, x]) => { const s = JSON.stringify(x); if (old.get(k) !== s && seen[k] !== s){ seen[k] = s; put(k, x); } });
    } catch { /* 인터넷이 없으면 가상 참가자만 */ }
    setTimeout(look, 1500);
  };
  look();
}
function script(src){
  return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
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
  set(p, v){ if (DEMO){ put(p, v); if (p === 'state') fetch(TEST + '/state.json', { method:'PUT', body:JSON.stringify(v) }).catch(() => {}); return Promise.resolve(); } if (!db) return Promise.resolve(); return db.ref(BASE + '/' + p).set(v); },
  on(p, f){
    if (DEMO){ subs.push({ p, f }); f(get(p) ?? null); return; }
    db.ref(BASE + '/' + p).on('value', s => f(s.val()));
  },
  onChild(p, f){
    if (DEMO){ subs.push({ p, f, child:true }); return; }
    const r = db.ref(BASE + '/' + p), h = s => f(s.key, s.val());
    r.on('child_added', h); r.on('child_changed', h);
  },
  clear(){
    if (DEMO){ Object.keys(mem).forEach(k => put(k, null)); return Promise.resolve(); }
    return db.ref(BASE).remove();
  },
};
