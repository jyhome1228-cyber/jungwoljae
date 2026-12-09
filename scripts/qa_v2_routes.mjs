import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const roots=['index.html','fortune.html','tomorrow.html','fortune-result.html','guide.html','guide-result.html','saju.html','saju-result.html','compatibility.html','compatibility-report.html','work-money.html','work-money-result.html','annual.html','annual-result.html','admin.html','login.html','archive.html','mypage.html'];
const queue=[...roots],seen=new Set(),errors=[];
while(queue.length){
 const file=queue.shift();if(seen.has(file))continue;seen.add(file);
 if(!fs.existsSync(file)){errors.push('missing: '+file);continue;}
 const source=fs.readFileSync(file,'utf8');
 if(file.endsWith('.mjs')||file.endsWith('.js')){
  const r=spawnSync(process.execPath,['--input-type=module','--check'],{input:source,encoding:'utf8'});
  if(r.status!==0)errors.push('syntax: '+file+' '+r.stderr);
 }
 const refs=file.endsWith('.html')?[...source.matchAll(/(?:href|src)=["'](\.\/[^"'?#]+)[^"']*["']|import\(['"](\.\/[^'"]+)['"]\)/g)].map(m=>m[1]||m[2]):/\.m?js$/.test(file)?[...source.matchAll(/(?:from\s*|import\()['"](\.{1,2}\/[^"'?#]+)[^"']*['"]/g)].map(m=>m[1]):[];
 for(const ref of refs){const target=path.normalize(path.join(path.dirname(file),ref.split(/[?#]/)[0]));if(!fs.existsSync(target))errors.push(file+' -> '+target);else if(/\.(?:m?js|css)$/.test(target))queue.push(target);}
}
console.log(JSON.stringify({checked:[...seen],errors},null,2));if(errors.length)process.exitCode=1;
