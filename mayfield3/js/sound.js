// 파일 없이 브라우저가 직접 연주하는 소리. 첫 키 입력이나 클릭 뒤에 켜집니다.
let ac, out;
export function unlock(){ if (!ac){ ac = new AudioContext(); out = ac.createDynamicsCompressor(); out.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); }
const hz = n => 440 * Math.pow(2, (n - 69) / 12);
function tone(n, at, len, vol, type = 'triangle', dest = out, attack = .01){
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = hz(n);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + attack); g.gain.exponentialRampToValueAtTime(.0008, at + len); o.connect(g).connect(dest); o.start(at); o.stop(at + len + .05);
}
let stopFn = null;
export function stop(){ stopFn?.(); stopFn = null; }
// 호흡 음악: 느리게 겹치는 화음
export function calm(sec){
  if (!ac) return; stop();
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
