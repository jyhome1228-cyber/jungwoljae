import {AREAS,THEME_INDEX,MODIFIERS} from './content-catalog.mjs';
export const QUALITY_VERSION='2.0.9';
const normalize=s=>String(s??'').normalize('NFC').replace(/\s+/g,' ').trim();
const compact=s=>normalize(s).replace(/[^\p{L}\p{N}]/gu,'');
const split=s=>normalize(s).match(/[^.!?。！？]+[.!?。！？]?/g)?.map(normalize).filter(Boolean)||[];
const grams=s=>{const t=compact(s);return new Set(Array.from({length:Math.max(0,t.length-2)},(_,i)=>t.slice(i,i+3)))};
function similarity(a,b){const x=grams(a),y=grams(b);if(!x.size||!y.size)return 0;let n=0;for(const t of x)if(y.has(t))n++;return n/(x.size+y.size-n)}
const risky=/반드시\s*(?:성공|합격|이별|실패|당첨)|(?:수익|당첨|완치)(?:을|를|이)?\s*보장|(?:암|심장병|뇌졸중|질환)이?\s*(?:생기|발생)|건강에는 큰 문제|몸에 큰 탈은 없|회복력이 (?:좋|높|강)|투자하면 (?:돈|수익)/;
const vague=/균형이 중요|긍정적인 마음|자신을 믿|기회가 찾아올 수|좋은 에너지|해석입니다|주제입니다|초점을 둡니다|무게를 둡니다/g;
export function auditReport(report,{minChars=1800,maxChars=2800,similarityThreshold=.55}={}){
 const errors=[],warnings=[];
 const issue=(list,code,detail)=>list.push({code,detail});
 const sections=Array.isArray(report?.sections)?report.sections:[];
 const evidence=Array.isArray(report?.evidence)?report.evidence:[];
 const ids=new Set(evidence.map(e=>e?.id));
 if(ids.size!==evidence.length||ids.has(undefined))issue(errors,'evidence-invalid','duplicate or absent evidence ID');
 if(!['full','partial'].includes(report?.calculationStatus))issue(errors,'status-invalid','calculation status');
 if(report?.calculationStatus==='partial'&&(!report.limitations?.length||evidence.some(e=>!e.id?.startsWith('day.'))))issue(errors,'partial-evidence','partial calculation requires limits and day-only evidence');
 if(!normalize(report?.notice))issue(errors,'notice-missing','interpretive disclaimer');
 const seenAreas=new Set(),all=[],lengths={};
 for(const s of sections){
  if(!s||!AREAS.includes(s.id)||seenAreas.has(s.id)){issue(errors,'section-invalid',s?.id);continue}
  seenAreas.add(s.id);
  if(!THEME_INDEX[s.id].includes(s.themeId)||!MODIFIERS.includes(s.modifier))issue(errors,'theme-invalid',s.id);
  if(!Array.isArray(s.evidenceIds)||!s.evidenceIds.includes('day.tenGod')||s.evidenceIds.some(id=>!ids.has(id)))issue(errors,'evidence-missing',s.id);
  if(!normalize(s.headline)||!Array.isArray(s.paragraphs)||s.paragraphs.length<2||s.paragraphs.some(p=>!normalize(p)))issue(errors,'content-missing',s.id);
  const body=Array.isArray(s.paragraphs)?s.paragraphs.join('\n\n'):'';
  if(body!==s.body)issue(errors,'body-mismatch',s.id);
  lengths[s.id]=body.length;
  if(risky.test(s.headline+' '+body))issue(errors,'risky-claim',s.id);
  if(/[…]|\.{3}|<[^>]+>/.test(body))issue(errors,'unfinished-text',s.id);
  const generic=(body.match(vague)||[]).length;
  if(generic)issue(warnings,'generic-phrase',s.id+': '+generic);
  for(const line of split(body))all.push({area:s.id,line});
 }
 for(const id of AREAS)if(!seenAreas.has(id))issue(errors,'section-missing',id);
 const seen=new Set();
 for(let i=0;i<all.length;i++){
  const a=all[i],k=compact(a.line);
  if(seen.has(k))issue(errors,'exact-repeat',a.area);
  seen.add(k);
  for(let j=0;j<i;j++){
   const b=all[j];if(compact(b.line)===k)continue;
   const score=similarity(a.line,b.line);
   if(score>=similarityThreshold)issue(warnings,'near-repeat',a.area+'/'+b.area+': '+score.toFixed(2));
  }
 }
 const chars=Object.values(lengths).reduce((a,b)=>a+b,0);
 if(chars<minChars||chars>maxChars)issue(warnings,'length-outside-target',String(chars));
 const commandEndings=all.filter(x=>/(?:세요|십시오|마세요|해 보세요|해보세요)[.!?]?$/.test(x.line)).length;
 const commandRatio=all.length?commandEndings/all.length:0;
 if(commandRatio>.65)issue(warnings,'advice-heavy',commandRatio.toFixed(2));
 return {version:QUALITY_VERSION,valid:errors.length===0,editorialReady:errors.length===0&&warnings.length===0,errors,warnings,metrics:{chars,sectionLengths:lengths,sentences:all.length,commandRatio}};
}
