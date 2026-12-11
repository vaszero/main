/* =========================================================
   강의 기본 설정 — 이 파일만 고치면 됩니다
   ========================================================= */
window.LECTURE_CONFIG = {
  title: 'Claude로<br>무역 업무 2배 빠르게',
  subtitle: '파일·도구·자동화·영상까지 · 4시간 실전 과정',
  org: '한국농수산무역협회',
  presenter: '정경',
  presenterOrg: '바스제로 컨설팅',

  // 단체 채팅방 QR 그림
  chatUrl: '',
  chatQrImage: 'images/chat-qr.png',
  chatName: '강의 단체 채팅방',

  // 허브 주소
  hubUrl: 'https://vaszero.github.io/main/trade/hub.html',

  // 쉬는 시간(분) · 전체 강의 시간(분)
  breakMinutes: 10,
  lectureMinutes: 240,

  // 실시간 저장 위치 (데이터베이스 규칙이 kmold-2026 아래만 허용해서 그 안에 trade 칸을 씀)
  roomId: 'kmold-2026/trade',

  firebase: {
    projectId: 'kmold-ai-lecture',
    databaseURL: 'https://kmold-ai-lecture-default-rtdb.asia-southeast1.firebasedatabase.app'
  }
};
