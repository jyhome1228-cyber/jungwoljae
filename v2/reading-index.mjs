// The reading, navigation targets and bookmarks all belong to one rendered result.
// A retry replaces the result and starts a new, empty collection.
const mounted=new WeakMap();
function el(tag,cls,text){
 const node=document.createElement(tag);
 if(cls)node.className=cls;
 if(text)node.textContent=text;
 return node;
}
function button(cls,text,action){
 const node=el('button',cls,text);
 node.type='button';
 node.addEventListener('click',action);
 return node;
}
function bookmarkIcon(){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 18 22');
 svg.setAttribute('width','16');svg.setAttribute('height','20');
 svg.setAttribute('aria-hidden','true');
 const path=document.createElementNS(svg.namespaceURI,'path');
 path.setAttribute('d','M2.5 2h13v17.5L9 15l-6.5 4.5Z');
 svg.append(path);
 return svg;
}

export function readingIndex(sections,label='풀이 목차'){
 const entries=sections.filter(([target,title])=>target&&title)
  .map(([target,title],i)=>({target,title,key:String(i+1)}));
 const nav=el('nav','jw-chapter-index no-print');
 nav.setAttribute('aria-label',label);
 nav.dataset.noExport='';
 const picker=el('div','jw-reader-picker');
 const caption=el('span','jw-reader-caption',label);
 const current=el('span','jw-reader-current');
 caption.setAttribute('aria-hidden','true');current.setAttribute('aria-hidden','true');
 const select=el('select');
 select.setAttribute('aria-label',label);
 select.add(new Option(label,''));
 const saved=el('optgroup');saved.label='내 갈피';
 const all=el('optgroup');all.label='전체 풀이';
 for(const entry of entries)all.append(new Option(entry.title,entry.key));
 select.append(all);
 picker.append(caption,current,select);
 const status=el('span','jw-reader-status');status.setAttribute('role','status');
 const progress=el('span','jw-reader-progress');
 progress.setAttribute('role','progressbar');
 progress.setAttribute('aria-label','풀이를 읽은 위치');
 progress.setAttribute('aria-valuenow','0');
 progress.append(el('span'));
 const marks=new Map();
 let selected=0,activeKey='',position=-1;
 let stops=[],start=0,end=1,inset=0,frame=0,dirty=true,explicit=null;
 const mark=button('jw-reader-mark','갈피',toggleMark);
 mark.prepend(bookmarkIcon());
 mark.setAttribute('aria-pressed','false');
 const top=button('jw-reader-top','맨 위로',()=>{
  const heading=nav.closest('main').querySelector('h1');
  if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
  explicit=null;
  window.scrollTo({top:0,behavior:'instant'});
 });
 const save=button('jw-reader-save','저장·공유',()=>{
  const actions=nav.closest('main').querySelector('[data-actions],.action-buttons,.relationship-action-buttons');
  actions?.scrollIntoView({block:'center',behavior:'instant'});
  actions?.querySelector('button')?.focus({preventScroll:true});
 });
 nav.append(picker,mark,top,save,progress,status);

 // Keep the month, not just the parent tab group. A saved month can be opened
 // even after the visitor switches to another month or scrolls back to the top.
 function activeEntry(){
  const entry=entries[selected];
  if(!entry?.target.classList.contains('jw4-month-plan'))return entry;
  const panel=entry.target.querySelector('.annual-month.is-current');
  if(!panel)return entry;
  return {...entry,key:entry.key+'-'+panel.id,tab:panel.getAttribute('aria-labelledby'),
   title:panel.querySelector('h3').textContent};
 }
 function display(force=false){
  const entry=activeEntry();
  if(!entry||(!force&&entry.key===activeKey))return;
  activeKey=entry.key;
  current.textContent=entry.title;
  const count=marks.size?' · 갈피 '+marks.size:'';
  caption.textContent='목차 '+(selected+1)+' / '+entries.length+count;
  const title=label+' · '+entry.title+count;
  picker.title=title;
  select.options[0].textContent=title;
  const marked=marks.has(entry.key);
  mark.setAttribute('aria-pressed',String(marked));
  mark.setAttribute('aria-label','갈피 · '+entry.title);
  mark.title=marked?'현재 갈피 해제':'현재 풀이에 갈피 표시';
 }
 function toggleMark(){
  const entry=activeEntry();
  if(!entry)return;
  if(marks.delete(entry.key)){
   status.textContent=entry.title+' 갈피를 해제했어요.';
  }else{
   marks.set(entry.key,entry);
   status.textContent=entry.title+'에 갈피를 표시했어요. 이 화면의 목차에서 다시 볼 수 있어요.';
  }
  saved.replaceChildren(...Array.from(marks.values(),item=>new Option(item.title,'mark-'+item.key)));
  if(marks.size)all.before(saved);else saved.remove();
  select.value='';
  display(true);
 }
 // Cache section geometry. Scrolling reads only scrollY, and updates the line
 // and title at most once per frame. Collapsing a detail remeasures on resize.
 function measure(){
  const y=window.scrollY;
  inset=(parseFloat(getComputedStyle(nav).top)||0)+nav.offsetHeight+12;
  stops=entries.map(({target})=>target.getBoundingClientRect().top+y-inset);
  start=stops[0];
  const last=entries.at(-1).target;
  end=Math.max(start+1,last.getBoundingClientRect().bottom+y-window.innerHeight);
  dirty=false;
 }
 function update(){
  frame=0;
  if(!nav.isConnected||!entries.length)return;
  if(dirty)measure();
  const y=window.scrollY;
  // WebKit can nudge a focused sticky control by a few pixels. Keep an
  // explicitly opened chapter selected through that focus adjustment.
  if(explicit&&Math.abs(explicit.y-y)>18)explicit=null;
  // Two adjacent cards can share a row on large screens. Prefer the one
  // selected in the index; otherwise use the first one in document order.
  let index=0;
  for(let i=1;i<stops.length&&stops[i]<=y+14;i++){
   if(stops[i]>stops[i-1]+1)index=i;
  }
  // A short last chapter may never reach the sticky bar before the page ends.
  if(y>=end&&y>start)index=entries.length-1;
  selected=explicit?.index??index;
  display();
  const value=Math.max(0,Math.min(100,Math.round(100*(y-start)/(end-start))));
  if(value!==position){
   progress.firstChild.style.transform='scaleX('+(value/100)+')';
   progress.setAttribute('aria-valuenow',String(value));
   position=value;
  }
 }
 function schedule(){
  if(!frame)frame=requestAnimationFrame(update);
 }
 function invalidate(){
  dirty=true;
  schedule();
 }
 function pointTo(entry){
  selected=entries.findIndex(e=>e.target===entry.target);
  explicit={index:selected,y:window.scrollY};
  display();
 }
 select.addEventListener('change',()=>{
  const value=select.value;
  const entry=value.startsWith('mark-')?marks.get(value.slice(5)):entries[Number(value)-1];
  select.value='';
  if(!entry)return;
  if(entry.tab)document.getElementById(entry.tab)?.click();
  const section=entry.target;
  if(section.tagName==='DETAILS')section.open=true;
  section.tabIndex=-1;
  section.focus({preventScroll:true});
  // The site also sets scroll-padding on html. Applying another full header
  // offset with scroll-margin left a large gap above the selected section.
  measure();
  window.scrollTo({top:Math.max(0,section.getBoundingClientRect().top+window.scrollY-inset),behavior:'instant'});
  pointTo(entry);
  schedule();
 });
 function attach(){
  if(!nav.isConnected||!entries.length)return;
  const root=nav.closest('main');
  mounted.get(root)?.();
  const owner=nav.parentElement;
  const controller=new AbortController();
  const {signal}=controller;
  const observed=new ResizeObserver(()=>{
   if(!nav.isConnected){dispose();return;}
   // ResizeObserver runs after layout. At the top we already display the
   // first chapter and zero progress, so keep geometry lazy until scrolling.
   dirty=true;
   if(position!==-1||explicit||window.scrollY!==0)schedule();
  });
  function dispose(){
   observed.disconnect();
   controller.abort();
   cancelAnimationFrame(frame);
   if(mounted.get(root)===dispose)mounted.delete(root);
  }
  mounted.set(root,dispose);
  for(const node of [nav,owner,...entries.map(e=>e.target)])observed.observe(node);
  window.addEventListener('scroll',schedule,{passive:true,signal});
  window.addEventListener('resize',invalidate,{passive:true,signal});
  // Opening a section below the top of the viewport makes it the reader's
  // current chapter until the next scroll. This also handles side-by-side cards.
  owner.addEventListener('click',event=>{
   const summary=event.target.closest('summary');
   if(!summary)return;
   const entry=entries.find(item=>item.target.contains(summary));
   if(entry)pointTo(entry);
  },{signal});
  const monthly=entries.find(e=>e.target.classList.contains('jw4-month-plan'));
  if(monthly){
   const trackMonth=e=>{
    if(!e.target.closest('.annual-tabs,.annual-next,.annual-focus-row'))return;
    if(e.type==='keydown'&&!['Home','End','ArrowLeft','ArrowRight'].includes(e.key))return;
    pointTo(monthly);
    invalidate();
   };
   owner.addEventListener('click',trackMonth,{signal});
   owner.addEventListener('keydown',trackMonth,{signal});
  }
  // The initial observer delivery handles restored scroll positions too.
  // Measuring in the first animation frame would force a synchronous layout.
 }
 display();
 queueMicrotask(attach);
 return nav;
}

// Long single-person reports originally used a separate template.
export function indexChapters(root){
 const panel=root.querySelector('.jw-personal');
 if(!panel)return;
 root.querySelector('.jw-chapter-index')?.remove();
 const chapters=[...root.querySelectorAll('h2')].filter(h=>h.closest('section')&&!h.closest('.no-print'));
 const choices=chapters.map(h=>[h.closest('article')||h.closest('section'),h.textContent.trim()]);
 panel.before(readingIndex(choices));
}
