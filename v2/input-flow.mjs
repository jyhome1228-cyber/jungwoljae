// One submit gate per form, including both people in a compatibility reading.
// A failed check must never reach persistence or navigation handlers.
import {loadCalculator,calculateNatalInput} from './daily-calculator.mjs?v=270101h';

const forms=new WeakMap();
const button=text=>{
 const el=document.createElement('button');
 el.type='button';el.textContent=text;
 return el;
};
function focusField(field){
 field.focus({preventScroll:true});
 const box=field.getBoundingClientRect(),bottom=window.visualViewport?.height||innerHeight;
 if(box.top<110||box.bottom+80>bottom)field.scrollIntoView({block:'center'});
}
function statusNote(field,message){
 const group=field.closest('.jw2-field,fieldset,.jw-agree')||field.parentElement;
 const note=document.createElement('p');
 note.className='jw-error';
 note.id='jw-entry-error';
 note.setAttribute('role','alert');
 note.textContent=message;
 const desc=field.getAttribute('aria-describedby');
 field.setAttribute('aria-invalid','true');
 field.setAttribute('aria-describedby',desc?desc+' '+note.id:note.id);
 group.append(note);
 focusField(field);
 return {
  matches(target){
   if(group.contains(target))return true;
   if(field.closest('[data-person]')!==target.closest('[data-person]'))return false;
   if(group.querySelector('.jw2-date-row,[data-leap]')){
    return !!target.closest('fieldset')?.querySelector('.jw2-date-row,[data-leap]');
   }
   if(group.querySelector('[data-blockers],[name=situation]'))return target.name==='domain';
   return field.id==='quick-end'&&target.id==='quick-start';
  },
  clear(){
   field.removeAttribute('aria-invalid');
   if(desc)field.setAttribute('aria-describedby',desc);
   else field.removeAttribute('aria-describedby');
   note.remove();
  }
 };
}
function boundedChoices(form,grid){
 const legend=grid.closest('fieldset').querySelector('legend');
 const optional=!!grid.querySelector('[name=focus]');
 const label=document.createElement('span'),count=document.createElement('span');
 label.textContent=optional?'관심 분야 (선택)':'걱정되는 조건';
 count.className='jw-choice-count';
 count.setAttribute('aria-live','polite');
 legend.classList.add('jw-choice-label');
 legend.replaceChildren(label,count);
 const notice=document.createElement('p');
 notice.className='jw-choice-note';notice.setAttribute('role','status');
 grid.after(notice);
 function paint(event){
  let selected=grid.querySelectorAll('input:checked').length;
  if(selected>2&&event?.target.checked){
   event.target.checked=false;selected--;
   notice.textContent='두 개까지 선택할 수 있어요. 바꾸려면 선택한 항목을 먼저 해제해 주세요.';
  }else notice.textContent='';
  count.textContent=selected?selected+'개 선택 · 최대 2개':optional?'최대 2개':'1~2개 선택';
 }
 grid.addEventListener('change',paint);
 if(!optional){
  const domain=form.elements.domain;
  const show=()=>{grid.closest('fieldset').hidden=!domain.value;paint();};
  domain.addEventListener('change',show);show();
 }
 window.addEventListener('pageshow',()=>paint());
 paint();
}

export function mountDateRange(form){
 const start=form.querySelector('#quick-start'),end=form.querySelector('#quick-end');
 if(!start||!end)return;
 const durations=[7,30,90],tools=document.createElement('div');
 tools.className='jw-range';tools.setAttribute('role','group');tools.setAttribute('aria-label','시작일을 포함한 비교 기간');
 const label=document.createElement('span');label.textContent='비교 기간';
 tools.append(label);
 const buttons=durations.map(days=>{
  const option=button(days+'일');
  option.addEventListener('click',()=>{
   if(!start.value){focusField(start);return;}
   const day=new Date(start.value+'T00:00:00Z');
   day.setUTCDate(day.getUTCDate()+days-1);
   end.value=day.toISOString().slice(0,10);
   end.dispatchEvent(new Event('input',{bubbles:true}));
   end.dispatchEvent(new Event('change',{bubbles:true}));
  });
  tools.append(option);
  return option;
 });
 const startField=start.closest('.jw2-field'),endField=end.closest('.jw2-field');
 const row=document.createElement('div');
 row.className='jw-date-range';
 startField.before(row);row.append(startField,endField);
 row.after(tools);
 const count=document.createElement('p');
 count.className='jw-range-count';count.setAttribute('aria-live','polite');
 tools.after(count);
 function update(){
  const days=1+(end.valueAsNumber-start.valueAsNumber)/86400000;
  buttons.forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(days===durations[i]));
   b.disabled=!start.value||start.value.length!==10||start.value<'1800-01-01'||start.value>'2300-12-31';
  });
  count.textContent=!Number.isFinite(days)?'시작일과 종료일을 선택해 주세요.':days<1?'종료일은 시작일과 같거나 늦어야 합니다.':days>366?'한 번에 최대 366일까지 비교할 수 있습니다.':'시작일과 종료일을 포함해 '+days+'일을 비교합니다.';
 }
 row.addEventListener('input',update);row.addEventListener('change',update);update();
}
function setup(form){
 const records=[],status=form.querySelector('[role=status]'),submit=form.querySelector('[type=submit]');
 const domain=form.elements.domain;
 const blockers=form.querySelector('[data-blockers]'),focus=form.querySelector('[name=focus]')?.closest('.jw2-options');
 if(blockers||focus)boundedChoices(form,blockers||focus);
 // Keep the optional qualifier in the accessible name while distinguishing it
 // from the field title. Only touch plain text, never the label's controls.
 for(const label of form.querySelectorAll('.jw2-field>label,.jw-choice-label>span:first-child')){
  if(label.childElementCount||!label.textContent.endsWith(' (선택)'))continue;
  const qualifier=document.createElement('span');
  qualifier.className='jw-optional';
  qualifier.textContent='(선택)';
  label.replaceChildren(label.textContent.slice(0,-qualifier.textContent.length),qualifier);
 }
 // A few guides append more disclosures after their related links.
 // Match keyboard order and visual order by keeping all questions together.
 const faq=form.closest('.jw-input')?.querySelector('.jw-more .jw2-seo-faq');
 const related=faq?.querySelector(':scope > p > a')?.parentElement;
 if(related?.nextElementSibling?.matches('details'))faq.append(related);
 const consent=form.elements.consent;
 let issue,revision=0,calculator,pending=false;
 function clear(){
  issue?.clear();issue=null;
 }
 function edited(e){
  revision++;
  if(issue?.matches(e.target))clear();
  if(status&&!pending)status.textContent='';
 }
 form.addEventListener('input',edited);
 form.addEventListener('change',edited);
 form.addEventListener('click',e=>{
  if(e.target.matches('.jw-profile-swap')||e.target.matches('.jw-edit-date')&&issue?.matches(e.target))clear();
 });
 function fail(field,message){
  issue=statusNote(field,message);
  return false;
 }
 function validate(){
  if(domain){
   if(!domain.value)return fail(domain,'고민 분야를 먼저 선택해 주세요.');
   if(!form.elements.situation.value)return fail(form.elements.situation,'현재 상황과 가장 가까운 항목을 선택해 주세요.');
   if(!blockers.querySelector(':checked'))return fail(blockers.querySelector('input'),'걱정되는 조건을 한두 가지 선택해 주세요.');
  }
  for(const {el,root,dates,clock} of records){
   const prefix=root.dataset.person==='b'?'상대방의 ':root.dataset.person==='a'?'나의 ':'';
   if(!el('name').value.trim())return fail(el('name'),prefix+'이름이나 별명을 입력해 주세요.');
   const missing=dates.firstMissing();
   if(missing)return fail(missing,prefix+dates.message());
   try{clock.read();}
   catch{
    const hour=root.querySelector('[data-birth-hour]'),minute=root.querySelector('[data-birth-minute]');
    return fail(hour.value?minute:hour,prefix+(hour.value?'태어난 분까지 선택해 주세요. 정각은 00분입니다.':'태어난 시를 24시간 기준으로 선택해 주세요.'));
   }
  }
  const start=form.querySelector('#quick-start'),end=form.querySelector('#quick-end'),purpose=form.querySelector('#quick-purpose');
  if(purpose&&!purpose.value)return fail(purpose,'어떤 일정을 준비하는지 선택해 주세요.');
  if(start&&end){
   if(!start.value)return fail(start,'비교를 시작할 날짜를 선택해 주세요.');
   if(!end.value)return fail(end,'비교를 마칠 날짜를 선택해 주세요.');
   for(const field of [start,end]){
    if(field.value<'1800-01-01'||field.value>'2300-12-31'||field.value.length!==10)return fail(field,'1800년부터 2300년까지 선택해 주세요.');
   }
   if(start.value>end.value)return fail(end,'시작일과 같거나 늦은 날짜로 바꿔 주세요.');
   if((end.valueAsNumber-start.valueAsNumber)/86400000>=366)return fail(end,'시작일을 포함해 최대 366일까지 선택할 수 있습니다.');
  }
  if(!consent.checked)return fail(consent,records.length>1?'상대방의 허락을 받은 뒤 정보 사용에 동의해 주세요.':'풀이에 필요한 정보 사용에 동의해 주세요.');
  return true;
 }
 // Check lunar month length, leap month and the actual solar date using the
 // same calendar as the result. Solar submissions never wait for an import.
 function checkLunar(){
  const lunar=records.filter(r=>r.el('calendarType').value==='lunar');
  if(!lunar.length)return true;
  if(!calculator){
   pending=true;submit.disabled=true;
   const initial=revision;
   status.textContent='음력 날짜를 확인하고 있어요.';
   loadCalculator().then(fn=>{
    calculator=fn;pending=false;submit.disabled=false;status.textContent='';
    if(initial===revision&&form.isConnected)form.requestSubmit();
   },()=>{
    pending=false;submit.disabled=false;
    status.textContent='음력 날짜를 확인하지 못했습니다. 연결 상태를 확인한 뒤 다시 시도해 주세요.';
   });
   return false;
  }
  for(const {raw,el,dates,root} of lunar){
   const data=raw();
   try{calculateNatalInput(data,calculator);}
   catch(error){
    const future=error.message==='future-birth-date';
    const field=!future&&data.isLeapMonth?el('isLeapMonth'):dates.active();
    const msg=future?'양력으로 바꾸면 오늘 이후가 됩니다. 날짜를 다시 확인해 주세요.':'음력 날짜와 윤달 여부를 다시 확인해 주세요.';
    return fail(field,(root.dataset.person==='b'?'상대방 정보에서 ':'')+msg);
   }
  }
  return true;
 }
 form.addEventListener('submit',e=>{
  clear();
  if(pending||!validate()||!checkLunar()){
   e.preventDefault();
   e.stopImmediatePropagation();
  }
 },true);
 return records;
}
export function registerProfile(form,record){
 if(!forms.has(form))forms.set(form,setup(form));
 forms.get(form).push(record);
}
