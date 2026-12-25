import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseCSV,shiftKey,summarize,groupCSV,FIELDS} from './analytics.mjs';
const header=FIELDS.join(',')+'\n';
const row=(id,time,line,unit,outcome,fault='')=>[id,time,line,'X',unit,outcome,fault].join(',');
test('sample agrees with versioned Python summary',()=>{
 const csv=readFileSync(new URL('../examples/demo.csv',import.meta.url),'utf8'),expected=JSON.parse(readFileSync(new URL('../examples/demo-summary.json',import.meta.url),'utf8'));
 const {records,issues}=parseCSV(csv),actual=summarize(records,issues);for(const field of Object.keys(expected).filter(f=>f!=='data_quality'))assert.deepEqual(actual[field],expected[field],field);
});
test('quoted labels, BOM, escaped quotes and CRLF',()=>{const {records}=parseCSV('\uFEFF'+header.replace('\n','\r\n')+'a,2026-01-01T10:00:00Z,"Line, ""A""",X,U,FAIL,"fault\r\ncode"\r\n');assert.equal(records[0].line,'Line, "A"');assert.equal(records[0].fault,'fault\r\ncode');});
test('retests, duplicate IDs and invalid calendar dates',()=>{const {records,issues}=parseCSV(header+[row('a','2026-01-01T21:00:00Z','L','U','FAIL','F'),row('b','2026-01-02T02:00:00Z','L','U','PASS'),row('b','2026-01-02T03:00:00Z','L','U','FAIL'),row('c','2026-02-30T00:00:00Z','L','Q','PASS')].join('\n'));const s=summarize(records,issues);assert.equal(s.first_pass_pct,0);assert.equal(s.latest_pass_pct,100);assert.equal(s.retested_units,1);assert.deepEqual(issues,{invalid_row:1,duplicate_attempt_id:1});assert.equal(s.by_shift['2026-01-01 / night'].FAIL,1);assert.equal(summarize(records,issues,7,{from:'2026-01-02'}).first_pass_pct,100);});
test('offset and UTC shift boundaries',()=>{assert.equal(shiftKey(Date.parse('2026-01-02T05:00:00+02:00')),'2026-01-01 / night');assert.equal(shiftKey(Date.parse('2026-01-02T07:00:00Z')),'2026-01-02 / day');});
test('malformed CSV errors; no-event rate is null',()=>{assert.throws(()=>parseCSV(header+'"bad'));assert.throws(()=>parseCSV('a,b\nx,y'));assert.equal(summarize([]).first_pass_pct,null);});
test('formula-like labels protected in exported CSV',()=>{const {records}=parseCSV(header+row('a','2026-01-01T10:00:00Z','=HYPERLINK(1)','U','PASS'));assert.match(groupCSV(summarize(records)),/"'=HYPERLINK\(1\)"/);});
test('fractional offsets straddle UTC midnight within one night shift',()=>{
 const {records,issues}=parseCSV(header+[
  row('a','2026-01-02T05:29:00+05:30','L','U','FAIL','F'),
  row('b','2026-01-01T20:31:00-03:30','L','U','PASS'),
  row('c','2026-01-02T12:45:00+05:45','L','V','PASS')
 ].join('\n'));
 const s=summarize(records,issues);
 assert.deepEqual(s.by_shift,{
  '2026-01-01 / night':{PASS:1,FAIL:1},
  '2026-01-02 / day':{PASS:1,FAIL:0}
 });
 assert.equal(s.retested_units,1);
 assert.equal(s.attempt_pass_pct,66.67);
 assert.equal(s.first_pass_pct,50);
 assert.equal(s.latest_pass_pct,100);
});

test('a repeated attempt ID is discarded even when the variant changes',()=>{
 const {records,issues}=parseCSV(header+[
  'a,2026-01-01T08:00:00Z,L,X,U,FAIL,F',
  'a,2026-01-01T08:01:00Z,L,Y,V,PASS,',
  'b,2026-01-01T08:02:00Z,L,Y,W,PASS,'
 ].join('\n'));
 const s=summarize(records,issues);
 assert.deepEqual(issues,{invalid_row:0,duplicate_attempt_id:1});
 assert.equal(s.attempts,2);
 assert.deepEqual(s.by_variant,{X:{PASS:0,FAIL:1},Y:{PASS:1,FAIL:0}});
 assert.equal(s.attempt_pass_pct,50);
});
