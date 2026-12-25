import {summarize,filterRecords} from './analytics.mjs';
export const HISTORY_LIMIT=20,HISTORY_BUCKET_LIMIT=730;
const hRound=n=>Math.round(n*10000)/100;
const hDate=t=>new Date(t).toISOString().slice(0,10);
export function periodKey(t,grain){
 const d=new Date(t);if(!Number.isFinite(+d))throw Error('Invalid event timestamp.');
 if(grain==='month')return d.toISOString().slice(0,7)+'-01';
 if(grain==='week'){d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return hDate(+d);}
 if(grain==='day')return hDate(t);
 throw Error('Choose UTC day, week or month.');
}
export function periodSeries(records,filters={},grain='day'){
 const by=new Map();for(const r of filterRecords(records,filters)){const k=periodKey(r.time,grain);if(!by.has(k))by.set(k,[]);by.get(k).push(r);if(by.size>HISTORY_BUCKET_LIMIT)throw Error('More than 730 observed periods. Choose a wider period or narrower date range.');}
 return [...by].sort(([a],[b])=>a.localeCompare(b)).map(([period,rs])=>{const s=summarize(rs);return{period,attempts:s.attempts,failed:s.failed,units:s.unique_units,firstFailed:s.unique_units-s.first_pass_units,latestFailed:s.unique_units-s.latest_pass_units};});
}
const hInt=n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000000;
function hValidDate(d){return typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&hDate(Date.parse(d+'T00:00:00Z'))===d;}
export function validatedSeries(rows,grain){
 if(!['day','week','month'].includes(grain)||!Array.isArray(rows)||!rows.length||rows.length>HISTORY_BUCKET_LIMIT)throw Error('History requires 1–730 observed periods and a valid grain.');
 let last='';return rows.map(r=>{if(!r||!hValidDate(r.period)||periodKey(Date.parse(r.period+'T00:00:00Z'),grain)!==r.period||r.period<=last)throw Error('History periods must be unique, valid and sorted.');last=r.period;
  for(const k of ['attempts','failed','units','firstFailed','latestFailed'])if(!hInt(r[k]))throw Error('Invalid history count.');
  if(!r.attempts||!r.units||r.failed>r.attempts||r.units>r.attempts||r.firstFailed>r.units||r.latestFailed>r.units||r.firstFailed>r.failed||r.latestFailed>r.failed||r.units-r.firstFailed>r.attempts-r.failed||r.units-r.latestFailed>r.attempts-r.failed)throw Error('Inconsistent history denominators.');
  return{period:r.period,attempts:r.attempts,failed:r.failed,units:r.units,firstFailed:r.firstFailed,latestFailed:r.latestFailed};});
}
export function captureRecord(label,scope,grain,rows,at=new Date().toISOString()){
 if(typeof label!=='string'||!label.trim()||label.length>100||typeof scope!=='string'||scope.length>600||typeof at!=='string'||!Number.isFinite(Date.parse(at))||at.length>40)throw Error('Provide a short capture name and valid scope.');
 if(!/^\d{4}-\d\d-\d\dT/.test(at))throw Error('Invalid capture time.');
 return{label:label.trim(),scope,grain,at,rows:validatedSeries(rows,grain)};
}
export function historyArchive(text){
 const a=typeof text==='string'?JSON.parse(text):text;if(!a||a.schema!==1||!Array.isArray(a.captures)||a.captures.length>HISTORY_LIMIT)throw Error('Unsupported or oversized history archive.');
 const captures=a.captures.map(c=>captureRecord(c.label,c.scope,c.grain,c.rows,c.at));return{schema:1,captures};
}
export function historyRates(rows,metric){const fields=metric==='first'?[ 'units','firstFailed']:metric==='attempt'?['attempts','failed']:null;if(!fields)throw Error('Select first-pass or attempt failure.');return rows.map(r=>({...r,n:r[fields[0]],events:r[fields[1]],rate:100*r[fields[1]]/r[fields[0]]}));}
export function pSignals(rows,metric='first',baselineCount=5){
 const series=historyRates(rows,metric);if(!Number.isInteger(baselineCount)||baselineCount<5||baselineCount>30)throw Error('Choose 5–30 baseline periods.');
 if(series.length<=baselineCount)return {baselineCount,p0:null,reason:'Need at least one observed monitoring period after the baseline.',points:series.map(x=>({...x,kind:'unscored'}))};
 const base=series.slice(0,baselineCount),n=base.reduce((a,x)=>a+x.n,0),events=base.reduce((a,x)=>a+x.events,0),p0=events/n;
 if(!n||p0<=0||p0>=1||base.some(x=>x.n*p0<5||x.n*(1-p0)<5))return {baselineCount,p0:100*p0,reason:'Baseline is degenerate or has expected failures or passes below five in a baseline period. Choose larger periods or a suitable baseline.',points:series.map((x,i)=>({...x,kind:i<baselineCount?'baseline':'unscored'}))};
 const points=series.map((x,i)=>{if(i<baselineCount)return {...x,kind:'baseline'};if(x.n*p0<5||x.n*(1-p0)<5)return {...x,kind:'unscored'};const sigma=Math.sqrt(p0*(1-p0)/x.n),lower=Math.max(0,p0-3*sigma)*100,upper=Math.min(1,p0+3*sigma)*100;return{...x,lower,upper,kind:x.rate>upper?'high':x.rate<lower?'low':'within'};});return {baselineCount,p0:100*p0,reason:'Fixed pooled baseline; three-sigma limits vary with each period denominator. Review all signals in context.',points};
}
export function seriesCSV(rows){return 'period,attempts,failed,unique_units,first_failed,latest_failed,first_pass_pct\r\n'+rows.map(r=>[r.period,r.attempts,r.failed,r.units,r.firstFailed,r.latestFailed,hRound((r.units-r.firstFailed)/r.units)].join(',')).join('\r\n')+'\r\n';}
export function signalsCSV(result){return 'period,n,failures,failure_pct,lcl_pct,ucl_pct,classification\r\n'+result.points.map(r=>[r.period,r.n,r.events,r.rate.toFixed(4),r.lower?.toFixed(4)??'',r.upper?.toFixed(4)??'',r.kind].join(',')).join('\r\n')+'\r\n';}
