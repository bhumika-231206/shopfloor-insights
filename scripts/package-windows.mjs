import {copyFileSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url),read=p=>new URL(p,root),out='dist/windows/';
mkdirSync(read(out+'examples/'),{recursive:true});
const files=[['dist/shopfloor-insights.html','shopfloor-insights.html'],['LICENSE','LICENSE'],['docs/QUICKSTART.md','QUICKSTART.md'],['docs/CASE_STUDIES.md','CASE_STUDIES.md'],['docs/ADVANCED_ANALYTICS.md','ADVANCED_ANALYTICS.md'],...['Launch','Install','Uninstall'].map(n=>['windows/'+n+'.cmd',n+'.cmd']),...['demo.csv','measurements.csv','downtime.csv','oee-input.json'].map(n=>['examples/'+n,'examples/'+n]),...['shopfloor-example.xlsx','case-drift.csv','case-rework.csv','case-capacity.csv'].map(n=>['dist/'+n,'examples/'+n])];
for(const [src,dst] of files){if(dst.endsWith('.cmd'))writeFileSync(read(out+dst),readFileSync(read(src),'utf8').replace(/\r?\n/g,'\r\n'));else copyFileSync(read(src),read(out+dst));}
const checksum=files.map(([,dst])=>createHash('sha256').update(readFileSync(read(out+dst))).digest('hex')+'  '+dst).join('\n')+'\n';
writeFileSync(read(out+'SHA256SUMS.txt'),checksum);console.log('Windows offline package staged: '+files.length+' files with SHA-256 checksums.');
