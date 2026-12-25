import {FIELDS} from './analytics.mjs';
// These are fictional, deterministic benchmarks, not production results or employer data.
const csHeader=FIELDS.join(',')+'\n';
function csData(kind){
 let lines=[],id=0;
 const days=kind==='drift'?10:kind==='rework'?6:8,n=kind==='drift'?100:kind==='rework'?60:80; 
 for(let day=1;day<=days;day++)for(let i=0;i<n;i++){
  const stamp=new Date(Date.UTC(2026,0,day,8,0,i*20)).toISOString(),u='SYN-'+kind+'-'+day+'-'+i,line=kind==='rework'?(i<30?'DEMO-A':'DEMO-B'):'DEMO-1',variant=kind==='rework'?(i<30?'PACK-X':'PACK-Y'):'GENERIC';
  const fail=kind==='drift'?i<(day===7?18:day===8?15:5):kind==='rework'?i%30<(i<30?3:6):i<8;
  const fault=kind==='drift'?'ALIGNMENT':kind==='rework'?'ELECTRICAL_TEST':'MEASUREMENT';
  lines.push(['T'+(++id),stamp,line,variant,u,fail?'FAIL':'PASS',fail?fault:''].join(','));
  if(fail&&kind==='rework'&&i%30<2)lines.push(['T'+(++id),new Date(Date.parse(stamp)+600000).toISOString(),line,variant,u,'PASS',''].join(','));
 }
 return csHeader+lines.join('\n')+'\n';
}
export const CASES=[
 {id:'drift',title:'Assembly quality drift',problem:'A fictional assembly cell develops a sudden increase in defects after a stable week.',method:'Load 10 UTC days of 100 units each. Use first-pass failure, daily periods and the first five days as a fixed 5% baseline.',result:'Day 7 has 18% first-pass failure; day 8 has 15%. Both exceed the approximate upper 3-sigma limit of 11.54%. Investigate; no causal claim.',csv:csData('drift')},
 {id:'rework',title:'Battery test retest visibility',problem:'A fictional pack-test process has retests that make attempt and latest-pass metrics differ from first-pass yield.',method:'Filter DEMO-A versus DEMO-B, compare the two scopes and trace a failed unit. Compare first-pass and latest-pass yield without treating attempts as unique production.',result:'DEMO-A first-pass yield is 90%; DEMO-B is 80%. Successful retests improve latest-pass yield but do not erase initial failures. These are simulated measurements.',csv:csData('rework')},
 {id:'capacity',title:'Equipment availability and measurement review',problem:'A fictional test cell has downtime and a measurement excursion; quality alone cannot explain equipment effectiveness.',method:'Load eight UTC days of fictional test attempts, then independently supplied OEE inputs, loss reasons and cycle-time measurements. Check I-MR and report OEE separately from test counts.',result:'Example OEE 77.08% (480 planned min, 60 downtime, 30 s ideal, 760 total, 740 good). A synthetic measurement excursion prompts investigation, not an acceptance decision.',csv:csData('capacity'),measurement:true}
];
