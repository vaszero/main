/* =========================================================
   실시간 저장소
   - Firebase 설정이 있으면: 모든 기기 실시간 공유
   - 없으면 "데모 모드": 같은 컴퓨터 브라우저 창끼리만 공유 (리허설용)
   ========================================================= */
window.Store = (function () {
  const cfg = window.LECTURE_CONFIG || {};
  const room = cfg.roomId || 'lecture';
  const LS_A = 'lec_answers_' + room;
  const LS_C = 'lec_current_' + room;
  const listeners = { answers: [], current: [] };
  let mode = 'local';
  let db = null;
  let lastAnswers = {};
  let lastCurrent = null;

  function readLS(k, d) {
    try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; }
  }
  function emit(type, data) {
    if (type === 'answers') lastAnswers = data || {};
    if (type === 'current') lastCurrent = data;
    listeners[type].forEach(function (f) { try { f(data); } catch (e) { console.error(e); } });
  }
  function loadScript(src) {
    return new Promise(function (res, rej) {
      const s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }

  window.addEventListener('storage', function (e) {
    if (mode !== 'local') return;
    if (e.key === LS_A) emit('answers', readLS(LS_A, {}));
    if (e.key === LS_C) emit('current', readLS(LS_C, null));
  });

  async function init() {
    if (cfg.firebase && cfg.firebase.databaseURL) {
      try {
        const v = '10.12.2';
        await loadScript('https://www.gstatic.com/firebasejs/' + v + '/firebase-app-compat.js');
        await loadScript('https://www.gstatic.com/firebasejs/' + v + '/firebase-database-compat.js');
        firebase.initializeApp(cfg.firebase);
        db = firebase.database();
        mode = 'firebase';
        db.ref(room + '/answers').on('value', function (s) { emit('answers', s.val() || {}); });
        db.ref(room + '/current').on('value', function (s) { emit('current', s.val()); });
        return;
      } catch (e) {
        console.warn('Firebase 연결 실패 → 데모 모드로 전환', e);
        mode = 'local';
      }
    }
    setTimeout(function () {
      emit('answers', readLS(LS_A, {}));
      emit('current', readLS(LS_C, null));
    }, 0);
  }

  function submit(quizId, sid, answers) {
    const rec = { a: answers, t: Date.now() };
    if (mode === 'firebase') return db.ref(room + '/answers/' + quizId + '/' + sid).set(rec);
    const all = readLS(LS_A, {});
    (all[quizId] = all[quizId] || {})[sid] = rec;
    localStorage.setItem(LS_A, JSON.stringify(all));
    emit('answers', all);
    return Promise.resolve();
  }

  function setCurrent(cur) {
    if (lastCurrent && lastCurrent.slide === cur.slide && lastCurrent.step === cur.step) return;
    const rec = Object.assign({ t: Date.now() }, cur);
    if (mode === 'firebase') { db.ref(room + '/current').set(rec); return; }
    localStorage.setItem(LS_C, JSON.stringify(rec));
    lastCurrent = rec;
  }

  function resetAnswers() {
    if (mode === 'firebase') return db.ref(room + '/answers').remove();
    localStorage.removeItem(LS_A);
    emit('answers', {});
  }

  return {
    init: init,
    submit: submit,
    setCurrent: setCurrent,
    resetAnswers: resetAnswers,
    onAnswers: function (f) { listeners.answers.push(f); },
    onCurrent: function (f) { listeners.current.push(f); },
    get answers() { return lastAnswers; },
    get mode() { return mode; },
    get db() { return db; },
    get room() { return room; }
  };
})();

/* 응답 집계 도우미 (슬라이드·허브 공용) */
window.tallyQuiz = function (quiz, byUser) {
  const counts = quiz.questions.map(function (q) { return q.options.map(function () { return 0; }); });
  let n = 0;
  Object.keys(byUser || {}).forEach(function (sid) {
    const a = byUser[sid] && byUser[sid].a;
    if (!a) return;
    n++;
    Object.keys(a).forEach(function (i) {
      const v = a[i];
      if (counts[i] && counts[i][v] != null) counts[i][v]++;
    });
  });
  return { counts: counts, n: n };
};
