import {personalPanel} from './personal-reading.mjs?v=270101b';
import {readingIndex} from './reading-index.mjs?v=270101i';
import {addReportHeading} from './report-actions.mjs?v=270101j';
// Shared V4 report presentation. Existing authored paragraphs remain untouched.
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
export function reportFacts(items){
 const grid=el('div',null,'jw4-fact-grid');
 for(const [label,value] of items){const card=el('div',null,'jw4-fact');card.append(el('span',label),el('strong',value));grid.append(card);}
 return grid;
}
export function upgradeReport(fragment,{title,summary,facts=[],name='',kind,profile,options}){
 const hero=el('section',null,'jw4-service-hero');
 hero.append(el('p',title,'jw4-service-kicker'),el('h2',summary||title));
 if(name)hero.append(el('p',name+'님을 위한 리포트','jw4-service-name'));
 if(facts.length)hero.append(reportFacts(facts));
 const brand=el('div',null,'jw4-service-print-brand'),logo=el('img');logo.src='./logo.svg';logo.alt='';logo.width=32;logo.height=32;brand.append(logo,el('strong','정월재 · 개인 운세 리포트'));
 const firstSection=fragment.querySelector('.jw2-report-section');
 if(firstSection)fragment.insertBefore(hero,firstSection);else fragment.append(hero);
 fragment.prepend(brand);
 addReportHeading(fragment);
 const sections=[...fragment.querySelectorAll('.jw2-report-section')];
 if(sections.length){
  for(const [i,section] of sections.entries()){
   section.id='jw4-chapter-'+(i+1);
   section.classList.add('jw4-service-card');
  }
  const choices=sections.flatMap(section=>{
   const articles=[...section.querySelectorAll(':scope > .jw2-work-detail')];
   if(articles.length)return articles.map(detail=>[detail,detail.querySelector('h3')?.textContent]);
   return [[section,section.querySelector('h2')?.textContent]];
  });
  if(fragment.querySelector('.annual-topics')){
   choices.splice(0,1,...Array.from(fragment.querySelectorAll('.annual-chapter'),d=>[d,d.querySelector('summary').textContent]));
  }
  const personal=profile?personalPanel(kind,profile,options):null;
  if(personal)choices.unshift([personal,personal.querySelector('h2').textContent]);
  const index=readingIndex(choices);
  hero.after(index);
  if(personal)index.after(personal);
 }
}
export function bindReportPDF(root,title){
 const button=root.querySelector('[data-print]');if(!button)return;
 button.textContent='PDF 저장';
 const output=root.querySelector('[data-report]');
 let previous=null;
 window.addEventListener('beforeprint',()=>{if(root.dataset.finalState!=='ready'||previous)return;const details=[...output.querySelectorAll('details')];previous={title:document.title,states:details.map(d=>[d,d.open])};for(const d of details)d.open=true;document.title='정월재_'+title;});
 window.addEventListener('afterprint',()=>{if(!previous)return;document.title=previous.title;for(const [d,open] of previous.states)d.open=open;previous=null;});
}
