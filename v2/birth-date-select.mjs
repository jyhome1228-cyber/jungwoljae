import {seoulDate} from './calculation-rules.mjs?v=270101';
const pad=n=>String(n).padStart(2,'0');
export function birthDateOptions(year,month,calendarType,{now=new Date()}={}){
 const today=seoulDate(0,now),[cy,cm,cd]=today.split('-').map(Number),y=Number(year),m=Number(month);
 const years=Array.from({length:cy-1899},(_,i)=>String(cy-i));
 if(!years.includes(String(year)))return {years,months:[],days:[]};
 const maxMonth=calendarType==='solar'&&y===cy?cm:12;
 const months=Array.from({length:maxMonth},(_,i)=>pad(i+1));
 if(!months.includes(String(month)))return {years,months,days:[]};
 let max=calendarType==='lunar'?30:new Date(Date.UTC(y,m,0)).getUTCDate();
 if(calendarType==='solar'&&y===cy&&m===cm)max=Math.min(max,cd);
 return {years,months,days:Array.from({length:max},(_,i)=>pad(i+1))};
}
export function mountBirthDate(el,root,{now=()=>new Date()}={}){
 const year=el('year'),month=el('month'),day=el('day'),calendar=el('calendarType'),leap=el('isLeapMonth'),extra=root.querySelector('[data-leap]');
 const row=year.closest('.jw2-date-row'), legend=row.closest('fieldset').querySelector('legend');
 const toggle=document.createElement('button');
 toggle.type='button';
 toggle.className='jw-edit-date';
 toggle.textContent='숫자로 입력';
 legend.append(toggle);
 const entry=document.createElement('input');
 entry.type='text';
 entry.className='jw2-input';
 entry.inputMode='numeric';
 entry.autocomplete='off';
 entry.maxLength=12;
 entry.placeholder='예) 19950314';
 entry.setAttribute('aria-label','생년월일 8자리');
 entry.hidden=true;
 const feedback=document.createElement('p');
 feedback.className='jw-date-help';feedback.setAttribute('aria-live','polite');
 row.after(entry,feedback);
 function firstMissing(){
  const missing=[year,month,day].find(e=>!e.value);
  return missing&&row.hidden?entry:missing;
 }
 function message(){
  if(!row.hidden){
   if(!year.value)return '출생 연도를 선택해 주세요.';
   if(!month.value)return '출생 월을 선택해 주세요.';
   return '태어난 일을 선택해 주세요.';
  }
  const v=entry.value;
  if(v.length!==8)return '생년월일을 숫자 8자리로 입력해 주세요.';
  const [y,m,d]=[v.slice(0,4),v.slice(4,6),v.slice(6)].map(Number);
  const today=seoulDate(0,now());
  if(y<1900)return '출생 연도는 1900년부터 입력할 수 있습니다.';
  if(m<1||m>12)return '출생 월은 01부터 12까지 입력해 주세요.';
  const last=calendar.value==='lunar'?30:new Date(Date.UTC(y,m,0)).getUTCDate();
  if(d<1||d>last)return (calendar.value==='lunar'?'음력은 ':y+'년 '+m+'월은 ')+'1일부터 '+last+'일까지 입력할 수 있습니다.';
  if(y>Number(today.slice(0,4))||calendar.value==='solar'&&v>today.replaceAll('-',''))return '태어난 날짜는 오늘까지만 입력할 수 있습니다.';
  return '태어난 날짜를 확인해 주세요.';
 }
 function preview(){
  if(!row.hidden||entry.value.length!==8||firstMissing())feedback.textContent='';
  else feedback.textContent=(calendar.value==='lunar'?(leap.checked?'음력 윤달':'음력'):'양력')+' · '+year.value+'년 '+Number(month.value)+'월 '+Number(day.value)+'일';
 }
 function reset(){
  entry.value='';sync(['','','']);feedback.textContent='';
 }

 // Reuse options whenever their bounds did not change. Filling the year list once
 // also keeps the selection stable when a native picker is open on a phone.
 function fill(node,items,label,suffix,value){
  if(node.options.length!==items.length+1||node.options[1]?.value!==items[0]){
   node.replaceChildren(new Option(label,''),...items.map(v=>new Option(Number(v)+suffix,v)));
  }
  node.value=items.includes(value)?value:'';
 }
 function sync([y,m,d]=[year.value,month.value,day.value]){
  const options=birthDateOptions(y,m,calendar.value,{now:now()});
  fill(year,options.years,'연도','년',y);
  fill(month,options.months,'월','월',m);month.disabled=!year.value;
  fill(day,options.days,'일','일',d);day.disabled=!month.value;
  const lunar=calendar.value==='lunar';
  extra.hidden=!lunar;leap.disabled=!lunar;if(!lunar)leap.checked=false;
 }
 function typed(){
  const v=entry.value.replace(/\D/g,'').slice(0,8);
  if(entry.value!==v)entry.value=v;
  if(v.length===8)sync([v.slice(0,4),v.slice(4,6),v.slice(6)]);
  else if(year.value||month.value||day.value)sync(['','','']);
  preview();
 }
 toggle.addEventListener('click',()=>{
  row.hidden=!row.hidden;
  entry.hidden=!row.hidden;
  toggle.textContent=row.hidden?'목록에서 선택':'숫자로 입력';
  if(row.hidden){entry.value=year.value+month.value+day.value;entry.focus();entry.select();}
  else year.focus();
  preview();
 });
 entry.addEventListener('input',typed);
 leap.addEventListener('change',preview);
 function apply(p){
  calendar.value=p.calendarType;
  sync(p.birthDate.split('-'));
  leap.checked=calendar.value==='lunar'&&p.isLeapMonth===true;
  entry.value=p.birthDate.replaceAll('-','');preview();
 }
 for(const field of [year,month,calendar])field.addEventListener('change',()=>{
  const hadDay=day.value;
  if(field===calendar){
   leap.checked=false;
   if(row.hidden){typed();sync();return;}
   day.value='';
  }
  sync();
  feedback.textContent=hadDay&&!day.value?field===calendar?'달력 기준을 바꿨어요. 태어난 일을 다시 선택해 주세요.':'태어난 일을 다시 선택해 주세요.':'';
 });
 day.addEventListener('change',preview);
 sync();
 return {sync,apply,reset,firstMissing,message,active:()=>row.hidden?entry:day};
}
