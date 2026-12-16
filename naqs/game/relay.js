/* 휴대폰과 강사 화면의 직접 연결이 막힌 인터넷에서 쓰는 중계 연결 (MQTT, 보안 웹 접속) */
window.Relay = (() => {
  const B = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'], E = new TextEncoder(), D = new TextDecoder(), T = r => 'kailea-naqs-9f3c7b/' + r + '/';
  const rid = () => Math.random().toString(36).slice(2, 12), str = s => { const b = E.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
  const pkt = (h, body) => { const o = [h]; let n = body.length; do { let x = n % 128; n = n / 128 | 0; if (n) x |= 128; o.push(x); } while (n); const u = new Uint8Array(o.length + body.length); u.set(o); u.set(body, o.length); return u; };
  function mq(url, subs, onmsg, onup, ondown) {
    let w, buf = new Uint8Array(0), up = false, dead = false, ping, to; const m = { get up() { return up; }, pub(t, o) { if (up && w.readyState === 1 && w.bufferedAmount < 2e5) w.send(pkt(0x30, [...str(t), ...E.encode(JSON.stringify(o))])); }, end() { fin(1); } };
    function fin(q) { if (dead) return; dead = true; up = false; clearInterval(ping); clearTimeout(to); try { w.close(); } catch (e) { } if (!q) ondown(); }
    try { w = new WebSocket(url, 'mqtt'); } catch (e) { setTimeout(fin, 0); return m; }
    w.binaryType = 'arraybuffer'; to = setTimeout(fin, 8000); w.onerror = w.onclose = () => fin();
    w.onopen = () => w.send(pkt(0x10, [0, 4, 77, 81, 84, 84, 4, 2, 0, 40, ...str('sn' + rid())]));
    w.onmessage = e => {
      const a = new Uint8Array(e.data), j = new Uint8Array(buf.length + a.length); j.set(buf); j.set(a, buf.length); buf = j;
      for (;;) { let n = 0, k = 1, s = 1, x; if (buf.length < 2) return; do { if (k >= buf.length) return; x = buf[k++]; n += (x & 127) * s; s *= 128; } while (x & 128); if (buf.length < k + n) return; const h = buf[0] >> 4, p = buf.slice(k, k + n); buf = buf.slice(k + n);
        if (h === 2) { if (p[1]) { fin(); return; } w.send(pkt(0x82, [0, 1, ...subs.flatMap(t => [...str(t), 0])])); }
        else if (h === 9) { up = true; clearTimeout(to); ping = setInterval(() => { try { w.send(new Uint8Array([0xC0, 0])); } catch (e) { } }, 20000); onup(m); }
        else if (h === 3) { const l = p[0] << 8 | p[1]; let o; try { o = JSON.parse(D.decode(p.slice(2 + l))); } catch (e) { continue; } onmsg(o, D.decode(p.slice(2, 2 + l))); } }
    }; return m;
  }
  const ev = () => { const H = {}; return { open: false, on(n, f) { (H[n] = H[n] || []).push(f); }, fire(n, x) { (H[n] || []).forEach(f => f(x)); } }; };
  /* 강사 화면: 두 중계 서버에서 함께 기다림 */
  function host(room, onconn, state) {
    const L = T(room), cs = new Map(), M = []; let off = false; const sid = rid();
    const go = k => { if (off) return; M[k] = mq(B[k], [L + 'h'], o => {
      if (!o || typeof o.i !== 'string' || !/^[a-z0-9]{4,14}$/.test(o.i)) return; let c = cs.get(o.i); const out = x => M[k].pub(L + 'p/' + o.i, x);
      if (o.o) { if (!c) { if (cs.size > 400) return; c = ev(); c.relay = true; c.open = true; c.send = d => out({ d }); c.close = () => { if (!c.open) return; c.open = false; cs.delete(o.i); out({ x: 1 }); c.fire('close'); }; cs.set(o.i, c); onconn(c); } c.t = Date.now(); out({ o: 1 }); return; }
      if (!c) { out({ x: 1 }); return; } c.t = Date.now(); if (o.d) c.fire('data', o.d);
    }, m => m.pub(L + 'a', { hb: sid, s: state() }), () => setTimeout(() => go(k), 2500)); };
    B.forEach((_, k) => go(k)); const all = () => M.forEach(m => m.pub(L + 'a', { hb: sid, s: state() })); const hb = setInterval(() => { all(); const n = Date.now(); cs.forEach((c, i) => { if (n - c.t > 60000) { c.open = false; cs.delete(i); c.fire('close'); } }); }, 3000);
    return { all, stop() { off = true; clearInterval(hb); M.forEach(m => m.end()); }, get n() { return cs.size; } };
  }
  /* 휴대폰 */
  function connect(room, k, me) {
    const L = T(room), i = rid(), c = ev(); c.relay = true; let seen = Date.now(), done = false, kt, rt, last = '', t1 = 0; const shut = () => { if (done) return; done = true; const w = c.open; c.open = false; clearInterval(kt); clearInterval(rt); m.end(); c.fire('close', w); };
    const m = mq(B[k % B.length], [L + 'p/' + i, L + 'a'], (o, t) => { seen = Date.now(); if (o.x && t !== L + 'a') { shut(); return; } if (o.o && !c.open) { c.open = true; t1 = Date.now(); clearInterval(rt); c.fire('open'); } if (o.d) { last = o.d.p + (o.d.r || ''); c.fire('data', o.d); } else if (o.s && c.open && Date.now() - t1 > 2500) { const s = Object.assign({}, o.s); if (s.z) { s.r = s.z[me]; delete s.z; } const k = s.p + (s.r || ''); if (k !== last) { last = k; c.fire('data', s); } } }, () => { const ask = () => m.pub(L + 'h', { i, o: 1 }); ask(); rt = setInterval(ask, 2000); }, shut);
    c.send = d => m.pub(L + 'h', { i, d }); c.close = shut; kt = setInterval(() => { if (c.open && Date.now() - seen > 12000) shut(); }, 1500); return c;
  }
  return { host, connect };
})();
