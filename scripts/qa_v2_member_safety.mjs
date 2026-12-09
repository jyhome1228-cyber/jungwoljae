import {loginDestination,validateReading} from '../v2/member-safety.mjs';
let count=0;const check=(v,m)=>{if(!v)throw Error(m);count++};
const id='reading-test-123456789';
const base={title:'검수 기록',summary:'요약',reportText:'본문',reportVersion:'2.0.27',schemaVersion:2};
for(const type of ['fortune','tomorrow','guide','saju','compatibility','work-money','annual']){
 const input={...base,type,name:'개인정보',birthDate:'2000-01-01',uid:'private',...(type==='fortune'||type==='tomorrow'?{mode:type==='fortune'?'today':'tomorrow',targetDate:'2026-12-07'}:{})};
 const clean=validateReading(input,id);check(clean.type===type,'type');check(!('name' in clean)&&!('birthDate' in clean)&&!('uid' in clean),'privacy');
}
for(const path of ['mypage.html','archive.html','fortune-result.html','guide-result.html','saju-result.html','compatibility-report.html','work-money-result.html','annual-result.html','ohaeng-result.html','relationship-result.html','admin.html']){check(loginDestination(path)==='./'+path,'local path');check(loginDestination('./'+path)==='./'+path,'relative path');}
for(const path of ['https://example.com','//example.com','javascript:alert(1)','../annual-result.html','./annual-result.html?x=1','/annual-result.html',''])check(loginDestination(path)==='./mypage.html','reject destination');
for(const [r,key] of [[{...base,type:'unknown'},id],[{...base,type:'guide',reportText:''},id],[{...base,type:'guide',reportText:'x'.repeat(30001)},id],[{...base,type:'guide'},'short'],[{...base,type:'fortune',mode:'tomorrow',targetDate:'2026-12-07'},id],[{...base,type:'guide',schemaVersion:1},id]]){let failed=false;try{validateReading(r,key)}catch{failed=true}check(failed,'reject record');}

console.log('Passed '+count+' assertions');
