const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const context={window:{}};
for(const file of ['dist/curriculum.js','dist/prompt-library.js'])vm.runInNewContext(fs.readFileSync(file,'utf8'),context,{filename:file});
const units=context.window.CURRICULUM;
const specs=context.window.UNIT_PROMPT_SPECS;
assert.equal(units.length,36);
const starts=['탐구 기구','학생이 카드','아래 수업 장면','학생용 제작 도구','학생의 첫 생각'];
let count=0;
for(const unit of units){
  const spec=specs[`${unit.subject}|${unit.grade}`];
  assert.ok(spec,`${unit.subject} ${unit.grade}: spec missing`);
  assert.equal(unit.ideas.length,5);
  const prompts=unit.ideas.map((idea,i)=>{
    const value=context.window.buildUnitPrompt(unit,idea,i,{minutes:'30',level:'기본',mode:'개별'});
    assert.ok(value.startsWith(starts[i]),`${unit.subject} ${unit.grade} ${i}: wrong format`);
    assert.ok(value.includes(spec.actions[i]),`${unit.subject} ${unit.grade} ${i}: specific interaction missing`);
    assert.ok(value.includes(unit.standard.code),`${unit.subject} ${unit.grade} ${i}: standard missing`);
    assert.ok(!value.includes('undefined'),`${unit.subject} ${unit.grade} ${i}: undefined`);
    count++;
    return value;
  });
  assert.equal(new Set(prompts).size,5);
}
console.log(`${count}개 프롬프트: 단원별 5종 구조·핵심 동작 확인`);
