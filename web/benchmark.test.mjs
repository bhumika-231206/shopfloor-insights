import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseCSV,summarize} from './analytics.mjs';
test('manual ground-truth benchmark agrees with JavaScript test analytics',()=>{
 const input=readFileSync(new URL('../benchmarks/ground-truth.csv',import.meta.url),'utf8');
 const expected=JSON.parse(readFileSync(new URL('../benchmarks/ground-truth-expected.json',import.meta.url),'utf8'));
 const {records,issues}=parseCSV(input), actual=summarize(records,issues);
 for(const [key,value] of Object.entries(expected))assert.deepEqual(actual[key],value,key);
});
