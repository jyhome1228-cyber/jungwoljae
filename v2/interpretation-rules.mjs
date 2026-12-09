import {validPillar,tenGod,branchRelations,solarDateParts} from './calculation-rules.mjs';
// Editorial interpretation of traditional symbols, not a prediction model.
export const RULE_VERSION='2.0.5';
const themes={
 비견:['independence','budget-boundary','ownership','initiative','self-paced','personal-rhythm'],
 겁재:['competition','shared-cost','role-boundary','comparison','peer-learning','social-load'],
 식신:['production','practical-value','craft','small-care','practice','routine'],
 상관:['expression','purchase-purpose','proposal','direct-dialogue','explanation','pause'],
 편재:['opportunity','negotiation','external-contact','new-contact','exploration','schedule-space'],
 정재:['consistency','settlement','delivery','reliability','steady-study','routine'],
 편관:['pressure','commitment-limit','deadline','emotional-boundary','prioritization','rest'],
 정관:['responsibility','contract-terms','accountability','promise','assessment','routine'],
 편인:['exploration','information-check','research','clarification','alternative-method','quiet-time'],
 정인:['preparation','learning-cost','review','listening','foundation','recovery-time']
};
const areas=['overall','money','work','love','study','life'];
const tension=new Set(['충','형','자형','해','파']);
const connection=new Set(['육합','반합']);
function modifier(relations){
 const a=relations.some(x=>connection.has(x)),b=relations.some(x=>tension.has(x));
 return a&&b?'mixed':b?'friction':a?'connection':relations.includes('동일')?'familiar':'neutral';
}
export function interpretDaily({natal,targetDay,targetDate,timeKnown=false}){
 solarDateParts(targetDate);
 if(!validPillar(natal?.day)||!validPillar(targetDay))throw new RangeError('invalid day pillar');
 const full=validPillar(natal.year)&&validPillar(natal.month);
 const hourKnown=timeKnown&&validPillar(natal.hour);
 const god=tenGod(natal.day[0],targetDay[0]);
 const evidence=[{id:'day.tenGod',kind:'tenGod',value:god}];
 const rels={};
 for(const key of ['day','month','year','hour']){
  if(key==='hour'&&!hourKnown)continue;
  if(key!=='day'&&!full)continue;
  if(!validPillar(natal[key]))continue;
  const value=branchRelations(natal[key][1],targetDay[1]);
  rels[key]=value;
  evidence.push({id:key+'.relations',kind:'branchRelations',value});
 }
 const limitations=[];
 if(!full)limitations.push('연주·월주 미반영: 일주 중심의 제한적 해석');
 if(!hourKnown)limitations.push('시주 미반영');
 const sections=areas.map((id,i)=>{
  const scope=id==='work'||id==='study'?'month':id==='love'?'day':null;
  const relevant=scope?[scope]:id==='overall'?['day','month','year']:id==='life'?['day',...(hourKnown?['hour']:[])]:['day','month'];
  const keys=relevant.filter(k=>Object.hasOwn(rels,k));
  const relations=[...new Set(keys.flatMap(k=>rels[k]))];
  return {id,themeId:themes[god][i],modifier:modifier(relations),evidenceIds:['day.tenGod',...keys.map(k=>k+'.relations')],relations};
 });
 return {ruleVersion:RULE_VERSION,targetDate,calculationStatus:full?'full':'partial',limitations,evidence,sections};
}
