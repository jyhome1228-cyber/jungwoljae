import {auditParagraphs} from './editorial-format.mjs';
// Shared editorial gate; structural validity is not evidence of predictive accuracy.
export const TARGETS=Object.freeze({daily:[1800,2800],tomorrow:[2000,3000],natal:[5000,8000],compatibility:[3000,5000],workMoney:[2500,4000],annual:[6000,10000],guide:[1000,2000]});
const risky=/반드시\s*(?:성공|합격|이별|실패|당첨)|(?:수익|당첨|완치)(?:을|를|이)?\s*보장|(?:암|심장병|뇌졸중|질환)이?\s*(?:생기|발생)|건강에는 큰 문제|몸에 큰 탈은 없/;
export function auditService(kind,report){
 if(!Object.hasOwn(TARGETS,kind))throw new RangeError('unknown service');
 const root=kind==='tomorrow'?report.core:report;
 const evidence=Array.isArray(root?.evidence)?root.evidence:[];
 const ids=new Set(evidence.map(e=>e.id));
 const errors=[],warnings=[];
 if(ids.size!==evidence.length||!ids.size||ids.has(undefined))errors.push('invalid-evidence');
 if(!root?.notice||!Array.isArray(root?.limitations))errors.push('missing-notice');
 let sections=root?.sections||[];
 if(kind==='annual')sections=[root.annual,...root.monthly].map(p=>({id:p.id,paragraphs:[...p.overview,...(p.workParagraphs||[p.work]),...(p.moneyParagraphs||[p.money]),...(p.relationshipParagraphs||[p.relationship]),...(p.planning?[p.planning]:[])],evidenceIds:p.evidenceIds}));
 if(kind==='tomorrow'){const p=report.preparation;sections=[...sections,{id:'preparation',paragraphs:p.paragraphs,evidenceIds:p.evidenceIds}];}
 if(!sections.length)errors.push('missing-sections');
 const paragraphWarnings=new Set();
 const sectionIds=new Set(),seen=new Set();let chars=0,duplicates=0,commands=0,sentenceCount=0;
 for(const s of sections){
  if(!s.id||sectionIds.has(s.id))errors.push('duplicate-section');sectionIds.add(s.id);
  if(!Array.isArray(s.evidenceIds)||!s.evidenceIds.length||s.evidenceIds.some(id=>!ids.has(id)))errors.push('missing-evidence:'+s.id);
  if(!Array.isArray(s.paragraphs)||!s.paragraphs.length||s.paragraphs.some(p=>typeof p!=='string'||!p.trim()))errors.push('empty-content:'+s.id);
  for(const code of auditParagraphs(s.paragraphs||[]))paragraphWarnings.add(code);
  const body=(s.paragraphs||[]).join('\n\n');chars+=body.length;
  if(risky.test(body+' '+(s.title||s.headline||'')))errors.push('risky-claim:'+s.id);
  for(const line of body.match(/[^.!?。！？]+[.!?。！？]?/g)||[]){
   const k=line.normalize('NFC').replace(/[^\p{L}\p{N}]/gu,'');if(!k)continue;
   if(seen.has(k))duplicates++;seen.add(k);sentenceCount++;
   if(/(?:세요|십시오|마세요)[.!?]?$/.test(line.trim()))commands++;
  }
 }
 warnings.push(...paragraphWarnings);
 const [min,max]=TARGETS[kind];
 if(chars<min||chars>max)warnings.push('length-outside-target');
 if(duplicates)warnings.push('repeated-sentences');
 if(sentenceCount&&commands/sentenceCount>.35)warnings.push('advice-heavy');
 if(kind==='annual'&&root.monthly.length!==12)warnings.push('missing-monthly-periods');
 if(kind==='natal'&&root.calculationStatus==='partial')warnings.push('partial-natal');
 return {kind,valid:errors.length===0,editorialReady:errors.length===0&&warnings.length===0,errors,warnings,metrics:{chars,duplicates,commandRatio:sentenceCount?commands/sentenceCount:0}};
}
