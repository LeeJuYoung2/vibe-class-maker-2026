(() => {
  'use strict';

  const SUBJECTS = ['국어','영어','수학','과학','사회','역사','도덕','기술·가정','정보','음악','미술','체육'];
  const STUDENT_SUBJECT = '학생 프로젝트';
  const ICONS = ['◈','▦','◇','✎','◎'];
  const DATA = window.CURRICULUM;
  const STUDENT_PROJECT = window.STUDENT_PROJECT;
  const SHOWCASES = window.SHOWCASES || [];
  const state = {subject:'과학', grade:1, idea:0, step:0};
  const $ = (id) => document.getElementById(id);
  const subjects = $('subjects');
  const grades = $('grades');
  const ideas = $('ideas');
  const prompt = $('prompt-text');
  let baselinePrompt='';
  let toastTimer;
  const DEFAULT_SETTINGS = Object.freeze({minutes:'30',level:'기본',mode:'개별'});
  const STEP_LABELS = ['시작','교과 선택','대표 단원','성취기준·아이디어','제작 프롬프트','AI 체험'];
  const IDEA_GUIDE = {
    '조작·탐구': {
      summary:'조건을 바꾸고 화면의 변화를 관찰하는 조작·탐구형 앱입니다.',
      steps:['상황을 살펴보고 결과를 먼저 예상합니다.','직접 조건을 바꿔 화면에 나타나는 변화를 확인합니다.','예상과 결과를 비교하고 변화의 이유를 한 문장으로 설명합니다.']
    },
    '분류·비교': {
      summary:'사례를 나누거나 서로 비교하며 판단 근거를 확인하는 앱입니다.',
      steps:['제시된 사례나 자료의 특징을 읽습니다.','직접 분류하거나 두 사례를 비교하고 기준과 근거를 적습니다.','결과를 확인하고 같은 기준을 다른 사례에 다시 적용합니다.']
    },
    '상황·선택': {
      summary:'주어진 상황에서 선택을 해 보고 결과가 어떻게 달라지는지 확인하는 앱입니다.',
      steps:['상황과 해결할 목표를 확인합니다.','선택지를 고르거나 조건을 조정해 해결을 시도합니다.','선택에 따른 결과와 이유를 확인하고 다시 시도합니다.']
    },
    '제작·설계': {
      summary:'학생이 요소를 배치하거나 내용을 입력해 결과물을 만들고 고치는 앱입니다.',
      steps:['만들 결과물의 목표와 사용할 자료를 확인합니다.','학생이 직접 배치하거나 입력해 첫 결과물을 만듭니다.','미리보기에서 결과를 확인하고 한 번 수정·개선합니다.']
    },
    '피드백·성찰': {
      summary:'자신의 첫 생각을 결과나 다른 해석과 비교하며 다듬는 앱입니다.',
      steps:['먼저 자신의 예상, 답 또는 해석을 남깁니다.','제시된 결과나 다른 해석과 비교해 차이와 근거를 찾습니다.','무엇을 고쳤는지와 배운 점을 한 문장으로 정리합니다.']
    }
  };
  function studentMode() { return state.subject===STUDENT_SUBJECT; }
  function promptDirty() { return prompt.value!==baselinePrompt; }
  function confirmDiscard() {
    if(!promptDirty())return Promise.resolve(true);
    const dialog=$('discard-dialog');
    if(dialog.open)return Promise.resolve(false);
    return new Promise(resolve=>{
      const listeners=new AbortController();
      const finish=allow=>{listeners.abort();dialog.close();resolve(allow);};
      $('discard-stay').addEventListener('click',()=>finish(false),{signal:listeners.signal});
      $('discard-leave').addEventListener('click',()=>finish(true),{signal:listeners.signal});
      dialog.addEventListener('cancel',event=>{event.preventDefault();finish(false);},{signal:listeners.signal});
      dialog.showModal();
      $('discard-stay').focus();
    });
  }
  let approvedHistoryBack=false;
  let restoringHistory=false;

  function route() {
    return `#/step-${state.step}/${encodeURIComponent(state.subject)}/${state.grade}/${state.idea}`;
  }
  function readRoute() {
    const match=location.hash.match(/^#\/step-([0-5])\/([^/]+)\/([1-3])\/([0-4])$/);
    if(!match) return false;
    let subject;
    try{subject=decodeURIComponent(match[2]);}catch(e){return false;}
    if(!SUBJECTS.includes(subject)&&subject!==STUDENT_SUBJECT) return false;
    const grade=Number(match[3]),idea=Number(match[4]);
    if(subject===STUDENT_SUBJECT ? grade!==1 : !DATA.some(x=>x.subject===subject&&x.grade===grade)) return false;
    const changed=state.subject!==subject||state.grade!==grade||state.idea!==idea;
    Object.assign(state,{step:Number(match[1]),subject,grade,idea});
    if(state.step===5&&!currentShowcase()){
      state.step=4;
      history.replaceState(history.state,'',route());
    }
    return changed;
  }
  function renderStage(focus=false) {
    const hasShowcase=Boolean(currentShowcase());
    $('demo-stage').hidden=!hasShowcase;
    document.querySelector('.stage-panel[data-stage="4"] .source-section').hidden=studentMode();
    document.documentElement.classList.toggle('intro-active',state.step===0);
    document.body.classList.toggle('intro-active',state.step===0);
    document.querySelectorAll('.stage-panel').forEach(panel=>{
      const active=Number(panel.dataset.stage)===state.step;
      panel.hidden=!active;
      panel.classList.toggle('stage-enter',active);
    });
    const progress=$('stage-progress');
    progress.replaceChildren();
    progress.dataset.steps=hasShowcase?'6':'5';
    STEP_LABELS.slice(0,hasShowcase?6:5).forEach((original,index)=>{
      const label=studentMode()&&index===2?'프로젝트 주제':studentMode()&&index===3?'앱 아이디어':original;
      const jumpable=(index===1||index===2)&&index<state.step;
      const item=el(jumpable?'button':'span','progress-item'+(index===state.step?' current':index<state.step?' complete':'')+(jumpable?' jumpable':''));
      item.dataset.step=index+1;
      item.textContent=`${index+1}. ${label}`;
      if(index===state.step)item.setAttribute('aria-current','step');
      if(jumpable){item.type='button';item.dataset.shortLabel=label;item.setAttribute('aria-label',`${label} 단계로 이동`);item.addEventListener('click',()=>navigate(index));}
      progress.append(item);
    });
    $('go-back').disabled=state.step===0;
    $('go-home').disabled=state.step===0;
    if(focus){
      window.scrollTo({top:0,behavior:'instant'});
      const heading=state.step===5?$('stage-five-demo-title'):document.querySelector(`.stage-panel[data-stage="${state.step}"] h1`);
      heading?.focus({preventScroll:true});
    }
  }
  async function navigate(step,resetPrompt=false) {
    const discard=step<4&&state.step>=4&&promptDirty();
    if(discard&&!(await confirmDiscard()))return false;
    state.step=step;
    history.pushState({vibeRoute:true,hasPreviousApp:history.state?.vibeRoute===true},'',route());
    renderAll(resetPrompt||discard);
    renderStage(true);
    return true;
  }
  function keepChoiceOnCurrentPage() {
    history.replaceState(history.state,'',route());
  }

  function currentUnit() { return studentMode()?STUDENT_PROJECT:DATA.find(x => x.subject === state.subject && x.grade === state.grade); }
  function currentIdea() { return currentUnit().ideas[state.idea]; }
  function currentShowcase() { return SHOWCASES.find(x=>x.subject===state.subject&&x.grade===state.grade&&x.idea===state.idea); }
  function settings() { return DEFAULT_SETTINGS; }
  function makePrompt(unit=currentUnit(), idea=currentIdea()) {
    const s = settings();
    const showcase=currentShowcase();
    if(showcase&&(studentMode()||showcase.subject==='국어')){
      return showcase.prompt.replace(/{{(unit|standard|focus|minutes|level|mode)}}/g,(_,key)=>({unit:unit.unit,standard:unit.standard?`${unit.standard.code} ${unit.standard.text}`:'',focus:unit.focus,minutes:s.minutes,level:s.level,mode:s.mode})[key]);
    }
    if(!studentMode())return window.buildUnitPrompt(unit,idea,state.idea,s);
    if(studentMode())return window.buildStudentPrompt(unit,idea,state.idea,s);
    return `당신은 중학교 교사의 수업용 웹앱 제작 파트너입니다. Gemini Canvas에서 학생이 바로 실행할 수 있는 작은 웹앱을 만들어 주세요.\n\n[수업 맥락]\n- 교과: ${unit.subject}\n- 학년: 중학교 ${unit.grade}학년 (학교 편성에 맞게 조정 가능)\n- 대표 단원: ${unit.unit}\n- 2022 개정 교육과정 관련 성취기준: ${unit.standard.code} ${unit.standard.text}\n- 이번 활동의 학습 내용: ${unit.focus}\n- 수업 시간: ${s.minutes}분 / 학생 수준: ${s.level} / 활동 방식: ${s.mode}\n\n[만들 앱]\n- 이름: ${idea.title}\n- 활동 유형: ${idea.kind}\n- 핵심 동작: ${idea.mission}.\n- 상호작용: ${idea.behavior}\n\n[제작 조건]\n1. 한국어 화면으로 만들고, 학생이 설명 없이도 '시작 → 조작·선택 → 결과 확인 → 다시 시도' 흐름을 이해하게 해 주세요.\n2. 학생이 직접 예측하거나 선택한 뒤 결과와 이유를 확인하게 하고, 마지막에 한 문장으로 학습 내용을 설명하게 해 주세요. 정답만 표시하는 퀴즈로 끝내지 마세요.\n3. 스마트폰과 PC에서 모두 읽고 누르기 쉽게 만들고, 큰 글자와 충분한 색 대비, 키보드 조작을 지원해 주세요.\n4. 외부 API, 로그인, 유료 서비스, 개인정보 수집 없이 실행되는 간단한 앱으로 만들어 주세요. 가능하면 하나의 HTML 파일에 CSS와 JavaScript를 포함해 주세요.\n5. 교사가 예시 문항과 자료를 쉽게 바꿀 수 있게 데이터 부분을 분리해 주세요. 역사·사회·예술 등의 사실, 인용, 이미지나 음원은 검증되지 않은 내용을 지어내지 말고 교사 입력용 예시로 표시해 주세요.\n6. 성취기준 문구와 실제 작동을 혼동하지 않도록 앱의 목적과 사용법을 2~3문장으로 설명하고, 실행 가능한 결과물을 미리보기로 보여 주세요. 코드 오류가 있으면 직접 수정해 주세요.\n\n완성 후 먼저 작동하는 앱을 보여 주고, 수업에서 3분간 시도할 활동 순서를 덧붙여 주세요.`;
  }
  function makeRevision() {
    const unit=currentUnit();
    const idea = currentIdea();
    const extra = $('revision-request').value.trim();
    const spec=window.UNIT_PROMPT_SPECS?.[`${unit.subject}|${unit.grade}`];
    if(spec){
      return `방금 만든 '${idea.title}' 앱을 ${unit.subject} ‘${unit.unit}’ 수업에 맞게 수정해 주세요. 이미 작동하는 기능은 유지해 주세요.\n\n[이 아이디어에서 확인할 점]\n- 핵심 상호작용: ${spec.actions[state.idea]}\n- 내용 확인 기준: ${spec.check}\n\n학생의 선택·조작·입력과 그 근거가 결과 화면에 연결되도록 다듬어 주세요. 한 번 더 시도할 수 있게 해 주세요.${extra?'\n\n추가 요청: '+extra:''}\n\n수정 뒤 미리보기에서 입력, 선택, 결과 변화, 다시 시도가 실제로 작동하는지 확인하고 오류를 고쳐 주세요.`;
    }
    return `방금 만든 '${idea.title}' 앱을 수정해 주세요. 기존에 작동하는 기능은 유지하고, 학생이 ${idea.mission}는 과정을 더 쉽고 분명하게 만들어 주세요. 선택·조작 직후에는 왜 그런 결과가 나왔는지 짧은 설명을 보여 주고, 다시 시도 버튼을 눈에 띄게 배치해 주세요.${extra ? '\n추가 요청: ' + extra : ''}\n수정 후 실제 미리보기에서 버튼과 입력이 작동하는지 확인하고 오류를 고쳐 주세요.`;
  }
  function el(tag, cls, text) {
    const node=document.createElement(tag);
    if(cls) node.className=cls;
    if(text!==undefined) node.textContent=text;
    return node;
  }
  function renderSubjects() {
    subjects.replaceChildren();
    $('student-project-select').setAttribute('aria-pressed',String(studentMode()));
    SUBJECTS.forEach(name => {
      const b=el('button','subject-btn',name);
      b.type='button';b.setAttribute('aria-pressed',String(state.subject===name));
      b.addEventListener('click',()=>{state.subject=name;state.grade=1;state.idea=0;keepChoiceOnCurrentPage();navigate(2,true);});
      subjects.append(b);
    });
  }
  function renderGrades() {
    grades.replaceChildren();
    $('grade-stage-panel').hidden=studentMode();
    $('student-project-intro').hidden=!studentMode();
    const note=$('curriculum-note');note.replaceChildren();
    if(studentMode()){
      note.append(el('div','note-title','◉ 프로젝트 목표'),el('p','',STUDENT_PROJECT.focus),el('p','notice','실제 학교의 시설 상태는 직접 관찰하고, 개선안은 이용자와 학교 담당자의 의견을 확인해 다듬어 주세요.'));
      return;
    }
    for(let grade=1;grade<=3;grade++){
      const unit=DATA.find(x=>x.subject===state.subject && x.grade===grade);
      const b=el('button','grade-btn');b.type='button';b.setAttribute('aria-pressed',String(state.grade===grade));
      const demo=SHOWCASES.some(x=>x.subject===state.subject&&x.grade===grade);
      b.append(el('span','grade-number',`0${grade} / ${grade}학년`),el('strong','',unit.unit),el('small','',demo?'● 현장 체험 가능':grade===3?'2027년부터 적용':'대표 단원 1개'));
      b.addEventListener('click',()=>{state.grade=grade;state.idea=0;keepChoiceOnCurrentPage();navigate(3,true);});
      grades.append(b);
    }
    const u=currentUnit();
    note.append(el('div','note-title','◉ 관련 성취기준'),el('p','',`${u.standard.code} ${u.standard.text}`),el('p','focus',`학습 내용 · ${u.focus}`),el('p','notice','※ 중학교 1~3학년군 성취기준입니다. 표시된 학년은 체험용 추천 배치이며, 학교·교과서에 따라 다릅니다.'));
  }
  function renderIdeas() {
    ideas.replaceChildren();
    const featuredLayout=true;
    ideas.classList.toggle('featured-grid',featuredLayout);
    document.querySelector('.stage-panel[data-stage="3"]').classList.toggle('featured-stage',featuredLayout);
    currentUnit().ideas.forEach((idea,i)=>{
      const card=el('article','idea-card'+(state.idea===i?' selected':''));
      const icon=el('div','idea-icon',ICONS[i]);icon.setAttribute('aria-hidden','true');
      const main=el('div','idea-main');const b=el('button','');b.type='button';b.setAttribute('aria-pressed',String(state.idea===i));
      b.append(el('span','',idea.kind),el('strong','',idea.title),el('p','',idea.mission));
      if(SHOWCASES.some(x=>x.subject===state.subject&&x.grade===state.grade&&x.idea===i))b.append(el('span','showcase-badge','현장 체험 가능'));
      b.addEventListener('click',e=>{e.stopPropagation();state.idea=i;keepChoiceOnCurrentPage();navigate(4,true);});
      main.append(b);
      card.addEventListener('click',e=>{if(e.target.closest('button'))return;state.idea=i;keepChoiceOnCurrentPage();navigate(4,true);});
      card.append(icon,main);
      ideas.append(card);
    });
    const demoCount=currentUnit().ideas.filter((_,i)=>SHOWCASES.some(x=>x.subject===state.subject&&x.grade===state.grade&&x.idea===i)).length;
    $('showcase-availability').hidden=!demoCount;
    $('showcase-availability').textContent=demoCount?`● 현장 체험 가능 · 초록 표시 아이디어를 선택하면 미리 제작한 앱을 직접 실행해 볼 수 있어요.`:'';
  }
  function renderPrompt() {
    const u=currentUnit(), idea=currentIdea();
    const guide=IDEA_GUIDE[idea.kind];
    const showcase=currentShowcase();
    const unitSpec=window.UNIT_PROMPT_SPECS?.[`${u.subject}|${u.grade}`];
    const context=studentMode()?`${STUDENT_SUBJECT} · ${u.unit}`:`${u.subject} · ${u.grade}학년 · ${u.unit}`;
    $('selection-summary').textContent=context;
    $('stage-two-title').textContent=studentMode()?'학생 프로젝트 주제':'학년별 대표 단원';
    $('grade-heading-note').textContent=studentMode()?'우리 학교에서 더 쉽게 이동하고 이용할 방법을 찾아요':`${u.subject} · 학년마다 하나의 대표 단원을 골랐어요`;
    $('stage-three-title').textContent=studentMode()?'만들 앱 아이디어':'성취기준과 수업 앱 아이디어';
    $('standard-heading').textContent=studentMode()?'프로젝트 목표':'관련 성취기준 및 학습 내용';
    $('ideas-heading').textContent=studentMode()?'학생용 앱 아이디어':'수업 앱 아이디어';
    $('ideas-heading-note').textContent=studentMode()?'만들고 싶은 앱을 하나 골라 주세요':'서로 다른 활동 방식 중 하나를 고르세요';
    $('ideas-context').textContent=context;
    $('detail-context').textContent=context;
    $('detail-title').textContent=idea.title;
    $('detail-kind').textContent=idea.kind;
    $('detail-mission').textContent=idea.mission;
    $('detail-behavior').textContent=idea.behavior;
    $('detail-overview').textContent=showcase?.overview||idea.overview||(unitSpec?`이 앱은 ‘${u.unit}’ 단원에서 ${idea.kind} 활동을 하도록 만듭니다. ${unitSpec.scene} 학생은 ${unitSpec.actions[state.idea]} 수업에서는 ${idea.mission} 과정을 통해 판단 근거를 설명합니다.`:`이 아이디어는 ${guide.summary} 이 프롬프트는 ${u.subject} ‘${u.unit}’ 수업에서 학생이 직접 활동하고 결과를 확인할 수 있는 웹앱 제작을 요청합니다.`);
    $('detail-steps').replaceChildren(...(showcase?.steps||idea.steps||guide.steps).map(step=>el('li','',step)));
    $('detail-focus-heading').textContent=studentMode()?'프로젝트에서 확인할 내용':'수업에서 확인할 내용';
    $('detail-focus').textContent=u.focus;
    $('prompt-context').textContent=studentMode()?`${STUDENT_SUBJECT} · ${idea.title}`:`${u.subject} · ${u.grade}학년 · ${idea.title}`;
    prompt.value=makePrompt();baselinePrompt=prompt.value;
    const hasShowcase=Boolean(currentShowcase());
    $('showcase-note').hidden=!hasShowcase;
    if(hasShowcase)$('showcase-note').textContent=showcase.note||'국어 대표 아이디어는 프롬프트를 복사해 다음 화면에 붙여넣으면 미리 제작한 앱을 체험할 수 있어요.';
    $('demo-confirm-title').textContent=showcase?.confirmTitle||'이 프롬프트로 미리 만든 예시입니다';
    $('demo-confirm-desc').textContent=showcase?.confirmDescription||'앞 단계에서 제공한 국어 대표 프롬프트를 바탕으로 사전에 제작한 수업 앱입니다. 지금 붙여넣은 문구를 AI가 분석하거나 즉석에서 생성한 결과는 아닙니다. 문구를 수정해도 예시 앱은 달라지지 않습니다.';
    $('demo-app').setAttribute('aria-label',`${idea.title} 수업 앱 예시`);
    document.querySelector('.prompt-body').classList.toggle('showcase-selected',hasShowcase);
    $('copy-prompt').textContent='프롬프트 복사';
    $('go-share').hidden=!hasShowcase;
    $('gemini-link').textContent='Gemini Canvas에서 직접 만들기 ↗';
    if(hasShowcase)$('copy-prompt').after($('go-share'));
    updateLength();
  }
  function renderAll(resetPrompt=true){renderSubjects();renderGrades();renderIdeas();if(resetPrompt){renderPrompt();resetDemo();}}
  function updateLength(){$('prompt-length').textContent=`${prompt.value.length.toLocaleString('ko-KR')}자`;}
  function toast(message){const t=$('toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2700);}
  async function copyText(value, success){
    try{
      if(navigator.clipboard && window.isSecureContext){await navigator.clipboard.writeText(value);}
      else{const field=el('textarea');field.value=value;field.style.cssText='position:fixed;left:-9999px;top:0';document.body.append(field);field.select();if(!document.execCommand('copy'))throw new Error('copy failed');field.remove();}
      toast(success);
    }catch(e){toast('자동 복사가 어려워요. 문구를 선택해 복사해 주세요.');prompt.focus();prompt.select();}
  }
  function resetDemo(){
    $('demo-prompt').value='';
    $('show-example').disabled=true;
    $('demo-confirm').hidden=true;
    $('demo-result').hidden=true;
    $('demo-empty').hidden=false;
    $('demo-app').replaceChildren();
    $('simulation-shell').classList.remove('has-result');
  }

  prompt.addEventListener('input',updateLength);
  $('copy-prompt').addEventListener('click',()=>copyText(prompt.value,'제작 프롬프트를 복사했어요'));
  $('reset-prompt').addEventListener('click',()=>{renderPrompt();toast('기본 문구로 되돌렸어요');});
  $('copy-revision').addEventListener('click',()=>copyText(makeRevision(),'수정 프롬프트를 복사했어요'));
  $('demo-prompt').addEventListener('input',()=>{$('show-example').disabled=!$('demo-prompt').value.trim();});
  $('use-selected-prompt').addEventListener('click',()=>{$('demo-prompt').value=prompt.value;$('show-example').disabled=false;$('demo-prompt').focus();});
  $('show-example').addEventListener('click',()=>{
    const showcase=currentShowcase();
    if(!showcase||!$('demo-prompt').value.trim())return;
    $('demo-empty').hidden=true;
    $('demo-confirm').hidden=false;
    $('simulation-shell').classList.add('has-result');
    $('demo-confirm').scrollIntoView({behavior:'smooth',block:'nearest'});
    $('demo-confirm-title').focus({preventScroll:true});
  });
  $('confirm-demo').addEventListener('click',()=>{
    const showcase=currentShowcase();
    if(!showcase||$('demo-confirm').hidden)return;
    const prototype=document.createElement(showcase.component);
    if(showcase.component==='course-prototype-app')prototype.setAttribute('data-subject',showcase.subject);
    $('demo-app').replaceChildren(prototype);
    $('demo-confirm').hidden=true;
    $('demo-result').hidden=false;
    $('demo-result').scrollIntoView({behavior:'smooth',block:'nearest'});
    $('demo-app').focus({preventScroll:true});
  });
  $('go-share').addEventListener('click',()=>{resetDemo();navigate(5);});
  $('brand-home').addEventListener('click',()=>navigate(0));
  $('go-home').addEventListener('click',()=>navigate(0));
  $('go-back').addEventListener('click',async()=>{
    if(state.step===0)return;
    if(history.state?.hasPreviousApp){if(state.step===4&&!(await confirmDiscard()))return;approvedHistoryBack=true;history.back();}
    else navigate(state.step-1);
  });
  $('choose-subject').addEventListener('click',()=>navigate(1));
  $('student-project-select').addEventListener('click',()=>{state.subject=STUDENT_SUBJECT;state.grade=1;state.idea=0;keepChoiceOnCurrentPage();navigate(2,true);});
  $('choose-student-idea').addEventListener('click',()=>navigate(3,true));
  document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();(state.step===5?$('stage-five-demo-title'):document.querySelector(`.stage-panel[data-stage="${state.step}"] h1`))?.focus();});
  window.addEventListener('popstate',async()=>{
    if(restoringHistory){restoringHistory=false;return;}
    const target=Number(location.hash.match(/^#\/step-([0-5])/ )?.[1]);
    const leavingDirty=state.step>=4&&target<4&&promptDirty();
    if(leavingDirty&&!approvedHistoryBack){
      restoringHistory=true;
      history.forward();
      if(await confirmDiscard()){approvedHistoryBack=true;history.back();}
      return;
    }
    approvedHistoryBack=false;
    const changed=readRoute();renderAll(changed||leavingDirty);renderStage(true);
  });
  if(!/^#\/step-/.test(location.hash))history.replaceState({vibeRoute:true,hasPreviousApp:false},'',route());
  else readRoute();
  renderAll();renderStage();
})();
