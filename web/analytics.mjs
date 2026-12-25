export const FIELDS = ['attempt_id','timestamp','line','variant','unit_id','outcome','fault'];
export function parseCSVRows(text) {
  text=text.replace(/^\uFEFF/,'');
  const rows=[]; let row=[], cell='', quoted=false, closed=false;
  function endCell(){row.push(cell);cell='';closed=false;}
  function endRow(){endCell();if(row.some(v=>v!=='')) rows.push(row);row=[];}
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(quoted){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}else cell+=c;continue;}
    if(c===','){endCell();continue;}
    if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;endRow();continue;}
    if(closed)throw Error('Unexpected character after closing quote at character '+(i+1));
    if(c==='"'){if(cell!=='')throw Error('Quote inside an unquoted value at character '+(i+1));quoted=true;}else cell+=c;
  }
  if(quoted)throw Error('Unclosed quoted CSV value.');
  if(cell!==''||row.length||closed)endRow();
  if(!rows.length)throw Error('CSV is empty.');
  return rows;
}
export function parseCSV(text) {
  const rows=parseCSVRows(text);
  const header=rows.shift().map(v=>v.trim());
  if(new Set(header).size!==header.length)throw Error('Duplicate column names.');
  const missing=FIELDS.filter(f=>!header.includes(f));
  if(missing.length)throw Error('Missing columns: '+missing.join(', '));
  const issues={invalid_row:0,duplicate_attempt_id:0}, seen=new Set(), records=[];
  for(const cols of rows){
    if(cols.length!==header.length){issues.invalid_row++;continue;}
    const r=Object.fromEntries(FIELDS.map(f=>[f,cols[header.indexOf(f)].trim()]));
    const m=r.timestamp.match(/^(\d{4})-(\d\d)-(\d\d)[T ](\d\d):(\d\d):(\d\d)(?:\.\d{1,6})?(Z|[+-]\d\d:\d\d)$/);
    const t=Date.parse(r.timestamp);
    const leap=m&&(Number(m[1])%4===0&&(Number(m[1])%100!==0||Number(m[1])%400===0));
    const maxDay=m&&[31,leap?29:28,31,30,31,30,31,31,30,31,30,31][Number(m[2])-1];
    if(!m||!Number.isFinite(t)||!maxDay||Number(m[3])<1||Number(m[3])>maxDay||Number(m[4])>23||Number(m[5])>59||Number(m[6])>59||!['PASS','FAIL'].includes(r.outcome)||!['attempt_id','line','variant','unit_id'].every(f=>r[f])){issues.invalid_row++;continue;}
    if(seen.has(r.attempt_id)){issues.duplicate_attempt_id++;continue;}
    seen.add(r.attempt_id);r.time=t; if(r.outcome==='FAIL'&&!r.fault)r.fault='UNCLASSIFIED';records.push(r);
  }
  return {records,issues};
}
export function shiftKey(t,start=7){
  if(!Number.isInteger(start)||start<0||start>23)throw Error('Day start must be 00-23 UTC.');
  const anchor=new Date(t);anchor.setUTCHours(start,0,0,0);
  if(t<+anchor)anchor.setUTCDate(anchor.getUTCDate()-1);
  return anchor.toISOString().slice(0,10)+(t>=+anchor+43200000?' / night':' / day');
}
export function filterRecords(records,filters={}){
  const from=filters.from?Date.parse(filters.from+'T00:00:00Z'):-Infinity,to=filters.to?Date.parse(filters.to+'T00:00:00Z')+86400000:Infinity;
  return records.filter(r=>(!filters.line||r.line===filters.line)&&(!filters.variant||r.variant===filters.variant)&&r.time>=from&&r.time<to);
}
export function summarize(records,issues={},dayStart=7,filters={}){
  const rows=filterRecords(records,filters);
  const groups={by_hour:new Map(),by_shift:new Map(),by_line:new Map(),by_variant:new Map()},faults=new Map(),units=new Map();let passed=0,failed=0;
  for(const r of rows){
    for(const [g,k] of [['by_hour',new Date(r.time).toISOString().slice(0,13).replace('T',' ')+':00 UTC'],['by_shift',shiftKey(r.time,dayStart)],['by_line',r.line],['by_variant',r.variant]]){
      const c=groups[g].get(k)||{PASS:0,FAIL:0};c[r.outcome]++;groups[g].set(k,c);
    }
    if(r.outcome==='PASS')passed++;else{failed++;faults.set(r.fault,(faults.get(r.fault)||0)+1);}
    if(!units.has(r.unit_id))units.set(r.unit_id,[]);units.get(r.unit_id).push(r);
  }
  const cmp=(a,b)=>a<b?-1:a>b?1:0;
  let first=0,last=0,retested=0,running=0;
  for(const u of units.values()){u.sort((a,b)=>a.time-b.time||cmp(a.attempt_id,b.attempt_id));first+=Number(u[0].outcome==='PASS');last+=Number(u.at(-1).outcome==='PASS');retested+=Number(u.length>1);}
  const pct=(n,d)=>d?Math.round(n/d*10000)/100:null;
  const pareto=[...faults].sort((a,b)=>b[1]-a[1]||cmp(a[0],b[0])).map(([fault,count])=>{running+=count;return {fault,count,cumulative_pct:Math.round(running/failed*1000)/10};});
  return {attempts:rows.length,unique_units:units.size,attempt_pass_pct:pct(passed,rows.length),first_pass_units:first,first_pass_pct:pct(first,units.size),latest_pass_units:last,latest_pass_pct:pct(last,units.size),retested_units:retested,passed,failed,...Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,Object.fromEntries([...v].sort((a,b)=>cmp(a[0],b[0])))])),pareto,data_quality:issues};
}
export function groupCSV(s){
  const safe=v=>{v=String(v);if(/^[\s]*[=+\-@]/.test(v)||/^[\t\r\n]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';};
  const rows=[['group_type','group','pass','fail','total','attempt_pass_pct']];
  for(const k of ['by_shift','by_line','by_variant','by_hour'])for(const [name,v] of Object.entries(s[k]))rows.push([k,name,v.PASS,v.FAIL,v.PASS+v.FAIL,((100*v.PASS)/(v.PASS+v.FAIL)).toFixed(2)]);
  return rows.map(r=>r.map(safe).join(',')).join('\r\n')+'\r\n';
}

