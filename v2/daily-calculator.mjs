import {validPillar,solarDateParts,seoulDate,dayPillarAtOffset} from './calculation-rules.mjs?v=270101';
import {normalizeProfile} from './profile-input.mjs?v=270101h';
// The calendar is a pinned local bundle. No profile or dependency request goes to a CDN.
// Browsers may cache a failed module fetch for the lifetime of a document. Use a fresh
// URL only when the user retries after a failure, reusing the preloaded module otherwise.
let failedLoads=0;
function localCalendar(){
 return failedLoads
  ? import(`./vendor/manseryeok-2.0.0.mjs?retry=${failedLoads}`)
  : import('./vendor/manseryeok-2.0.0.mjs');
}
function validatedCalculator(m){
 if(typeof m.calculateFourPillars!=='function'||typeof m.lunarToSolar!=='function'||typeof m.solarToLunar!=='function')throw Error('invalid calculator');
 const calculate=info=>m.calculateFourPillars(info);
 calculate.lunarToSolar=m.lunarToSolar;
 calculate.solarToLunar=m.solarToLunar;
 return calculate;
}
export async function loadCalculator(timeoutMs=8000,providers){
 let timer;
 try{
  const loading=providers
   ? Promise.any(providers.map(load=>Promise.resolve().then(load).then(validatedCalculator)))
   : localCalendar().then(validatedCalculator);
  return await Promise.race([
   loading,
   new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('calculator-timeout')),timeoutMs);})
  ]);
 }catch(error){
  if(!providers)failedLoads++;
  throw error;
 }finally{clearTimeout(timer);}
}
const pillarString=v=>typeof v==='string'?v:(v?.korean||v?.name||'');
const parsePillars=(calculate,date,time,lunar=false,leap=false,gender='')=>{
  const [year,month,day]=date.split('-').map(Number),[hour,minute]=time.split(':').map(Number);
  const result=calculate({year,month,day,hour,minute,isLunar:lunar,isLeapMonth:leap,dayBoundary:'midnight',gender:gender||undefined});
  const obj=typeof result?.toObject==='function'?result.toObject():result;
  const p=Object.fromEntries(['year','month','day','hour'].map(k=>[k,pillarString(obj?.[k])]));
  if(!validPillar(p.day))throw Error('invalid-calculation');
  for(const k of ['year','month','hour'])if(!validPillar(p[k]))delete p[k];
  return p;
 };
export function calculateNatalInput(raw,calculate,{now=new Date()}={}){
 const profile=normalizeProfile(raw,{now});
 let date=profile.birthDate;
 if(profile.calendarType==='lunar'){
  if(typeof calculate.lunarToSolar!=='function'||typeof calculate.solarToLunar!=='function')throw Error('lunar-validation-unavailable');
  const [y,m,d]=date.split('-').map(Number),solar=calculate.lunarToSolar(y,m,d,profile.isLeapMonth);
  const back=calculate.solarToLunar(solar.year,solar.month,solar.day);
  if(back.year!==y||back.month!==m||back.day!==d||Boolean(back.isLeapMonth)!==profile.isLeapMonth)throw Error('invalid-lunar-date');
  date=[String(solar.year).padStart(4,'0'),String(solar.month).padStart(2,'0'),String(solar.day).padStart(2,'0')].join('-');
  solarDateParts(date);if(date>seoulDate(0,now))throw Error('future-birth-date');
 }
 const natal=parsePillars(calculate,date,profile.birthTime||'12:00',false,false,profile.gender);
 if(profile.birthTimeUnknown){
  delete natal.hour;
  const first=parsePillars(calculate,date,'00:00'),last=parsePillars(calculate,date,'23:59');
  if(first.day!==last.day||first.day!==natal.day)throw Error('uncertain-day-pillar');
  for(const k of ['year','month'])if(first[k]!==last[k]||first[k]!==natal[k])delete natal[k];
 }
 return {natal,timeKnown:!profile.birthTimeUnknown&&Boolean(natal.hour)};
}
export function calculateDailyInput(raw,calculate,{now=new Date()}={}){
 solarDateParts(raw.targetDate);
 if(!['today','tomorrow'].includes(raw.mode))throw Error('invalid-mode');
 const base=calculateNatalInput(raw,calculate,{now});
 const target=parsePillars(calculate,raw.targetDate,'12:00');
 return {...base,targetDay:target.day,targetDate:raw.targetDate};
}

// Only day pillars are used for date rankings. At noon with our midnight boundary,
// the sequence is continuous, even across leap days and changes of year/month.
// Compute both endpoints with the real calendar and reject any inconsistent range.
export function calculateDayRange(start,end,calculate){
 try{solarDateParts(start);solarDateParts(end);}catch{throw new RangeError('비교할 날짜를 확인해 주세요.');}
 if(start>end)throw new RangeError('시작일이 종료일보다 늦습니다.');
 if(start<'1800-01-01'||end>'2300-12-31')throw new RangeError('비교할 날짜는 1800년부터 2300년까지 선택해 주세요.');
 const firstDate=Date.parse(start),dayMs=86400000,lastOffset=(Date.parse(end)-firstDate)/dayMs;
 if(lastOffset>=366)throw new RangeError('비교 기간은 최대 366일까지 선택해 주세요.');
 const first=parsePillars(calculate,start,'12:00').day;
 if(lastOffset&&dayPillarAtOffset(first,lastOffset)!==parsePillars(calculate,end,'12:00').day)throw Error('inconsistent-day-range');
 return Array.from({length:lastOffset+1},(_,i)=>{
  const pillar=dayPillarAtOffset(first,i);
  return {date:new Date(firstDate+i*dayMs).toISOString().slice(0,10),pillar,stem:pillar[0],branch:pillar[1]};
 });
}
