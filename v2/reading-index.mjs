// Keep long readings navigable without hiding, duplicating, or re-rendering their text.
export function readingIndex(sections, label='풀이 목차') {
 const nav=document.createElement('nav');
 nav.className='jw-chapter-index no-print';
 nav.setAttribute('aria-label',label);
 const select=document.createElement('select');
 select.setAttribute('aria-label',label);
 select.add(new Option(label,''));
 const targets=[];
 for (const [section,title] of sections){
  if(!section||!title)continue;
  targets.push(section);
  select.add(new Option(title,String(targets.length)));
 }
 select.addEventListener('change',()=>{
  const section=targets[Number(select.value)-1];
  if(!section)return;
  select.value='';
  if(section.tagName==='DETAILS')section.open=true;
  section.tabIndex=-1;
  section.focus({preventScroll:true});
  section.scrollIntoView({block:'start'});
 });
 const top=document.createElement('button');
 top.type='button';top.textContent='맨 위로';
 top.addEventListener('click',()=>{
  const heading=nav.closest('main').querySelector('h1');
  if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
  window.scrollTo(0,0);
 });
 const save=document.createElement('button');
 save.type='button';save.textContent='저장·공유';
 save.addEventListener('click',()=>{
  const actions=nav.closest('main').querySelector('[data-actions],.action-buttons,.relationship-action-buttons');
  actions?.scrollIntoView({block:'center'});
  actions?.querySelector('button')?.focus({preventScroll:true});
 });
 nav.append(select,top,save);
 return nav;
}

// Long single-person reports originally used a separate template.
export function indexChapters(root) {
 const panel=root.querySelector('.jw-personal');
 if(!panel)return;
 root.querySelector('.jw-chapter-index')?.remove();
 const chapters=[...root.querySelectorAll('h2')].filter(h=>h.closest('section')&&!h.closest('.no-print'));
 const choices=chapters.map(h=>[h.closest('article')||h.closest('section'),h.textContent.trim()]);
 panel.before(readingIndex(choices));
}
