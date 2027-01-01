import * as provider from 'manseryeok';
import {loadCalculator,calculateNatalInput,calculateDailyInput,calculateDayRange} from '../v2/daily-calculator.mjs';
import {validPillar,tenGod} from '../v2/calculation-rules.mjs';
let count=0;const check=(v,m)=>{if(!v)throw Error(m);count++};
// Exercise the browser bundle via the actual loader, checking parity against npm.
const calc=await loadCalculator();
const now=new Date('2026-12-07T00:00:00Z');
const base={name:'QA',calendarType:'solar',birthDate:'2024-03-10',birthTime:'23:30'};
const r=calculateNatalInput(base,calc,{now});
check(r.natal.day==='계유','documented midnight day');
check(r.natal.hour==='임자','documented midnight hour');
check(Object.values(r.natal).every(validPillar),'valid pillars');
const solar=calculateNatalInput({...base,birthDate:'1992-10-24',birthTime:'05:30'},calc,{now});
const lunar=calculateNatalInput({...base,calendarType:'lunar',birthDate:'1992-09-29',birthTime:'05:30'},calc,{now});
check(JSON.stringify(solar)===JSON.stringify(lunar),'documented solar lunar equivalence');
for(const year of [1900,1950,1988,2000,2023,2024,2026])for(const month of [1,2,6,12]){
 const l=provider.solarToLunar(year,month,15);
 const localLunar=calc.solarToLunar(year,month,15);
 check(JSON.stringify(localLunar)===JSON.stringify(l),'solar conversion parity '+year+'/'+month);
 const localSolar=calc.lunarToSolar(l.year,l.month,l.day,l.isLeapMonth);
 check(localSolar.year===year&&localSolar.month===month&&localSolar.day===15,'local lunar conversion '+year+'/'+month);
 for(const hour of [0,12,23]){
  const info={year,month,day:15,hour,minute:32,isLunar:false,dayBoundary:'midnight'};
  check(JSON.stringify(calc(info).toObject())===JSON.stringify(provider.calculateFourPillars(info).toObject()),'calendar parity '+year+'/'+month+' '+hour);
 }
 const s=provider.lunarToSolar(l.year,l.month,l.day,l.isLeapMonth);
 check(s.year===year&&s.month===month&&s.day===15,'round trip '+year+'/'+month);
 const date=[year,String(month).padStart(2,'0'),'15'].join('-');
 if(date>'2026-12-07')continue;
 const known=calculateNatalInput({...base,birthDate:date,birthTime:'12:00'},calc,{now});
 const unknown=calculateNatalInput({...base,birthDate:date,birthTime:''},calc,{now});
 check(known.timeKnown,'known time');check(!unknown.timeKnown&&!unknown.natal.hour,'unknown hour');
 check(unknown.natal.day===known.natal.day,'same day convention');
}
const before=calculateNatalInput({...base,birthDate:'2024-02-03',birthTime:'12:00'},calc,{now});
const after=calculateNatalInput({...base,birthDate:'2024-02-05',birthTime:'12:00'},calc,{now});
check(before.natal.year==='계묘'&&after.natal.year==='갑진','Ipchun year boundary bracket');
check(before.natal.month!==after.natal.month,'Ipchun month transition');
const daily=calculateDailyInput({...base,mode:'today',targetDate:'2026-12-07'},calc,{now});
check(validPillar(daily.targetDay),'daily target');
for(const a of '갑을병정무기경신임계')for(const b of '갑을병정무기경신임계')check(tenGod(a,b)===provider.getTenGod(a,b),'ten god '+a+b);

// Known leap-month fixture: 2023 lunar leap February 1 = March 22.
const leapSolar=calculateNatalInput({...base,birthDate:'2023-03-22',birthTime:'09:00'},calc,{now});
const leapLunar=calculateNatalInput({...base,calendarType:'lunar',birthDate:'2023-02-01',isLeapMonth:true,birthTime:'09:00'},calc,{now});
check(JSON.stringify(leapSolar)===JSON.stringify(leapLunar),'known leap month equivalence');
const regularLunar=calculateNatalInput({...base,calendarType:'lunar',birthDate:'2023-02-01',isLeapMonth:false,birthTime:'09:00'},calc,{now});
check(regularLunar.natal.day!==leapLunar.natal.day,'regular and leap month distinct');
const rejects=(fn,label)=>{let rejected=false;try{fn()}catch{rejected=true}check(rejected,label)};
rejects(()=>calculateNatalInput({...base,birthDate:'2023-02-29'},calc,{now}),'invalid Gregorian day');
rejects(()=>calculateNatalInput({...base,calendarType:'lunar',birthDate:'2023-02-31'},calc,{now}),'invalid lunar day');
rejects(()=>calculateNatalInput({...base,birthDate:'2026-12-08'},calc,{now}),'future birth');
rejects(()=>calculateNatalInput({...base,birthTime:'24:00'},calc,{now}),'invalid hour');
const late=calculateNatalInput({...base,birthDate:'2024-03-10',birthTime:'23:59'},calc,{now});
const early=calculateNatalInput({...base,birthDate:'2024-03-11',birthTime:'00:00'},calc,{now});
check(late.natal.day==='계유'&&early.natal.day==='갑술','midnight day transition');
const boundaryDate='2024-02-04';
const start=calculateNatalInput({...base,birthDate:boundaryDate,birthTime:'00:00'},calc,{now});
const end=calculateNatalInput({...base,birthDate:boundaryDate,birthTime:'23:59'},calc,{now});
const unknown=calculateNatalInput({...base,birthDate:boundaryDate,birthTime:''},calc,{now});
check(start.natal.year!==end.natal.year,'Ipchun within day');
check(!unknown.natal.year&&!unknown.natal.month&&!unknown.natal.hour,'uncertain pillars omitted');

// Date comparisons must agree with the full calculator, including leap/year boundaries.
for(const [startDate,endDate,length] of [
 ['1900-02-28','1900-03-01',2],['1999-12-31','2000-01-01',2],
 ['2027-01-01','2027-01-01',1],['2028-01-01','2028-12-31',366],
 ['2029-10-01','2030-09-30',365]
]){
 let calls=0;
 const days=calculateDayRange(startDate,endDate,info=>{calls++;return calc(info);});
 check(calls===Math.min(2,length),'only evaluate the endpoints');
 check(days.length===length&&days[0].date===startDate&&days.at(-1).date===endDate,'inclusive day range');
 for(const item of days){
  const [year,month,day]=item.date.split('-').map(Number);
  const expected=provider.calculateFourPillars({year,month,day,hour:12,minute:0,dayBoundary:'midnight'}).toObject().day;
  check(expected===item.pillar&&item.stem+item.branch===expected,'candidate date '+item.date);
 }
}
rejects(()=>calculateDayRange('2027-03-01','2027-02-28',calc),'reversed date range');
rejects(()=>calculateDayRange('2027-02-29','2027-03-01',calc),'invalid calendar date');
rejects(()=>calculateDayRange('2028-01-01','2029-01-01',calc),'367 days');
rejects(()=>calculateDayRange('2300-12-31','2301-01-01',calc),'unsupported dates');
rejects(()=>calculateDayRange('2027-02-01','2027-02-02',()=>({day:'갑자'})),'inconsistent endpoints');

console.log('Real package integration assertions: '+count);
