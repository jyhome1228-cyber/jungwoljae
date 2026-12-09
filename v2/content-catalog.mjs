// Content is editorial guidance, not empirical prediction.
export const CONTENT_VERSION='2.0.6';
export const AREAS=Object.freeze(['overall','money','work','love','study','life']);
export const MODIFIERS=Object.freeze(['neutral','connection','friction','mixed','familiar']);
export const THEME_INDEX=Object.freeze({
 overall:Object.freeze('independence competition production expression opportunity consistency pressure responsibility exploration preparation'.split(' ')),
 money:Object.freeze('budget-boundary shared-cost practical-value purchase-purpose negotiation settlement commitment-limit contract-terms information-check learning-cost'.split(' ')),
 work:Object.freeze('ownership role-boundary craft proposal external-contact delivery deadline accountability research review'.split(' ')),
 love:Object.freeze('initiative comparison small-care direct-dialogue new-contact reliability emotional-boundary promise clarification listening'.split(' ')),
 study:Object.freeze('self-paced peer-learning practice explanation exploration steady-study prioritization assessment alternative-method foundation'.split(' ')),
 life:Object.freeze('personal-rhythm social-load routine pause schedule-space rest quiet-time recovery-time'.split(' '))
});
const fail=m=>{throw new TypeError(m)};
const clean=s=>typeof s==='string'?s.trim():'';
const norm=s=>clean(s).normalize('NFC').replace(/[^\p{L}\p{N}]/gu,'');
const banned=/반드시 (?:성공|합격|이별|실패)|(?:질환|암|심장병|뇌졸중)이? (?:생기|발생)|(?:수익|당첨|완치)(?:을|를|이)? 보장|건강에는 큰 문제|몸에 큰 탈은 없/;
const required=['headline','interpretation','situation','advice'];
export const contentKey=(area,theme)=>area+'/'+theme;
export function validateEntry(entry){
 if(!entry||typeof entry!=='object')fail('missing entry');
 const {area,themeId,variants}=entry;
 if(!AREAS.includes(area)||!THEME_INDEX[area].includes(themeId))fail('unknown area/theme');
 if(!Array.isArray(variants)||variants.length===0)fail('missing variants');
 const ids=new Set(),copies=new Set();
 for(const v of variants){
  if(!v||typeof v.id!=='string'||!v.id.trim()||ids.has(v.id))fail('invalid/duplicate variant ID');
  ids.add(v.id);
  if(!MODIFIERS.includes(v.modifier))fail('unknown modifier');
  for(const key of required){
   if(!clean(v[key])||clean(v[key]).length>(key==='headline'?65:300))fail('invalid '+key);
   if(banned.test(v[key]))fail('unsafe claim');
  }
  const copy=norm(required.map(k=>v[k]).join(' '));
  if(copies.has(copy))fail('duplicate variant text');
  copies.add(copy);
 }
 return true;
}
export function buildCatalog(entries,{requireComplete=false}={}){
 if(!Array.isArray(entries))fail('catalog must be an array');
 const catalog=new Map(),copies=new Set();
 for(const entry of entries){
  validateEntry(entry);
  const key=contentKey(entry.area,entry.themeId);
  if(catalog.has(key))fail('duplicate theme '+key);
  for(const v of entry.variants){
   const signature=norm(required.map(k=>v[k]).join(' '));
   if(copies.has(signature))fail('duplicate text across themes');
   copies.add(signature);
  }
  catalog.set(key,entry);
 }
 if(requireComplete){
  const missing=coverage(catalog).missing;
  if(missing.length)fail('missing variants: '+missing.join(', '));
 }
 return catalog;
}
export function coverage(catalog){
 const missing=[];let covered=0,total=0;
 for(const area of AREAS)for(const theme of THEME_INDEX[area])for(const modifier of MODIFIERS){
  total++;
  const key=contentKey(area,theme);
  if(catalog.get(key)?.variants.some(v=>v.modifier===modifier))covered++;
  else missing.push(key+'/'+modifier);
 }
 return {covered,total,missing};
}
export function selectVariants(catalog,section){
 if(!MODIFIERS.includes(section.modifier))fail('unknown section modifier');
 const entry=catalog.get(contentKey(section.id,section.themeId));
 if(!entry)fail('missing theme');
 const variants=entry.variants.filter(v=>v.modifier===section.modifier);
 if(!variants.length)fail('missing exact modifier');
 return variants;
}
