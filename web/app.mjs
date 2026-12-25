import {FIELDS,parseCSV,summarize,groupCSV} from './analytics.mjs';
import {parseMeasurements,imr,parseLosses,calculateOEE,unitHistory,spcCSV} from './engineering.mjs';
import {inspectImport,mappedCSV,comparison} from './importer.mjs';
const sampleCSV=/* SAMPLE_CSV */ '';
const $=id=>document.getElementById(id);
const node=(tag,content,cls)=>{const n=document.createElement(tag);if(content!==undefined)n.textContent=content;if(cls)n.className=cls;return n;};
const pct=v=>v==null?'—':v.toFixed(2)+'%';
let data=null,summary=null,source='';
for(let i=0;i<24;i++){const opt=node('option',String(i).padStart(2,'0')+':00');opt.value=i;$('start').append(opt);}$('start').value='7';
function message(m,error=false){$('status').textContent=m;$('status').classList.toggle('error',error);}
function options(id,values,label){const select=$(id);select.replaceChildren();const all=node('option',label);all.value='';select.append(all);for(const v of [...new Set(values)].sort()){const opt=node('option',v);opt.value=v;select.append(opt);}}
function ingest(text,name){try{const parsed=parseCSV(text);data=parsed;source=name;options('line',data.records.map(r=>r.line),'All lines');options('variant',data.records.map(r=>r.variant),'All variants');$('from').value='';$('to').value='';message(name+' · '+data.records.length.toLocaleString()+' valid attempts');$('unit-id').value='';$('unit-result').textContent='Choose a unit to review recorded attempts.';$('unit-table').replaceChildren();render();}catch(e){message(e.message+' Previous analysis retained.',true);}}
function chart(id,rows,max){const el=$(id);el.replaceChildren();if(!rows.length){el.append(node('p','No events match the selected filters.'));return;}for(const [label,pass,fail,text] of rows){const row=node('div',undefined,'barrow');row.append(node('span',label));const track=node('div',undefined,'track');for(const [n,cls] of [[pass,'pass'],[fail,'fail']]){const bar=node('i',undefined,cls);bar.style.width=(100*n/max)+'%';track.append(bar);}row.append(track,node('span',text));el.append(row);}}
function table(id,entries){const p=$(id);p.replaceChildren();if(!entries.length){p.append(node('p','No groups.'));return;}const t=node('table'),head=node('thead'),tr=node('tr');for(const x of ['Group','Pass','Fail','Pass rate'])tr.append(node('th',x));head.append(tr);t.append(head);const b=node('tbody');for(const [k,v] of entries){const r=node('tr');for(const x of [k,v.PASS,v.FAIL,pct(100*v.PASS/(v.PASS+v.FAIL))])r.append(node('td',x));b.append(r);}t.append(b);p.append(t);}
function render(){if(!data)return;const f={line:$('line').value,variant:$('variant').value,from:$('from').value,to:$('to').value};if(f.from&&f.to&&f.from>f.to){$('scope').textContent='Invalid date range. Correct your filters before exporting.';summary=null;$('metrics').replaceChildren();for(const id of ['hours','faults','shifts','lines','variants','quality'])$(id).replaceChildren();return;}summary=summarize(data.records,data.issues,Number($('start').value),f);const s=summary;$('scope').textContent=source+' · '+s.attempts.toLocaleString()+' of '+data.records.length.toLocaleString()+' valid attempts · '+(f.line||'All lines')+' · '+(f.variant||'All variants')+' · '+(f.from||'Earliest')+' through '+(f.to||'Latest')+' UTC · Day start '+$('start').value+':00 UTC';const m=$('metrics');m.replaceChildren();for(const [label,value,note] of [['Test attempts',s.attempts.toLocaleString(),'All valid attempts in selection'],['Unique units',s.unique_units.toLocaleString(),'Distinct unit IDs'],['First-pass yield',pct(s.first_pass_pct),'First attempt per unit'],['Latest-pass yield',pct(s.latest_pass_pct),'Most recent attempt per unit'],['Attempt pass rate',pct(s.attempt_pass_pct),'Pass attempts / total attempts'],['Retested units',s.retested_units.toLocaleString(),'Units with multiple attempts'],['Passed',s.passed.toLocaleString(),'Passing attempts'],['Failed',s.failed.toLocaleString(),'Failing attempts']]){const card=node('div',undefined,'metric');card.append(node('span',label),node('strong',value),node('small',note));m.append(card);}
const hrs=Object.entries(s.by_hour);chart('hours',hrs.map(([k,v])=>[k,v.PASS,v.FAIL,v.PASS+' P / '+v.FAIL+' F']),hrs.reduce((m,[,v])=>Math.max(m,v.PASS+v.FAIL),1));chart('faults',s.pareto.map(v=>[v.fault,v.count,0,v.count+' · '+v.cumulative_pct+'%']),s.pareto.reduce((m,v)=>Math.max(m,v.count),1));table('shifts',Object.entries(s.by_shift));table('lines',Object.entries(s.by_line));table('variants',Object.entries(s.by_variant));const q=$('quality');q.replaceChildren();const ul=node('ul');ul.append(node('li',(s.data_quality.invalid_row||0)+' invalid rows excluded'),node('li',(s.data_quality.duplicate_attempt_id||0)+' duplicate attempts excluded'));q.append(ul);}
function download(name,content,type){const url=URL.createObjectURL(new Blob([content],{type}));const a=node('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('file').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;if(f.size>25*1024*1024){message('CSV exceeds 25 MB. Split into smaller observation windows.',true);return;}try{ingest(await f.text(),f.name);}catch(err){message('Unable to read CSV: '+err.message,true);}e.target.value='';});
$('sample').onclick=()=>ingest(sampleCSV,'Synthetic sample');
$('template').onclick=()=>download('shopfloor-template.csv',FIELDS.join(',')+'\n','text/csv;charset=utf-8');
$('json').onclick=()=>{if(summary)download('shopfloor-summary.json',JSON.stringify({version:'1.2.0',source,filters:{line:$('line').value,variant:$('variant').value,from:$('from').value,to:$('to').value,day_start_utc:Number($('start').value)},...summary},null,2),'application/json');};
$('csv').onclick=()=>{if(summary)download('shopfloor-groups.csv',groupCSV(summary),'text/csv;charset=utf-8');};
for(const id of ['line','variant','from','to','start'])$(id).addEventListener('change',render);
$('reset').onclick=()=>{for(const id of ['line','variant','from','to'])$(id).value='';$('start').value='7';render();};
ingest(sampleCSV,'Synthetic sample');
const measurementSample='sequence,value\n'+[30.1,30.3,29.9,30.0,30.2,30.1,29.8,30.4,30.2,30.0,30.1,29.9,30.3,30.2,29.8,30.0,30.1,30.2,30.1,30.3,30.0,30.2,30.1,32.1,30.2,30.0].map((v,i)=>(i+1)+','+v).join('\n')+'\n';
const lossSample='reason,minutes\nEquipment fault,25\nChangeover,15\nMaterial shortage,10\nEquipment fault,5\nInspection hold,5\n';
let spcResult=null,spcSource='',oeeResult=null,oeeSource='',lossResult=null,lossSource='';
const fmt=n=>n==null?'—':Number(n.toPrecision(6)).toLocaleString('en-US',{maximumFractionDigits:6});
const ratio=n=>n==null?'—':(100*n).toFixed(2)+'%';
function cardset(id,cards){const el=$(id);el.replaceChildren();for(const [label,value,description] of cards){const c=node('div',undefined,'metric');c.append(node('span',label),node('strong',value),node('small',description));el.append(c);}}
function setModuleStatus(id,text,error=false){$(id).textContent=text;$(id).classList.toggle('error',error);}
function history(){
  const id=$('unit-id').value.trim(),target=$('unit-table');target.replaceChildren();
  if(!data||!id){$('unit-result').textContent='Enter an exact unit ID.';return;}
  const all=unitHistory(data.records,id);
  if(!all.length){$('unit-result').textContent='No valid attempts found for that unit.';return;}
  $('unit-result').textContent=all.length+' attempt(s) · first '+all[0].outcome+' · latest '+all.at(-1).outcome+(all.length>300?' · displaying latest 300':'')+' · imported file only';
  const t=node('table'),head=node('thead'),hr=node('tr');
  for(const h of ['Attempt','Timestamp (UTC)','Line','Variant','Outcome','Fault'])hr.append(node('th',h));head.append(hr);t.append(head);
  const body=node('tbody');for(const r of all.slice(-300)){const row=node('tr');for(const v of [r.attempt_id,new Date(r.time).toISOString(),r.line,r.variant,r.outcome,r.fault||'—'])row.append(node('td',v));body.append(row);}t.append(body);target.append(t);
}
$('unit-search').onclick=history;$('unit-id').addEventListener('keydown',e=>{if(e.key==='Enter')history();});
$('unit-example').onclick=()=>{if(data?.records.length){$('unit-id').value=data.records[0].unit_id;history();}};
const svgNS='http://www.w3.org/2000/svg';
function sv(tag,attrs={},content){const e=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(content!==undefined)e.textContent=content;return e;}
function controlPlot(id,all,center,lcl,ucl,label){
  const el=$(id);el.replaceChildren();
  const points=all.slice(-180),width=640,height=246,left=94,right=18,top=24,bottom=32;
  let min=Math.min(lcl,center,...points.map(p=>p.value)),max=Math.max(ucl,center,...points.map(p=>p.value));
  const pad=(max-min)*.09||Math.max(Math.abs(max)*.005,1e-6);min-=pad;max+=pad;
  const x=i=>left+(width-left-right)*(points.length===1?.5:i/(points.length-1));const y=v=>top+(height-top-bottom)*(max-v)/(max-min);
  const svg=sv('svg',{viewBox:'0 0 '+width+' '+height,role:'img','aria-label':label+'; last '+points.length+' points; center '+fmt(center)+', limits '+fmt(lcl)+' / '+fmt(ucl)});
  svg.append(sv('rect',{x:left,y:top,width:width-left-right,height:height-top-bottom,fill:'#f7faf8'}));
  for(const [v,code,color] of [[ucl,'UCL','#9b4b25'],[center,'CL','#477e70'],[lcl,'LCL','#9b4b25']]){
    const yy=y(v);svg.append(sv('line',{x1:left,y1:yy,x2:width-right,y2:yy,stroke:color,'stroke-dasharray':code==='CL'?'':'5 4','stroke-width':1.4}));
    // The separate limit legend remains readable if zero variation makes lines coincide.
  }
  svg.append(sv('text',{x:left-8,y:top+6,'text-anchor':'end',fill:'#526a6a','font-size':11},fmt(max)),sv('text',{x:left-8,y:height-bottom,'text-anchor':'end',fill:'#526a6a','font-size':11},fmt(min)));
  svg.append(sv('polyline',{points:points.map((p,i)=>x(i)+','+y(p.value)).join(' '),fill:'none',stroke:'#176b5b','stroke-width':1.8}));
  for(const [i,p] of points.entries()){const c=sv('circle',{cx:x(i),cy:y(p.value),r:p.outside?4.5:2.6,fill:p.outside?'#b64a2e':'#176b5b'});c.append(sv('title',{},'Sequence '+p.sequence+': '+fmt(p.value)+(p.outside?' · beyond control limit':'')));svg.append(c);}
  svg.append(sv('text',{x:left,y:height-8,fill:'#526a6a','font-size':11},String(points[0].sequence)),sv('text',{x:width-right,y:height-8,'text-anchor':'end',fill:'#526a6a','font-size':11},String(points.at(-1).sequence)));
  el.append(svg,node('p','LCL '+fmt(lcl)+' · Center '+fmt(center)+' · UCL '+fmt(ucl),'plotlegend'),node('p','Last '+points.length+' of '+all.length+' observations. Red points cross calculated limits.','hint'));
}
function ingestSPC(text,name){
  try{const r=imr(parseMeasurements(text));spcResult=r;spcSource=name;setModuleStatus('spc-status',name+' · '+r.count+' measurements');cardset('spc-metrics',[
    ['Mean',fmt(r.mean),'Original measurement units'],['Average moving range',fmt(r.mrbar),'Consecutive absolute differences'],['Individuals beyond limits',String(r.individualOutliers),'Of '+r.count+' observations'],['Ranges beyond UCL',String(r.rangeOutliers),'Of '+(r.count-1)+' moving ranges']]);
    controlPlot('spc-individuals',r.individuals,r.mean,r.lcl,r.ucl,'Individuals control chart');controlPlot('spc-ranges',r.movingRanges,r.mrbar,r.mrLcl,r.mrUcl,'Moving range control chart');
    $('spc-note').textContent=(r.preliminary?'Preliminary: fewer than 20 observations. ':'')+(r.degenerate?'Zero moving-range estimate; control limits collapse. Investigate resolution and process conditions. ':'')+'Limits estimated from this dataset (I: mean ± 2.66 × MR-bar; MR: 0 to 3.267 × MR-bar). Only single-point limit crossings are flagged; no capability or product conformance claim.';
  }catch(e){setModuleStatus('spc-status',e.message+' Previous analysis retained.',true);}
}
function ingestLosses(text,name){
  try{lossResult=parseLosses(text);lossSource=name;const top=lossResult.reasons.slice(0,100);setModuleStatus('loss-status',name+' · '+lossResult.records+' records · '+fmt(lossResult.total)+' total minutes'+(lossResult.reasons.length>100?' · chart shows top 100 reasons':''));chart('loss-chart',top.map(r=>[r.reason,0,r.minutes,fmt(r.minutes)+' min']),Math.max(1,...top.map(r=>r.minutes)));}
  catch(e){setModuleStatus('loss-status',e.message+' Previous breakdown retained.',true);}
}
function bindInput(id,fn,statusId){$(id).addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>5*1024*1024)throw Error('File exceeds 5 MB.');fn(await f.text(),f.name);}catch(e){setModuleStatus(statusId,e.message,true);}finally{$(id).value='';}});}
bindInput('spc-file',ingestSPC,'spc-status');bindInput('loss-file',ingestLosses,'loss-status');
$('spc-sample').onclick=()=>ingestSPC(measurementSample,'Fictional cycle-time sample (seconds)');
$('spc-template').onclick=()=>download('shopfloor-measurements-template.csv','sequence,value\n','text/csv;charset=utf-8');
$('spc-csv').onclick=()=>{if(spcResult)download('shopfloor-spc.csv',spcCSV(spcResult),'text/csv');};
$('spc-export').onclick=()=>{if(spcResult)download('shopfloor-spc.json',JSON.stringify({version:'1.2.0',source:spcSource,...spcResult},null,2),'application/json');};
$('loss-sample').onclick=()=>ingestLosses(lossSample,'Fictional downtime reasons');
$('loss-template').onclick=()=>download('shopfloor-loss-template.csv','reason,minutes\n','text/csv;charset=utf-8');
function invalidateOEE(){oeeResult=null;$('oee-metrics').replaceChildren();setModuleStatus('oee-status','Inputs changed. Calculate to refresh.');}
const oeeKeys=['planned','downtime','ideal','total','good'];
for(const k of oeeKeys)$('oee-'+k).addEventListener('input',()=>{oeeSource='User-supplied production inputs';invalidateOEE();});
function runOEE(){
  try{const inputs=Object.fromEntries(oeeKeys.map(k=>[k,$('oee-'+k).value]));oeeResult=calculateOEE(inputs);const r=oeeResult;
    setModuleStatus('oee-status',(oeeSource||'User-supplied production inputs')+(r.performanceAbove100?' · Performance exceeds 100%; verify ideal cycle and inputs. Metrics are not capped.':' · calculated from these inputs'),r.performanceAbove100);
    cardset('oee-metrics',[
      ['Overall equipment effectiveness',ratio(r.oee),'Ideal seconds × good pieces / planned seconds'],['Availability',ratio(r.availability),'Runtime / planned time'],['Performance',ratio(r.performance),'Ideal seconds × total pieces / runtime'],['Quality',ratio(r.quality),'Good pieces / total pieces'],['Runtime',fmt(r.runtime)+' min','Planned minus downtime'],['Effective cycle time',r.actualCycle==null?'—':fmt(r.actualCycle)+' s','Runtime seconds per piece (aggregate)'],['Throughput',fmt(r.throughput)+' pcs/h','Total pieces per planned hour'],['Downtime',fmt(r.downtime)+' min','Input, not estimated from test cadence']]);
  }catch(e){oeeResult=null;$('oee-metrics').replaceChildren();setModuleStatus('oee-status',e.message,true);}
}
$('oee-calc').onclick=()=>{if(!oeeSource)oeeSource='User-supplied production inputs';runOEE();};
$('oee-sample').onclick=()=>{for(const [k,v] of Object.entries({planned:480,downtime:60,ideal:30,total:760,good:740}))$('oee-'+k).value=v;oeeSource='Fictional production period';runOEE();};
$('loss-use').onclick=()=>{if(!lossResult){setModuleStatus('loss-status','Load a loss CSV first.',true);return;}$('oee-downtime').value=lossResult.total;oeeSource='Production inputs with downtime from '+lossSource;invalidateOEE();};
$('oee-export').onclick=()=>{if(oeeResult)download('shopfloor-oee.json',JSON.stringify({version:'1.2.0',source:oeeSource,metrics:oeeResult},null,2),'application/json');};
$('print').onclick=()=>window.print();
$('spc-sample').click();$('oee-sample').click();$('loss-sample').click();



let mappingInput=null,mappingName='',baseline=null,comparisonResult=null;
$('map-file').onchange=async e=>{const f=e.target.files[0];if(!f)return;mappingInput=null;$('map-fields').replaceChildren();$('map-apply').disabled=true;try{if(f.size>25*1024*1024)throw Error('CSV exceeds 25 MB.');mappingInput=inspectImport(await f.text());mappingName=f.name;for(const field of FIELDS){const label=node('label',field),select=node('select');select.id='map-'+field;const blank=node('option','Choose source column');blank.value='';select.append(blank);mappingInput.header.forEach((h,i)=>{const opt=node('option',h);opt.value=String(i);select.append(opt);});const auto=mappingInput.header.findIndex(h=>h.toLowerCase()===field);if(auto>=0)select.value=String(auto);label.append(select);$('map-fields').append(label);}$('map-preview').textContent=mappingInput.rows.length+' rows · '+mappingInput.header.length+' headers · first row: '+mappingInput.rows[0].map(x=>x.slice(0,80)).join(' | ');$('map-apply').disabled=false;}catch(err){$('map-preview').textContent=err.message;}e.target.value='';};
$('map-apply').onclick=()=>{if(!mappingInput)return;try{const map=Object.fromEntries(FIELDS.map(k=>[k,$('map-'+k).value===''?-1:Number($('map-'+k).value)]));const r=mappedCSV(mappingInput,map);ingest(r.csv,mappingName+' (mapped)');$('map-preview').textContent=r.valid+' valid attempts; '+r.issues.invalid_row+' invalid rows; '+r.issues.duplicate_attempt_id+' duplicates excluded.';}catch(err){$('map-preview').textContent=err.message+' Previous analysis retained.';}};
const comparisonSnapshot=()=>({scope:$('scope').textContent,summary:structuredClone(summary)});
function resetComparison(){comparisonResult=null;$('compare-table').replaceChildren();$('export-comparison').disabled=true;}
$('capture-baseline').onclick=()=>{if(!summary||!summary.attempts){$('compare-status').textContent='No valid attempts in this view.';return;}baseline=comparisonSnapshot();resetComparison();$('compare-status').textContent='Baseline captured: '+baseline.scope;};
$('compare-now').onclick=()=>{resetComparison();if(!baseline||!summary||!summary.attempts){$('compare-status').textContent='Capture a nonempty baseline and select a nonempty current view.';return;}const current=comparisonSnapshot();comparisonResult={baselineScope:baseline.scope,currentScope:current.scope,metrics:comparison(baseline.summary,current.summary)};const t=node('table'),head=node('thead'),hr=node('tr');for(const h of ['Metric','Baseline','Current','Change'])hr.append(node('th',h));head.append(hr);t.append(head);const body=node('tbody');for(const x of comparisonResult.metrics){const row=node('tr'),percentage=x.key.endsWith('_pct');for(const value of [x.key.replaceAll('_',' '),x.baseline??'—',x.current??'—',x.delta==null?'—':(x.delta>0?'+':'')+x.delta+(percentage?' pp':'')])row.append(node('td',String(value)));body.append(row);}t.append(body);$('compare-table').append(t);$('compare-status').textContent='Baseline: '+baseline.scope+' | Current: '+current.scope;$('export-comparison').disabled=false;};
$('clear-baseline').onclick=()=>{baseline=null;resetComparison();$('compare-status').textContent='Baseline cleared.';};
$('export-comparison').onclick=()=>{if(comparisonResult)download('shopfloor-comparison.json',JSON.stringify({version:'1.2.0',...comparisonResult},null,2),'application/json');};

