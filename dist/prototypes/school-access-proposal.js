/* 학생 프로젝트 대표 앱. 실제 학교의 시설 상태는 입력하지 않고 가상 사례만 제공합니다. */
(() => {
  'use strict';

  const examples = [
    {
      label: '안내 표지',
      place: '도서관 입구 (가상 예시)',
      barrier: '입구 안내 글씨가 작고 위치가 눈에 잘 띄지 않는다.',
      evidence: '가상 상황: 처음 오는 사람이 도서관 위치를 바로 찾기 어렵다.',
      solution: '입구와 복도에 큰 글씨와 그림을 함께 넣은 안내 표지를 설치한다.',
      benefit: '처음 방문하는 사람도 도서관을 더 쉽게 찾을 수 있다.'
    },
    {
      label: '이동 경로',
      place: '본관 출입구 (가상 예시)',
      barrier: '계단을 피해서 이동할 수 있는 길을 찾기 어렵다.',
      evidence: '가상 상황: 출입구에서 다른 이동 경로를 알려 주는 안내가 없다.',
      solution: '이용 가능한 경로를 현장에서 확인한 뒤 출입구에 방향 안내를 추가한다.',
      benefit: '계단 이용이 어려운 사람도 이동 가능한 길을 찾는 데 도움을 받는다.'
    },
    {
      label: '시설 이용',
      place: '급식실 앞 (가상 예시)',
      barrier: '이용 순서와 입구 방향을 알려 주는 정보가 한눈에 들어오지 않는다.',
      evidence: '가상 상황: 처음 이용하는 학생은 어디로 들어가야 할지 묻게 된다.',
      solution: '입구 방향과 이용 순서를 큰 글씨와 간단한 그림으로 안내한다.',
      benefit: '처음 이용하는 사람도 필요한 정보를 스스로 확인하기 쉬워진다.'
    }
  ];

  class SchoolAccessProposalApp extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const root = this.attachShadow({mode:'open'});
      root.innerHTML = `
        <style>
          :host{display:block;color:#19313b;font-family:system-ui,"Noto Sans KR","Malgun Gothic",sans-serif;line-height:1.6}
          *{box-sizing:border-box}button,input,textarea{font:inherit}button{cursor:pointer}[hidden]{display:none!important}
          .app{max-width:1100px;margin:auto;padding:24px;background:#f4f7f4}
          .eyebrow{display:inline-block;border-radius:999px;background:#dff1e5;color:#12664d;padding:5px 10px;font-size:12px;font-weight:900}
          h1{font-size:clamp(25px,4vw,34px);letter-spacing:-.05em;margin:8px 0 5px}.lead{font-size:14px;color:#5b7370;margin:0 0 19px}
          .grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.9fr);gap:16px;align-items:start}
          .panel{background:#fff;border:1px solid #dce7e0;border-radius:16px;padding:22px;box-shadow:0 10px 26px #153d3110}
          h2{font-size:19px;letter-spacing:-.03em;margin:0 0 12px}.small{font-size:12px;color:#627b73;margin:0 0 10px}
          .examples{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:19px}.examples button{border:1px solid #bfd8c9;border-radius:999px;background:#f4faf5;color:#1e664b;padding:7px 11px;font-size:12px;font-weight:800}
          .examples button:hover,.examples button[aria-pressed=true]{background:#dcefe3;border-color:#5fa87b}
          label{display:block;color:#315247;font-size:13px;font-weight:850;margin:13px 0 6px}
          input,textarea{display:block;width:100%;border:1px solid #cbded0;border-radius:9px;padding:10px 11px;background:#fff;color:#213f35;font-size:14px}
          textarea{min-height:67px;resize:vertical;line-height:1.55}input:focus-visible,textarea:focus-visible,button:focus-visible{outline:3px solid #e6ad40;outline-offset:2px}
          .reset{margin-top:15px;border:1px solid #b9d3c2;background:#fff;color:#245e48;border-radius:8px;padding:9px 12px;font-size:13px;font-weight:800}
          .preview-head{display:flex;align-items:center;justify-content:space-between;gap:9px}.preview-head span{font-size:11px;color:#457760;font-weight:900}
          .proposal{border:1px solid #b9d9c6;background:#f5fbf6;border-radius:13px;padding:19px}.proposal .badge{display:inline-block;background:#dcefe3;color:#135d44;border-radius:999px;padding:3px 9px;font-size:11px;font-weight:900}
          .proposal h3{font-size:22px;letter-spacing:-.04em;margin:10px 0 18px;overflow-wrap:anywhere}.section{border-top:1px solid #d5e6d8;padding:12px 0}.section strong{display:block;font-size:11px;color:#277150;margin-bottom:3px}.section p{font-size:14px;color:#2d493e;margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
          .copy{margin-top:13px;width:100%;border:0;border-radius:9px;background:#137454;color:#fff;padding:11px 14px;font-size:14px;font-weight:900}.copy:hover{background:#0b5e44}
          .status{min-height:20px;color:#1a674d;font-size:12px;margin:8px 0 0}.note{font-size:12px;color:#61786d;line-height:1.65;margin:16px 0 0}
          @media(max-width:760px){.app{padding:13px}.grid{grid-template-columns:1fr}.panel{padding:17px}.proposal h3{font-size:19px}}
        </style>
        <main class="app">
          <span class="eyebrow">학생 프로젝트 · 학교 접근성 개선</span>
          <h1>접근성 개선 제안 카드</h1>
          <p class="lead">가상 예시를 바꾸거나 직접 관찰한 내용을 적어 개선안을 만들어 보세요.</p>
          <div class="grid">
            <section class="panel" aria-labelledby="editor-title">
              <h2 id="editor-title">제안 내용 쓰기</h2>
              <p class="small">시작할 가상 예시를 고를 수 있어요. 실제 학교의 모습은 직접 확인한 뒤 적어 주세요.</p>
              <div class="examples" id="examples" role="group" aria-label="가상 예시 선택"></div>
              <label for="place">장소</label><input id="place" placeholder="예: 도서관 입구">
              <label for="barrier">이용하기 어려운 점</label><textarea id="barrier" placeholder="누가 어떤 상황에서 이용하기 어려운가요?"></textarea>
              <label for="evidence">관찰한 근거</label><textarea id="evidence" placeholder="직접 본 사실이나 더 확인할 점을 적어 주세요"></textarea>
              <label for="solution">개선 방법</label><textarea id="solution" placeholder="어떻게 바꾸면 좋을까요?"></textarea>
              <label for="benefit">기대 효과</label><textarea id="benefit" placeholder="누가 어떻게 이용하기 쉬워지나요?"></textarea>
              <button class="reset" id="clear" type="button">빈 양식으로 다시 쓰기</button>
            </section>
            <section class="panel" aria-labelledby="preview-title">
              <div class="preview-head"><h2 id="preview-title">제안 카드 미리보기</h2><span>입력하면 바로 바뀝니다</span></div>
              <div class="proposal"><span class="badge">학교 접근성 개선 제안</span><h3 id="preview-place"></h3><div class="section"><strong>이용하기 어려운 점</strong><p id="preview-barrier"></p></div><div class="section"><strong>관찰한 근거</strong><p id="preview-evidence"></p></div><div class="section"><strong>개선 방법</strong><p id="preview-solution"></p></div><div class="section"><strong>기대 효과</strong><p id="preview-benefit"></p></div></div>
              <button class="copy" id="copy" type="button">제안 문구 복사</button><p class="status" id="status" role="status" aria-live="polite"></p>
              <p class="note">실제로 제안하기 전에는 시설 상태를 다시 확인하고, 이용자의 경험과 학교 담당자의 의견을 들어 보세요. 이 앱은 법적 설치 기준을 판정하지 않습니다.</p>
            </section>
          </div>
        </main>`;

      const $ = id => root.getElementById(id);
      const fields = ['place','barrier','evidence','solution','benefit'];
      let selected = 0;
      function values() { return Object.fromEntries(fields.map(id=>[id,$(id).value.trim()])); }
      function render() {
        const current=values();
        for(const id of fields)$(`preview-${id}`).textContent=current[id]||'직접 적어 주세요';
        root.querySelectorAll('#examples button').forEach((button,index)=>button.setAttribute('aria-pressed',String(index===selected)));
      }
      function loadExample(index) {
        const example=examples[index];
        selected=index;
        for(const id of fields)$(id).value=example[id];
        $('status').textContent='가상 예시를 불러왔어요. 직접 고쳐 보세요.';
        render();
      }
      for(const [index,example] of examples.entries()){
        const button=document.createElement('button');
        button.type='button';button.textContent=example.label;
        button.addEventListener('click',()=>loadExample(index));
        $('examples').append(button);
      }
      for(const id of fields)$(id).addEventListener('input',()=>{selected=-1;$('status').textContent='';render();});
      $('clear').addEventListener('click',()=>{
        for(const id of fields)$(id).value='';
        selected=-1;$('status').textContent='빈 양식으로 바꿨어요.';render();$('place').focus();
      });
      $('copy').addEventListener('click',async()=>{
        const current=values();
        if(!current.place||!current.barrier){$('status').textContent='장소와 이용하기 어려운 점을 먼저 적어 주세요.';return;}
        const content=`학교 접근성 개선 제안\n장소: ${current.place}\n이용하기 어려운 점: ${current.barrier}\n관찰한 근거: ${current.evidence||'추가 확인 필요'}\n개선 방법: ${current.solution||'추가 작성 필요'}\n기대 효과: ${current.benefit||'추가 작성 필요'}`;
        try{
          if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(content);
          else{
            const field=document.createElement('textarea');field.value=content;field.style.cssText='position:fixed;left:-9999px';document.body.append(field);field.select();
            if(!document.execCommand('copy'))throw new Error('copy failed');field.remove();
          }
          $('status').textContent='제안 문구를 복사했어요.';
        }catch(e){$('status').textContent='자동 복사가 어려워요. 카드의 문구를 선택해 복사해 주세요.';}
      });
      loadExample(0);
    }
  }
  customElements.define('school-access-proposal-app',SchoolAccessProposalApp);
})();
