// Keep the original field as the canonical HH:mm value for profile and form code.
export function mountBirthTime(input,unknown){
 if(!input||input.dataset.timeMounted)return {sync(){}};
 input.dataset.timeMounted='true';
 const wrap=document.createElement('div');wrap.className='jw2-time-row';
 const select=(label,max,suffix)=>{const el=document.createElement('select');el.className='jw2-input';el.setAttribute('aria-label',label);el.add(new Option(label,''));for(let i=0;i<=max;i++){const v=String(i).padStart(2,'0');el.add(new Option(v+suffix,v));}return el;};
 const hour=select('시',23,'시'),minute=select('분',59,'분');
 wrap.append(hour,minute);input.after(wrap);input.hidden=true;
 const label=input.id&&document.querySelector('label[for="'+CSS.escape(input.id)+'"]');if(label){hour.id=input.id+'-hour';label.htmlFor=hour.id;}
 function sync(){const [h='',m='']=input.value.split(':');hour.value=h;minute.value=m;hour.disabled=minute.disabled=Boolean(unknown?.checked);}
 function update(){if(unknown?.checked){input.value='';sync();return;}if(hour.value&&minute.value)input.value=hour.value+':'+minute.value;else input.value='';}
 hour.addEventListener('change',()=>{if(hour.value&&!minute.value)minute.value='00';update();});minute.addEventListener('change',update);
 unknown?.addEventListener('change',()=>{if(unknown.checked)input.value='';sync();});sync();
 return {sync};
}
