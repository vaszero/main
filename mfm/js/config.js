/* =========================================================
   강의 기본 설정 — 이 파일만 고치면 됩니다
   ========================================================= */
window.LECTURE_CONFIG = {
  title: '평범한 나,<br>콘텐츠가 되다',
  subtitle: '나를 알리는 SNS 콘텐츠 실습 — 블로그 · 티스토리 · 네이버 클립',
  org: 'My First Media Project · Day 01',
  presenter: '정경',
  presenterOrg: '2026. 12. 14. (월) 13:30 – 16:30',

  // 단체 채팅방 링크. 넣으면 채팅방 장에 QR이 자동으로 생깁니다.
  chatUrl: '',
  // 링크 대신 QR 이미지를 쓸 때
  chatQrImage: 'images/chat-qr.png',
  chatName: '카카오톡 단톡방',

  // 허브 주소
  hubUrl: 'https://vaszero.github.io/main/mfm/hub.html',

  breakMinutes: 10,
  lectureMinutes: 180,

  // 응답 저장 위치 (Firebase 규칙상 kmold-2026 아래에 둡니다)
  roomId: 'kmold-2026/mfm',

  firebase: {
    projectId: 'kmold-ai-lecture',
    databaseURL: 'https://kmold-ai-lecture-default-rtdb.asia-southeast1.firebasedatabase.app'
  }
};
