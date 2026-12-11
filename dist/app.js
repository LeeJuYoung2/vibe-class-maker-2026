(() => {
  'use strict';

  /* ---------- 자료 ---------- */
  const SUBJECTS = ['국어','영어','수학','과학','사회','역사','도덕','기술·가정','정보','음악','미술','체육'];
  const STUDENT = '학생 프로젝트';
  const DATA = window.CURRICULUM;
  const SP = window.STUDENT_PROJECT;
  const SHOWCASES = window.SHOWCASES || [];
  const GAMES = window.MERGE_GAMES || [];
  const SETTINGS = Object.freeze({minutes:'30', level:'기본', mode:'개별'});
  const GEMINI = 'https://gemini.google.com/app';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  const IMG = {
    '국어':['korean-conflict','교실 칠판 앞에서 두 학생이 서로 다른 의견을 말하고, 위로 두 갈래 화살표가 갈라지는 그림'],
    '영어':['english-town','도서관, 공원, 박물관이 길로 이어진 동네에서 학생이 빈 안내판을 가리키며 지도를 든 친구에게 길을 알려 주는 그림'],
    '수학':['math-proportion','모눈 좌표평면에 원점을 지나는 직선 두 개와 반비례 곡선, 조절 막대와 빈 표가 있는 그림'],
    '과학':['science-force','떨어지는 공, 손으로 늘린 용수철, 미끄러지는 상자, 물에 뜬 공을 네 칸에 나눠 그린 그림'],
    '사회':['social-map','대륙 지도 위로 기후, 지형, 도시를 나타낸 투명한 판 세 장이 겹쳐 있고 학생이 돋보기로 보는 그림'],
    '역사':['history-settlement','큰 강가 정착지에서 물을 긷고, 곡식을 기르고, 배로 짐을 나르고, 흙판에 기록을 새기는 사람들 그림'],
    '도덕':['ethics-talk','둥근 탁자에 둘러앉은 네 학생의 모둠 토의와 빈 말풍선 둘, 옆의 온도계 그림'],
    '기술·가정':['techhome-meal','밥, 나물, 달걀과 생선, 우유가 칸마다 담기고 한 칸이 빈 식판 그림'],
    '정보':['info-data','높이가 다른 색깔 책 더미 네 개와 같은 색 가로 막대그래프, 빈 표가 이어진 그림'],
    '음악':['music-rhythm','두 줄로 놓인 리듬 칸과 악기를 연주하는 학생들 그림'],
    '미술':['art-poster','이젤 위 장터 포스터에 점선 격자가 겹쳐 있고 색 조각이 떠 있으며 학생이 돋보기로 관찰하는 그림'],
    '체육':['pe-intensity','준비 운동, 달리기, 그늘에서 물 마시기, 정리 운동 네 장면과 아래 반원 다이얼 그림'],
    [STUDENT]:['student-access','도서관 입구 경사로 앞에서 작은 안내판을 올려다보는 학생과 휠체어를 탄 학생, 책 그림이 큰 새 안내판을 붙이는 손 그림']
  };

  const IDEA_STEPS = {
    '조작·탐구':['상황을 살펴보고 결과를 먼저 예상해요.','조건을 직접 바꿔 화면이 어떻게 달라지는지 확인해요.','예상과 결과를 비교하고 달라진 이유를 한 문장으로 설명해요.'],
    '분류·비교':['사례나 자료의 특징을 살펴봐요.','직접 나누거나 두 사례를 비교하고 기준과 근거를 적어요.','결과를 확인하고 같은 기준을 다른 사례에도 적용해요.'],
    '상황·선택':['상황과 해결할 목표를 확인해요.','선택지를 고르거나 조건을 바꿔 해결해 봐요.','선택에 따른 결과와 이유를 확인하고 다시 해 봐요.'],
    '제작·설계':['만들 결과물의 목표와 쓸 자료를 확인해요.','직접 놓거나 입력해 첫 결과물을 만들어요.','미리보기로 확인하고 한 번 고쳐요.'],
    '피드백·성찰':['먼저 내 예상이나 답, 해석을 남겨요.','결과나 다른 해석과 비교해 차이와 근거를 찾아요.','고친 점과 배운 점을 한 문장으로 정리해요.']
  };

  const BUILD_LINES = {
    app:['화면 뼈대 만들기','장면과 자료 넣기','누르고 바꾸는 동작 잇기','미리보기로 확인하기'],
    game:['공과 통 그리기','떨어뜨리고 쌓기','같은 단계 공 합치기','끝 화면 넣기']
  };
  const BUILD_STAGES = ['뼈대','장면','동작','완성'];

  /* 해라체 끝말을 화면에서만 해요체로 바꿔 보여 줘요(프롬프트 원문은 그대로). */
  const END_MAP = {'준다':'줘요','본다':'봐요','살펴본다':'살펴봐요','바꾼다':'바꿔요','만든다':'만들어요','고친다':'고쳐요','조합된다':'조합돼요','채운다':'채워요','가려낸다':'가려내요','남긴다':'남겨요','짝짓는다':'짝지어요','찾는다':'찾아요','적는다':'적어요','나눈다':'나눠요','묶는다':'묶어요','듣는다':'들어요','고른다':'골라요','있다':'있어요'};
  const SAY = Object.assign({
    '학습자가 조건을 바꾸면 결과가 즉시 시각적으로 반영되게 한다.':'조건을 바꾸면 결과가 바로 화면에 나타나요.',
    '학생이 직접 분류하거나 두 사례를 비교하고 근거를 적게 한다.':'학생이 직접 나누거나 두 사례를 비교하고 근거를 적어요.',
    '선택에 따라 다른 결과를 보고, 그 이유를 설명하게 한다.':'선택에 따라 달라지는 결과를 보고 이유를 설명해요.',
    '학습자가 직접 배치·입력해 결과물을 만들고 수정할 수 있게 한다.':'학생이 직접 놓거나 입력해 결과물을 만들고 고쳐요.',
    '학생이 예측과 결과 또는 여러 해석을 비교하고 성찰을 남기게 한다.':'학생이 예상과 결과, 여러 해석을 비교하고 돌아본 내용을 남겨요.',
    '입력한 내용이 제안 카드에 즉시 반영되고 완성한 문구를 복사할 수 있다.':'입력한 내용이 제안 카드에 바로 반영되고, 완성한 문구를 복사할 수 있어요.',
    '학생이 경로별 조건을 직접 입력하면 비교표가 바뀌고 더 확인할 점을 적게 한다.':'학생이 경로별 조건을 입력하면 비교표가 바뀌고, 더 확인할 점도 적을 수 있어요.',
    '장소와 점검 항목을 고르면 기록 카드가 쌓이고 확인이 필요한 항목을 모아 보여 준다.':'장소와 점검 항목을 고르면 기록 카드가 쌓이고, 확인할 항목을 모아 보여 줘요.',
    '설정을 바꾸면 표지 미리보기가 즉시 달라지고 바꾼 이유를 적게 한다.':'설정을 바꾸면 표지 미리보기가 바로 달라지고, 바꾼 이유를 적을 수 있어요.',
    '필요성·이용 영향·추가 확인 사항을 선택하면 비교판이 바뀌고 선택 근거를 적게 한다.':'필요성, 이용 영향, 더 확인할 점을 고르면 비교판이 바뀌고, 고른 근거를 적을 수 있어요.'
  }, window.SAY || {});
  function say(text) {
    if (!text) return '';
    const t = String(text).trim();
    if (SAY[t]) return SAY[t];
    const body = t.replace(/\.$/, '');
    const m = body.match(/^(.*?)(\S+)$/);
    if (!m) return t;
    const [, head, last] = m;
    let out = END_MAP[last];
    if (!out && /된다$/.test(last)) out = last.replace(/된다$/, '돼요');
    if (!out && /한다$/.test(last)) out = last.replace(/한다$/, '해요');
    return out ? `${head}${out}.` : t;
  }

  /* ---------- 아이콘(직접 그린 선 아이콘) ---------- */
  const ICONS = {
    arrowRight:'<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    arrowLeft:'<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
    external:'<path d="M7 17 17 7"/><path d="M9 7h8v8"/>',
    copy:'<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9"/>',
    check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    download:'<path d="M12 4v11"/><path d="m7 10.5 5 5 5-5"/><path d="M5 20h14"/>',
    chevronDown:'<path d="m6 9 6 6 6-6"/>',
    home:'<path d="M4 11.5 12 4.5l8 7"/><path d="M6.5 10v9.5h11V10"/>',
    clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    play:'<path d="M8 5.5v13l10.5-6.5z"/>',
    eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
    rotate:'<path d="M4 5v5h5"/><path d="M5.2 15a7.5 7.5 0 1 0 1.4-7.6L4 10"/>',
    trash:'<path d="M5 7h14"/><path d="M10 11v6M14 11v6"/><path d="M6.5 7l1 12.5h9l1-12.5"/><path d="M9.5 7V4.5h5V7"/>'
  };
  const icon = (name) => `<svg class="i i-${name}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
  function paintIcons(root = document) {
    root.querySelectorAll('[data-icon]').forEach((node) => {
      node.outerHTML = icon(node.dataset.icon);
    });
  }

  /* ---------- 도움 함수 ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const enc = encodeURIComponent;
  /* 받침이 없거나 ㄹ 받침이면 「로」, 아니면 「으로」 */
  function ro(word) {
    const ch = word.charCodeAt(word.length - 1);
    if (ch < 0xAC00 || ch > 0xD7A3) return `${word}로`;
    const jong = (ch - 0xAC00) % 28;
    return `${word}${jong === 0 || jong === 8 ? '로' : '으로'}`;
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const view = $('#view');

  const unitOf = (subject, grade) => subject === STUDENT ? SP : DATA.find((u) => u.subject === subject && u.grade === grade);
  const showcaseOf = (subject) => SHOWCASES.find((s) => s.subject === subject);
  const showcaseAt = (subject, grade, idea) => SHOWCASES.find((s) => s.subject === subject && s.grade === grade && s.idea === idea);
  const gameOf = (subject) => GAMES.find((g) => g.subject === subject);
  const imgOf = (subject) => `img/examples/${IMG[subject][0]}.webp`;
  const altOf = (subject) => IMG[subject][1];
  const appSubjects = [...SUBJECTS, STUDENT];

  function appPrompt(subject, grade, index) {
    const unit = unitOf(subject, grade);
    const idea = unit.ideas[index];
    const sc = showcaseAt(subject, grade, index);
    let text;
    if (sc && sc.prompt) {
      text = sc.prompt.replace(/{{(unit|standard|focus|minutes|level|mode)}}/g, (_, k) => ({
        unit: unit.unit,
        standard: unit.standard ? `${unit.standard.code} ${unit.standard.text}` : '',
        focus: unit.focus, minutes: SETTINGS.minutes, level: SETTINGS.level, mode: SETTINGS.mode
      })[k]);
    } else if (subject === STUDENT) {
      text = window.buildStudentPrompt(unit, idea, index, SETTINGS);
    } else {
      text = window.buildUnitPrompt(unit, idea, index, SETTINGS);
    }
    return `${text.trim()}\n\n${window.ANSWER_FORMAT_APP}`;
  }
  function appRevision(subject, grade, index, extra) {
    const unit = unitOf(subject, grade);
    const idea = unit.ideas[index];
    const spec = window.UNIT_PROMPT_SPECS?.[`${unit.subject}|${unit.grade}`];
    const lines = spec
      ? `- 핵심 동작: ${spec.actions[index]}\n- 내용 확인: ${spec.check}`
      : `- 학생이 ${idea.mission.replace(/\.$/, '')}는 과정을 더 쉽고 분명하게 해 주세요.`;
    return `방금 만든 「${idea.title}」 앱을 고쳐 주세요. 이미 잘 되는 기능은 그대로 두세요.
${lines}
- 학생이 고르고 바꾸고 입력한 내용이 결과 화면에 이어지게 하고, 다시 해 볼 수 있게 해 주세요.${extra ? `\n- 더 바꿀 점: ${extra}` : ''}

${window.ANSWER_FORMAT_APP}`;
  }

  /* ---------- 상태 ---------- */
  const fresh = () => ({homeKind:'app', homeSubject:'과학', edits:{}, stages:{}, paste:{}, revise:{}, run:false});
  let S = fresh();

  /* ---------- 경로 ---------- */
  function parse() {
    const raw = location.hash.replace(/^#\/?/, '');
    const old = raw.match(/^step-([0-5])\/([^/]+)\/([1-3])\/([0-4])$/);
    if (old) {
      let subject = '';
      try { subject = decodeURIComponent(old[2]); } catch (e) { subject = ''; }
      const ok = SUBJECTS.includes(subject) || subject === STUDENT;
      if (ok && Number(old[1]) >= 4) return {name:'make', kind:'app', subject, grade:Number(old[3]), idea:Number(old[4]), redirect:true};
      return {name:'home', redirect:true};
    }
    const parts = raw.split('/').filter(Boolean).map((p) => { try { return decodeURIComponent(p); } catch (e) { return ''; } });
    const [a, b, c, d, e] = parts;
    if (a === 'examples') return {name:'gallery', kind: b === 'game' ? 'game' : 'app'};
    if (a === 'example' && (b === 'app' || b === 'game')) {
      const list = b === 'app' ? appSubjects : SUBJECTS;
      if (list.includes(c)) return {name:'example', kind:b, subject:c};
      return {name:'gallery', kind:b};
    }
    if (a === 'make') {
      if (!b) return {name:'make'};
      if (b !== 'app' && b !== 'game') return {name:'make'};
      const list = b === 'app' ? appSubjects : SUBJECTS;
      if (!c || !list.includes(c)) return {name:'make', kind:b};
      if (b === 'game') return {name:'make', kind:b, subject:c};
      if (c === STUDENT) {
        const idea = d === '1' && /^[0-4]$/.test(e || '') ? Number(e) : null;
        return {name:'make', kind:b, subject:c, grade:1, idea};
      }
      const grade = /^[1-3]$/.test(d || '') ? Number(d) : null;
      const idea = grade && /^[0-4]$/.test(e || '') ? Number(e) : null;
      return {name:'make', kind:b, subject:c, grade, idea};
    }
    return {name:'home'};
  }
  function hrefMake(r) {
    let h = '#/make';
    if (r.kind) h += `/${r.kind}`;
    if (r.subject) h += `/${enc(r.subject)}`;
    if (r.kind === 'app' && r.subject && r.grade) h += `/${r.grade}`;
    if (r.kind === 'app' && r.subject && r.grade && r.idea != null) h += `/${r.idea}`;
    return h;
  }

  /* ---------- 공통 조각 ---------- */
  function seg(items, current, label) {
    return `<div class="seg" role="group" aria-label="${esc(label)}">${items.map((it) =>
      `<a class="seg-item" href="${it.href}"${it.key === current ? ' aria-current="true"' : ''}${it.data ? ` ${it.data}` : ''}>${esc(it.label)}${it.count != null ? `<span class="seg-count">${it.count}</span>` : ''}</a>`).join('')}</div>`;
  }
  function chainHtml(stages) {
    return `<ol class="chain" aria-label="단계 순서">${stages.map((s, i) => `<li><span class="chain-dot" style="--n:${i}"></span>${esc(s)}</li>`).join('')}</ol>`;
  }
  function gameStages(subject) {
    return S.stages[subject] || gameOf(subject).stages;
  }

  /* ---------- 시작 화면 ---------- */
  function viewHome() {
    const kind = S.homeKind;
    const subjects = kind === 'app' ? appSubjects : SUBJECTS;
    if (!subjects.includes(S.homeSubject)) S.homeSubject = '과학';
    const subject = S.homeSubject;
    let preview, promptText, title;
    if (kind === 'app') {
      const sc = showcaseOf(subject);
      const unit = unitOf(subject, sc.grade);
      title = unit.ideas[sc.idea].title;
      promptText = appPrompt(subject, sc.grade, sc.idea);
      preview = {img:`<img class="ws-img" src="${imgOf(subject)}" alt="${esc(altOf(subject))}" width="1200" height="800">`,
        cap:`<div class="ws-cap"><strong>${esc(title)}</strong><span>${esc(subject === STUDENT ? '학생 프로젝트: 우리 학교 접근성 개선' : `${subject} · ${unit.grade}학년 · ${unit.unit}`)}</span></div>`};
    } else {
      const g = gameOf(subject);
      title = g.title;
      promptText = window.buildGamePrompt(g, gameStages(subject));
      preview = {img:`<img class="ws-img" src="img/games/${g.id}.webp" alt="${esc(`${g.subject} 합치기 게임 그림: 단계를 나타내는 그림 공들이 투명한 통 안에 쌓여 있어요`)}" width="1200" height="800">`,
        cap:`<div class="ws-cap"><strong>${esc(g.title)}</strong>${chainHtml(g.stages)}</div>`};
    }
    return `
<section class="home">
  <div class="home-copy">
    <h1 class="display" tabindex="-1"><span class="hl">10분</span>이면,<br>내 수업 앱이 생겨요</h1>
    <p class="lead">미리 만든 예시를 먼저 눌러 본 뒤, 내 교과 프롬프트를 Gemini에 붙여 넣어 직접 만들어 가져가세요.</p>
    <div class="home-actions">
      <a class="btn btn-outline btn-lg" href="#/make">내 교과로 만들기${icon('arrowRight')}</a>
      <a class="link" href="#/examples/app">예시 25개 모두 보기</a>
    </div>
  </div>
  <section class="steps10" aria-labelledby="steps10-title">
      <h2 id="steps10-title">10분 순서</h2>
      <ol>
        ${[['예시 보기',1],['교과 고르기',1],['프롬프트 복사',1],['Gemini에서 만들기',3],['한 번 고치기',3],['가져가기',1]].map(([t, m], i) =>
          `<li${i === 0 ? ' class="now" aria-current="step"' : ''}><span class="n">${i + 1}</span><span class="t">${t}</span><span class="m">${m}분${i === 0 ? '<b> · 지금</b>' : ''}</span></li>`).join('')}
      </ol>
  </section>
  <section class="workspace" aria-labelledby="ws-title">
    <div class="ws-bar"><span class="ws-dots" aria-hidden="true"><i></i><i></i><i></i></span><h2 id="ws-title">미리 만든 예시</h2></div>
    <div class="ws-body">
      <div class="seg" role="group" aria-label="예시 갈래">
        <button class="seg-item" type="button" data-home-kind="app" aria-pressed="${kind === 'app'}">수업 자료 앱</button>
        <button class="seg-item" type="button" data-home-kind="game" aria-pressed="${kind === 'game'}">합치기 게임</button>
      </div>
      <div class="chips" role="group" aria-label="교과">
        ${subjects.map((s) => `<button class="chip" type="button" data-home-subject="${esc(s)}" aria-pressed="${s === subject}">${esc(s === STUDENT ? '학생 프로젝트' : s)}</button>`).join('')}
      </div>
      <div class="ws-preview">
        <div class="ws-media">
          ${preview.img}
          <p class="fine">미리 만들어 둔 ${kind === 'app' ? '앱' : '게임'}을 열어요. AI에 연결되지 않아요.</p>
        </div>
        <div class="ws-side">
          ${preview.cap}
          <div class="bubble" data-bubble>
            <p class="bubble-text" id="home-prompt">${esc(promptText)}</p>
            <button class="bubble-toggle" type="button" aria-expanded="false" aria-controls="home-prompt">프롬프트 펼치기${icon('chevronDown')}</button>
          </div>
          <a class="btn btn-primary btn-lg btn-block" href="#/example/${kind}/${enc(subject)}" data-run>${icon('play')}이 프롬프트로 만들기</a>
        </div>
      </div>
    </div>
  </section>
</section>`;
  }

  /* ---------- 예시 모음 ---------- */
  function viewGallery(r) {
    const kind = r.kind;
    const cards = kind === 'app'
      ? appSubjects.map((s) => {
          const sc = showcaseOf(s);
          const unit = unitOf(s, sc.grade);
          const idea = unit.ideas[sc.idea];
          return `<li><a class="ex-card" href="#/example/app/${enc(s)}">
            <span class="ex-media"><span class="subj">${esc(s)}</span><img src="${imgOf(s)}" alt="" width="1200" height="800" loading="lazy"></span>
            <span class="ex-card-text"><strong>${esc(idea.title)}</strong><span class="ex-card-sub">${esc(s === STUDENT ? unit.unit : `${unit.grade}학년 · ${unit.unit}`)}</span></span></a></li>`;
        }).join('')
      : GAMES.map((g) => `<li><a class="ex-card" href="#/example/game/${enc(g.subject)}">
            <span class="ex-media"><span class="subj">${esc(g.subject)}</span><img src="img/games/${g.id}.webp" alt="" width="1200" height="800" loading="lazy"></span>
            <span class="ex-card-text"><strong>${esc(g.title)}</strong><span class="ex-card-sub">${g.stages.length}단계 합치기</span></span></a></li>`).join('');
    return `
<section class="page">
  <header class="page-head">
    <h1 tabindex="-1">미리 만든 예시</h1>
    <p>교과를 하나 눌러 보세요. 그 예시를 만든 프롬프트와 함께 열려요.</p>
  </header>
  ${seg([
    {key:'app', label:'수업 자료 앱', href:'#/examples/app', count:appSubjects.length},
    {key:'game', label:'합치기 게임', href:'#/examples/game', count:GAMES.length}
  ], kind, '예시 갈래')}
  <ul class="card-grid">${cards}</ul>
</section>`;
  }

  /* ---------- 예시 하나 ---------- */
  function exampleInfo(kind, subject) {
    if (kind === 'game') {
      const g = gameOf(subject);
      return {
        title: g.title,
        meta: `${g.subject} · 합치기 게임 · ${g.stages.length}단계`,
        overview: `같은 단계 공 둘이 부딪히면 다음 단계 공 하나가 돼요. ${g.stages[0]}에서 시작해 ${g.stages[g.stages.length - 1]}까지 합쳐 가며 ${g.subject} 개념의 순서를 익혀요.`,
        steps: ['통 위를 눌러 공을 떨어뜨려요.','같은 단계 공을 맞닿게 해 다음 단계로 합쳐요.',`마지막 단계 「${g.stages[g.stages.length - 1]}」를 만들면 완성이에요.`],
        img: `img/games/${g.id}.webp`, imgW:1200, imgH:800,
        alt: `${g.subject} 합치기 게임 그림`,
        prompt: window.buildGamePrompt(g, gameStages(subject)),
        stages: g.stages,
        makeHref: `#/make/game/${enc(subject)}`
      };
    }
    const sc = showcaseOf(subject);
    const unit = unitOf(subject, sc.grade);
    const idea = unit.ideas[sc.idea];
    return {
      title: idea.title,
      meta: subject === STUDENT ? '학생 프로젝트: 우리 학교 접근성 개선' : `${subject} · ${unit.grade}학년 · ${unit.unit}`,
      overview: sc.overview ? say(sc.overview) : say(idea.mission),
      steps: (sc.steps || IDEA_STEPS[idea.kind]).map(say),
      img: imgOf(subject), imgW:1200, imgH:800, alt: altOf(subject),
      prompt: appPrompt(subject, sc.grade, sc.idea),
      component: sc.component,
      makeHref: subject === STUDENT ? `#/make/app/${enc(STUDENT)}/1` : `#/make/app/${enc(subject)}`
    };
  }
  function viewExample(r) {
    const x = exampleInfo(r.kind, r.subject);
    const label = r.subject === STUDENT ? '학생 프로젝트' : r.subject;
    return `
<section class="page example" data-kind="${r.kind}">
  <a class="back" href="#/examples/${r.kind}">${icon('arrowLeft')}예시 모음</a>
  <div class="ex-head">
    <img class="ex-img" src="${x.img}" alt="${esc(x.alt)}" width="${x.imgW}" height="${x.imgH}">
    <div class="ex-info">
      <h1 tabindex="-1">${esc(x.title)}</h1>
      <p class="meta">${esc(x.meta)}</p>
      <p class="ex-overview">${esc(x.overview)}</p>
      <ol class="mini-steps">${x.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
    </div>
  </div>
  <section class="builder" aria-label="이 프롬프트로 만들어 보기">
    <div class="bubble bubble-wide" data-bubble>
      <p class="bubble-text" id="ex-prompt">${esc(x.prompt)}</p>
      <button class="bubble-toggle" type="button" aria-expanded="false" aria-controls="ex-prompt">펼치기${icon('chevronDown')}</button>
    </div>
    <div class="build-row" id="build-row">
      <button class="btn btn-primary btn-lg" type="button" id="run-build">${icon('play')}이 프롬프트로 만들기</button>
      <button class="btn btn-outline btn-lg" type="button" id="copy-example">${icon('copy')}프롬프트 복사</button>
      <p class="fine">미리 만들어 둔 ${r.kind === 'app' ? '앱' : '게임'}을 보여 줘요. 실제 Gemini는 1분쯤 걸리고 결과도 조금씩 달라요.</p>
    </div>
    <div class="trace" id="trace" hidden>
      <ul class="trace-lines">${BUILD_LINES[r.kind].map((t) => `<li data-state="wait"><span class="trace-mark" aria-hidden="true"></span>${esc(t)}</li>`).join('')}</ul>
      <div class="stagebar" aria-hidden="true">${BUILD_STAGES.map((s) => `<div class="stage"><span class="stage-fill"></span><span class="stage-label">${s}</span></div>`).join('')}</div>
      <p class="visually-hidden" role="status" id="trace-status"></p>
    </div>
  </section>
  <section class="result" id="result" hidden aria-labelledby="result-title">
    <div class="result-bar">
      <h2 id="result-title" tabindex="-1">${esc(x.title)}</h2>
      <span class="tag">미리 만든 예시 ${r.kind === 'app' ? '앱' : '게임'}</span>
    </div>
    <div class="result-app${r.kind === 'game' ? ' is-game' : ''}" id="result-app"></div>
    <div class="next">
      <a class="btn btn-primary btn-lg" href="${x.makeHref}">${esc(ro(label))} 내 것 만들기${icon('arrowRight')}</a>
      <a class="btn btn-outline" href="${GEMINI}" target="_blank" rel="noopener noreferrer">Gemini 열기${icon('external')}</a>
      <a class="link" href="#/examples/${r.kind}">다른 교과 예시</a>
    </div>
  </section>
</section>`;
  }
  function mountExample(r, host) {
    if (r.kind === 'game') {
      const g = gameOf(r.subject);
      host.innerHTML = `<iframe class="game-frame" src="prototypes/games/${g.id}.html" title="${esc(`${g.subject} 합치기 게임: ${g.title}`)}"></iframe>`;
      return;
    }
    const sc = showcaseOf(r.subject);
    const el = document.createElement(sc.component);
    if (sc.component === 'course-prototype-app') el.setAttribute('data-subject', sc.subject);
    host.replaceChildren(el);
  }
  async function runBuild(r) {
    const btn = $('#run-build');
    if (!btn || btn.disabled) return;
    btn.disabled = true;
    const trace = $('#trace');
    const lines = $$('.trace-lines li', trace);
    const stages = $$('.stage', trace);
    const fast = reduced.matches;
    trace.hidden = false;
    $('.builder').scrollIntoView({behavior: fast ? 'auto' : 'smooth', block:'center'});
    $('#trace-status').textContent = '앱을 만드는 중이에요.';
    if (!fast) await wait(350);
    for (let i = 0; i < lines.length; i++) {
      lines[i].dataset.state = 'doing';
      stages[i].dataset.state = 'doing';
      await wait(fast ? 0 : 460);
      lines[i].dataset.state = 'done';
      stages[i].dataset.state = 'done';
    }
    if (!fast) await wait(180);
    $('#trace-status').textContent = '다 만들었어요. 아래에서 해 보세요.';
    $('#build-row').classList.add('is-done');
    const result = $('#result');
    mountExample(r, $('#result-app'));
    result.hidden = false;
    result.classList.add('reveal');
    result.scrollIntoView({behavior: fast ? 'auto' : 'smooth', block:'start'});
    $('#result-title').focus({preventScroll:true});
  }

  /* ---------- 내 교과로 만들기 ---------- */
  function stepper(r) {
    const isGame = r.kind === 'game';
    const steps = isGame
      ? [['무엇', {}], ['교과', {kind:'game'}], ['단계와 프롬프트', {kind:'game', subject:r.subject}]]
      : [['무엇', {}], ['교과', {kind:'app'}], ['단원', {kind:'app', subject:r.subject}], ['아이디어', {kind:'app', subject:r.subject, grade:r.grade}], ['프롬프트', {kind:'app', subject:r.subject, grade:r.grade, idea:r.idea}]];
    let cur = 0;
    if (r.kind) cur = 1;
    if (r.subject) cur = 2;
    if (!isGame && r.subject && r.grade) cur = 3;
    if (!isGame && r.idea != null) cur = 4;
    const unit = !isGame && r.subject && r.grade ? unitOf(r.subject, r.grade) : null;
    const values = [
      r.kind ? (isGame ? '합치기 게임' : '수업 자료 앱') : '',
      r.subject ? (r.subject === STUDENT ? '학생 프로젝트' : r.subject) : '',
      isGame ? '' : (unit ? unit.unit : ''),
      unit && r.idea != null ? unit.ideas[r.idea].title : ''
    ];
    return `<ol class="stepper">${steps.map(([label, target], i) => {
      const state = i < cur ? 'done' : i === cur ? 'current' : 'todo';
      const value = values[i] && i < cur ? `<span class="step-value">${esc(values[i])}</span>` : '';
      const inner = `<span class="step-n">${state === 'done' ? icon('check') : i + 1}</span><span class="step-text"><span class="step-label">${label}</span>${value}</span>`;
      const skip = !isGame && r.subject === STUDENT && i === 2;
      if (state === 'done' && !skip) return `<li data-state="done"><a href="${hrefMake(target)}">${inner}</a></li>`;
      return `<li data-state="${state}"${state === 'current' ? ' aria-current="step"' : ''}>${inner}</li>`;
    }).join('')}</ol>`;
  }
  function viewMake(r) {
    let body;
    if (!r.kind) {
      body = `
  <header class="page-head"><h1 tabindex="-1">무엇을 만들까요?</h1><p>둘 다 Gemini에 붙여 넣을 제작 프롬프트를 바로 만들어 드려요.</p></header>
  <div class="pick-two">
    <a class="pick" href="#/make/app"><img src="${imgOf('과학')}" alt="" width="1200" height="800"><span class="pick-text"><strong>수업 자료 앱</strong><span>단원 성취기준에 맞춘 탐구, 비교, 선택, 제작 앱이에요. 12교과 36단원 아이디어 180개 중에서 골라요.</span></span></a>
    <a class="pick" href="#/make/game"><img src="img/games/science.webp" alt="" width="1200" height="800"><span class="pick-text"><strong>합치기 게임</strong><span>같은 단계 공 둘이 합쳐져 다음 단계가 되는 게임이에요. 교과 개념의 순서를 놀이로 익혀요.</span></span></a>
  </div>`;
    } else if (!r.subject) {
      const list = SUBJECTS.map((s) => `<a class="choice" href="${hrefMake({kind:r.kind, subject:s})}">${esc(s)}</a>`).join('');
      body = `
  <header class="page-head"><h1 tabindex="-1">어느 교과인가요?</h1><p>${r.kind === 'app' ? '교과를 고르면 학년별 추천 단원이 나와요.' : '교과를 고르면 게임 단계를 미리 채워 드려요. 바꿔도 돼요.'}</p></header>
  <div class="choice-grid">${list}</div>
  ${r.kind === 'app' ? `<a class="choice choice-wide" href="${hrefMake({kind:'app', subject:STUDENT, grade:1})}"><strong>학생 프로젝트</strong><span>우리 학교 접근성 개선: 학생이 직접 관찰하고 개선안을 앱으로 만들어요.</span></a>` : ''}`;
    } else if (r.kind === 'game') {
      body = viewPrompt(r);
    } else if (!r.grade) {
      const cards = [1, 2, 3].map((g) => {
        const u = unitOf(r.subject, g);
        const has = SHOWCASES.some((s) => s.subject === r.subject && s.grade === g);
        return `<a class="unit" href="${hrefMake({kind:'app', subject:r.subject, grade:g})}">
          <span class="unit-grade">${g}학년${has ? '<span class="tag tag-lime">예시 앱 있음</span>' : ''}${g === 3 ? '<span class="tag">2027년부터 적용</span>' : ''}</span>
          <strong>${esc(u.unit)}</strong>
          <span class="unit-std"><span class="code">${esc(u.standard.code)}</span> ${esc(u.standard.text)}</span></a>`;
      }).join('');
      body = `
  <header class="page-head"><h1 tabindex="-1">어느 단원으로 할까요?</h1><p>${esc(r.subject)} 학년마다 추천 단원이 하나씩 있어요. 성취기준은 1~3학년군 기준이라 학교 편성에 맞춰 골라 주세요.</p></header>
  <div class="unit-list">${cards}</div>`;
    } else if (r.idea == null) {
      const u = unitOf(r.subject, r.grade);
      const rows = u.ideas.map((idea, i) => {
        const has = Boolean(showcaseAt(r.subject, r.grade, i));
        return `<li><a class="idea" href="${hrefMake({kind:'app', subject:r.subject, grade:r.grade, idea:i})}">
          <span class="idea-top"><span class="tag">${esc(idea.kind)}</span>${has ? '<span class="tag tag-lime">예시 앱 있음</span>' : ''}</span>
          <strong>${esc(idea.title)}</strong>
          <span class="idea-mission">${esc(say(idea.mission))}</span>
          <span class="idea-go" aria-hidden="true">${icon('arrowRight')}</span></a></li>`;
      }).join('');
      const basis = r.subject === STUDENT
        ? `<p class="basis-line"><strong>프로젝트 목표</strong> ${esc(SP.focus)}</p>`
        : `<p class="basis-line"><strong>${esc(u.standard.code)}</strong> ${esc(u.standard.text)}</p>`;
      body = `
  <header class="page-head"><h1 tabindex="-1">어떤 앱을 만들까요?</h1><p>${esc(r.subject === STUDENT ? '학생 프로젝트: 우리 학교 접근성 개선' : `${r.subject} · ${r.grade}학년 · ${u.unit}`)}</p></header>
  ${basis}
  <ul class="idea-list">${rows}</ul>`;
    } else {
      body = viewPrompt(r);
    }
    return `<section class="page make">${stepper(r)}${body}</section>`;
  }

  function promptKey(r) { return r.kind === 'game' ? `game|${r.subject}` : `app|${r.subject}|${r.grade}|${r.idea}`; }
  function basePrompt(r) {
    return r.kind === 'game' ? window.buildGamePrompt(gameOf(r.subject), gameStages(r.subject)) : appPrompt(r.subject, r.grade, r.idea);
  }
  function viewPrompt(r) {
    const key = promptKey(r);
    let detail;
    if (r.kind === 'game') {
      detail = `
    <h1 tabindex="-1">${esc(r.subject)} 합치기 게임</h1>
    <p class="meta">같은 단계 공 둘이 부딪히면 다음 단계 공이 돼요.</p>
    <div class="field">
      <label for="stages">단계(작은 것 → 큰 것)</label>
      <input id="stages" value="${esc(gameStages(r.subject).join(' → '))}" autocomplete="off">
      <p class="hint">→나 쉼표로 나눠 3~6개를 적어 주세요. 바꾸면 프롬프트에 바로 들어가요.</p>
    </div>
    <div class="stage-preview" id="stage-preview">${chainHtml(gameStages(r.subject))}</div>
    <a class="btn btn-outline" href="#/example/game/${enc(r.subject)}">미리 만든 게임 먼저 해 보기</a>`;
    } else {
      const u = unitOf(r.subject, r.grade);
      const idea = u.ideas[r.idea];
      const sc = showcaseAt(r.subject, r.grade, r.idea);
      const steps = (sc?.steps || IDEA_STEPS[idea.kind]).map(say);
      detail = `
    <h1 tabindex="-1">${esc(idea.title)}</h1>
    <p class="meta">${esc(r.subject === STUDENT ? '학생 프로젝트: 우리 학교 접근성 개선' : `${r.subject} · ${r.grade}학년 · ${u.unit}`)} · ${esc(idea.kind)}</p>
    <dl class="facts">
      <div><dt>수업 목표</dt><dd>${esc(say(idea.mission))}</dd></div>
      <div><dt>앱에서 해 볼 활동</dt><dd>${esc(say(idea.behavior))}</dd></div>
    </dl>
    <h2 class="h-sub">학생이 쓰는 순서</h2>
    <ol class="mini-steps">${steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
    ${sc ? `<a class="btn btn-outline" href="#/example/app/${enc(r.subject)}">예시 앱 먼저 해 보기</a>` : ''}
    <details class="basis">
      <summary>${r.subject === STUDENT ? '프로젝트 목표' : '교육과정 근거'}${icon('chevronDown')}</summary>
      ${r.subject === STUDENT
        ? `<p>${esc(SP.focus)}</p><p class="hint">실제 학교 시설은 직접 관찰하고, 개선안은 이용자와 학교 담당자의 의견을 들어 다듬어 주세요.</p>`
        : `<p><strong>${esc(u.standard.code)}</strong> ${esc(u.standard.text)}</p><p><strong>학습 내용</strong> ${esc(u.focus)}</p><p class="hint">중학교 1~3학년군 성취기준이에요. 학년은 추천 배치예요.</p>`}
    </details>`;
    }
    return `
  <div class="make-grid">
    <div class="make-detail">${detail}</div>
    <aside class="prompt-panel" aria-labelledby="prompt-title">
      <h2 id="prompt-title">제작 프롬프트</h2>
      <p class="hint">AI에게 앱을 만들어 달라고 부탁하는 글이에요. 고쳐 써도 돼요.</p>
      <textarea id="prompt" class="code" spellcheck="false" aria-label="제작 프롬프트"></textarea>
      <div class="prompt-tools"><button class="btn-text" type="button" id="reset-prompt">${icon('rotate')}원래 글로</button><span id="prompt-count"></span></div>
      <button class="btn btn-primary btn-lg btn-block" type="button" id="copy-prompt">${icon('copy')}프롬프트 복사</button>
      <a class="btn btn-outline btn-block" href="${GEMINI}" target="_blank" rel="noopener noreferrer">Gemini 열기${icon('external')}</a>
      <ol class="howto">
        <li>프롬프트를 복사해요.</li>
        <li>Gemini 입력창에 붙여 넣고 보내요. 로그인하지 않아도 돼요.</li>
        <li>답에 나온 코드 블록의 복사 단추를 눌러 아래 칸에 붙여 넣어요.</li>
      </ol>
      <p class="tip">로그인했다면 입력창의 <b>+</b>에서 <b>Canvas</b>를 고르고 보내 보세요. Gemini 안에서 바로 미리보기가 열려요.</p>
    </aside>
  </div>
  <section class="paste" aria-labelledby="paste-title">
    <h2 id="paste-title">Gemini 답을 붙여 넣어 바로 보기</h2>
    <p class="hint">답 전체를 붙여 넣어도 코드만 골라 실행해요. 붙여 넣은 글은 이 컴퓨터 밖으로 보내지 않아요.</p>
    <div class="paste-grid">
      <div class="paste-input">
        <label for="paste">Gemini 답</label>
        <textarea id="paste" class="code" spellcheck="false" placeholder="여기에 붙여 넣으세요"></textarea>
        <div class="paste-actions">
          <button class="btn btn-primary" type="button" id="preview-btn" disabled>${icon('eye')}바로 보기</button>
          <button class="btn btn-outline" type="button" id="download-btn" disabled>${icon('download')}내 앱 내려받기</button>
          <button class="btn-text" type="button" id="clear-paste">${icon('trash')}지우기</button>
        </div>
        <p class="status" id="paste-status" role="status"></p>
      </div>
      <div class="paste-preview">
        <div class="preview-empty" id="preview-empty"><strong>여기에 내 앱이 열려요</strong><span>붙여 넣고 「바로 보기」를 눌러 주세요.</span></div>
        <iframe id="preview-frame" title="내가 만든 앱 미리보기" sandbox="allow-scripts allow-modals allow-forms allow-pointer-lock" hidden></iframe>
      </div>
    </div>
    <div class="after">
      <div class="revise">
        <h3>한 번 고치기</h3>
        <label for="revise">바꾸고 싶은 점(안 써도 돼요)</label>
        <div class="revise-row"><input id="revise" autocomplete="off" placeholder="예: 글자를 더 크게 해 주세요"><button class="btn btn-outline" type="button" id="copy-revision">${icon('copy')}고치기 프롬프트 복사</button></div>
        <p class="hint">복사해서 같은 Gemini 대화에 이어 보내고, 새 답을 위 칸에 다시 붙여 넣어요.</p>
      </div>
      <div class="takeaway">
        <h3>가져가기</h3>
        <p>「내 앱 내려받기」로 받은 HTML 파일을 AirDrop 또는 메일로 내 휴대폰이나 컴퓨터에 보내 두세요. 파일을 두 번 누르면 브라우저에서 바로 열려요.</p>
      </div>
    </div>
  </section>
  <input type="hidden" id="prompt-key" value="${esc(key)}">`;
  }

  /* ---------- 붙여 넣은 답에서 HTML 꺼내기 ---------- */
  const STORAGE_SHIM = '<script>(function(){function m(){var d={};return{getItem:function(k){return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null},setItem:function(k,v){d[k]=String(v)},removeItem:function(k){delete d[k]},clear:function(){d={}},key:function(i){return Object.keys(d)[i]||null},get length(){return Object.keys(d).length}}}["localStorage","sessionStorage"].forEach(function(n){try{window[n].getItem("x")}catch(e){try{Object.defineProperty(window,n,{value:m(),configurable:true})}catch(_){}}})})();<\/script>';
  function extractHtml(raw) {
    const t = String(raw || '').trim();
    if (!t) return '';
    const blocks = [...t.matchAll(/```([\w-]*)[^\n]*\n([\s\S]*?)```/g)].map((m) => ({lang:m[1].toLowerCase(), code:m[2].trim()}));
    let html = '';
    if (blocks.length) {
      const h = blocks.find((b) => b.lang === 'html' || /<!doctype html|<html[\s>]/i.test(b.code)) || blocks.find((b) => /<(body|div|main|canvas|script)[\s>]/i.test(b.code));
      if (h) {
        html = h.code;
        const css = blocks.filter((b) => b.lang === 'css').map((b) => b.code).join('\n');
        const js = blocks.filter((b) => b.lang === 'js' || b.lang === 'javascript').map((b) => b.code).join('\n');
        if (css && !html.includes(css.slice(0, 40))) html = /<\/head>/i.test(html) ? html.replace(/<\/head>/i, `<style>\n${css}\n</style>\n</head>`) : `<style>\n${css}\n</style>\n${html}`;
        if (js && !html.includes(js.slice(0, 40))) html = /<\/body>/i.test(html) ? html.replace(/<\/body>(?![\s\S]*<\/body>)/i, `<script>\n${js}\n<\/script>\n</body>`) : `${html}\n<script>\n${js}\n<\/script>`;
      }
    }
    if (!html) {
      const i = t.search(/<!doctype html|<html[\s>]/i);
      if (i >= 0) {
        const j = t.toLowerCase().lastIndexOf('</html>');
        html = j > i ? t.slice(i, j + 7) : t.slice(i);
      } else if (/<(body|div|main|canvas|script|style)[\s>]/i.test(t)) {
        html = t;
      }
    }
    return html.trim();
  }
  function withShim(html) {
    if (/<head[^>]*>/i.test(html)) return html.replace(/<head[^>]*>/i, (m) => `${m}${STORAGE_SHIM}`);
    return `${STORAGE_SHIM}${html}`;
  }

  /* ---------- 화면 붙이기 ---------- */
  function bindHome() {
    $$('[data-home-kind]').forEach((b) => b.addEventListener('click', () => {
      S.homeKind = b.dataset.homeKind;
      if (S.homeKind === 'game' && S.homeSubject === STUDENT) S.homeSubject = '과학';
      swap(() => { view.innerHTML = viewHome(); bindHome(); bindBubbles(); $(`[data-home-kind="${S.homeKind}"]`)?.focus(); });
    }));
    $$('[data-home-subject]').forEach((b) => b.addEventListener('click', () => {
      S.homeSubject = b.dataset.homeSubject;
      swap(() => { view.innerHTML = viewHome(); bindHome(); bindBubbles(); $(`[data-home-subject="${CSS.escape(S.homeSubject)}"]`)?.focus(); });
    }));
    $('[data-run]')?.addEventListener('click', () => { S.run = true; });
  }
  /* 펼친 칸이 화면 위나 아래로 잘리면 칸 전체가 보이게 옮긴다. 화면보다 길면 칸 위쪽에 맞춘다 */
  function revealBox(box) {
    const r = box.getBoundingClientRect();
    const gap = 24;
    let dy = 0;
    if (r.top < gap || r.height > innerHeight - gap * 2) dy = r.top - gap;
    else if (r.bottom > innerHeight - gap) dy = r.bottom - (innerHeight - gap);
    if (Math.abs(dy) > 1) scrollBy({top: dy, behavior: reduced.matches ? 'auto' : 'smooth'});
  }
  function bindBubbles() {
    $$('[data-bubble]').forEach((box) => {
      const btn = $('.bubble-toggle', box);
      const preview = box.closest('.ws-preview');
      btn.addEventListener('click', () => {
        // 첫 화면 PC 폭에서는 펼친 프롬프트가 예시 상자 안을 덮으므로, 상자 높이를 그대로 붙잡아 둔다
        if (preview) preview.style.minHeight = box.classList.contains('open') ? '' : `${preview.offsetHeight}px`;
        const open = box.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(open));
        btn.firstChild.textContent = open ? btn.firstChild.textContent.replace('펼치기', '접기') : btn.firstChild.textContent.replace('접기', '펼치기');
        // 사파리는 단추를 눌러도 포커스를 주지 않으므로 직접 옮겨 Esc가 먹게 한다
        if (open) { btn.focus({preventScroll: true}); requestAnimationFrame(() => revealBox(box)); }
      });
      box.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && box.classList.contains('open')) { btn.click(); btn.focus(); }
      });
    });
  }
  function bindExample(r) {
    bindBubbles();
    $('#run-build').addEventListener('click', () => runBuild(r));
    $('#copy-example').addEventListener('click', () => copyText($('#ex-prompt').textContent, '프롬프트를 복사했어요. Gemini에 붙여 넣어 보세요.'));
    if (S.run) { S.run = false; setTimeout(() => runBuild(r), reduced.matches ? 0 : 280); }
  }
  function bindPrompt(r) {
    const key = promptKey(r);
    const box = $('#prompt');
    const count = () => { $('#prompt-count').textContent = `${box.value.length.toLocaleString('ko-KR')}자`; };
    box.value = S.edits[key] ?? basePrompt(r);
    count();
    box.addEventListener('input', () => { S.edits[key] = box.value; count(); });
    $('#reset-prompt').addEventListener('click', () => { delete S.edits[key]; box.value = basePrompt(r); count(); toast('원래 글로 되돌렸어요.'); });
    $('#copy-prompt').addEventListener('click', () => copyText(box.value, '복사했어요. Gemini 입력창에 붙여 넣으세요.', box));
    if (r.kind === 'game') {
      const input = $('#stages');
      input.addEventListener('input', () => {
        const list = input.value.split(/→|,|，|>|\n/).map((s) => s.trim()).filter(Boolean).slice(0, 6);
        if (list.length >= 3) {
          S.stages[r.subject] = list;
          delete S.edits[key];
          box.value = basePrompt(r);
          count();
          $('#stage-preview').innerHTML = chainHtml(list);
        }
      });
    }
    const paste = $('#paste');
    const pbtn = $('#preview-btn');
    const dbtn = $('#download-btn');
    const status = $('#paste-status');
    const frame = $('#preview-frame');
    const empty = $('#preview-empty');
    const sync = () => { const has = Boolean(paste.value.trim()); pbtn.disabled = !has; };
    paste.value = S.paste[key] || '';
    sync();
    paste.addEventListener('input', () => { S.paste[key] = paste.value; sync(); });
    let current = '';
    pbtn.addEventListener('click', () => {
      const html = extractHtml(paste.value);
      if (!html) {
        status.dataset.tone = 'error';
        status.textContent = '코드를 찾지 못했어요. Gemini 답에서 코드 블록 전체를 복사해 붙여 넣어 주세요.';
        dbtn.disabled = true;
        return;
      }
      current = html;
      frame.srcdoc = withShim(html);
      frame.hidden = false;
      empty.hidden = true;
      dbtn.disabled = false;
      status.dataset.tone = 'ok';
      status.textContent = `코드 ${html.length.toLocaleString('ko-KR')}자를 실행했어요. 오른쪽에서 해 보세요.`;
      if (window.innerWidth < 900) frame.scrollIntoView({behavior: reduced.matches ? 'auto' : 'smooth', block:'start'});
    });
    dbtn.addEventListener('click', () => {
      if (!current) return;
      const base = r.kind === 'game' ? `${r.subject}-합치기게임` : `${r.subject}-${unitOf(r.subject, r.grade).ideas[r.idea].title}`;
      const name = `${base.replace(/[\\/:*?"<>|\s]+/g, '-')}.html`;
      const url = URL.createObjectURL(new Blob([current], {type:'text/html;charset=utf-8'}));
      const a = document.createElement('a');
      a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      toast(`「${name}」 파일을 내려받았어요.`);
    });
    $('#clear-paste').addEventListener('click', () => {
      paste.value = ''; delete S.paste[key]; current = '';
      frame.removeAttribute('srcdoc'); frame.hidden = true; empty.hidden = false;
      dbtn.disabled = true; status.textContent = ''; sync(); paste.focus();
    });
    const rev = $('#revise');
    rev.value = S.revise[key] || '';
    rev.addEventListener('input', () => { S.revise[key] = rev.value; });
    $('#copy-revision').addEventListener('click', () => {
      const extra = rev.value.trim();
      const text = r.kind === 'game' ? window.buildGameRevision(gameOf(r.subject), extra) : appRevision(r.subject, r.grade, r.idea, extra);
      copyText(text, '고치기 프롬프트를 복사했어요. 같은 Gemini 대화에 이어 보내세요.');
    });
  }

  /* ---------- 복사, 알림 ---------- */
  let toastTimer;
  function toast(message) {
    const t = $('#toast');
    t.innerHTML = `${icon('check')}<span>${esc(message)}</span>`;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
  }
  async function copyText(value, success, fallbackField) {
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(value);
      else {
        const f = document.createElement('textarea');
        f.value = value; f.setAttribute('readonly', ''); f.style.cssText = 'position:fixed;left:-9999px;top:0';
        document.body.append(f); f.select();
        const ok = document.execCommand('copy'); f.remove();
        if (!ok) throw new Error('copy failed');
      }
      toast(success);
    } catch (e) {
      toast('자동 복사가 안 돼요. 글을 직접 골라 복사해 주세요.');
      if (fallbackField) { fallbackField.focus(); fallbackField.select(); }
    }
  }

  /* ---------- 10분 재기 ---------- */
  const timer = {end:0, id:0};
  function timerPaint() {
    const btn = $('#timer');
    const text = $('.timer-text', btn);
    if (!timer.end) { btn.dataset.state = 'idle'; text.textContent = '10분 재기'; btn.setAttribute('aria-label', '10분 재기 시작'); return; }
    const left = Math.max(0, Math.round((timer.end - Date.now()) / 1000));
    if (left === 0) {
      btn.dataset.state = 'over'; text.textContent = '10분 지났어요';
      btn.setAttribute('aria-label', '10분이 지났어요. 누르면 다시 10분 재기로 돌아가요');
      clearInterval(timer.id); timer.id = 0;
      return;
    }
    btn.dataset.state = 'run';
    text.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    btn.setAttribute('aria-label', `남은 시간 ${Math.floor(left / 60)}분 ${left % 60}초. 누르면 멈춰요`);
  }
  function timerStop() { clearInterval(timer.id); timer.id = 0; timer.end = 0; timerPaint(); }
  $('#timer').addEventListener('click', () => {
    if (timer.end) { timerStop(); return; }
    timer.end = Date.now() + 10 * 60 * 1000;
    timer.id = setInterval(timerPaint, 1000);
    timerPaint();
  });

  /* ---------- 그리기 ---------- */
  function swap(fn) {
    if (document.startViewTransition && !reduced.matches) document.startViewTransition(fn);
    else fn();
  }
  function render() {
    const r = parse();
    if (r.redirect) {
      const h = r.name === 'make' ? hrefMake(r) : '#/';
      history.replaceState(null, '', h);
    }
    const draw = () => {
      if (r.name === 'gallery') { view.innerHTML = viewGallery(r); }
      else if (r.name === 'example') { view.innerHTML = viewExample(r); bindExample(r); }
      else if (r.name === 'make') {
        view.innerHTML = viewMake(r);
        if ((r.kind === 'game' && r.subject) || (r.kind === 'app' && r.idea != null)) bindPrompt(r);
      } else { view.innerHTML = viewHome(); bindHome(); bindBubbles(); }
      document.body.dataset.route = r.name;
      $('#go-home').hidden = r.name === 'home';
      $$('[data-nav]').forEach((a) => {
        const on = (a.dataset.nav === 'examples' && (r.name === 'gallery' || r.name === 'example')) || (a.dataset.nav === 'make' && r.name === 'make');
        if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
      document.title = r.name === 'home' ? '10분 수업 앱 메이커' : `${$('#view h1')?.textContent || ''} · 10분 수업 앱 메이커`;
      window.scrollTo({top:0, behavior:'instant'});
      if (!first) $('#view h1')?.focus({preventScroll:true});
      first = false;
    };
    if (first) draw(); else swap(draw);
  }
  let first = true;

  /* 띠 글자: 12교과를 되풀이 */
  $$('[data-band]').forEach((track) => {
    const one = SUBJECTS.map((s) => `<span>${s}</span>`).join('');
    track.innerHTML = `<span class="band-run">${one}${one}</span><span class="band-run">${one}${one}</span>`;
  });
  $$('[data-reset]').forEach((a) => a.addEventListener('click', () => { S = fresh(); timerStop(); }));
  $('.skip').addEventListener('click', (e) => { e.preventDefault(); ($('#view h1') || view).focus(); });
  paintIcons();
  window.addEventListener('hashchange', render);
  render();
})();
