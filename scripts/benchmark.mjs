import {performance} from 'node:perf_hooks';
import {parseCSV,summarize} from '../web/analytics.mjs';
const args=process.argv.slice(2);const count=args.length?Number(args[0]):100000;
if(!Number.isSafeInteger(count)||count<1||count>300000)throw Error('Choose 1..300000 attempts.');
const lines=['attempt_id,timestamp,line,variant,unit_id,outcome,fault'];
for(let i=0;i<count;i++){
  const fail=i%10===0,unit=Math.floor(i/2),date=new Date(Date.UTC(2026,0,1)+i*1000).toISOString();
  lines.push([`A${i}`,date,`L${i%6}`,`V${i%3}`,`U${unit}`,fail?'FAIL':'PASS',fail?'GENERIC':''].join(','));
}
const csv=lines.join('\n'),start=performance.now(),parsed=parseCSV(csv),mid=performance.now(),report=summarize(parsed.records,parsed.issues),end=performance.now();
if(report.attempts!==count||report.passed+report.failed!==count||report.unique_units!==Math.ceil(count/2)||report.failed!==Math.ceil(count/10))throw Error('Unexpected benchmark counts');
console.log(JSON.stringify({node:process.version,platform:process.platform,attempts:count,bytes:Buffer.byteLength(csv),units:report.unique_units,failures:report.failed,parse_ms:Math.round(mid-start),summarize_ms:Math.round(end-mid)},null,2));
