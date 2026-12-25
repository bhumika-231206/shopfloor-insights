import {parseCSVRows} from './analytics.mjs';

const decimal=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
function number(value,name){
  const s=String(value).trim(),n=Number(s);
  if(!decimal.test(s)||!Number.isFinite(n)||Math.abs(n)>1e12)throw Error(name+' must be a finite number within ±1e12.');
  return n;
}
function strictRows(text,fields,max=50000){
  const rows=parseCSVRows(text),head=rows.shift().map(v=>v.trim());
  if(head.length!==fields.length||new Set(head).size!==head.length||fields.some(f=>!head.includes(f)))throw Error('Required columns: '+fields.join(', '));
  if(!rows.length||rows.length>max)throw Error('Enter 1–'+max.toLocaleString('en-US')+' records.');
  return rows.map((r,i)=>{if(r.length!==head.length)throw Error('Wrong column count at record '+(i+1));return Object.fromEntries(fields.map(f=>[f,r[head.indexOf(f)].trim()]));});
}
export function parseMeasurements(text){
  const rows=strictRows(text,['sequence','value']);const seen=new Set();
  const series=rows.map((r,i)=>{
    const sequence=number(r.sequence,'Sequence at record '+(i+1)),value=number(r.value,'Value at record '+(i+1));
    if(!Number.isSafeInteger(sequence)||sequence<1||seen.has(sequence))throw Error('Sequence must be a distinct positive integer (record '+(i+1)+').');
    seen.add(sequence);return {sequence,value};
  }).sort((a,b)=>a.sequence-b.sequence);
  if(series.length<2)throw Error('At least two ordered measurements are required.');
  return series;
}
// Adjacent moving ranges; estimates 3-sigma limits for individual observations.
export function imr(series){
  if(series.length<2)throw Error('At least two observations required.');
  const avg=values=>values.reduce((a,b)=>a+b,0)/values.length;
  const mean=avg(series.map(r=>r.value));const ranges=series.slice(1).map((r,i)=>({sequence:r.sequence,value:Math.abs(r.value-series[i].value)}));
  const mrbar=avg(ranges.map(r=>r.value)),half=2.66*mrbar,lcl=mean-half,ucl=mean+half,mrUcl=3.267*mrbar;
  const individuals=series.map(r=>({...r,outside:r.value<lcl||r.value>ucl})),movingRanges=ranges.map(r=>({...r,outside:r.value>mrUcl}));
  return {count:series.length,mean,mrbar,lcl,ucl,mrLcl:0,mrUcl,individuals,movingRanges,individualOutliers:individuals.filter(r=>r.outside).length,rangeOutliers:movingRanges.filter(r=>r.outside).length,degenerate:mrbar===0,preliminary:series.length<20};
}
export function parseLosses(text){
  const rows=strictRows(text,['reason','minutes']);let total=0;const counts=new Map();
  for(const [i,r] of rows.entries()){
    const minutes=number(r.minutes,'Minutes at record '+(i+1));
    if(!r.reason||minutes<0)throw Error('Provide a reason and non-negative minutes at record '+(i+1));
    total+=minutes;counts.set(r.reason,(counts.get(r.reason)||0)+minutes);
  }
  const reasons=[...counts].sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:a[0]>b[0]?1:0)).map(([reason,minutes])=>({reason,minutes}));
  return {total,reasons,records:rows.length};
}
export function calculateOEE(input){
  const planned=number(input.planned,'Planned production minutes'),downtime=number(input.downtime,'Downtime minutes'),ideal=number(input.ideal,'Ideal cycle seconds'),total=number(input.total,'Total pieces'),good=number(input.good,'Good pieces');
  if(planned<=0||downtime<0||downtime>planned||ideal<=0||!Number.isSafeInteger(total)||total<0||!Number.isSafeInteger(good)||good<0||good>total)throw Error('Use planned minutes > 0, 0 ≤ downtime ≤ planned, ideal seconds > 0, and whole counts 0 ≤ good ≤ total.');
  const runtime=planned-downtime;if(runtime===0&&total>0)throw Error('Positive output is inconsistent with zero runtime.');
  const availability=runtime/planned,performance=runtime?ideal*total/(runtime*60):null,quality=total?good/total:null;
  // Direct identity uses the approved good-count numerator, including the zero-output case.
  const oee=ideal*good/(planned*60);
  return {planned,downtime,ideal,total,good,runtime,availability,performance,quality,oee,actualCycle:total?runtime*60/total:null,throughput:total/(planned/60),performanceAbove100:performance!==null&&performance>1};
}
export function unitHistory(records,id){
  return records.filter(r=>r.unit_id===id).sort((a,b)=>a.time-b.time||(a.attempt_id<b.attempt_id?-1:a.attempt_id>b.attempt_id?1:0));
}

export function spcCSV(result){
  const rangeBySequence=new Map(result.movingRanges.map(r=>[r.sequence,r]));
  const header='sequence,value,individual_center,individual_lcl,individual_ucl,individual_limit_crossing,moving_range,mr_center,mr_lcl,mr_ucl,mr_limit_crossing';
  const rows=result.individuals.map(p=>{const r=rangeBySequence.get(p.sequence);return [p.sequence,p.value,result.mean,result.lcl,result.ucl,p.outside,r?.value??'',result.mrbar,result.mrLcl,result.mrUcl,r?.outside??''].join(',');});
  return [header,...rows].join('\n')+'\n';
}
