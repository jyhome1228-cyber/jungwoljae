import {interpretDaily} from './interpretation-rules.mjs';
import {CONTENT_VERSION,selectVariants} from './content-catalog.mjs';
import {dailyCatalog} from './daily-content.mjs';
import {sceneFor} from './daily-scenes.mjs';
import {narrativeFor} from './daily-narratives.mjs';
export const REPORT_VERSION='2.0.29.1';
const labels={overall:'총운',money:'재물운',work:'직업운',love:'애정운',study:'학업운',life:'생활운'};
const normalize=s=>String(s||'').normalize('NFC').replace(/\s+/g,' ').trim();
const sentences=s=>normalize(s).match(/[^.!?。！？]+[.!?。！？]?/g)?.map(normalize).filter(Boolean)||[];
const key=s=>normalize(s).replace(/[^\p{L}\p{N}]/gu,'');
const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
// One target date produces the same report regardless of today/tomorrow entry point.
export function generateDailyReport(input,{catalog=dailyCatalog}={}){
 const reading=interpretDaily(input);
 const seen=new Set();
 const sections=reading.sections.map(section=>{
  const variants=[...selectVariants(catalog,section)].sort((a,b)=>a.id.localeCompare(b.id));
  const seed=[reading.ruleVersion,CONTENT_VERSION,reading.targetDate,section.id,section.themeId,section.modifier].join('|');
  const copy=variants[hash(seed)%variants.length];
  const unique=s=>sentences(s).filter(line=>{const id=key(line);if(!id||seen.has(id))return false;seen.add(id);return true}).join(' ');
  const headline=normalize(copy.headline);
  const interpretation=unique(copy.interpretation);
  const situation=unique(copy.situation);
  const advice=unique(copy.advice);
  if(!headline||!situation||!advice)throw new Error('incomplete section: '+section.id);
  // Editorial metadata is not a user-facing fortune sentence.
  const narrative=unique(narrativeFor(section.id,section.themeId));
  // Keep one concrete action per area; the structured full advice remains available.
  const actionable=sentences(advice);
  const selectedAdvice=section.modifier==='neutral'?actionable[0]:actionable[actionable.length-1];
  // Keep a single actionable sentence rather than stacking instructions.
  const scene=sceneFor(section.id,section.themeId);
  const concrete=unique(scene);
  // Preserve the opening and practical action; remove only a redundant secondary opening when a section is long.
  const opening=sentences(narrative);
  const detail=[concrete,selectedAdvice].filter(Boolean).join(' ');
  const concise=narrative.length+detail.length+2>195&&opening.length>1?opening[0]:narrative;
  const paragraphs=[concise,detail].filter(Boolean);
  return {...section,label:labels[section.id],variantId:copy.id,headline,interpretation,narrative,situation,advice,paragraphs,body:paragraphs.join('\n\n')};
 });
 const overall=sections.find(s=>s.id==='overall');
 return {schemaVersion:REPORT_VERSION,contentVersion:CONTENT_VERSION,ruleVersion:reading.ruleVersion,targetDate:reading.targetDate,calculationStatus:reading.calculationStatus,limitations:reading.limitations,evidence:reading.evidence,headline:overall.headline,sections,notice:'전통 명리의 상징을 바탕으로 한 참고용 해석이며 실제 결과를 예측하거나 보장하지 않습니다.'};
}
export function reportToText(report){
 return [report.targetDate+' 운세',...report.limitations,...report.sections.map(s=>[s.label,s.headline,...s.paragraphs].join('\n')),report.notice].join('\n\n');
}
