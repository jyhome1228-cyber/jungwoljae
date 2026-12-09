import * as provider from 'manseryeok';
import {loadCalculator,calculateNatalInput,calculateDailyInput} from '../v2/daily-calculator.mjs';
import {validPillar,tenGod} from '../v2/calculation-rules.mjs';
let count=0;const check=(v,m)=>{if(!v)throw Error(m);count++};
const calc=await loadCalculator(8000,[()=>Promise.resolve(provider)]);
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

console.log('Real package integration assertions: '+count);
