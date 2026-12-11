const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const subjects = ['영어', '수학', '과학', '사회', '역사', '도덕', '기술·가정', '정보', '음악', '미술', '체육'];
const nodes = new Map();
class MockElement {
  getAttribute() { return this.subjectName; }
  attachShadow() {
    const root = {
      innerHTML: '',
      querySelector() { return { textContent: '' }; },
      querySelectorAll() { return []; },
      getElementById(id) {
        if (!nodes.has(id)) nodes.set(id, { innerHTML: '', textContent: '', addEventListener() {} });
        return nodes.get(id);
      }
    };
    this.shadowRoot = root;
    return root;
  }
}
let App;
const context = {
  window: {
    COURSE_SHOWCASE_DATA: subjects.map(subject => ({ subject, idea: 0 })),
    CURRICULUM: subjects.map(subject => ({ subject, grade: 1, ideas: [{ title: subject + ' 체험' }] }))
  },
  HTMLElement: MockElement,
  customElements: { define(name, klass) { assert.equal(name, 'course-prototype-app'); App = klass; } },
  clearInterval,
  setInterval,
  setTimeout
};
vm.runInNewContext(fs.readFileSync('dist/prototypes/course-apps.js', 'utf8'), context, { filename: 'course-apps.js' });
for (const subject of subjects) {
  nodes.clear();
  const app = new App();
  app.subjectName = subject;
  app.connectedCallback();
  let html = nodes.get('body').innerHTML;
  assert.ok(html.includes('<section class="panel">'), `${subject}: panel missing`);
  assert.ok(!html.includes('undefined'), `${subject}: undefined output`);
  assert.ok(html.includes('role="img"') || (subject === '사회' && html.includes('class="geo-grid"')) || subject === '도덕', `${subject}: visual representation missing`);
  if (subject === '과학') { app.state.answer = '아래'; app.state.revealed = true; app.state.forceLevel = 4; app.state.previousForceLevel = 2; app.render(); html = nodes.get('body').innerHTML; assert.ok(html.includes('4/4')); assert.ok(html.includes('이전 2단계 → 현재 4단계')); }
  if (subject === '수학') { app.state.relation = 'inverse'; app.state.previousA = 3; app.state.a = 4; app.render(); html = nodes.get('body').innerHTML; assert.ok(html.includes('반비례는 x가 양수인 구간')); assert.ok(html.includes('이전 상수 3')); assert.ok(html.includes('절반이 됩니다')); }
  if (subject === '역사') { app.state.conditions = [false, false, false, false]; app.render(); html = nodes.get('body').innerHTML; assert.ok(html.includes('settlement no-water')); }
  if (subject === '체육') { app.state.rest = 0; app.render(); html = nodes.get('body').innerHTML; assert.ok(html.includes('총 18분')); }
  console.log(`${subject}: rendered`);
}
