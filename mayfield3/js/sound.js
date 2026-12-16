// 파일 없이 브라우저가 직접 연주하는 소리. 첫 키 입력이나 클릭 뒤에 켜집니다.
let ac, out;
export function unlock(){ if (!ac){ ac = new AudioContext(); out = ac.createDynamicsCompressor(); out.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); decode(); begin(); }
const hz = n => 440 * Math.pow(2, (n - 69) / 12);
function tone(n, at, len, vol, type = 'triangle', dest = out, attack = .01){
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = hz(n);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + attack); g.gain.exponentialRampToValueAtTime(.0008, at + len); o.connect(g).connect(dest); o.start(at); o.stop(at + len + .05);
}
let stopFn = null;
export function stop(){ stopFn?.(); stopFn = null; }
// 호흡 음악: 받은 명상 음악(tex/breath.mp3). 못 불러왔으면 아래의 화음으로 대신함
let raw = null, med = null; fetch('tex/breath.mp3').then(r => r.ok ? r.arrayBuffer() : null).then(b => { raw = b; decode(); }).catch(() => {});
function decode(){ if (ac && raw){ const b = raw; raw = null; ac.decodeAudioData(b).then(d => { med = d; }, () => {}); } }
export function calm(sec){
  if (!ac) return; stop();
  if (med){ const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime; s.buffer = med; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 1); s.connect(g).connect(ac.destination); s.start(t);
    stopFn = () => { const n = ac.currentTime; g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0, n, .6); s.stop(n + 4); }; return; }
  const g = ac.createGain(), f = ac.createBiquadFilter(), t = ac.currentTime + .05; f.type = 'lowpass'; f.frequency.value = 1100; g.connect(f).connect(out);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 3); g.gain.setValueAtTime(1, t + sec - 4); g.gain.linearRampToValueAtTime(0, t + sec + 1);
  const ch = [[48,55,64,71],[45,52,60,67],[41,48,57,64],[43,50,59,62]];
  for (let i = 0; i * 5 < sec; i++){ const c = ch[i % 4]; c.forEach((n, k) => { tone(n, t + i * 5, 8, .09, 'sine', g, 2.2); tone(n + 12, t + i * 5 + .8 + k * .9, 4, .035, 'triangle', g, .05); }); }
  stopFn = () => { g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(0, ac.currentTime, .3); };
}
// 게임 음악: 징글벨(저작권이 끝난 곡)
export function jingle(sec){
  if (!ac) return; stop();
  const g = ac.createGain(); g.gain.value = .8; g.connect(out);
  const m = [[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],[77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],[76,1],[74,1],[74,1],[76,1],[74,2],[79,2]];
  const bass = [48,48,48,48,48,48,48,48,53,53,48,48,50,50,55,55], b = .27; let t = ac.currentTime + .05; const end = t + sec;
  for (let x = t, i = 0; x < end; x += b * 2, i++) tone(bass[i % 16], x, .3, .16, 'triangle', g);
  while (t < end) for (const [n, l] of m){ if (t >= end) break; tone(n, t, l * b * .95, .1, 'square', g); tone(n + 12, t, .12, .05, 'sine', g); t += l * b; }
  stopFn = () => g.gain.setTargetAtTime(0, ac.currentTime, .08);
}
export function beep(high){ if (ac) tone(high ? 84 : 72, ac.currentTime, high ? .6 : .2, .25, 'triangle'); }
let lastPop = 0;
export function pop(){ if (!ac || ac.currentTime - lastPop < .06) return; lastPop = ac.currentTime; tone(60 + Math.floor(Math.random() * 5) * 3, ac.currentTime, .12, .07, 'sine'); }
export function fanfare(){ if (!ac) return; stop(); const t = ac.currentTime + .1; [[67,0],[67,.16],[67,.32],[72,.48],[76,.8],[79,1.1],[84,1.4]].forEach(([n, d], i) => { tone(n, t + d, i > 5 ? 1.6 : .3, .16, 'square'); tone(n - 12, t + d, i > 5 ? 1.6 : .3, .14); }); }
// 전구가 달릴 때 나는 맑은 소리, 가면이 내려올 때와 트리가 켜질 때 소리
let lastCh = 0; const SC = [72,74,76,79,81,84,86,88,91];
export function chime(k = 0){ if (!ac || ac.currentTime - lastCh < .09) return; lastCh = ac.currentTime; const n = SC[k % 9], t = ac.currentTime; tone(n, t, 1.1, .1, 'sine'); tone(n + 12, t + .05, .9, .05, 'sine'); tone(n + 19, t + .1, .7, .03, 'sine'); }
export function drop(){ if (!ac) return; const t = ac.currentTime; [67,64,60,55].forEach((n, i) => tone(n, t + i * .22, 1.1, .1, 'sine', out, .03)); }
export function glow(){ if (!ac) return; const t = ac.currentTime; [60,64,67,72,76,79,84,88,91,96].forEach((n, i) => { tone(n, t + i * .12, 2.6, .09, 'sine', out, .03); tone(n + 12, t + i * .12 + .04, 1.6, .03, 'triangle', out, .03); }); }

// ---------- 트리 장면의 캐롤(모두 저작권이 끝난 곡, 다장조) ----------
// 글 쓰는 동안: 소나무야, 고요한 밤, 저 들 밖에 / 트리가 켜지면: 기쁘다 종소리 울려라, 징글벨
const CH = { C:[48,55,60,64], F:[41,53,57,60], G:[43,55,59,62], A:[45,52,57,60], D:[50,54,57,60] };
const TA = [[72,.75],[72,.25],[72,1],[74,1],[76,.75],[76,.25],[76,1.5],[76,.5],[74,.5],[76,.5],[77,1],[71,1]];
const SOFT = [
  { bpm:88, bar:3, pick:1, n:[[67,1],...TA,[74,1],[72,1],[67,1],...TA,[74,1],[72,1],[0,.5],[79,.5],[79,.5],[76,.5],[81,1.5],[79,.5],[79,.5],[77,.5],[77,1.5],[77,.5],[77,.5],[74,.5],[79,1.5],[77,.5],[77,.5],[76,.5],[76,1],[67,1],...TA,[74,1],[72,2]], c:'C C G C C C G C C G G C C C G C' },
  { bpm:92, bar:3, pick:0, n:[[67,1.5],[69,.5],[67,1],[64,3],[67,1.5],[69,.5],[67,1],[64,3],[74,2],[74,1],[71,3],[72,2],[72,1],[67,3],[69,2],[69,1],[72,1.5],[71,.5],[69,1],[67,1.5],[69,.5],[67,1],[64,3],[69,2],[69,1],[72,1.5],[71,.5],[69,1],[67,1.5],[69,.5],[67,1],[64,3],[74,2],[74,1],[77,1.5],[74,.5],[71,1],[72,3],[76,3],[72,1],[67,1],[64,1],[67,1.5],[65,.5],[62,1],[60,6]], c:'C C C C G G C C F F C C F F C C G G C C C G C C' },
  { bpm:96, bar:3, pick:1, n:[...[0,1].flatMap(() => [[64,.5],[62,.5],[60,1.5],[62,.5],[64,.5],[65,.5],[67,2],[69,.5],[71,.5],[72,1],[71,1],[69,1],[67,2],[69,.5],[71,.5],[72,1],[71,1],[69,1],[67,1],[69,1],[71,1],[72,1],[67,1],[65,1],[64,2]]),[64,.5],[62,.5],[60,1.5],[62,.5],[64,.5],[65,.5],[67,2],[72,.5],[71,.5],[69,2],[69,1],[67,3],[72,1],[71,1],[69,1],[67,1],[69,1],[71,1],[72,1],[67,1],[65,1],[64,3]], c:'C C F C F G C C C C F C F G C C C C F C F G C C' } ];
const DK = [[79,1.5],[77,.5],[76,1],[74,1],[72,1],[74,1],[76,1],[72,1]], DE = [[74,.5],[76,.5],[77,.5],[74,.5],[76,1.5],[74,.5],[72,1],[71,1],[72,2]], JB = [[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],[77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5]];
const BRIGHT = [
  { bpm:138, bar:4, half:1, pick:0, n:[...DK,...DE,...DK,...DE,[74,1.5],[76,.5],[77,1],[74,1],[76,1.5],[77,.5],[79,1],[74,1],[76,.5],[78,.5],[79,1],[81,.5],[83,.5],[84,1],[83,1],[81,1],[79,2],...DK,[81,.5],[81,.5],[81,.5],[81,.5],[79,1.5],[77,.5],[76,1],[74,1],[72,2]], c:'C C C C G C G C C C C C G C G C G G C G C D G G C C C C F C G C' },
  { bpm:152, bar:4, pick:0, n:[...JB,[76,1],[74,1],[74,1],[76,1],[74,2],[79,2],...JB,[79,1],[79,1],[77,1],[74,1],[72,4]], c:'C C C C F C D G C C C C F C G C' } ];
let want = null, on = null, mute = false, hall = null;
function room(){ if (hall) return hall; const L = ac.sampleRate * 2.4, b = ac.createBuffer(2, L, ac.sampleRate); for (let c = 0; c < 2; c++){ const d = b.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3.2); } hall = ac.createConvolver(); hall.buffer = b; const g = ac.createGain(); g.gain.value = .5; hall.connect(g).connect(out); return hall; }
function bell(n, t, v, g){ tone(n, t, 2.2, v, 'sine', g, .004); tone(n + 12, t, 1.3, v * .42, 'sine', g, .003); tone(n + 24, t, .5, v * .18, 'sine', g, .002); }
function song(s, at, g, bright){      // 한 곡을 예약하고 끝나는 시각을 돌려줌
  const q = 60 / s.bpm, st = s.bar / (s.half ? 2 : 1); let t = at; for (const [n, l] of s.n){ if (n) bell(n + (bright ? 0 : 12), t, bright ? .15 : .12, g); t += l * q; }
  s.c.split(' ').forEach((c, i) => { const b = at + (s.pick + i * st) * q, k = CH[c]; k.forEach((n, j) => tone(n, b, st * q * 1.25, j ? .028 : .06, j ? 'triangle' : 'sine', g, bright ? .05 : .35));
    for (let j = 0; j < st; j++){ tone(k[1 + j % 3] + 12, b + j * q, .9, bright ? .05 : .035, 'sine', g); if (bright){ tone(k[0], b + j * q, .22, j % 2 ? .04 : .11, 'triangle', g); [0, .5].forEach(h => jingleBell(b + (j + h) * q, h ? .016 : .03, g)); } } });
  return t;
}
let nz; function jingleBell(t, v, g){ if (!nz){ nz = ac.createBuffer(1, ac.sampleRate * .12, ac.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), e = ac.createGain(); s.buffer = nz; f.type = 'highpass'; f.frequency.value = 7500; e.gain.setValueAtTime(v * 2, t); e.gain.exponentialRampToValueAtTime(.0005, t + .1); s.connect(f).connect(e).connect(g); s.start(t); }
function begin(){
  if (!ac || on?.mode === want) return; const old = on; on = null; if (old){ clearTimeout(old.id); old.g.gain.cancelScheduledValues(ac.currentTime); old.g.gain.setTargetAtTime(0, ac.currentTime, .45); setTimeout(() => old.g.disconnect(), 3000); }
  if (!want) return; const bright = want === 'bright', l = bright ? BRIGHT : SOFT, g = ac.createGain(), me = on = { mode:want, g }; g.gain.value = mute ? 0 : 1; g.connect(out); g.connect(room()); let i = 0, t = ac.currentTime + (bright && old ? 1.9 : .5);
  (function more(){ if (on !== me) return; t = song(l[i++ % l.length], t, g, bright) + (bright ? .7 : 1.6); me.id = setTimeout(more, Math.max(200, (t - ac.currentTime - 1.2) * 1000)); })();
}
export function carol(mode){ want = mode; begin(); }
export function toggle(){ mute = !mute; if (on) on.g.gain.setTargetAtTime(mute ? 0 : 1, ac.currentTime, .25); return mute; }      // M: 캐롤 끄고 켜기
export const bus = () => ({ ac, out, med });
