/* 국어 대표 체험 앱. Shadow DOM으로 메인 사이트와 스타일을 분리합니다. */
(() => {
  'use strict';

  class KoreanConflictApp extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const root = this.attachShadow({mode: 'open'});
      root.innerHTML = `
        <style>
          :host{display:block;color:#19313b;font-family:system-ui,"Noto Sans KR","Malgun Gothic",sans-serif;line-height:1.55}
          *{box-sizing:border-box}button,input{font:inherit}button{cursor:pointer}[hidden]{display:none!important}
          .app{max-width:1000px;margin:auto;padding:22px;background:#f4f7f4}
          .top{display:flex;align-items:start;justify-content:space-between;gap:16px;margin-bottom:18px}
          .tag{display:inline-block;background:#dff1e5;color:#12664d;border-radius:999px;padding:5px 10px;font-size:12px;font-weight:800}
          h1{font-size:clamp(25px,4vw,34px);letter-spacing:-.05em;margin:8px 0 4px}
          p{margin:0}.sub{color:#5d7275;font-size:14px}
          .reset{border:1px solid #c6d8ce;background:#fff;color:#205944;border-radius:9px;padding:9px 13px;font-weight:800;white-space:nowrap}
          .grid{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:15px}
          .card{background:#fff;border:1px solid #dce7e0;border-radius:16px;padding:22px;box-shadow:0 10px 26px #153d3110}
          h2{font-size:18px;letter-spacing:-.03em;margin:0 0 10px}.story{font-size:17px;line-height:1.85}.story strong{color:#14664c}
          .question{font-weight:800;margin:0 0 8px}.choices{display:grid;gap:9px}
          .choice{width:100%;border:1px solid #bcd6c5;background:#f8fcf9;color:#214737;border-radius:10px;padding:12px 14px;text-align:left;font-weight:700;min-height:49px}
          .choice:hover,.choice:focus-visible{background:#e7f5e9;border-color:#4c9b71}
          .choice:focus-visible,.reset:focus-visible,.save:focus-visible,input:focus-visible{outline:3px solid #e3ae45;outline-offset:2px}
          .hint{font-size:13px;color:#647a78;margin:6px 0 13px;line-height:1.55}
          .reaction{background:#f0f6fa;border-left:4px solid #4685a5;border-radius:8px;padding:13px 14px;margin-bottom:17px}
          .reaction strong{display:block;color:#1d5d78;font-size:12px;margin:7px 0 3px}
          .reaction strong:first-child{margin-top:0}
          .result{margin-top:15px}.result h2{margin-bottom:7px}
          .status{display:inline-block;border-radius:999px;padding:4px 10px;background:#e0f2e7;color:#176047;font-size:12px;font-weight:900;margin-bottom:7px}
          .status.open{background:#fff0dc;color:#8c5515}
          .timeline{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:14px 0}
          .timeline div{background:#f4f7f3;border-radius:10px;padding:12px}.timeline strong{display:block;color:#11694c;font-size:12px;margin-bottom:5px}.timeline p{font-size:13px}
          .compare{border-top:1px solid #e2ebe4;padding-top:14px;margin-top:15px}
          .compare-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}.compare-item{background:#f3f8f4;border-radius:9px;padding:11px;font-size:13px}
          .compare-item strong{display:block;color:#176047;margin-bottom:5px}.compare-item p+p{margin-top:5px}
          .reflect{border-top:1px solid #e2ebe4;padding-top:14px;margin-top:15px}.reflect label{font-weight:800;display:block;font-size:14px;margin-bottom:6px}
          .reflect input{width:100%;border:1px solid #c7d9cf;border-radius:8px;padding:10px}
          .save{border:0;border-radius:8px;background:#137454;color:white;font-weight:800;padding:10px 15px;margin-top:9px}
          .saved{color:#195b47;font-size:14px;margin-top:9px;overflow-wrap:anywhere}
          @media(max-width:720px){.app{padding:13px}.grid,.timeline,.compare-grid{grid-template-columns:1fr}.card{padding:17px}.top{display:block}.reset{font-size:12px;margin-top:10px}.timeline div{padding:9px 11px}}
        </style>
        <main class="app">
          <div class="top"><div><span class="tag">국어 · 문학 속 갈등</span><h1>갈등 분기 이야기</h1><p class="sub">인물의 말을 바꾸고 갈등이 어떻게 전개·해결되는지 살펴보세요.</p></div><button class="reset" id="restart" type="button">처음부터</button></div>
          <div class="grid">
            <section class="card" aria-labelledby="story-title"><h2 id="story-title">이야기 속 상황</h2><p class="story">학급 발표를 함께 준비하던 <strong>지우</strong>와 <strong>민서</strong>는 마지막 장면을 놓고 의견이 다릅니다. 지우는 두 인물이 다투는 장면을, 민서는 화해한 뒤의 장면을 보여 주고 싶습니다. 발표까지 10분 남았습니다.</p><p class="hint">갈등의 원인: 마지막 장면을 고르는 기준이 다릅니다.</p></section>
            <section class="card" aria-labelledby="play-title"><h2 id="play-title">지우가 어떻게 말할까요?</h2>
              <div id="first-step"><p class="question">첫 번째 선택</p><div class="choices" id="first-choices"></div></div>
              <div id="prediction-step" hidden><p class="question">이 말을 들은 민서는 어떻게 반응할까요?</p><p class="hint">지우가 고른 말의 어조를 근거로 먼저 예상해 보세요.</p><div class="choices" id="prediction-choices"></div></div>
              <div id="second-step" hidden><div class="reaction"><strong>내 예상</strong><p id="my-prediction"></p><strong>이야기의 실제 전개</strong><p id="reaction"></p></div><p class="question">그다음에는 어떻게 할까요?</p><div class="choices" id="second-choices"></div></div>
              <div class="result" id="result" hidden aria-live="polite"><span class="status" id="status"></span><h2>이야기의 흐름</h2><p id="ending"></p><div class="timeline"><div><strong>갈등의 원인</strong><p>마지막 장면을 고르는 기준이 달랐다.</p></div><div><strong>갈등의 전개</strong><p id="development"></p></div><div><strong>해결 또는 미해결</strong><p id="resolution"></p></div></div><p class="hint" id="prediction-result"></p><div class="compare" id="compare" hidden><h2>선택 결과 비교</h2><div class="compare-grid" id="compare-grid"></div></div><div class="reflect"><label for="reflection">지우의 어떤 말이 갈등을 바꾸었나요?</label><input id="reflection" placeholder="지우가 …라고 말하자 갈등이 …"><button class="save" id="save-reflection" type="button">내 생각 남기기</button><p class="saved" id="saved-reflection" aria-live="polite"></p></div><p class="hint">다른 선택을 비교하려면 ‘처음부터’를 눌러 주세요. 문장은 자동 채점하지 않습니다.</p></div>
            </section>
          </div>
        </main>`;

      const $ = id => root.getElementById(id);
      const first = [
        {label: '“네 생각은 틀렸어. 내 장면만 쓰자.”', development: '지우가 목소리를 높이자 민서는 말을 멈춘다. 두 사람은 발표보다 서로의 말투에 신경 쓴다.'},
        {label: '“왜 그 장면이 중요하다고 생각해?”', development: '민서는 화해 장면이 이야기의 변화를 보여 준다고 설명한다. 지우도 자신의 이유를 말한다.'},
        {label: '“알겠어. 네가 원하는 대로 하자.”', development: '민서는 지우가 동의한 줄 알고 준비를 이어 간다. 지우는 자기 생각을 숨긴 채 아쉬움을 느낀다.'}
      ];
      const predictions = [
        '민서가 자기 이유를 설명할 것이다.',
        '민서가 말을 멈추고 속상해할 것이다.',
        '민서가 동의로 받아들이고 준비를 이어 갈 것이다.'
      ];
      const second = [
        {label: '서로의 이유를 듣고 두 장면을 이어 본다.', resolved: true},
        {label: '더 이야기하지 않고 한 사람의 안으로 결정한다.', resolved: false}
      ];
      const runs = [];
      let firstIndex = null;
      let predictionIndex = null;

      function makeButton(label, handler) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'choice';
        button.textContent = label;
        button.addEventListener('click', handler);
        return button;
      }
      function restart() {
        firstIndex = null;
        predictionIndex = null;
        $('first-step').hidden = false;
        $('prediction-step').hidden = true;
        $('second-step').hidden = true;
        $('result').hidden = true;
        $('reflection').value = '';
        $('saved-reflection').textContent = '';
        $('first-choices').replaceChildren(...first.map((item, index) => makeButton(item.label, () => chooseFirst(index))));
      }
      function chooseFirst(index) {
        firstIndex = index;
        $('first-step').hidden = true;
        $('prediction-step').hidden = false;
        $('prediction-choices').replaceChildren(...predictions.map((label, i) => makeButton(label, () => choosePrediction(i))));
        $('prediction-choices').querySelector('button')?.focus();
      }
      function choosePrediction(index) {
        predictionIndex = index;
        $('my-prediction').textContent = predictions[index];
        $('reaction').textContent = first[firstIndex].development;
        $('prediction-step').hidden = true;
        $('second-step').hidden = false;
        $('second-choices').replaceChildren(...second.map(item => makeButton(item.label, () => chooseSecond(item.resolved))));
        $('second-choices').querySelector('button')?.focus();
      }
      function chooseSecond(resolved) {
        const endings = resolved ? [
          '지우가 거친 말을 사과하고 서로의 이유를 듣는다. 두 사람은 다툼과 화해 장면을 이어 발표하기로 한다.',
          '두 사람은 서로의 이유를 듣고 다툼과 화해 장면을 이어 발표하기로 한다.',
          '지우가 자신의 생각을 차분히 말한다. 두 사람은 두 장면을 이어 발표하기로 한다.'
        ] : [
          '지우의 안으로 끝내지만 민서는 납득하지 못한다. 발표는 마치지만 두 사람의 갈등은 남는다.',
          '이유를 들었지만 함께 결정하지 못한다. 발표는 진행되지만 의견 차이는 남는다.',
          '민서의 안으로 끝내지만 지우는 아쉬움을 숨긴다. 겉으로는 조용해도 갈등은 남는다.'
        ];
        $('second-step').hidden = true;
        $('result').hidden = false;
        $('status').textContent = resolved ? '대화로 갈등 해결' : '갈등이 남음';
        $('status').classList.toggle('open', !resolved);
        $('ending').textContent = endings[firstIndex];
        $('development').textContent = first[firstIndex].development;
        $('resolution').textContent = resolved ? '서로의 이유를 듣고 장면을 조정했다.' : '한 사람의 안으로 결정해 의견 차이가 남았다.';
        $('prediction-result').textContent = `내 예상: ${predictions[predictionIndex]} · 실제 전개와 비교해 보세요.`;
        runs.push({choice: first[firstIndex].label, outcome: resolved ? '대화로 해결' : '갈등이 남음', ending: endings[firstIndex]});
        $('compare').hidden = runs.length < 2;
        if (runs.length >= 2) {
          $('compare-grid').replaceChildren(...runs.slice(-2).map((run, index) => {
            const item = document.createElement('div');
            item.className = 'compare-item';
            const title = document.createElement('strong');
            title.textContent = index === 0 ? '앞선 선택' : '이번 선택';
            const choice = document.createElement('p');
            choice.textContent = run.choice;
            const outcome = document.createElement('p');
            outcome.textContent = `${run.outcome} · ${run.ending}`;
            item.append(title, choice, outcome);
            return item;
          }));
        }
        $('reflection').focus();
      }
      $('restart').addEventListener('click', restart);
      $('save-reflection').addEventListener('click', () => {
        const sentence = $('reflection').value.trim();
        $('saved-reflection').textContent = sentence ? `내 생각: ${sentence}` : '한 문장을 입력해 주세요.';
      });
      restart();
    }
  }
  customElements.define('korean-conflict-app', KoreanConflictApp);
})();
