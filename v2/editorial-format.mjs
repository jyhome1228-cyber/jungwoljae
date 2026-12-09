// Editorial formatting only: preserve authored meanings and evidence, never invent content.
export const EDITORIAL_VERSION='3.08.1';
export function cleanParagraph(value){
 return String(value??'').normalize('NFC').replace(/\s+/gu,' ').replace(/\s+([,.!?。！？])/gu,'$1').trim();
}
export function groupDailyParagraphs({narrative,interpretation,concrete,situation,advice}){
 return [[narrative,interpretation],[concrete,situation],[advice]].map(parts=>parts.map(cleanParagraph).filter(Boolean).join(' ')).filter(Boolean);
}
export function sectionText(title,paragraphs){
 return [cleanParagraph(title),...paragraphs.map(cleanParagraph).filter(Boolean)].filter(Boolean).join('\n\n');
}
export function auditParagraphs(paragraphs){
 const warnings=[];
 for(const p of paragraphs){
  if(typeof p!=='string'||!p.trim()){warnings.push('empty-paragraph');continue;}
  if(/[\r\n]/.test(p))warnings.push('forced-linebreak');
  if(p!==cleanParagraph(p))warnings.push('spacing');
  if(p.length>420)warnings.push('long-paragraph');
 }
 return [...new Set(warnings)];
}
