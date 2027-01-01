import {seoulDate} from './calculation-rules.mjs';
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
 entry.maxLength=10;
 entry.placeholder='예) 19950314';
 entry.setAttribute('aria-label','생년월일 8자리');
 entry.hidden=true;
 row.after(entry);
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
 }
 toggle.addEventListener('click',()=>{
  row.hidden=!row.hidden;
  entry.hidden=!row.hidden;
  toggle.textContent=row.hidden?'목록에서 선택':'숫자로 입력';
  if(row.hidden){entry.value=year.value+month.value+day.value;entry.focus();entry.select();}
  else year.focus();
 });
 entry.addEventListener('input',typed);
 function apply(p){
  calendar.value=p.calendarType;
  sync(p.birthDate.split('-'));
  leap.checked=calendar.value==='lunar'&&p.isLeapMonth===true;
  entry.value=p.birthDate.replaceAll('-','');
 }
 for(const field of [year,month,calendar])field.addEventListener('change',()=>{
  if(field===calendar){
   leap.checked=false;
   if(row.hidden){typed();sync();return;}
   day.value='';
  }
  sync();
 });
 sync();
 return {sync,apply,firstMissing:()=>row.hidden?entry:[year,month,day].find(e=>!e.value)};
}
