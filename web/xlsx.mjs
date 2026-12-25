import {FIELDS,parseCSV} from './analytics.mjs';
const XLSX_MAX_ENTRY=32*1024*1024,XLSX_MAX_TOTAL=64*1024*1024,XLSX_MAX_FILE=25*1024*1024;
const xDecoder=new TextDecoder('utf-8',{fatal:true});
const xCRCtable=Uint32Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
export function xlsxCRC(bytes){let c=0xffffffff;for(const b of bytes)c=xCRCtable[(c^b)&255]^(c>>>8);return(c^0xffffffff)>>>0;}
function xPath(path){if(!path||path.includes('\\')||path.startsWith('/')||path.split('/').some(s=>s==='..'||s==='.')||/[\x00-\x1f]/.test(path))throw Error('Unsafe workbook ZIP path.');return path;}
export function openXlsxZip(input){
 const b=input instanceof Uint8Array?input:new Uint8Array(input),d=new DataView(b.buffer,b.byteOffset,b.byteLength),u16=p=>d.getUint16(p,true),u32=p=>d.getUint32(p,true);
 if(b.length<22||b.length>XLSX_MAX_FILE)throw Error('Excel file must be a valid .xlsx ZIP under 25 MB.');
 let e=-1;for(let p=b.length-22;p>=Math.max(0,b.length-65557);p--){if(u32(p)===0x06054b50&&p+22+u16(p+20)===b.length){e=p;break;}}
 if(e<0||u16(e+4)||u16(e+6)||u16(e+8)!==u16(e+10))throw Error('Unsupported multipart or invalid XLSX archive.');
 const count=u16(e+10),start=u32(e+16),size=u32(e+12);if(!count||count>4096||start+size!==e)throw Error('Unsupported ZIP64 or directory size.');
 const entries=new Map();let p=start,expanded=0;
 for(let i=0;i<count;i++){
  if(p+46>e||u32(p)!==0x02014b50)throw Error('Invalid ZIP directory.');
  const flags=u16(p+8),method=u16(p+10),crc=u32(p+16),compressed=u32(p+20),length=u32(p+24),n=u16(p+28),extra=u16(p+30),comment=u16(p+32),offset=u32(p+42),next=p+46+n+extra+comment;
  if(next>e||flags&1||![0,8].includes(method)||length>XLSX_MAX_ENTRY||compressed>XLSX_MAX_FILE||offset+30>start||u16(p+34)!==0)throw Error('Encrypted, oversized or unsupported ZIP member.');
  const name=xPath(xDecoder.decode(b.subarray(p+46,p+46+n)));if(entries.has(name))throw Error('Duplicate workbook ZIP member.');
  expanded+=length;if(expanded>XLSX_MAX_TOTAL)throw Error('Workbook expands beyond 64 MB. Split into smaller workbooks.');
  entries.set(name,{flags,method,crc,compressed,length,offset});p=next;
 }
 if(p!==e)throw Error('Unexpected ZIP directory data.');
 async function read(name){
  const a=entries.get(name);if(!a)throw Error('Missing workbook part: '+name);
  const q=a.offset;if(u32(q)!==0x04034b50||u16(q+6)!==a.flags||u16(q+8)!==a.method)throw Error('Invalid workbook member header.');
  const n=u16(q+26),extra=u16(q+28),at=q+30+n+extra;if(at+a.compressed>start||xDecoder.decode(b.subarray(q+30,q+30+n))!==name)throw Error('Invalid workbook member bounds.');
  const raw=b.subarray(at,at+a.compressed);let out;
  if(a.method===0){out=raw;}else{
   if(typeof DecompressionStream!=='function')throw Error('This browser does not support local XLSX decompression. Use a modern browser or CSV.');
   let reader;try{reader=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();}catch{throw Error('This browser cannot decompress XLSX. Export CSV instead.');}
   const chunks=[];let bytes=0;try{for(;;){const r=await reader.read();if(r.done)break;bytes+=r.value.length;if(bytes>a.length||bytes>XLSX_MAX_ENTRY)throw Error('Workbook member exceeds declared size.');chunks.push(r.value);}}catch(err){await reader.cancel().catch(()=>{});throw err;}out=new Uint8Array(bytes);let pos=0;for(const c of chunks){out.set(c,pos);pos+=c.length;}
  }
  if(out.length!==a.length||xlsxCRC(out)!==a.crc)throw Error('Workbook ZIP checksum or length mismatch.');return xDecoder.decode(out);
 }
 return {has:name=>entries.has(name),read};
}
function xEntity(s){return s.replace(/&([^;\s]+);/g,(_,k)=>{if(k==='amp')return '&';if(k==='lt')return '<';if(k==='gt')return '>';if(k==='quot')return '"';if(k==='apos')return "'";let n;if(/^#x[0-9a-f]+$/i.test(k))n=parseInt(k.slice(2),16);else if(/^#\d+$/.test(k))n=Number(k.slice(1));else throw Error('Unsupported XML entity.');if(n===0||n>0x10ffff||n>=0xd800&&n<=0xdfff)throw Error('Invalid XML character.');return String.fromCodePoint(n);});}
const xLocal=n=>n.split(':').at(-1);
// A bounded, non-networked OOXML subset parser. No DTD, custom entities, or processing of external resources.
export function xlsxXML(xml){
 if(/<!\s*(?:DOCTYPE|ENTITY)/i.test(xml))throw Error('XML DTDs/entities are not accepted.');
 const root={name:'',attrs:Object.create(null),children:[],text:''},stack=[root];let pos=0,nn=0;
 const tokens=/<\!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[[\s\S]*?\]\]>|<\/?[\w:.-]+(?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*\s*\/?>|[^<]+/g;
 for(const m of xml.matchAll(tokens)){
  if(m.index!==pos)throw Error('Malformed OOXML.');pos+=m[0].length;const t=m[0],parent=stack.at(-1);
  if(t.startsWith('<?')||t.startsWith('<!--'))continue;
  if(t.startsWith('<![CDATA[')){parent.text+=t.slice(9,-3);continue;}
  if(!t.startsWith('<')){parent.text+=xEntity(t);continue;}
  if(t.startsWith('</')){if(stack.length<2||stack.at(-1).name!==t.slice(2,-1).trim())throw Error('Mismatched OOXML closing tag.');stack.pop();continue;}
  const name=t.match(/^<([\w:.-]+)/)[1],attrs=Object.create(null);
  for(const a of t.matchAll(/\s+([\w:.-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)){if(Object.hasOwn(attrs,a[1]))throw Error('Duplicate XML attribute.');attrs[a[1]]=xEntity(a[3]??a[4]);}
  if(++nn>1300000||stack.length>40)throw Error('Workbook XML limit exceeded.');
  const element={name,attrs,children:[],text:''};parent.children.push(element);if(!t.endsWith('/>'))stack.push(element);
 }
 if(pos!==xml.length||stack.length!==1||root.children.length!==1||root.text.trim())throw Error('Malformed OOXML document.');
 return root.children[0];
}
const xChild=(n,name)=>n?.children.find(v=>xLocal(v.name)===name);
const xChildren=(n,name)=>n?.children.filter(v=>xLocal(v.name)===name)||[];
const xText=n=>n?.text??'';
function xRich(n){return xChildren(n,'t').map(xText).join('')+xChildren(n,'r').map(r=>xText(xChild(r,'t'))).join('');}
function xCol(ref){const m=/^([A-Z]{1,3})([1-9]\d{0,6})$/.exec(ref);if(!m)throw Error('Invalid worksheet cell address.');let i=0;for(const c of m[1])i=i*26+c.charCodeAt(0)-64;return [i-1,+m[2]];}
function xTarget(target){if(typeof target!=='string'||target.includes(':')||target.includes('?')||target.includes('#'))throw Error('External workbook targets are not supported.');return xPath(target.startsWith('/')?target.slice(1):'xl/'+target);}
export async function readXlsx(input){
 const zip=openXlsxZip(input),book=xlsxXML(await zip.read('xl/workbook.xml')),rels=xlsxXML(await zip.read('xl/_rels/workbook.xml.rels'));
 if(xLocal(book.name)!=='workbook'||xLocal(rels.name)!=='Relationships')throw Error('Invalid XLSX workbook metadata.');
 const relMap=new Map();for(const r of xChildren(rels,'Relationship')){if(relMap.has(r.attrs.Id))throw Error('Duplicate workbook relationship.');relMap.set(r.attrs.Id,r.attrs);}
 const worksheets=xChildren(xChild(book,'sheets'),'sheet').map(n=>{const id=Object.entries(n.attrs).find(([k])=>k.endsWith(':id'))?.[1],r=relMap.get(id);if(!r||r.TargetMode==='External'||!r.Type?.endsWith('/worksheet'))return null;return {name:n.attrs.name||'Unnamed sheet',path:xTarget(r.Target)};}).filter(Boolean);
 if(!worksheets.length||worksheets.length>100)throw Error('Workbook must contain 1–100 supported worksheets.');
 const date1904=['1','true'].includes(xChild(book,'workbookPr')?.attrs.date1904);
 let shared=[];const ss=[...relMap.values()].find(r=>r.Type?.endsWith('/sharedStrings')&&r.TargetMode!=='External');if(ss){const strings=xlsxXML(await zip.read(xTarget(ss.Target)));shared=xChildren(strings,'si').map(xRich);if(shared.length>400000)throw Error('Too many shared strings.');}
 async function sheet(index){
  const info=worksheets[index];if(!info)throw Error('Choose a worksheet.');
  const doc=xlsxXML(await zip.read(info.path)),sr=xChildren(xChild(doc,'sheetData'),'row');if(xLocal(doc.name)!=='worksheet'||sr.length>50001)throw Error('Worksheet exceeds 50,000 data rows or is invalid.');
  let rows=[],width=0,formulaCount=0,cellCount=0,lastRow=0;
  for(const r of sr){const row=[],rowIndex=Number(r.attrs.r??lastRow+1);if(!Number.isInteger(rowIndex)||rowIndex<=lastRow||rowIndex>1048576)throw Error('Unordered worksheet row.');lastRow=rowIndex;
   for(const c of xChildren(r,'c')){if(++cellCount>400000)throw Error('Worksheet exceeds 400,000 cells.');const [col,rowRef]=xCol(c.attrs.r??'');if(col>=200||rowRef!==rowIndex||Object.hasOwn(row,col))throw Error('Worksheet exceeds 200 columns or has invalid cell addresses.');
    const type=c.attrs.t||'n',value=xText(xChild(c,'v'));let val=value;if(xChild(c,'f')){formulaCount++;if(!xChild(c,'v'))val='';}
    if(type==='s'){if(!/^\d+$/.test(value)||+value>=shared.length)throw Error('Invalid shared string reference.');val=shared[+value];}
    else if(type==='inlineStr')val=xRich(xChild(c,'is'));else if(type==='b')val=value==='1'?'TRUE':value==='0'?'FALSE':'';else if(type==='e')val='';else if(!['n','str','d'].includes(type))throw Error('Unsupported worksheet cell type.');
    if(val.length>32767)throw Error('Worksheet cell exceeds Excel text limit.');row[col]=val;
   }
   if(row.some(v=>v!==''&&v!==undefined)){width=Math.max(width,row.length);rows.push(row);}
  }
  if(rows.length<2||width<7)throw Error('Choose a sheet with a header row and at least seven source columns.');
  rows=rows.map(r=>Array.from({length:width},(_,i)=>r[i]??''));const header=rows.shift().map(v=>v.trim());
  if(header.some(v=>!v)||new Set(header).size!==header.length)throw Error('First nonempty row must have unique, nonblank column headers. Remove decorative rows and unlabeled columns.');
  return {header,rows,date1904,formulaCount,name:info.name};
 }
 return {sheets:worksheets.map(s=>s.name),sheet,date1904};
}
export function excelSerialUTC(value,date1904=false){
 if(!/^\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(String(value).trim()))return String(value);
 const n=Number(value);if(!Number.isFinite(n)||n<0||n>2958465||!date1904&&Math.floor(n)===60)throw Error('Invalid Excel date serial (including fictitious 1900-02-29).');
 const epoch=date1904?Date.UTC(1904,0,1):Date.UTC(1899,11,31),days=!date1904&&n>=61?n-1:n,t=epoch+Math.round(days*86400000);
 const d=new Date(t);if(!Number.isFinite(t)||d.getUTCFullYear()>9999)throw Error('Excel date is out of supported range.');
 return d.toISOString();
}
export function xlsxMappedCSV(parsed,mapping,serialUTC=false){
 const indices=FIELDS.map(f=>mapping[f]);if(indices.some(i=>!Number.isInteger(i)||i<0||i>=parsed.header.length)||new Set(indices).size!==FIELDS.length)throw Error('Choose seven distinct source columns.');
 const quote=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
 const csv=[FIELDS,...parsed.rows.map(row=>indices.map((i,k)=>k===1&&serialUTC?excelSerialUTC(row[i],parsed.date1904):row[i]))].map(row=>row.map(quote).join(',')).join('\n');
 const result=parseCSV(csv);if(!result.records.length)throw Error('No valid rows after mapping. Confirm ISO timestamp offsets or opt into UTC Excel serial conversion.');
 return {csv,valid:result.records.length,issues:result.issues};
}
