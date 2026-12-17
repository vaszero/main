// 실시간 저장소. 강의실 폰과 강사 화면이 같은 방(room)을 봅니다.
const DB = 'https://kmold-ai-lecture-default-rtdb.asia-southeast1.firebasedatabase.app';
const q = new URLSearchParams(location.search);
export const DEMO = q.has('demo');                       // 서버 없이 가상 참가자로 연습
export const ROOM = { test:'mayglowtest', dev:'mayglowdev' }[q.get('room')] || 'mayglow1217';      // test 연습, dev 개발 시험(서로 섞이지 않음)
const BASE = 'kmold-2026/' + ROOM;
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

// ---------- 서버와 주고받기 ----------
// 연결을 붙잡아 두지 않고 짧은 요청만 씀: 동시 접속 수 제한에 걸리지 않고, 강의장 인터넷이 실시간 연결을 막아도 됨. 실패하면 될 때까지 다시
const URLOF = p => `${DB}/${BASE}/${p}.json`, sleep = ms => new Promise(ok => setTimeout(ok, ms));
let bad = 0, down = false; const conn = ok => { bad = ok ? 0 : bad + 1; if (ok ? down : bad > 1 && !down){ down = !ok; Store.onConn?.(ok); } };      // 바뀔 때만 알림
async function ask(u, o = {}){
  const c = new AbortController(), t = setTimeout(() => c.abort(), 7000);
  try { const x = await fetch(u, { cache:'no-store', ...o, signal:c.signal }); if (!x.ok) throw new Error(x.status); const v = x.status === 204 ? null : await x.json(); conn(true); return v; } catch (e) { conn(false); throw e; } finally { clearTimeout(t); }
}
// 보낼 것: 같은 자리는 마지막 값만. 폰의 답은 저장해 두어 창을 닫았다 열어도 다시 보냄
const QK = 'mgq_' + ROOM, box = new Map(), busy = new Set();
const keep = () => { try { localStorage.setItem(QK, JSON.stringify([...box].filter(([p]) => p.startsWith('s/')))); } catch { /* 저장 불가 브라우저 */ } };
async function post(p){
  if (busy.has(p)) return; busy.add(p); let n = 0;
  while (box.has(p)){ const v = box.get(p); try { await ask(URLOF(p) + '?x-http-method-override=PUT&print=silent', { method:'POST', body:JSON.stringify(v), keepalive:true }); if (box.get(p) === v){ box.delete(p); keep(); } n = 0; } catch { await sleep(Math.min(4000, 600 * ++n) + Math.random() * 400); } }
  busy.delete(p);
}
// 되풀이해 읽기: 달라졌을 때만 알림. 화면을 다시 켜면 바로 읽음
const wakes = new Set(); addEventListener('online', () => wakes.forEach(f => f())); document.addEventListener('visibilitychange', () => { if (!document.hidden) wakes.forEach(f => f()); });
function poll(p, ms, f){
  let on = true, wake = null, prev; const w = () => wake?.(); wakes.add(w);
  (async () => { while (on){ let gap = ms(); try { const v = await ask(URLOF(p)), g = JSON.stringify(v); if (!on) break; if (g !== prev){ prev = g; f(v); } } catch { gap = Math.max(gap, 1200); } await Promise.race([sleep(gap), new Promise(ok => { wake = ok; })]); } wakes.delete(w); })();
  return () => { on = false; w(); };
}
const memWatch = (q, f) => { const o = { p:q, f }; subs.push(o); f(get(q) ?? null); return () => { const k = subs.indexOf(o); if (k >= 0) subs.splice(k, 1); }; };
let runOff = null; const runRead = () => {      // 강사 화면: 이번 강의의 답 전부를 한 번에 읽음
  runOff?.(); runOff = null; if (!Store.run || !runSubs.length) return; const last = {};
  runOff = poll('s/' + Store.run, () => 1000, v => runSubs.forEach(o => { const x = v?.[o.p] ?? null, g = JSON.stringify(x); if (last[o.p] !== g){ last[o.p] = g; o.f(x); } }));
};
export const Store = {
  onConn: null, test: ROOM !== 'mayglow1217', run: null, now: () => Date.now(),
  pending: () => box.size,
  async init(){
    if (DEMO){ phones(); return; }
    try { (JSON.parse(localStorage.getItem(QK)) || []).forEach(([p, v]) => { if (!box.has(p)){ box.set(p, v); post(p); } }); } catch { /* 저장 불가 브라우저 */ }
  },
  set(p, v){
    if (inRun(p) && !this.run){ wait[p] = v; return; }      // 회차를 아직 모르면 알게 되는 순간 보냄
    const q = full(p); if (DEMO){ put(q, v); if (p === 'state') fetch(TEST + '/state.json', { method:'PUT', body:JSON.stringify(v) }).catch(() => {}); return; }
    box.set(q, v); keep(); post(q);
  },
  on(p, f, ms = 2000){      // f가 false를 돌려주면 그만 읽음
    if (DEMO && !inRun(p)) return void memWatch(p, f); if (!inRun(p)){ const off = poll(p, () => ms + Math.random() * 500, v => { if (f(v) === false) off(); }); return; }
    const o = { p, f, off:null }; runSubs.push(o); if (this.run) DEMO ? o.off = memWatch(full(p), f) : runRead();
  },
  setRun(r){
    if (!r || r === this.run) return; this.run = r; if (DEMO) runSubs.forEach(o => { o.off?.(); o.off = memWatch(full(o.p), o.f); }); else runRead();
    Object.keys(wait).forEach(p => { const v = wait[p]; delete wait[p]; this.set(p, v); });
  },
};
