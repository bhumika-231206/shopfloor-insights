import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseCSV,summarize} from './analytics.mjs';
test('independent pilot fixture matches documented expected metrics',()=>{
  const csv=readFileSync(new URL('../examples/pilot-shift.csv',import.meta.url),'utf8');
  const expected=JSON.parse(readFileSync(new URL('../examples/pilot-expected.json',import.meta.url),'utf8'));
  const {records,issues}=parseCSV(csv);
  assert.deepEqual(issues,{invalid_row:0,duplicate_attempt_id:0});
  const summary=summarize(records,issues,7);
  for(const [field,value] of Object.entries(expected)) assert.equal(summary[field],value,field);
  assert.deepEqual(Object.fromEntries(summary.pareto.map(v=>[v.fault,v.count])),{'F-A':1,'F-B':1});
});
