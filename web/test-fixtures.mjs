import {deflateRawSync} from 'node:zlib';
import {xlsxCRC} from './xlsx.mjs';
export function fixtureZip(parts,deflate=true){
 const data=[],directory=[];let offset=0;
 for(const [name,text] of Object.entries(parts)){const path=Buffer.from(name),raw=Buffer.from(text),packed=deflate?deflateRawSync(raw):raw,crc=xlsxCRC(raw),local=Buffer.alloc(30),central=Buffer.alloc(46);
 local.writeUInt32LE(0x04034b50);local.writeUInt16LE(20,4);local.writeUInt16LE(deflate?8:0,8);local.writeUInt32LE(crc,14);local.writeUInt32LE(packed.length,18);local.writeUInt32LE(raw.length,22);local.writeUInt16LE(path.length,26);
 central.writeUInt32LE(0x02014b50);central.writeUInt16LE(20,4);central.writeUInt16LE(20,6);central.writeUInt16LE(deflate?8:0,10);central.writeUInt32LE(crc,16);central.writeUInt32LE(packed.length,20);central.writeUInt32LE(raw.length,24);central.writeUInt16LE(path.length,28);central.writeUInt32LE(offset,42);
 data.push(local,path,packed);directory.push(central,path);offset+=local.length+path.length+packed.length;
 }
 const cd=Buffer.concat(directory),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(Object.keys(parts).length,8);end.writeUInt16LE(Object.keys(parts).length,10);end.writeUInt32LE(cd.length,12);end.writeUInt32LE(offset,16);return Buffer.concat([...data,cd,end]);
}
const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main',rels='http://schemas.openxmlformats.org/package/2006/relationships',r='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const inline=(ref,text)=>'<c r="'+ref+'" t="inlineStr"><is><t>'+esc(text)+'</t></is></c>';
const h=['attempt_id','timestamp','line','variant','unit_id','outcome','fault'];
export function workbookParts(date1904=false){
 const header='<row r="1">'+h.map((t,i)=>inline(String.fromCharCode(65+i)+'1',t)).join('')+'</row>';
 const stamp=date1904?44561.5:46023.5;
 const sheet1='<worksheet xmlns="'+ns+'"><sheetData>'+header+'<row r="2">'+inline('A2','X1')+'<c r="B2"><v>'+stamp+'</v></c>'+inline('C2','DEMO')+inline('D2','PACK')+inline('E2','0001')+'<c r="F2" t="s"><v>0</v></c>'+inline('G2','')+'</row><row r="3">'+inline('A3','X2')+inline('B3','2026-01-01T12:01:00Z')+inline('C3','DEMO')+inline('D3','PACK')+inline('E3','0002')+'<c r="F3" t="str"><f>"FAIL"</f><v>FAIL</v></c>'+inline('G3','Fault & comma, A')+'</row></sheetData></worksheet>';
 const sheet2='<worksheet xmlns="'+ns+'"><sheetData>'+header+'<row r="2">'+h.map((_,i)=>inline(String.fromCharCode(65+i)+'2',['X3','2026-01-02T12:00:00Z','DEMO-B','PACK','0003','PASS',''][i])).join('')+'</row></sheetData></worksheet>';
 return {'[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/></Types>',
 '_rels/.rels':'<Relationships xmlns="'+rels+'"><Relationship Id="rId1" Type="'+r+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
 'xl/workbook.xml':'<workbook xmlns="'+ns+'" xmlns:r="'+r+'"><workbookPr date1904="'+(date1904?'1':'0')+'"/><sheets><sheet name="Test results" sheetId="1" r:id="rId1"/><sheet name="Second example" sheetId="2" r:id="rId2"/></sheets></workbook>',
 'xl/_rels/workbook.xml.rels':'<Relationships xmlns="'+rels+'"><Relationship Id="rId1" Type="'+r+'/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="'+r+'/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="'+r+'/sharedStrings" Target="sharedStrings.xml"/></Relationships>',
 'xl/sharedStrings.xml':'<sst xmlns="'+ns+'"><si><r><t>PA</t></r><r><t>SS</t></r></si></sst>',
 'xl/worksheets/sheet1.xml':sheet1,'xl/worksheets/sheet2.xml':sheet2};
}
