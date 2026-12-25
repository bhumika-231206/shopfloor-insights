import {FIELDS,parseCSV,summarize,groupCSV} from './analytics.mjs';
import {parseMeasurements,imr,parseLosses,calculateOEE,unitHistory,spcCSV} from './engineering.mjs';
import {inspectImport,mappedCSV,comparison} from './importer.mjs';
import {readXlsx,xlsxMappedCSV} from './xlsx.mjs';
import {periodSeries,pSignals,historyRates,seriesCSV,signalsCSV,captureRecord,historyArchive,HISTORY_LIMIT} from './history.mjs';
import {makeReport,reportHTML} from './report.mjs';
import {CASES} from './cases.mjs';
const sampleCSV=/* SAMPLE_CSV */ '';
const $=id=>document.getElementById(id);
const node=(tag,content,cls)=>{const n=document.createElement(tag);if(content!==undefined)n.textContent=content;if(cls)n.className=cls;return n;};
const pct=v=>v==null?'—':v.toFixed(2)+'%';
let data=null,summary=null,source='',historyReady=false;
for(let i=0;i<24;i++){const opt=node('option',String(i).padStart(2,'0')+':00');opt.value=i;$('start').append(opt);}$('start').value='7';
function message(m,error=false){$('status').textContent=m;$('status').classList.toggle('error',error);}
function options(id,values,label){const select=$(id);select.replaceChildren();const all=node('option',label);all.value='';select.append(all);for(const v of [...new Set(values)].sort()){const opt=node('option',v);opt.value=v;select.append(opt);}}
function ingest(text,name){try{const parsed=parseCSV(text);if(!parsed.records.length)throw Error('No valid test attempts. Check headers, ISO timestamps and PASS/FAIL values.');data=parsed;source=name;options('line',data.records.map(r=>r.line),'All lines');options('variant',data.records.map(r=>r.variant),'All variants');$('from').value='';$('to').value='';message(name+' · '+data.records.length.toLocaleString()+' valid attempts');$('unit-id').value='';$('unit-result').textContent='Choose a unit to review recorded attempts.';$('unit-table').replaceChildren();render();}catch(e){message(e.message+' Previous analysis retained.',true);}}
function chart(id,rows,max){const el=$(id);el.replaceChildren();if(!rows.length){el.append(node('p','No events match the selected filters.'));return;}for(const [label,pass,fail,text] of rows){const row=node('div',undefined,'barrow');row.append(node('span',label));const track=node('div',undefined,'track');for(const [n,cls] of [[pass,'pass'],[fail,'fail']]){const bar=node('i',undefined,cls);bar.style.width=(100*n/max)+'%';track.append(bar);}row.append(track,node('span',text));el.append(row);}}
function table(id,entries){const p=$(id);p.replaceChildren();if(!entries.length){p.append(node('p','No groups.'));return;}const t=node('table'),head=node('thead'),tr=node('tr');for(const x of ['Group','Pass','Fail','Pass rate'])tr.append(node('th',x));head.append(tr);t.append(head);const b=node('tbody');for(const [k,v] of entries){const r=node('tr');for(const x of [k,v.PASS,v.FAIL,pct(100*v.PASS/(v.PASS+v.FAIL))])r.append(node('td',x));b.append(r);}t.append(b);p.append(t);}
function render(){if(!data)return;const f={line:$('line').value,variant:$('variant').value,from:$('from').value,to:$('to').value};if(f.from&&f.to&&f.from>f.to){$('scope').textContent='Invalid date range. Correct your filters before exporting.';summary=null;$('metrics').replaceChildren();for(const id of ['hours','faults','shifts','lines','variants','quality'])$(id).replaceChildren();if(historyReady)drawHistory();return;}summary=summarize(data.records,data.issues,Number($('start').value),f);const s=summary;$('scope').textContent=source+' · '+s.attempts.toLocaleString()+' of '+data.records.length.toLocaleString()+' valid attempts · '+(f.line||'All lines')+' · '+(f.variant||'All variants')+' · '+(f.from||'Earliest')+' through '+(f.to||'Latest')+' UTC · Day start '+$('start').value+':00 UTC';const m=$('metrics');m.replaceChildren();for(const [label,value,note] of [['Test attempts',s.attempts.toLocaleString(),'All valid attempts in selection'],['Unique units',s.unique_units.toLocaleString(),'Distinct unit IDs'],['First-pass yield',pct(s.first_pass_pct),'First attempt per unit'],['Latest-pass yield',pct(s.latest_pass_pct),'Most recent attempt per unit'],['Attempt pass rate',pct(s.attempt_pass_pct),'Pass attempts / total attempts'],['Retested units',s.retested_units.toLocaleString(),'Units with multiple attempts'],['Passed',s.passed.toLocaleString(),'Passing attempts'],['Failed',s.failed.toLocaleString(),'Failing attempts']]){const card=node('div',undefined,'metric');card.append(node('span',label),node('strong',value),node('small',note));m.append(card);}
const hrs=Object.entries(s.by_hour);chart('hours',hrs.map(([k,v])=>[k,v.PASS,v.FAIL,v.PASS+' P / '+v.FAIL+' F']),hrs.reduce((m,[,v])=>Math.max(m,v.PASS+v.FAIL),1));chart('faults',s.pareto.map(v=>[v.fault,v.count,0,v.count+' · '+v.cumulative_pct+'%']),s.pareto.reduce((m,v)=>Math.max(m,v.count),1));table('shifts',Object.entries(s.by_shift));table('lines',Object.entries(s.by_line));table('variants',Object.entries(s.by_variant));const q=$('quality');q.replaceChildren();const ul=node('ul');ul.append(node('li',(s.data_quality.invalid_row||0)+' invalid rows excluded'),node('li',(s.data_quality.duplicate_attempt_id||0)+' duplicate attempts excluded'));q.append(ul);if(historyReady)drawHistory();}
function download(name,content,type){const url=URL.createObjectURL(new Blob([content],{type}));const a=node('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('file').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>25*1024*1024)throw Error('File exceeds 25 MB. Split into smaller observation windows.');if(/\.xlsx$/i.test(f.name)){ $('map-wizard').open=true;await selectMappedFile(f); }else if(/\.csv$/i.test(f.name)){ingest(await f.text(),f.name);}else throw Error('Choose a CSV or .xlsx workbook. Legacy .xls and macro-enabled .xlsm are not supported.');}catch(err){message('Unable to read file: '+err.message,true);}finally{e.target.value='';}});
$('sample').onclick=()=>ingest(sampleCSV,'Synthetic sample');
$('template').onclick=()=>download('shopfloor-template.csv',FIELDS.join(',')+'\n','text/csv;charset=utf-8');
$('json').onclick=()=>{if(summary)download('shopfloor-summary.json',JSON.stringify({version:'1.3.0',source,filters:{line:$('line').value,variant:$('variant').value,from:$('from').value,to:$('to').value,day_start_utc:Number($('start').value)},...summary},null,2),'application/json');};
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
$('spc-export').onclick=()=>{if(spcResult)download('shopfloor-spc.json',JSON.stringify({version:'1.3.0',source:spcSource,...spcResult},null,2),'application/json');};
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
$('oee-export').onclick=()=>{if(oeeResult)download('shopfloor-oee.json',JSON.stringify({version:'1.3.0',source:oeeSource,metrics:oeeResult},null,2),'application/json');};
$('print').onclick=()=>{document.body.classList.remove('report-only');window.print();};
$('spc-sample').click();$('oee-sample').click();$('loss-sample').click();



let mappingInput=null,mappingName='',mappingBook=null,mappingSequence=0,baseline=null,comparisonResult=null;
function resetMapping(){mappingInput=null;$('map-fields').replaceChildren();$('map-apply').disabled=true;}
function installMapping(parsed,name){mappingInput=parsed;mappingName=name;$('map-fields').replaceChildren();for(const field of FIELDS){const label=node('label',field),select=node('select');select.id='map-'+field;const blank=node('option','Choose source column');blank.value='';select.append(blank);parsed.header.forEach((h,i)=>{const opt=node('option',h);opt.value=String(i);select.append(opt);});const auto=parsed.header.findIndex(h=>h.toLowerCase()===field);if(auto>=0)select.value=String(auto);label.append(select);$('map-fields').append(label);}
 $('map-preview').textContent=parsed.rows.length+' rows · '+parsed.header.length+' headers · first row: '+parsed.rows[0].map(x=>String(x).slice(0,80)).join(' | ')+(parsed.formulaCount?' · '+parsed.formulaCount+' formula cells (cached values only; no calculation).':'');$('map-apply').disabled=false;}
async function chooseSheet(index,epoch){resetMapping();$('map-preview').textContent='Reading selected worksheet locally…';try{const p=await mappingBook.sheet(index);if(epoch!==mappingSequence)return;installMapping(p,mappingName+' / '+p.name);}catch(err){if(epoch===mappingSequence)$('map-preview').textContent=err.message;}}
let workbookName='';
async function selectMappedFile(f){const epoch=++mappingSequence;resetMapping();mappingBook=null;mappingName=f.name;workbookName=f.name;$('xlsx-fields').hidden=true;$('xlsx-serial').checked=false;$('map-preview').textContent='Reading file locally…';try{if(f.size>25*1024*1024)throw Error('File exceeds 25 MB.');if(/\.xlsx$/i.test(f.name)){const book=await readXlsx(await f.arrayBuffer());if(epoch!==mappingSequence)return;mappingBook=book;$('xlsx-fields').hidden=false;const sel=$('xlsx-sheet');sel.replaceChildren();book.sheets.forEach((n,i)=>{const o=node('option',n);o.value=String(i);sel.append(o);});await chooseSheet(0,epoch);}else if(/\.csv$/i.test(f.name)){const p=inspectImport(await f.text());if(epoch===mappingSequence)installMapping(p,f.name);}else throw Error('Choose .csv or .xlsx. No legacy .xls or .xlsm.');}catch(err){if(epoch===mappingSequence)$('map-preview').textContent=err.message+' Previous analysis retained.';}}
$('map-file').onchange=async e=>{const f=e.target.files[0];if(f)await selectMappedFile(f);e.target.value='';};
$('xlsx-sheet').onchange=()=>{if(mappingBook){mappingName=workbookName;chooseSheet(Number($('xlsx-sheet').value),++mappingSequence);}};
$('map-apply').onclick=()=>{if(!mappingInput)return;try{const map=Object.fromEntries(FIELDS.map(k=>[k,$('map-'+k).value===''?-1:Number($('map-'+k).value)]));const r=mappingBook?xlsxMappedCSV(mappingInput,map,$('xlsx-serial').checked):mappedCSV(mappingInput,map);ingest(r.csv,mappingName+' (mapped)');$('map-preview').textContent=r.valid+' valid attempts; '+r.issues.invalid_row+' invalid rows; '+r.issues.duplicate_attempt_id+' duplicates excluded.';}catch(err){$('map-preview').textContent=err.message+' Previous analysis retained.';}};
const comparisonSnapshot=()=>({scope:$('scope').textContent,summary:structuredClone(summary)});
function resetComparison(){comparisonResult=null;$('compare-table').replaceChildren();$('export-comparison').disabled=true;}
$('capture-baseline').onclick=()=>{if(!summary||!summary.attempts){$('compare-status').textContent='No valid attempts in this view.';return;}baseline=comparisonSnapshot();resetComparison();$('compare-status').textContent='Baseline captured: '+baseline.scope;};
$('compare-now').onclick=()=>{resetComparison();if(!baseline||!summary||!summary.attempts){$('compare-status').textContent='Capture a nonempty baseline and select a nonempty current view.';return;}const current=comparisonSnapshot();comparisonResult={baselineScope:baseline.scope,currentScope:current.scope,metrics:comparison(baseline.summary,current.summary)};const t=node('table'),head=node('thead'),hr=node('tr');for(const h of ['Metric','Baseline','Current','Change'])hr.append(node('th',h));head.append(hr);t.append(head);const body=node('tbody');for(const x of comparisonResult.metrics){const row=node('tr'),percentage=x.key.endsWith('_pct');for(const value of [x.key.replaceAll('_',' '),x.baseline??'—',x.current??'—',x.delta==null?'—':(x.delta>0?'+':'')+x.delta+(percentage?' pp':'')])row.append(node('td',String(value)));body.append(row);}t.append(body);$('compare-table').append(t);$('compare-status').textContent='Baseline: '+baseline.scope+' | Current: '+current.scope;$('export-comparison').disabled=false;};
$('clear-baseline').onclick=()=>{baseline=null;resetComparison();$('compare-status').textContent='Baseline cleared.';};
$('export-comparison').onclick=()=>{if(comparisonResult)download('shopfloor-comparison.json',JSON.stringify({version:'1.3.0',...comparisonResult},null,2),'application/json');};

const histKey='faresnov.shopfloor.history.v1';
let captures=[],activeTrend=null,activeReport=null;
function currentFilters(){return{line:$('line').value,variant:$('variant').value,from:$('from').value,to:$('to').value};}
function safeScope(){const f=currentFilters();return (f.line||'All lines')+' | '+(f.variant||'All variants')+' | '+(f.from||'Earliest')+' through '+(f.to||'Latest')+' UTC';}
function flexTable(target,headers,rows,classes=[]){target.replaceChildren();const t=node('table'),head=node('thead'),hr=node('tr');for(const h of headers){const th=node('th',h);th.scope='col';hr.append(th);}head.append(hr);t.append(head);const body=node('tbody');rows.forEach((values,i)=>{const row=node('tr',undefined,classes[i]||'');for(const v of values)row.append(node('td',String(v??'—')));body.append(row);});t.append(body);target.append(t);}
function renderTrendGraph(points,base){
 const parent=$('hist-plot');parent.replaceChildren();if(!points.length)return;
 const arr=points.slice(-90),w=760,h=265,l=62,r=20,t=20,b=38;
 const max=Math.min(100,Math.max(10,...arr.map(p=>Math.max(p.rate,p.upper||0)),base||0)*1.12),x=i=>l+(w-l-r)*(arr.length===1?.5:i/(arr.length-1)),y=v=>t+(h-t-b)*(1-v/max);
 const plot=sv('svg',{viewBox:'0 0 '+w+' '+h,role:'img','aria-label':'Failure percentage by period; orange marks high statistical signals, green marks low signals. Last '+arr.length+' observed periods.'});
 plot.append(sv('rect',{x:l,y:t,width:w-l-r,height:h-t-b,fill:'#f5faf7'}));
 for(let i=0;i<=4;i++){const v=max*i/4,yy=y(v);plot.append(sv('line',{x1:l,x2:w-r,y1:yy,y2:yy,stroke:'#dce7e2'}),sv('text',{x:l-8,y:yy+4,'text-anchor':'end','font-size':11,fill:'#526a6a'},v.toFixed(1)+'%'));}
 if(base!=null)plot.append(sv('line',{x1:l,x2:w-r,y1:y(base),y2:y(base),stroke:'#547c70','stroke-dasharray':'4 4'}));
 for(const k of ['upper','lower']){for(let i=1;i<arr.length;i++)if(arr[i][k]!=null&&arr[i-1][k]!=null)plot.append(sv('line',{x1:x(i-1),x2:x(i),y1:y(arr[i-1][k]),y2:y(arr[i][k]),stroke:'#bd7440','stroke-dasharray':'5 4'}));}
 plot.append(sv('polyline',{points:arr.map((p,i)=>x(i)+','+y(p.rate)).join(' '),fill:'none',stroke:'#176b5b','stroke-width':2}));
 for(const [i,p] of arr.entries()){const c=sv('circle',{cx:x(i),cy:y(p.rate),r:p.kind==='high'||p.kind==='low'?5:3,fill:p.kind==='high'?'#c66a2a':p.kind==='low'?'#237c45':p.kind==='baseline'?'#657d87':'#176b5b',stroke:'#fff','stroke-width':1});c.append(sv('title',{},p.period+' · '+p.rate.toFixed(2)+'% · '+p.kind));plot.append(c);}
 plot.append(sv('text',{x:l,y:h-10,'font-size':11,fill:'#526a6a'},arr[0].period),sv('text',{x:w-r,y:h-10,'font-size':11,fill:'#526a6a','text-anchor':'end'},arr.at(-1).period));parent.append(plot,node('p','Failure rate · dashed lines: baseline and variable limits · last '+arr.length+' of '+points.length+' observed periods','hint'));
}
function drawHistory(){
 activeTrend=null;for(const id of ['hist-metrics','hist-plot','hist-table'])$(id).replaceChildren();$('hist-csv').disabled=true;$('signal-csv').disabled=true;
 try{const sel=$('hist-source').value,stored=sel==='current'?null:captures[Number(sel)];$('hist-grain').disabled=!!stored;
  let rows,scope,grain;if(stored){rows=stored.rows;scope=stored.label+' | '+stored.scope;grain=stored.grain;}else{if(!data||!summary)throw Error('Load a valid filtered dataset.');grain=$('hist-grain').value;rows=periodSeries(data.records,currentFilters(),grain);scope=safeScope();}
  if(!rows.length)throw Error('No observed periods match the selected scope.');
  const metric=$('hist-metric').value,base=Number($('hist-base').value),result=pSignals(rows,metric,base);activeTrend={rows,scope,grain,metric:metric==='first'?'First-pass unit failure':'Attempt failure',result};
  const points=result.points,high=points.filter(p=>p.kind==='high').length,low=points.filter(p=>p.kind==='low').length,scored=points.filter(p=>['within','high','low'].includes(p.kind)).length;
  setModuleStatus('hist-status',scope+' · '+grain+' · '+rows.length+' observed periods. '+result.reason);
  cardset('hist-metrics',[['Observed periods',rows.length,'Missing periods not imputed'],['Baseline failure rate',pct(result.p0),result.baselineCount+' earliest observed periods'],['High / low signals',high+' / '+low,'Among '+scored+' scorable monitoring periods'],['Total attempts',rows.reduce((a,b)=>a+b.attempts,0).toLocaleString(),'Sum of observed period attempts']]);
  renderTrendGraph(points,result.p0);
  flexTable($('hist-table'),['Period','Attempts','Unique units','First-pass yield','Metric failures / n','Failure %','LCL','UCL','Signal'],points.map(p=>[p.period,p.attempts,p.units,pct(100*(p.units-p.firstFailed)/p.units),p.events+' / '+p.n,pct(p.rate),pct(p.lower),pct(p.upper),p.kind]),points.map(p=>p.kind==='high'?'signal-high':p.kind==='low'?'signal-low':''));
  $('hist-csv').disabled=false;$('signal-csv').disabled=false;
 }catch(e){setModuleStatus('hist-status',e.message,true);}
}
function updateCaptureOptions(selected='current'){const el=$('hist-source');el.replaceChildren();const o=node('option','Current filtered import');o.value='current';el.append(o);captures.forEach((c,i)=>{const x=node('option',c.label+' · '+c.grain+' · '+c.rows.length+' periods · '+c.at.slice(0,10));x.value=String(i);el.append(x);});el.value=selected;drawHistory();}
function storeCaptures(action){try{localStorage.setItem(histKey,JSON.stringify({schema:1,captures}));setModuleStatus('hist-store-status',action+' · '+captures.length+' saved capture(s) in this browser. Export a backup if important.');}catch(e){setModuleStatus('hist-store-status',action+' · browser persistence unavailable; captures are in this tab only. Export archive JSON before closing.',true);}}
try{const raw=localStorage.getItem(histKey);if(raw){captures=historyArchive(raw).captures;}setModuleStatus('hist-store-status',captures.length+' local capture(s). No data is saved until you choose Save or Import.');}catch(e){setModuleStatus('hist-store-status','Local storage unavailable or archive invalid. Use JSON export/import for portability.',true);}
$('hist-save').onclick=()=>{try{if($('hist-source').value!=='current'||!activeTrend||!summary)throw Error('Select Current filtered import before saving.');if(captures.length>=HISTORY_LIMIT)throw Error('20-capture limit reached. Export archive and clear captures before saving more.');const label=$('hist-label').value,rec=captureRecord(label,safeScope(),activeTrend.grain,activeTrend.rows);captures.push(rec);storeCaptures('Aggregate saved');updateCaptureOptions(String(captures.length-1));$('hist-label').value='';}catch(e){setModuleStatus('hist-store-status',e.message,true);}};
$('hist-export').onclick=()=>download('shopfloor-history.json',JSON.stringify({schema:1,captures},null,2),'application/json');
$('hist-import').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>2*1024*1024)throw Error('History archive exceeds 2 MB.');const imported=historyArchive(await f.text()).captures;if(captures.length+imported.length>HISTORY_LIMIT)throw Error('Import would exceed 20 captures. Export a backup and clear before importing.');captures=[...captures,...imported];storeCaptures('Archive added without overwriting captures');updateCaptureOptions();}catch(err){setModuleStatus('hist-store-status',err.message,true);}finally{e.target.value='';}};
$('hist-clear').onclick=()=>{if(!captures.length)return;if(!confirm('Clear all saved aggregate captures from this browser? Export an archive first if you need them.'))return;try{localStorage.removeItem(histKey);captures=[];setModuleStatus('hist-store-status','All local captures cleared.');}catch(e){captures=[];setModuleStatus('hist-store-status','In-tab captures cleared; browser storage could not be cleared automatically. Clear site data in your browser settings.',true);}updateCaptureOptions();};
for(const id of ['hist-source','hist-grain','hist-metric','hist-base'])$(id).addEventListener('change',drawHistory);
$('hist-refresh').onclick=drawHistory;
$('hist-csv').onclick=()=>{if(activeTrend)download('shopfloor-period-trend.csv',seriesCSV(activeTrend.rows),'text/csv;charset=utf-8');};
$('signal-csv').onclick=()=>{if(activeTrend)download('shopfloor-anomaly-signals.csv',signalsCSV(activeTrend.result),'text/csv;charset=utf-8');};
historyReady=true;updateCaptureOptions();
function drawReport(r){const el=$('report-preview');el.replaceChildren();el.append(node('p','SHOPFLOOR INSIGHTS · '+r.version,'eyebrow'),node('h2',r.title),node('p',(r.author||'Engineering review')+' · '+r.created),node('p',r.scope));for(const block of r.sections){const sec=node('section'),wrap=node('div',undefined,'table-wrap');sec.append(node('h3',block.title),node('p',block.description),wrap);flexTable(wrap,block.headers,block.rows);el.append(sec);}if(r.notes)el.append(node('h3','Engineering notes'),node('p',r.notes));el.append(node('p',r.disclaimer,'hint'));}
function reportButtons(on){for(const id of ['report-html','report-json','report-print'])$(id).disabled=!on;}
$('report-generate').onclick=()=>{try{drawHistory();const selected=['kpi','pareto','trend','spc','oee'].filter(k=>$('report-'+k).checked);activeReport=makeReport({title:$('report-title').value,author:$('report-author').value,notes:$('report-notes').value,scope:'Current overview: '+safeScope(),summary,history:activeTrend,spc:spcResult,oee:oeeResult,selected});drawReport(activeReport);reportButtons(true);setModuleStatus('report-status','Report generated from this snapshot. Regenerate after changing data or report settings. Review before sharing.');}catch(e){activeReport=null;reportButtons(false);$('report-preview').replaceChildren();setModuleStatus('report-status',e.message,true);}};
$('report-html').onclick=()=>{if(activeReport)download('shopfloor-report.html',reportHTML(activeReport),'text/html;charset=utf-8');};
$('report-json').onclick=()=>{if(activeReport)download('shopfloor-report.json',JSON.stringify(activeReport,null,2),'application/json');};
$('report-print').onclick=()=>{if(activeReport){document.body.classList.add('report-only');window.print();document.body.classList.remove('report-only');}};
window.addEventListener('afterprint',()=>document.body.classList.remove('report-only'));
for(const c of CASES){const article=node('article',undefined,'panel case-card');article.append(node('strong','Fictional benchmark'),node('h3',c.title),node('p',c.problem),node('h4','Approach'),node('p',c.method),node('h4','Expected result'),node('p',c.result));const actions=node('div',undefined,'actions'),load=node('button','Load case'),dl=node('button','Download CSV','ghost');load.onclick=()=>{ingest(c.csv,'Synthetic case: '+c.title);$('hist-source').value='current';$('hist-grain').value='day';$('hist-base').value='5';$('hist-metric').value='first';drawHistory();if(c.measurement){$('spc-sample').click();$('oee-sample').click();$('loss-sample').click();}location.hash='historical';};dl.onclick=()=>download('case-'+c.id+'.csv',c.csv,'text/csv;charset=utf-8');actions.append(load,dl);article.append(actions);$('case-list').append(article);}
