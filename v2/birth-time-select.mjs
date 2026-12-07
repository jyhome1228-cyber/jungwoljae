// Canonical HH:mm input stays hidden; the visible 24-hour selects are the only controls.
const instances=new WeakMap();
export function normalizeBirthTime(hour,minute){
 if(hour===''&&minute==='')return '';
 if(!/^(?:[01]\d|2[0-3])$/.test(hour)||!/^[0-5]\d$/.test(minute))throw new RangeError('태어난 시와 분을 모두 선택해 주세요.');
 return hour+':'+minute;
}
export function mountBirthTime(input,unknown){
 if(!input)throw new Error('missing birth time field');
 if(instances.has(input))return instances.get(input);
 const wrap=document.createElement('div');wrap.className='jw2-time-row';
 const select=(label,max,suffix)=>{const el=document.createElement('select');el.className='jw2-input';el.setAttribute('aria-label',label);el.add(new Option(label,''));for(let i=0;i<=max;i++){const v=String(i).padStart(2,'0');el.add(new Option(v+suffix,v));}return el;};
 const hour=select('태어난 시',23,'시'),minute=select('태어난 분',59,'분');
 hour.options[0].textContent='시 선택';minute.options[0].textContent='분 선택';
 hour.dataset.birthHour='';minute.dataset.birthMinute='';
 wrap.append(hour,minute);input.after(wrap);input.hidden=true;
 const label=input.id&&document.querySelector('label[for="'+CSS.escape(input.id)+'"]');if(label){hour.id=input.id+'-hour';label.htmlFor=hour.id;}
 function sync(){
  if(unknown?.checked)input.value='';
  const [h='',m='']=input.value.split(':');hour.value=h;minute.value=m;
  hour.disabled=minute.disabled=input.disabled=Boolean(unknown?.checked);
 }
 function read(){if(unknown?.checked)return '';return normalizeBirthTime(hour.value,minute.value);}
 function update(){try{input.value=read();}catch{input.value='';}}
 hour.addEventListener('change',update);minute.addEventListener('change',update);
 unknown?.addEventListener('change',sync);
 function apply(p){if(unknown)unknown.checked=p.birthTimeUnknown===true;input.value=unknown?.checked?'':p.birthTime||'';sync();}
 const controls={sync,read,apply};instances.set(input,controls);sync();return controls;
}
