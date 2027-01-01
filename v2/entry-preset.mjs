import {topics} from './choices.mjs?v=270101c';

function prefill(){
 const key=location.hash.slice(1);
 if(!key.startsWith('topic-'))return;
 const service=location.pathname.split('/').pop().replace(/\.html$/,'');
 const choice=topics.flatMap(group=>group[1]).find(([,page,tag])=>page===service&&tag&&key==='topic-'+tag);
 if(!choice)return;
 const form=document.querySelector('main form');
 if(!form)return;
 const options=choice[3];
 const update=field=>field.dispatchEvent(new Event('change',{bubbles:true}));
 const select=(node,value)=>{
  if(!node||![...node.options].some(item=>item.value===value))return false;
  node.value=value;update(node);return true;
 };
 if(options.domain){
  if(select(form.elements.namedItem('domain'),options.domain))select(form.elements.namedItem('situation'),options.situation);
 }else if(options.focus){
  const focus=[...form.querySelectorAll('[name=focus]')].find(el=>el.value===options.focus);
  if(focus&&!form.querySelector('[name=focus]:checked')){focus.checked=true;update(focus);}
 }else if(options.purpose)select(form.querySelector('#quick-purpose'),options.purpose);
 try{history.replaceState(history.state,'',location.pathname+location.search);}catch{}
}
if(document.readyState==='complete')prefill();
else document.addEventListener('DOMContentLoaded',prefill,{once:true});
