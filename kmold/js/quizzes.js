/* 퀴즈 문항 — 보기 순서는 "낮음 → 높음" 순서로 적어야 전후 비교 점수가 맞게 나옵니다 */
(function () {
  const levelQuestions = [
    { q: 'ChatGPT를 업무에 얼마나 쓰고 있나요?', short: 'ChatGPT 활용',
      options: ['안 써 봤다', '검색처럼 가끔', '주 1~2회 업무에', '거의 매일'] },
    { q: 'Claude를 알고 계신가요?', short: 'Claude 이해',
      options: ['처음 들어본다', '이름만 안다', '써 본 적 있다', '업무에 쓰고 있다'] },
    { q: 'AI에게 업무 요청을 정확하게 쓸 자신이 있나요?', short: '요청 쓰기 자신감',
      options: ['전혀 없다', '조금 있다', '보통이다', '자신 있다'] },
    { q: '내 반복 업무(보고서·메일·엑셀)를 AI로 줄일 수 있을 것 같나요?', short: '업무 단축 기대',
      options: ['잘 모르겠다', '조금은', '꽤 많이', '확실히'] }
  ];

  window.QUIZZES = {
    pre: { title: '나의 AI 활용 수준 (사전)', questions: levelQuestions },
    mid: {
      title: '1부에서 바로 써먹을 것은?',
      questions: [
        { q: '1부에서 내일 바로 써먹을 것은?', short: '1부 인기 기능',
          options: ['개인 맞춤 설정', '요청 4칸 공식', '영문 메일·번역', '불량 데이터 분석', '안전 포스터·이미지', '앱(플러그인) 연결'] }
      ]
    },
    post: { title: '나의 AI 활용 수준 (사후)', questions: levelQuestions }
  };
})();
