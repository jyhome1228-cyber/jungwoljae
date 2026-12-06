import {interpretDaily} from '../v2/interpretation-rules.mjs';
import {coverage,selectVariants} from '../v2/content-catalog.mjs';
import {dailyEntries,dailyCatalog} from '../v2/daily-content.mjs';
let count=0;const check=(v,m)=>{if(!v)throw Error(m);count++};
check(dailyEntries.length===58,'58 themes');
check(coverage(dailyCatalog).covered===290,'complete coverage');
for(const entry of dailyEntries){
 check(entry.variants.length===5,'five conditions');
 for(const variant of entry.variants){check(variant.headline.length>5&&variant.advice.length>10,'nonempty copy');if(variant.modifier!=='neutral')check(Boolean(variant.context),'conditional context');}
}
const stems='갑을병정무기경신임계',branches='자축인묘진사오미신유술해';
for(let i=0;i<60;i++){
 const r=interpretDaily({natal:{day:'갑자',year:'갑자',month:'병인'},targetDay:stems[i%10]+branches[i%12],targetDate:'2026-12-06'});
 for(const s of r.sections)check(selectVariants(dailyCatalog,s).length===1,'exact match');
}

console.log('Passed '+count+' assertions');
