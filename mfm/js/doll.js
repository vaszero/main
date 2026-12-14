/* 종이 인형 옷 입히기 — 그림 자료와 그리기 (학생 화면·선생님 화면 공용) */
window.DOLL = (function () {
  const IMG = 'images/doll/';
  const SIZE = {doll1:[235,626],doll2:[228,619],doll3:[242,644],doll4:[244,625],top1:[269,220],top2:[276,239],top3:[268,217],top4:[271,227],top5:[274,235],top6:[283,237],bot1:[161,299],bot2:[158,174],bot3:[158,299],bot4:[152,297],bot5:[154,300],bot6:[157,175],shoe1:[226,178],shoe2:[219,173],shoe3:[221,188],shoe4:[225,179],shoe5:[249,144],shoe6:[225,184],acc1:[204,156],acc2:[172,177],acc3:[183,145],acc4:[175,176],acc5:[199,252],acc6:[150,166],acc7:[194,88],acc8:[177,59]};
  // x: 가운데(인형 너비 기준), y: 위쪽(인형 키 기준), w: 너비(인형 너비 기준)
  const PLACE = {top1:{x:.5,y:.172,w:.98},top2:{x:.5,y:.172,w:1},top3:{x:.5,y:.172,w:.98},top4:{x:.5,y:.172,w:.98},top5:{x:.5,y:.172,w:1},top6:{x:.5,y:.172,w:1},
    bot1:{x:.5,y:.415,w:.82},bot2:{x:.5,y:.415,w:.84},bot3:{x:.5,y:.415,w:.82},bot4:{x:.5,y:.415,w:.82},bot5:{x:.5,y:.415,w:.82},bot6:{x:.5,y:.415,w:.84},
    shoe1:{x:.5,y:.86,w:.7},shoe2:{x:.5,y:.86,w:.7},shoe3:{x:.5,y:.85,w:.7},shoe4:{x:.5,y:.86,w:.7},shoe5:{x:.5,y:.9,w:.75},shoe6:{x:.5,y:.85,w:.7},
    acc1:{x:.52,y:-.085,w:.68,z:2,head:1},acc2:{x:.5,y:-.105,w:.56,z:2,head:1},acc3:{x:.5,y:-.06,w:.62,z:2,head:1},acc4:{x:.5,y:.02,w:.62,z:3,head:1},
    acc5:{x:.5,y:.17,w:.38,z:1,head:1},acc6:{x:.82,y:.3,w:.4,z:0},acc7:{x:.5,y:.098,w:.3,z:4,head:1},acc8:{x:.5,y:.05,w:.5,z:4,head:1}};
  // 인형마다 머리 위치가 조금씩 달라요 (머리 장식만 내림)
  const HEADDY = {doll1:0, doll2:.012, doll3:.034, doll4:.008};
  const ITEMS = {
    doll: [['doll1','긴 웨이브'],['doll2','단발 앞머리'],['doll3','높은 포니테일'],['doll4','양갈래 땋은 머리']],
    top:  [['top1','꽈배기 니트'],['top2','라벤더 후드'],['top3','줄무늬 티'],['top4','크리스마스 니트'],['top5','청재킷'],['top6','하늘색 패딩']],
    bot:  [['bot1','와이드 청바지'],['bot2','체크 스커트'],['bot3','카고 바지'],['bot4','조거 팬츠'],['bot5','코듀로이 바지'],['bot6','플리츠 스커트']],
    shoe: [['shoe1','흰 운동화'],['shoe2','메리제인'],['shoe3','갈색 부츠'],['shoe4','빨간 하이탑'],['shoe5','토끼 슬리퍼'],['shoe6','노란 장화']],
    head: [['acc1','산타 모자'],['acc2','니트 비니'],['acc3','고양이 머리띠'],['acc4','헤드폰']],
    acc:  [['acc5','줄무늬 목도리'],['acc6','미니 백팩'],['acc7','동그란 안경'],['acc8','별 머리핀']],
    bg:   [['bg1','크리스마스 거실'],['bg2','눈 오는 거리'],['bg3','카페'],['bg4','내 방']]
  };
  const ORDER = {shoe:1, bot:2, top:3};
  function cat(id) { return id.replace(/\d+$/, ''); }

  /* 종이 인형 무대 그리기: el 안에 인형과 옷을 겹쳐 놓아요 */
  function stage(el, s) {
    const [W, H] = SIZE[s.doll];
    const pieces = [s.shoe, s.bot, s.top, s.head].concat(s.acc || []).filter(Boolean);
    pieces.sort(function (a, b) {
      const za = ORDER[cat(a)] || 10 + (PLACE[a].z || 0), zb = ORDER[cat(b)] || 10 + (PLACE[b].z || 0);
      return za - zb;
    });
    let html = '<img class="pd-doll" src="' + IMG + s.doll + '.webp" alt="" style="width:100%;display:block">';
    pieces.forEach(function (id) {
      const p = PLACE[id], w = p.w, sz = SIZE[id];
      const dy = p.head ? HEADDY[s.doll] : 0;
      const left = (p.x - w / 2) * 100, top = (p.y + dy) * 100 * 1;   // top은 키 기준
      html += '<img class="pd-piece" src="' + IMG + 'w/' + id + '.webp" alt="" style="position:absolute;left:' + left + '%;top:' + top + '%;width:' + w * 100 + '%">';
    });
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.aspectRatio = W + ' / ' + H;
    el.innerHTML = html;
  }

  /* 손 흔드는 그림 파일 이름 */
  function wave(s) {
    const h = s.head ? s.head.replace('acc', '') : '0';
    return IMG + 'wave/' + s.doll.replace('doll', 'd') + '_' + s.top.replace('top', 't') + '_h' + h + '.webp';
  }

  /* "안녕 나는 ○○야" — 받침이 있으면 "이야" */
  function hello(name) {
    name = String(name || '').trim();
    const c = name.charCodeAt(name.length - 1);
    const jong = c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0;
    return '안녕 나는 ' + name + (jong ? '이야' : '야') + '!';
  }

  return { IMG: IMG, ITEMS: ITEMS, SIZE: SIZE, stage: stage, wave: wave, hello: hello, cat: cat };
})();
