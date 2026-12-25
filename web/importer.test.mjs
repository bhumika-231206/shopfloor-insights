import test from 'node:test';import assert from 'node:assert/strict';import {inspectImport,mappedCSV,comparison} from './importer.mjs';import {FIELDS,parseCSV} from './analytics.mjs';
const source='Time,ID,Area,SKU,Serial,Result,Failure,Other\n2026-01-01T12:00:00Z,A1,L1,V1,U1,FAIL,"A, B",extra\n2026-01-01T12:01:00Z,A2,L1,V1,U1,PASS,,extra';
const map=Object.fromEntries(FIELDS.map((k,i)=>[k,[1,0,2,3,4,5,6][i]]));
test('map arbitrary unique headers and preserve quoted CSV content',()=>{const r=mappedCSV(inspectImport(source),map);assert.equal(r.valid,2);assert.equal(parseCSV(r.csv).records[0].fault,'A, B');});
test('reject ragged rows and duplicate selected columns',()=>{assert.throws(()=>inspectImport(source+'\nshort,row'));assert.throws(()=>mappedCSV(inspectImport(source),{...map,unit_id:1}));});
test('return exact numerical deltas and no invented denominator',()=>{const items=comparison({attempts:10,first_pass_pct:60},{attempts:12,first_pass_pct:72});assert.equal(items[0].delta,2);assert.equal(items[2].delta,12);assert.equal(items[3].delta,null);});
