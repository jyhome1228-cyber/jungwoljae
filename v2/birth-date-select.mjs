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
 const fill=(node,items,label,suffix)=>{const previous=node.value;node.replaceChildren(new Option(label,''));for(const v of items)node.add(new Option(Number(v)+suffix,v));node.value=items.includes(previous)?previous:'';};
 function sync(){
  const opts=birthDateOptions(year.value,month.value,calendar.value,{now:now()});
  fill(year,opts.years,'연도','년');
  const months=birthDateOptions(year.value,month.value,calendar.value,{now:now()}).months;
  fill(month,months,'월','월');month.disabled=!year.value;
  const days=birthDateOptions(year.value,month.value,calendar.value,{now:now()}).days;
  fill(day,days,'일','일');day.disabled=!month.value;
  const lunar=calendar.value==='lunar';extra.hidden=!lunar;leap.disabled=!lunar;if(!lunar)leap.checked=false;
 }
 function apply(p){calendar.value=p.calendarType;const [y,m,d]=p.birthDate.split('-');sync();year.value=y;sync();month.value=m;sync();day.value=d;leap.checked=calendar.value==='lunar'&&p.isLeapMonth===true;}
 for(const field of [year,month,calendar])field.addEventListener('change',()=>{if(field===calendar){day.value='';leap.checked=false;}sync();});
 sync();return {sync,apply};
}
