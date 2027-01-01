// Build as a single, same-origin worker. Only computed pillars and the
// checked report leave this worker. Keep input and error details local.
import {calculateFourPillars,lunarToSolar,solarToLunar} from './vendor/manseryeok-2.0.0.mjs';
import {calculateNatalInput} from './daily-calculator.mjs?v=270101h';
import {generateAnnualReport} from './annual-report.mjs?v=270101k';
import {monthlyPeriods} from './annual-periods-2027.mjs';
import {auditService} from './service-quality.mjs';

const calculate=Object.assign(info=>calculateFourPillars(info),{lunarToSolar,solarToLunar});

globalThis.onmessage=({data:raw})=>{
 let phase='calculator';
 try{
  const data=calculateNatalInput(raw,calculate);
  phase='content';
  const report=generateAnnualReport({...data,year:2027,months:monthlyPeriods});
  if(!auditService('annual',report).valid)throw Error('invalid report');
  globalThis.postMessage({data,report});
 }catch{
  globalThis.postMessage({error:phase});
 }
};
