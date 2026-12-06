import {interpretDaily} from '../v2/interpretation-rules.mjs';
import {AREAS,MODIFIERS,THEME_INDEX,validateEntry,buildCatalog,coverage,selectVariants} from '../v2/content-catalog.mjs';
let count=0;
const check=(v,m)=>{if(!v)throw Error(m);count++};
const rejects=(fn,m)=>{let failed=false;try{fn()}catch{failed=true}check(failed,m)};
const sample={area:'money',themeId:'settlement',variants:[{id:'settlement-neutral-01',modifier:'neutral',headline:'받을 돈부터 살펴보세요.',interpretation:'이미 진행한 거래의 정산을 돌아보는 주제입니다.',situation:'청구서를 보냈다면 지급 날짜를 확인해 보세요.',advice:'미수금 목록을 날짜순으로 정리하세요.'}]};
const catalog=buildCatalog([sample]);
check(coverage(catalog).total===290,'coverage total');
check(coverage(catalog).covered===1,'sample coverage');
check(selectVariants(catalog,{id:'money',themeId:'settlement',modifier:'neutral'}).length===1,'exact select');
rejects(()=>selectVariants(catalog,{id:'money',themeId:'settlement',modifier:'mixed'}),'no silent fallback');
rejects(()=>buildCatalog([sample],{requireComplete:true}),'incomplete');
rejects(()=>buildCatalog([sample,sample]),'duplicate theme');
rejects(()=>validateEntry({...sample,area:'invalid'}),'invalid area');
rejects(()=>validateEntry({...sample,variants:[{...sample.variants[0],advice:''}]}),'blank');
rejects(()=>validateEntry({...sample,variants:[{...sample.variants[0],advice:'수익을 보장합니다.'}]}),'unsafe claim');
rejects(()=>validateEntry({...sample,variants:[sample.variants[0],{...sample.variants[0],id:'duplicate-copy'}]}),'duplicate copy');
const stems='갑을병정무기경신임계',branches='자축인묘진사오미신유술해';
for(let i=0;i<60;i++){
 const r=interpretDaily({natal:{day:'갑자',year:'갑자',month:'병인'},targetDay:stems[i%10]+branches[i%12],targetDate:'2026-12-06'});
 for(const s of r.sections){check(THEME_INDEX[s.id].includes(s.themeId),'rule theme exists');check(MODIFIERS.includes(s.modifier),'rule modifier exists');}
}
const synthetic=AREAS.flatMap(area=>THEME_INDEX[area].map(themeId=>({area,themeId,variants:MODIFIERS.map(modifier=>({id:modifier,modifier,headline:area+' '+themeId+' '+modifier,interpretation:'테스트 전용 해석',situation:'테스트 전용 상황',advice:'테스트 전용 조언'}))})));
check(coverage(buildCatalog(synthetic,{requireComplete:true})).covered===290,'full structural coverage');

console.log('Passed '+count+' assertions');
