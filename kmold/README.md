# AI 강의 웹앱 (시범판)

## 파일 구성
| 파일 | 역할 |
|---|---|
| `index.html` | 강사 화면 (슬라이드 35장) |
| `hub.html` | 수강생 허브 (프롬프트 복사, 퀴즈 응답) |
| `js/config.js` | **여기만 고치면 됨**: 제목, 강사 이름, 채팅방 링크, 쉬는 시간, Firebase |
| `js/hub-content.js` | 허브에 들어가는 프롬프트 문구 |
| `js/quizzes.js` | 퀴즈 문항 |
| `videos/` | 녹화 영상 넣는 곳 (아래 이름 그대로) |
| `images/` | 증명사진 전후, 연하장 예시 이미지 |

## 영상·이미지 파일 이름
- GPT 사용자 지정 지침은 영상 대신 **따라하기 애니메이션**(13번 장)으로 들어가 있습니다. 단계 글은 `js/walk.js` 맨 위 STEPS에서 고칩니다. 그 장에서 P를 누르면 처음부터 다시 재생됩니다.
- `videos/02-gpt-apps.mp4`: GPT 앱 연결
- `videos/03-claude-report.mp4`: Claude 보고서 만들기
- `videos/04-claude-skill.mp4`: Claude 스킬 만들기
- `videos/05-github-deploy.mp4`: GitHub 배포
- `images/profile.jpg`: 강사 사진 (2번 장)
- `images/chat-qr.png`: 단톡방 QR (넣어 둠)
- `images/safety-poster.jpg`, `images/idphoto-before.jpg`, `images/idphoto-after.jpg`, `images/newyear-card.jpg`

파일이 없으면 슬라이드에 "녹화 영상 자리"라는 표시가 나옵니다.
GitHub는 파일 하나당 100MB까지 올릴 수 있으니, 영상은 압축해서 넣으세요.

## 강사 단축키
→ / Space / PageDown: 다음 · ← / PageUp: 이전 · F: 전체화면 · B: 화면 검게 · P: 영상 재생
D: 가짜 응답 넣기(리허설) · Shift+R: 응답 전체 삭제 · H: 도움말

## 지금 상태: 데모 모드
Firebase를 연결하기 전에는 **같은 컴퓨터의 브라우저 창끼리만** 응답이 공유됩니다.
`index.html`과 `hub.html`을 각각 다른 창으로 열어 보면 실시간 동작을 확인할 수 있습니다.
실제 강의에서 휴대폰으로 응답을 받으려면 Firebase 연결과 GitHub 배포가 필요합니다.
