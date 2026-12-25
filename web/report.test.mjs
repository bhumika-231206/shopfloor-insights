import test from 'node:test';
import assert from 'node:assert/strict';
import { makeReport } from './report.mjs';
import { calculateOEE } from './engineering.mjs';

test('OEE reports distinguish undefined factors from zero',()=>{
 const rows=input=>Object.fromEntries(makeReport({title:'Demo',selected:['oee'],oee:calculateOEE(input)}).sections[0].rows);
 const stopped=rows({planned:480,downtime:480,ideal:30,total:0,good:0});
 assert.equal(stopped.OEE,'0.00%');assert.equal(stopped.Availability,'0.00%');assert.equal(stopped.Performance,'—');assert.equal(stopped.Quality,'—');
 const running=rows({planned:480,downtime:0,ideal:30,total:0,good:0});
 assert.equal(running.Performance,'0.00%');assert.equal(running.Quality,'—');
 const producing=rows({planned:480,downtime:60,ideal:30,total:760,good:740});
 assert.equal(producing.OEE,'77.08%');assert.equal(producing.Performance,'90.48%');assert.equal(producing.Quality,'97.37%');
});
