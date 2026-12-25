import test from 'node:test';
import assert from 'node:assert/strict';
import {parseMeasurements,imr,parseLosses,calculateOEE,unitHistory,spcCSV} from './engineering.mjs';
import {parseCSV,filterRecords,summarize} from './analytics.mjs';
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-9,`${actual} != ${expected}`);
test('I-MR hand-calculated limits, ordering and moving ranges',()=>{
  const r=imr(parseMeasurements('sequence,value\n3,14\n1,10\n2,12\n'));
  near(r.mean,12);near(r.mrbar,2);near(r.lcl,6.68);near(r.ucl,17.32);near(r.mrUcl,6.534);assert.deepEqual(r.movingRanges.map(v=>v.value),[2,2]);assert.equal(r.individualOutliers,0);assert.ok(r.preliminary);
});
test('SPC flags isolated limit crossings and zero variation',()=>{
  const series=Array.from({length:25},(_,i)=>({sequence:i+1,value:i===24?50:10}));const r=imr(series);assert.equal(r.individualOutliers,1);assert.equal(r.rangeOutliers,1);
  const zero=imr(parseMeasurements('sequence,value\n1,3\n2,3\n'));assert.ok(zero.degenerate);assert.equal(zero.lcl,3);assert.equal(zero.ucl,3);
});
test('strict SPC import rejects duplicate sequence, missing/invalid numbers, wrong fields, invalid ranges',()=>{
  for(const csv of ['sequence,value\n1,1\n1,2','sequence,value\n1,1\n2,','sequence,value\n0,1\n2,1','sequence,value\n1,Infinity\n2,2','sequence,value\n1,1\n2,2e20','sequence,value\n1,1','sequence,value,extra\n1,1,x\n2,2,x','sequence,value\n1,1\n2,3,4'])assert.throws(()=>parseMeasurements(csv));
});
test('loss reasons aggregate and quoted CSV is supported',()=>{
  const r=parseLosses('reason,minutes\n"Tool, fault",5\nOther,2.5\n"Tool, fault",3\n');near(r.total,10.5);assert.deepEqual(r.reasons,[{reason:'Tool, fault',minutes:8},{reason:'Other',minutes:2.5}]);
  for(const csv of ['reason,minutes\n,10','reason,minutes\nA,-1','reason,minutes\nA,NaN','reason,minutes\nA,'])assert.throws(()=>parseLosses(csv));
});
test('OEE: independent known formula, cycle time, throughput, zero cases',()=>{
  const r=calculateOEE({planned:480,downtime:60,ideal:30,total:760,good:740});
  near(r.availability,420/480);near(r.performance,22800/25200);near(r.quality,740/760);near(r.oee,22200/28800);near(r.oee,r.availability*r.performance*r.quality);near(r.actualCycle,25200/760);near(r.throughput,95);
  const empty=calculateOEE({planned:60,downtime:60,ideal:10,total:0,good:0});assert.equal(empty.oee,0);assert.equal(empty.performance,null);assert.equal(empty.quality,null);assert.equal(empty.actualCycle,null);
  assert.ok(calculateOEE({planned:10,downtime:0,ideal:60,total:12,good:12}).performanceAbove100);
});
test('OEE rejects inconsistent or missing inputs',()=>{
  const base={planned:60,downtime:10,ideal:15,total:20,good:18};
  for(const invalid of [{planned:0},{downtime:61},{downtime:-1},{ideal:0},{total:2.5},{good:21},{planned:''},{good:-1},{downtime:60}])assert.throws(()=>calculateOEE({...base,...invalid}));
});
test('history searches full imported unit and filter preserves UTC date window',()=>{
  const p=parseCSV('attempt_id,timestamp,line,variant,unit_id,outcome,fault\na2,2026-01-02T00:02:00Z,L,V,U,PASS,\na1,2026-01-01T23:59:00Z,L,V,U,FAIL,F\na3,2026-01-02T00:00:00Z,L,V,V,PASS,');
  assert.deepEqual(unitHistory(p.records,'U').map(r=>r.attempt_id),['a1','a2']);assert.equal(filterRecords(p.records,{from:'2026-01-02',to:'2026-01-02'}).length,2);assert.equal(summarize(p.records,p.issues,7,{from:'2026-01-02'}).first_pass_pct,100);
});

test('SPC export has an ordered numeric row per observation and blank first range',()=>{const r=imr(parseMeasurements('sequence,value\n3,14\n1,10\n2,12\n'));const rows=spcCSV(r).trimEnd().split('\n').map(x=>x.split(','));assert.equal(rows.length,4);assert.equal(rows[0][6],'moving_range');assert.equal(rows[1][0],'1');assert.equal(rows[1][6],'');assert.equal(rows[1][10],'');assert.equal(rows[2][6],'2');assert.equal(rows[3][10],'false');});
