/* 교과별 합치기 게임: 미리 만든 게임(prototypes/games/)과 Gemini에 줄 제작 프롬프트. */
(() => {
  'use strict';
  const games = [
    {id:'korean', subject:'국어', title:'음운에서 글까지', stages:['음운','음절','단어','문장','문단','글']},
    {id:'english', subject:'영어', title:'Letter에서 Paragraph까지', stages:['Letter','Word','Phrase','Sentence','Paragraph']},
    {id:'math', subject:'수학', title:'점에서 입체까지', stages:['점','선','면','입체']},
    {id:'science', subject:'과학', title:'세포에서 개체까지', stages:['세포','조직','기관','기관계','개체']},
    {id:'social', subject:'사회', title:'개인에서 국제 사회까지', stages:['개인','가족','지역 사회','국가','국제 사회']},
    {id:'history', subject:'역사', title:'무리에서 중앙 집권 국가까지', stages:['무리','부족','군장 국가','연맹 왕국','중앙 집권 국가']},
    {id:'ethics', subject:'도덕', title:'자신에서 자연·초월까지', stages:['자신과의 관계','타인과의 관계','사회·공동체와의 관계','자연·초월과의 관계']},
    {id:'techhome', subject:'기술·가정', title:'영양소에서 식생활까지', stages:['영양소','식품','식품군','식단','식생활']},
    {id:'info', subject:'정보', title:'비트에서 기가바이트까지', stages:['비트','바이트','킬로바이트','메가바이트','기가바이트']},
    {id:'music', subject:'음악', title:'음에서 큰악절까지', stages:['음','마디','동기','작은악절','큰악절']},
    {id:'art', subject:'미술', title:'점에서 작품까지', stages:['점','선','면','형','작품']},
    {id:'pe', subject:'체육', title:'움직임에서 경기까지', stages:['기본 움직임','기술','전술','경기']}
  ];

  const answerFormat = `[답하는 방법]
- 완성한 게임 전체를 HTML 파일 하나(CSS와 JavaScript 포함)로 만들어, \`\`\`html 코드 블록 하나에 <!DOCTYPE html>부터 </html>까지 빠짐없이 넣어 주세요.
- 코드 블록 아래에 수업에서 쓰는 방법을 세 줄 안으로 적어 주세요.
- Canvas를 쓸 수 있으면 Canvas 미리보기로도 보여 주세요.`;

  function buildGamePrompt(game, stages) {
    const list = (stages && stages.length >= 3 ? stages : game.stages);
    const title = `${list[0]}에서 ${list[list.length - 1]}까지`;
    return `중학교 ${game.subject} 수업 도입에 쓸 합치기 게임을 HTML 파일 하나로 만들어 주세요. 같은 단계 공 둘이 부딪히면 다음 단계 공 하나가 되는 게임이에요.

[교과 내용]
- 교과: ${game.subject}
- 게임 제목: ${title}
- 단계(작은 것 → 큰 것): ${list.join(' → ')}
- 두 공이 합쳐질 때 새 단계 이름과 한 줄 설명(20자 안팎, 해요체)을 2초 동안 띄워 주세요. 앞 단계와 어떤 관계인지 사실에 맞게 쓰고, 교과서에 없는 숫자나 사실은 지어내지 마세요.

[화면]
- 위에 제목과 점수, 가운데에 통, 통 위에 떨어뜨릴 다음 공, 아래에 단계 순서 줄을 두세요.
- 공은 원과 단계 이름 글자로만 그려 주세요. 단계가 오를수록 공이 커지고 색이 달라져요. 글자는 공 안에 들어가게 맞춰 주세요.
- 과일 그림, 다른 게임의 이름과 그림, 외부 그림 주소, 외부 스크립트, 외부 글꼴은 쓰지 마세요.
- 글자는 16px 이상, 단추는 44px 이상으로 하고, 휴대폰과 PC 화면에서 모두 보이게 해 주세요.

[동작]
1. 통 위를 누르거나 끌다가 놓으면 그 자리에 공이 떨어져요(마우스와 터치 모두). 공이 자리 잡기 전 0.5초 동안은 다음 공을 놓지 못해요.
2. 공은 중력으로 떨어져 벽, 바닥, 다른 공과 부딪혀 쌓여요. 원끼리 겹치면 서로 밀어내는 간단한 물리면 충분해요.
3. 같은 단계 공 둘이 닿으면 둘이 사라지고 다음 단계 공 하나가 생겨요. 닿음 검사는 밀어내기보다 먼저 하고, 중심 거리가 두 반지름의 합 + 2px 안이면 닿은 것으로 봐 주세요. 점수는 새 단계 번호만큼 더해요.
4. 다음 공은 첫째와 둘째 단계 가운데 무작위로 정해요.
5. 마지막 단계 공이 생기면 「완성!」 끝 화면, 공이 통 위 선을 넘은 채 2초 머물면 「다시 해 볼까요?」 끝 화면을 보여 주고 점수와 「다시 하기」 단추를 넣어 주세요.
6. 저장, 로그인, 이름 입력, 서버, 외부 서비스 없이 canvas와 requestAnimationFrame으로 만들어 주세요.

${answerFormat}`;
  }

  function buildGameRevision(game, extra) {
    return `방금 만든 「${game.subject}」 합치기 게임을 고쳐 주세요. 이미 잘 되는 동작은 그대로 두세요.
- 같은 단계 공 둘이 닿으면 꼭 합쳐지는지, 끝 화면과 「다시 하기」가 되는지 다시 확인해 주세요.${extra ? `\n- 더 바꿀 점: ${extra}` : ''}

${answerFormat}`;
  }

  window.MERGE_GAMES = games;
  window.ANSWER_FORMAT_APP = answerFormat.replace(/게임/g, '앱');
  window.buildGamePrompt = buildGamePrompt;
  window.buildGameRevision = buildGameRevision;
})();
