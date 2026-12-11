/* 퀴즈 문항 — 보기 순서는 "낮음 → 높음" 순서로 적어야 전후 비교 점수가 맞게 나옵니다 */
(function () {
  const levelQuestions = [
    { q: 'Claude를 업무에 얼마나 쓰고 있나요?', short: 'Claude 활용',
      options: ['안 써 봤다', '가끔 질문만', '주 1~2회 업무에', '거의 매일'] },
    { q: 'AI로 한글·엑셀·PPT 파일을 바로 받아 본 적이 있나요?', short: '파일로 받기',
      options: ['처음 듣는다', '들어만 봤다', '한두 번 해 봤다', '자주 쓴다'] },
    { q: '스킬·예약하기 같은 기능을 알고 있나요?', short: '스킬·자동화',
      options: ['전혀 모른다', '이름만 안다', '써 본 적 있다', '업무에 쓰고 있다'] },
    { q: '바이어 메일·수출 자료 업무를 AI로 줄일 수 있을 것 같나요?', short: '업무 단축 기대',
      options: ['잘 모르겠다', '조금은', '꽤 많이', '확실히'] }
  ];

  window.QUIZZES = {
    pre: { title: '나의 Claude 활용 수준 (사전)', questions: levelQuestions },
    mid: {
      title: '내일 바로 써먹을 것은?',
      questions: [
        { q: '지금까지 배운 것 중 내일 바로 써먹을 것은?', short: '인기 기능',
          options: ['한글 공문 만들기', '원가 계산 엑셀', '바이어 메일 답장', '제안 PPT', '스킬 장착', '아티팩트 계산기'] }
      ]
    },
    post: { title: '나의 Claude 활용 수준 (사후)', questions: levelQuestions }
  };
})();
