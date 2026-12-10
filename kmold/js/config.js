/* =========================================================
   강의 기본 설정 — 이 파일만 고치면 됩니다
   ========================================================= */
window.LECTURE_CONFIG = {
  title: 'ChatGPT로 묻고,<br>Claude로 일한다',
  subtitle: '금형 현장 AI 실무 교육 · 2시간',
  org: '한국금형산업협동조합 · 뿌리ISC',
  presenter: '정경',
  presenterOrg: '바스제로 컨설팅',

  // 단체 채팅방(카카오톡 오픈채팅 등) 링크. 넣으면 채팅방 장에 QR이 자동으로 생깁니다.
  chatUrl: '',
  // 링크 대신 QR 이미지를 쓸 때: 이 경로에 QR 그림 파일을 넣으면 그대로 보여 줍니다
  chatQrImage: 'images/chat-qr.png',
  chatName: '강의 단체 채팅방',

  // 허브 주소. 비워두면 지금 슬라이드 주소 기준으로 자동 계산합니다.
  hubUrl: 'https://vaszero.github.io/main/kmold/hub.html',

  // 쉬는 시간(분)
  breakMinutes: 10,
  // 전체 강의 시간(분) · 상단 시계의 "남은 시간" 계산용
  lectureMinutes: 120,

  // 강의마다 바꾸면 응답이 따로 저장됩니다
  roomId: 'kmold-2026',

  // 실시간 응답용 Firebase 설정. 비워두면(null) "데모 모드"로 동작합니다.
  firebase: {
    projectId: 'kmold-ai-lecture',
    databaseURL: 'https://kmold-ai-lecture-default-rtdb.asia-southeast1.firebasedatabase.app'
  }
};
