// Shared V4 report presentation. Existing authored paragraphs remain untouched.
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
export function reportFacts(items){
 const grid=el('div',null,'jw4-fact-grid');
 for(const [label,value] of items){const card=el('div',null,'jw4-fact');card.append(el('span',label),el('strong',value));grid.append(card);}
 return grid;
}
export function upgradeReport(fragment,{title,summary,facts=[],name=''}){
 const hero=el('section',null,'jw4-service-hero');
 hero.append(el('p',title,'jw4-service-kicker'),el('h2',summary||title));
 if(name)hero.append(el('p',name+'님을 위한 리포트','jw4-service-name'));
 if(facts.length)hero.append(reportFacts(facts));
 const brand=el('div',null,'jw4-service-print-brand'),logo=el('img');logo.src='./logo.svg';logo.alt='';logo.width=32;logo.height=32;brand.append(logo,el('strong','정월재 · 개인 운세 리포트'));
 const firstSection=fragment.querySelector('.jw2-report-section');
 if(firstSection)fragment.insertBefore(hero,firstSection);else fragment.append(hero);
 fragment.prepend(brand);
 const sections=[...fragment.querySelectorAll('.jw2-report-section')];
 if(sections.length){const nav=el('nav',null,'jw4-service-nav');nav.setAttribute('aria-label','리포트 목차');
 for(const [i,s] of sections.entries()){s.id='jw4-chapter-'+(i+1);s.classList.add('jw4-service-card');const h=s.querySelector('h2');const a=el('a',h?.textContent||'상세 해석');a.href='#'+s.id;nav.append(a);}
 fragment.insertBefore(nav,sections[0]);}
}
export function bindReportPDF(root,title){
 const button=root.querySelector('[data-print]');if(!button)return;
 button.textContent='PDF 저장';
 const output=root.querySelector('[data-report]');
 let previous=null;
 window.addEventListener('beforeprint',()=>{if(root.dataset.finalState!=='ready'||previous)return;const details=[...output.querySelectorAll('details')];previous={title:document.title,states:details.map(d=>[d,d.open])};for(const d of details)d.open=true;document.title='정월재_'+title;});
 window.addEventListener('afterprint',()=>{if(!previous)return;document.title=previous.title;for(const [d,open] of previous.states)d.open=open;previous=null;});
}
