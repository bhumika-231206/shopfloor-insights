import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('web/index.html'),css=read('web/styles.css');
const analytics=read('web/analytics.mjs').replace(/^export /gm,'');
const app=read('web/app.mjs').replace(/^import .*;\r?\n/m,'').replace("/* SAMPLE_CSV */ ''",JSON.stringify(read('examples/demo.csv')).replace(/</g,'\\u003c'));
const out=html.replace('/* CSS */',()=>css).replace('/* SCRIPT */',()=>analytics+'\n'+app);
mkdirSync(new URL('../dist/',import.meta.url),{recursive:true});
writeFileSync(new URL('../dist/shopfloor-insights.html',import.meta.url),out);
console.log('Built self-contained dist/shopfloor-insights.html');