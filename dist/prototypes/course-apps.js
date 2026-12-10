/* 교과별 사전 제작 체험 앱. 실제 AI 호출이나 학생 데이터 전송은 없습니다. */
(() => {
  'use strict';
  const placeCards = [
    {name:'Library',location:'next to the park',feature:'It has many books and quiet tables.'},
    {name:'Park',location:'across from the library',feature:'It has trees and a walking path.'},
    {name:'Museum',location:'near the station',feature:'It has a small history room.'}
  ];
  const forceCards = [
    {name:'떨어지는 공',force:'중력',direction:'아래',why:'지구가 공을 끌어당기는 힘입니다.'},
    {name:'오른쪽으로 늘린 용수철',force:'탄성력',direction:'왼쪽',why:'늘어난 용수철은 원래 모양으로 돌아가려 합니다.'},
    {name:'오른쪽으로 미끄러지는 상자',force:'마찰력',direction:'왼쪽',why:'바닥의 마찰력은 미끄러지는 방향을 방해합니다.'},
    {name:'물에 잠긴 가벼운 공',force:'부력',direction:'위',why:'물이 물체를 위쪽으로 밀어 올립니다.'}
  ];
  const mapCards = [
    {text:'한 지역의 월별 평균 기온을 색으로 표시한 자료',kind:'기후',why:'기온은 기후를 살펴볼 때 쓰는 자료입니다.'},
    {text:'산맥과 고원의 높낮이를 선으로 나타낸 자료',kind:'지형',why:'높낮이와 산맥은 지형 정보입니다.'},
    {text:'주요 도시의 위치를 점으로 찍은 자료',kind:'도시',why:'도시의 위치를 알려 주는 자료입니다.'},
    {text:'계절별 강수량을 막대로 그린 자료',kind:'기후',why:'강수량은 기후의 특성을 살피는 자료입니다.'},
    {text:'평야와 하천의 분포를 표시한 자료',kind:'지형',why:'평야와 하천은 지형을 표현합니다.'},
    {text:'도시 이름과 연결 교통망을 나타낸 자료',kind:'도시',why:'도시 사이의 연결 관계를 나타냅니다.'}
  ];
  const moralChoices = [
    {label:'“네 말은 나중에 듣자.”',response:'친구가 자기 의견이 중요하지 않다고 느낄 수도 있습니다. 상황과 말투에 따라 다르게 받아들일 수 있어요.'},
    {label:'“아직 말하는 중이었지? 계속 이야기해 줘.”',response:'친구가 자신의 이야기를 이어 갈 기회를 얻을 수 있습니다. 상대의 뜻을 확인해 보세요.'},
    {label:'“시간이 없으니 내가 정할게.”',response:'진행은 빨라질 수 있지만 친구의 참여가 줄어들 수 있습니다. 함께 결정할 방법을 생각해 보세요.'}
  ];
  const groupNames = ['곡류','채소','과일','단백질 식품','유제품·대체 식품'];
  const datumNames = ['소설','과학','만화','역사'];
  const artNotes = {색:'초록 배경과 노란 원이 눈에 들어옵니다. 색이 주는 분위기를 설명해 보세요.',구도:'큰 원과 제목이 중심에 놓였습니다. 시선이 어디로 이동하는지 살펴보세요.',문구:'행사 제목과 시간이 보입니다. 빠진 정보가 있는지 생각해 보세요.'};
  const titleBySubject = Object.fromEntries(window.COURSE_SHOWCASE_DATA.map(item=>{
    const u=window.CURRICULUM.find(x=>x.subject===item.subject&&x.grade===1);
    return [item.subject,u.ideas[item.idea].title];
  }));
  const escapeHtml = value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

  class CoursePrototypeApp extends HTMLElement {
    connectedCallback(){
      if(this.shadowRoot)return;
      this.subject=this.getAttribute('data-subject');
      if(!titleBySubject[this.subject])return;
      this.state={card:0,answer:null,a:2,x:3,relation:'direct',conditions:[true,true,false,false],groups:[true,true,false,true,false],counts:[4,3,5,2],beats:[[true,false,true,false,true,false,true,false],[false,true,false,true,false,true,false,true]],offset:0,art:'전체',minutes:12,intensity:3,rest:2};
      this.note='';
      const root=this.attachShadow({mode:'open'});
      root.innerHTML=`<style>
        :host{display:block;font:16px/1.6 system-ui,"Noto Sans KR","Malgun Gothic",sans-serif;color:#16343c}*{box-sizing:border-box}button,input,textarea,select{font:inherit}button{cursor:pointer}[hidden]{display:none!important}
        .app{max-width:1050px;margin:auto;padding:20px;background:#f2f7f4;border-radius:16px}.top{margin-bottom:16px}.tag{display:inline-block;background:#dff0e5;color:#126449;border-radius:100px;padding:4px 11px;font-size:13px;font-weight:800}.top h1{font-size:clamp(25px,3vw,34px);line-height:1.25;letter-spacing:-.04em;margin:8px 0 5px}.top p{margin:0;color:#526c69}.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}.panel{background:#fff;border:1px solid #d7e5dc;border-radius:15px;padding:22px;min-width:0}.panel h2{font-size:19px;margin:0 0 12px}.panel h3{font-size:16px;margin:14px 0 7px}.panel p{margin:7px 0}.hint{color:#526a65;font-size:14px}.choice-row{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.choice{border:1px solid #b9d5c4;background:#f8fcf9;color:#1b5744;border-radius:9px;padding:9px 12px;min-height:44px;font-weight:750}.choice.active{background:#176d51;color:#fff;border-color:#176d51}.choice:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:3px solid #dfac3c;outline-offset:2px}.field{display:block;font-weight:750;margin:10px 0 5px}textarea,input[type=text]{width:100%;border:1px solid #bed6c8;border-radius:9px;padding:10px;background:#fff;color:#17363e}textarea{min-height:76px;resize:vertical}.result{background:#e9f4ee;border:1px solid #cae0d2;border-radius:11px;padding:14px;margin-top:13px}.result strong{color:#165d48}.muted{color:#657b75}.bar-row{display:grid;grid-template-columns:60px 1fr 30px;align-items:center;gap:8px;margin:8px 0}.bar{height:20px;background:#e6eee8;border-radius:5px;overflow:hidden}.bar span{display:block;height:100%;background:#3b9a77}.table{border-collapse:collapse;width:100%;margin:10px 0}.table th,.table td{border:1px solid #d1e0d7;padding:6px 9px;text-align:center}.table th{background:#edf5ef}.chart{width:100%;height:auto;background:#fff;border:1px solid #dbe6df;border-radius:8px}.chart text{font-size:12px;fill:#466158}.meter{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}.meter span{background:#dfeee4;color:#185b44;border-radius:8px;padding:6px 9px}.step-grid{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px}.step-grid button{padding:0;height:40px;border:1px solid #bcd6c6;border-radius:7px;background:#fff;color:#315d4f}.step-grid button.on{background:#187454;color:#fff}.step-grid button.overlap{box-shadow:inset 0 0 0 3px #dfa936}.range{width:100%;accent-color:#177352}.poster{min-height:230px;background:#0e6d58;border-radius:12px;display:grid;place-content:center;text-align:center;color:#fff;padding:20px;position:relative;overflow:hidden}.poster:before{content:'';position:absolute;width:180px;height:180px;background:#edcd59;border-radius:50%;right:-30px;top:-25px}.poster>*{position:relative}.poster strong{font-size:34px;line-height:1.2}.poster small{font-size:17px}.poster.no-color{background:#d9ddd9;color:#2d3531}.poster.no-color:before{background:#aaa}.poster.no-layout{display:block;text-align:left}.poster.no-layout strong{font-size:21px}.poster.no-copy:before{opacity:.1}.foot{margin-top:14px;background:#fff;border:1px solid #d7e5dc;border-radius:14px;padding:16px 20px}.foot label{display:block;font-weight:750;margin-bottom:5px}.foot .hint{margin:8px 0 0}.danger{background:#fff4e4;border-color:#ead3a4;color:#694d1e}svg .axis{stroke:#8ba79c;stroke-width:2}svg .line{stroke:#16815e;stroke-width:3;fill:none}svg .dot{fill:#126d51}svg .dot.selected{fill:#e6a82c;stroke:#6b4d11;stroke-width:2}
        @media(max-width:700px){.app{padding:11px}.grid{grid-template-columns:1fr}.panel{padding:16px}.step-grid button{height:36px}}
      </style><main class="app"><header class="top"><span class="tag"></span><h1></h1><p>사전 제작한 가상 자료로 먼저 체험해 보세요. 학생의 입력은 이 화면에만 표시됩니다.</p></header><div id="body"></div><div class="foot"><label for="reflection">관찰한 점 또는 바꾸고 싶은 점 한 문장</label><textarea id="reflection" placeholder="내가 살펴본 내용과 이유를 적어 보세요."></textarea><p class="hint">문장을 자동 채점하거나 서버에 저장하지 않습니다.</p></div></main>`;
      root.querySelector('.tag').textContent=`${this.subject} · 대표 단원 체험`;
      root.querySelector('h1').textContent=titleBySubject[this.subject];
      root.getElementById('reflection').addEventListener('input',e=>{this.note=e.target.value;});
      this.render();
    }
    $(id){return this.shadowRoot.getElementById(id);}
    bind(id,event,fn){this.$(id)?.addEventListener(event,fn);}
    render(){
      const body=this.$('body'),s=this.state;
      if(this.subject==='영어'){
        const c=placeCards[s.card];
        body.innerHTML=`<div class="grid"><section class="panel"><h2>가상의 동네 장소</h2><p class="hint">장소를 고르고 두 가지 사실 정보를 영어로 설명해 보세요.</p><div class="choice-row">${placeCards.map((p,i)=>`<button class="choice ${i===s.card?'active':''}" data-card="${i}" type="button">${p.name}</button>`).join('')}</div><div class="result"><strong>${c.name}</strong><p>Where? ${c.location}.</p><p>What? ${c.feature}</p></div></section><section class="panel"><h2>방문객에게 설명하기</h2><label class="field" for="sentence">영어 안내 문장</label><textarea id="sentence" placeholder="The library is ..."></textarea><div class="result"><strong>내 설명</strong><p id="sentence-preview" class="muted">문장을 쓰면 여기에 나타납니다.</p></div><p class="hint">위치와 특징이 모두 담겼나요? 사실 카드와 비교해 고쳐 보세요.</p></section></div>`;
        this.shadowRoot.querySelectorAll('[data-card]').forEach(b=>b.onclick=()=>{s.card=Number(b.dataset.card);this.render();});
        this.bind('sentence','input',e=>{this.$('sentence-preview').textContent=e.target.value||'문장을 쓰면 여기에 나타납니다.';});
      }else if(this.subject==='수학'){
        const points=Array.from({length:6},(_,i)=>({x:i+1,y:s.relation==='direct'?s.a*(i+1):s.a/(i+1)}));
        const maxY=s.relation==='direct'?36:6,px=x=>40+x*43,py=y=>190-y*165/maxY;
        const line=points.map(p=>`${px(p.x)},${py(p.y)}`).join(' ');
        body.innerHTML=`<div class="grid"><section class="panel"><h2>관계 조절</h2><div class="choice-row"><button id="direct" class="choice ${s.relation==='direct'?'active':''}" type="button">정비례</button><button id="inverse" class="choice ${s.relation==='inverse'?'active':''}" type="button">반비례</button></div><label class="field" for="factor">상수 a = ${s.a}</label><input id="factor" class="range" type="range" min="1" max="6" value="${s.a}"><label class="field" for="xpick">강조할 x = ${s.x}</label><input id="xpick" class="range" type="range" min="1" max="6" value="${s.x}"><div class="result"><strong>식: y = ${s.relation==='direct'?`${s.a}x`:`${s.a}/x`}</strong><p>x=${s.x}일 때 y=${Number(points[s.x-1].y.toFixed(2))}</p></div><table class="table"><thead><tr><th>x</th>${points.map(p=>`<th>${p.x}</th>`).join('')}</tr></thead><tbody><tr><th>y</th>${points.map(p=>`<td>${Number(p.y.toFixed(2))}</td>`).join('')}</tr></tbody></table></section><section class="panel"><h2>같은 자료의 그래프</h2><svg class="chart" viewBox="0 0 340 215" role="img" aria-label="표의 값을 좌표평면에 표시한 그래프"><path class="axis" d="M40 12V190H322"/><text x="318" y="206">x</text><text x="20" y="19">y</text><polyline class="line" points="${line}"/>${points.map(p=>`<circle class="dot ${p.x===s.x?'selected':''}" cx="${px(p.x)}" cy="${py(p.y)}" r="${p.x===s.x?6:4}"/>`).join('')}</svg><p class="hint">표의 점을 연결한 학습용 그래프입니다. 상수를 바꾸고 점의 위치를 비교해 보세요.</p></section></div>`;
        this.bind('direct','click',()=>{s.relation='direct';this.render();});this.bind('inverse','click',()=>{s.relation='inverse';this.render();});
        this.bind('factor','change',e=>{s.a=Number(e.target.value);this.render();});this.bind('xpick','change',e=>{s.x=Number(e.target.value);this.render();});
      }else if(this.subject==='과학'){
        const c=forceCards[s.card],dirs=['위','아래','왼쪽','오른쪽'];
        const arrow={위:'↑',아래:'↓',왼쪽:'←',오른쪽:'→'}[c.direction];
        body.innerHTML=`<div class="grid"><section class="panel"><h2>가상 상황 선택</h2><div class="choice-row">${forceCards.map((p,i)=>`<button class="choice ${i===s.card?'active':''}" data-card="${i}" type="button">${p.name}</button>`).join('')}</div><div class="result"><strong>${c.name}</strong><p>살펴볼 힘: ${c.force}</p><p>힘의 방향을 먼저 예상해 보세요.</p></div><div class="choice-row">${dirs.map(d=>`<button class="choice ${s.answer===d?'active':''}" data-dir="${d}" type="button">${d}</button>`).join('')}</div><button id="reveal" class="choice" type="button" ${s.answer?'':'disabled'}>방향 확인</button></section><section class="panel"><h2>힘 화살표</h2><div class="result" style="text-align:center;min-height:170px;display:grid;place-content:center"><span style="font-size:36px">● <span id="force-arrow">${s.revealed?arrow:'?'}</span></span><strong>${s.revealed?`${c.force}: ${c.direction}쪽`:'예상한 뒤 확인해 보세요'}</strong></div><p class="hint" id="force-explain">${s.revealed?`${s.answer===c.direction?'예상과 같은 방향입니다.':'예상과 다른 방향입니다.'} ${c.why}`:'이 화살표는 한 상황에서 살펴보는 힘 하나를 단순화해 나타냅니다.'}</p></section></div>`;
        this.shadowRoot.querySelectorAll('[data-card]').forEach(b=>b.onclick=()=>{s.card=Number(b.dataset.card);s.answer=null;s.revealed=false;this.render();});
        this.shadowRoot.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>{s.answer=b.dataset.dir;s.revealed=false;this.render();});
        this.bind('reveal','click',()=>{s.revealed=true;this.render();});
      }else if(this.subject==='사회'){
        const c=mapCards[s.card];
        body.innerHTML=`<div class="grid"><section class="panel"><h2>가상 지도 자료 카드 ${s.card+1}/6</h2><p class="hint">실제 아시아 지역 자료가 아닌 분류 연습용 문장입니다.</p><div class="result"><strong>${c.text}</strong></div><h3>어떤 지도 정보인가요?</h3><div class="choice-row">${['기후','지형','도시'].map(k=>`<button class="choice ${s.answer===k?'active':''}" data-kind="${k}" type="button">${k}</button>`).join('')}</div><button id="next" class="choice" type="button">다음 카드</button></section><section class="panel"><h2>분류 근거</h2><div class="result"><strong>${s.answer?`${s.answer===c.kind?'자료의 종류를 찾았어요.':'다른 관점에서 다시 살펴보세요.'}`:'먼저 하나를 선택해 보세요.'}</strong><p>${s.answer?c.why:'자료에 등장한 낱말과 표현을 근거로 판단해 보세요.'}</p></div><p class="hint">실제 국가·도시·자연환경의 위치는 교사가 확인한 아시아 지도로 다시 살펴보세요.</p></section></div>`;
        this.shadowRoot.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{s.answer=b.dataset.kind;this.render();});
        this.bind('next','click',()=>{s.card=(s.card+1)%mapCards.length;s.answer=null;this.render();});
      }else if(this.subject==='역사'){
        const labels=['물에 접근하기','식량을 함께 생산하기','사람과 물건이 오가기','기록을 남기기'];
        const effects=['생활에 필요한 물을 얻는 방법을 생각할 수 있습니다.','식량을 마련하고 나누는 방법을 생각할 수 있습니다.','서로 다른 집단과 교류할 가능성을 생각할 수 있습니다.','활동을 기억하고 전달하는 방법을 생각할 수 있습니다.'];
        body.innerHTML=`<div class="grid"><section class="panel"><h2>가상의 고대 정착지</h2><p class="hint">역사적 특정 문명을 재현한 화면이 아니라 조건을 바꾸는 사고 실험입니다.</p><div class="choice-row">${labels.map((l,i)=>`<button class="choice ${s.conditions[i]?'active':''}" data-condition="${i}" type="button" aria-pressed="${s.conditions[i]}">${l}</button>`).join('')}</div><div class="result"><strong>선택한 조건 ${s.conditions.filter(Boolean).length}개</strong><p>조건을 바꾸며 공동생활에 생길 수 있는 변화를 추론해 보세요.</p></div></section><section class="panel"><h2>가능한 변화와 확인할 자료</h2>${s.conditions.map((on,i)=>on?`<p>• ${effects[i]}</p>`:'').join('')||'<p>조건을 하나 선택해 보세요.</p>'}<div class="result danger"><strong>추론과 사실 구분</strong><p>이 조건만으로 특정 문명이 이렇게 발전했다고 단정할 수 없습니다. 어떤 유물이나 기록이 필요할까요?</p></div></section></div>`;
        this.shadowRoot.querySelectorAll('[data-condition]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.condition);s.conditions[i]=!s.conditions[i];this.render();});
      }else if(this.subject==='도덕'){
        body.innerHTML=`<div class="grid"><section class="panel"><h2>친구 관계의 한 장면</h2><p>모둠 토의에서 한 친구가 아직 말하는데 시간이 얼마 남지 않았습니다. 나는 어떻게 말할까요?</p><div class="choice-row">${moralChoices.map((c,i)=>`<button class="choice ${s.answer===i?'active':''}" data-choice="${i}" type="button">${c.label}</button>`).join('')}</div></section><section class="panel"><h2>상대의 마음 생각하기</h2><div class="result"><strong>${s.answer===null?'한 문장을 골라 보세요.':'느낄 수 있는 한 가지 가능성'}</strong><p>${s.answer===null?'친구의 마음을 단정하지 않고 대화로 확인하는 방법을 생각해 보세요.':moralChoices[s.answer].response}</p></div><p class="hint">같은 뜻을 더 존중하는 말로 바꾸어 아래에 적어 보세요.</p></section></div>`;
        this.shadowRoot.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{s.answer=Number(b.dataset.choice);this.render();});
      }else if(this.subject==='기술·가정'){
        body.innerHTML=`<div class="grid"><section class="panel"><h2>가상 하루 식사판</h2><p class="hint">음식군을 눌러 포함하거나 빼 보세요. 개인의 실제 식사 기록은 입력하지 않습니다.</p><div class="choice-row">${groupNames.map((g,i)=>`<button class="choice ${s.groups[i]?'active':''}" data-group="${i}" type="button" aria-pressed="${s.groups[i]}">${g}</button>`).join('')}</div><div class="result"><strong>선택한 음식군 ${s.groups.filter(Boolean).length}가지</strong><div class="meter">${groupNames.map((g,i)=>s.groups[i]?`<span>${g}</span>`:'').join('')}</div></div></section><section class="panel"><h2>생각해 볼 점</h2><p>다양한 종류의 식품을 살펴보았나요? 같은 음식군에도 여러 식품이 있습니다.</p><div class="result danger"><strong>학급 토의용 예시</strong><p>이 앱은 영양 상태나 건강을 판정하지 않습니다. 개인의 상황과 필요는 서로 다릅니다.</p></div></section></div>`;
        this.shadowRoot.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.group);s.groups[i]=!s.groups[i];this.render();});
      }else if(this.subject==='정보'){
        body.innerHTML=`<div class="grid"><section class="panel"><h2>가상 도서 장르 데이터</h2><p class="hint">개인정보가 없는 예시 개수입니다. 버튼으로 값을 바꿔 보세요.</p><table class="table"><thead><tr><th>장르</th><th>개수</th><th>조절</th></tr></thead><tbody>${datumNames.map((n,i)=>`<tr><td>${n}</td><td>${s.counts[i]}</td><td><button class="choice" data-delta="${i}:-1" type="button" aria-label="${n} 하나 줄이기">−</button> <button class="choice" data-delta="${i}:1" type="button" aria-label="${n} 하나 늘리기">+</button></td></tr>`).join('')}</tbody></table></section><section class="panel"><h2>같은 자료의 막대 다이어그램</h2>${datumNames.map((n,i)=>`<div class="bar-row"><span>${n}</span><div class="bar"><span style="width:${s.counts[i]*10}%"></span></div><strong>${s.counts[i]}</strong></div>`).join('')}<div class="result"><strong>어떤 표현을 쓸까요?</strong><p>정확한 개수를 찾을 때는 표, 크기를 빠르게 비교할 때는 다이어그램이 도움이 될 수 있어요.</p></div></section></div>`;
        this.shadowRoot.querySelectorAll('[data-delta]').forEach(b=>b.onclick=()=>{const [i,d]=b.dataset.delta.split(':').map(Number);s.counts[i]=Math.min(10,Math.max(0,s.counts[i]+d));this.render();});
      }else if(this.subject==='음악'){
        const overlap=Array.from({length:8},(_,i)=>s.beats[0][i]&&s.beats[1][(i-s.offset+8)%8]);
        body.innerHTML=`<div class="grid"><section class="panel"><h2>두 개의 8박 리듬</h2><p class="hint">각 칸을 눌러 소리가 날 박을 바꿔 보세요.</p>${s.beats.map((row,r)=>`<h3>리듬 ${r+1}</h3><div class="step-grid">${row.map((on,i)=>`<button class="${on?'on':''}" data-beat="${r}:${i}" type="button" aria-pressed="${on}" aria-label="리듬 ${r+1}, ${i+1}박 ${on?'켜짐':'꺼짐'}">${i+1}</button>`).join('')}</div>`).join('')}<label class="field" for="offset">리듬 2 시작 이동: ${s.offset}박</label><input id="offset" class="range" type="range" min="0" max="7" value="${s.offset}"><button id="play" class="choice" type="button">두 리듬 재생</button></section><section class="panel"><h2>겹치는 박</h2><div class="step-grid">${overlap.map((on,i)=>`<button class="${on?'on overlap':''}" type="button" disabled aria-label="${i+1}박 ${on?'겹침':'겹치지 않음'}">${i+1}</button>`).join('')}</div><div class="result"><strong>${overlap.filter(Boolean).length}박에서 두 리듬이 함께 납니다.</strong><p>소리를 들을 수 없는 환경에서는 위 표시로 박을 비교하세요.</p></div><p class="hint">외부 음원을 쓰지 않고 브라우저가 만든 단순한 소리로 들려줍니다.</p></section></div>`;
        this.shadowRoot.querySelectorAll('[data-beat]').forEach(b=>b.onclick=()=>{const [r,i]=b.dataset.beat.split(':').map(Number);s.beats[r][i]=!s.beats[r][i];this.render();});
        this.bind('offset','change',e=>{s.offset=Number(e.target.value);this.render();});this.bind('play','click',()=>this.playRhythm());
      }else if(this.subject==='미술'){
        body.innerHTML=`<div class="grid"><section class="panel"><h2>직접 그린 가상 포스터</h2><div class="poster ${s.art==='색'?'no-layout':s.art==='구도'?'no-color':s.art==='문구'?'no-copy':''}"><strong>우리 동네<br>초록 장터</strong><small>토요일 오전 10시</small></div><p class="hint">실제 행사 안내가 아닌 분석용 창작 화면입니다.</p></section><section class="panel"><h2>무엇을 살펴볼까요?</h2><div class="choice-row">${['전체','색','구도','문구'].map(k=>`<button class="choice ${s.art===k?'active':''}" data-layer="${k}" type="button">${k}</button>`).join('')}</div><div class="result"><strong>${s.art==='전체'?'전체 이미지':s.art+' 관점'}</strong><p>${s.art==='전체'?'색, 구도, 문구가 함께 어떤 느낌과 정보를 주는지 살펴보세요.':artNotes[s.art]}</p></div><p class="hint">관찰한 사실과 제작 의도에 대한 해석을 구분해 적어 보세요.</p></section></div>`;
        this.shadowRoot.querySelectorAll('[data-layer]').forEach(b=>b.onclick=()=>{s.art=b.dataset.layer;this.render();});
      }else if(this.subject==='체육'){
        body.innerHTML=`<div class="grid"><section class="panel"><h2>가상 운동 계획 조절</h2><p class="hint">개인 맞춤 처방이 아니라 조절 방법을 살펴보는 예시입니다.</p><label class="field" for="minutes">활동 시간 ${s.minutes}분</label><input id="minutes" class="range" type="range" min="5" max="30" step="1" value="${s.minutes}"><label class="field" for="intensity">체감 강도 ${s.intensity}/5</label><input id="intensity" class="range" type="range" min="1" max="5" value="${s.intensity}"><label class="field" for="rest">중간 휴식 ${s.rest}분</label><input id="rest" class="range" type="range" min="0" max="10" value="${s.rest}"></section><section class="panel"><h2>바뀐 계획 카드</h2><div class="result"><strong>가상 활동 예시</strong><p>준비 운동 → ${s.minutes}분 활동 → ${s.rest}분 휴식 → 정리 운동</p><p>체감 강도: ${s.intensity}/5</p></div><div class="result danger"><strong>안전 점검</strong><p>무리하지 않는지 스스로 살피고, 통증·어지러움 등 이상이 있으면 멈추고 교사에게 알려 주세요. 이 앱은 안전을 보장하거나 운동을 처방하지 않습니다.</p></div></section></div>`;
        for(const key of ['minutes','intensity','rest'])this.bind(key,'change',e=>{s[key]=Number(e.target.value);this.render();});
      }
    }
    playRhythm(){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      if(!this.audio)this.audio=new Audio();
      this.audio.resume();
      const now=this.audio.currentTime+.05,s=this.state;
      for(let i=0;i<8;i++)for(let row=0;row<2;row++){
        const beat=row===0?s.beats[0][i]:s.beats[1][(i-s.offset+8)%8];
        if(!beat)continue;
        const osc=this.audio.createOscillator(),gain=this.audio.createGain(),t=now+i*.25;
        osc.frequency.value=row===0?440:330;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.075,t+.01);gain.gain.exponentialRampToValueAtTime(.0001,t+.11);osc.connect(gain).connect(this.audio.destination);osc.start(t);osc.stop(t+.12);
      }
    }
    disconnectedCallback(){this.audio?.close();}
  }
  customElements.define('course-prototype-app',CoursePrototypeApp);
})();

