// Progressive enhancement: native selects remain the canonical form values.
let active=null,serial=0;
const mounted=new WeakSet();
function enhance(select){
 if(mounted.has(select)||select.multiple||select.size>1||select.hidden||select.name==='calendarType')return;
 mounted.add(select);
 const wrap=document.createElement('div');wrap.className='jw-select';
 const button=document.createElement('button');button.type='button';button.className='jw-select-trigger';button.setAttribute('role','combobox');button.setAttribute('aria-haspopup','listbox');button.setAttribute('aria-expanded','false');
 const list=document.createElement('div');list.className='jw-select-menu';list.id='jw-select-'+(++serial);list.setAttribute('role','listbox');list.hidden=true;button.setAttribute('aria-controls',list.id);
 const label=select.getAttribute('aria-label')||select.labels?.[0]?.textContent?.trim()||select.name||'항목 선택';
 list.setAttribute('aria-label',label);const text=document.createElement('span');button.append(text);
 select.before(wrap);wrap.append(select,button,list);select.classList.add('jw-select-native');select.tabIndex=-1;select.setAttribute('aria-hidden','true');
 let index=-1,items=[];
 function sync(){const option=select.selectedOptions[0];text.textContent=option?.textContent||'선택';button.disabled=select.disabled;button.setAttribute('aria-label',label+': '+text.textContent);button.classList.toggle('is-placeholder',!select.value);button.setAttribute('aria-required',String(select.required));button.setAttribute('aria-invalid',select.getAttribute('aria-invalid')||'false');if(select.disabled)close();}
 function close(){list.hidden=true;button.setAttribute('aria-expanded','false');button.removeAttribute('aria-activedescendant');if(active===close)active=null;}
 function highlight(i){if(!items.length)return;index=Math.max(0,Math.min(i,items.length-1));items.forEach((x,j)=>x.classList.toggle('is-active',j===index));button.setAttribute('aria-activedescendant',items[index].id);const item=items[index];if(item.offsetTop<list.scrollTop)list.scrollTop=item.offsetTop;else if(item.offsetTop+item.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=item.offsetTop+item.offsetHeight-list.clientHeight;}
 function choose(option){if(option.disabled)return;select.value=option.value;select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}));sync();close();button.focus({preventScroll:true});}
 function open(){if(select.disabled)return;if(active&&active!==close)active();list.replaceChildren();items=[];for(const o of select.options){if(o.disabled||o.parentElement?.disabled)continue;const item=document.createElement('div');item.id=list.id+'-'+items.length;item.setAttribute('role','option');item.setAttribute('aria-selected',String(o.selected));item.textContent=o.textContent;item.addEventListener('pointerdown',e=>e.preventDefault());item.addEventListener('click',()=>choose(o));list.append(item);items.push(item);}if(!items.length)return;const rect=button.getBoundingClientRect(),below=innerHeight-rect.bottom-12,above=rect.top-12;wrap.classList.toggle('opens-up',below<200&&above>below);list.style.maxHeight=Math.min(280,Math.max(80,below<200&&above>below?above:below))+'px';list.hidden=false;button.setAttribute('aria-expanded','true');active=close;highlight(Math.max(0,items.findIndex(x=>x.getAttribute('aria-selected')==='true')));}
 button.addEventListener('click',()=>list.hidden?open():close());
 button.addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='Tab'){close();return;}if(['ArrowDown','ArrowUp','Home','End','Enter',' '].includes(e.key)){e.preventDefault();if(list.hidden){open();return;}if(e.key==='Enter'||e.key===' '){items[index]?.click();return;}highlight(e.key==='Home'?0:e.key==='End'?items.length-1:index+(e.key==='ArrowDown'?1:-1));}else if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){if(list.hidden)open();const found=items.findIndex(x=>x.textContent.trim().toLowerCase().startsWith(e.key.toLowerCase()));if(found>=0){e.preventDefault();highlight(found);}}});
 button.addEventListener('blur',e=>{if(!wrap.contains(e.relatedTarget))close();});select.addEventListener('focus',()=>button.focus());select.addEventListener('change',sync);select.addEventListener('input',sync);
 new MutationObserver(()=>{close();sync();}).observe(select,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','selected','aria-invalid','hidden']});
 select.form?.addEventListener('reset',()=>queueMicrotask(sync));window.addEventListener('pageshow',sync);sync();
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.jw-select'))active?.();});
window.addEventListener('resize',()=>active?.());
export function mountSelects(root){for(const s of root.querySelectorAll('select.jw2-input'))enhance(s);}
