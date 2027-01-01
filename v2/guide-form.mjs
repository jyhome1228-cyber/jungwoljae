import {mountBasicProfile} from './basic-profile-controls.mjs?v=270101';
import {GUIDE_OPTIONS} from './guide-report.mjs';
const form=document.querySelector('[data-jw2-guide]'),el=n=>form.elements.namedItem(n),status=form.querySelector('[role="status"]');
const fill=(node,items,placeholder='선택')=>{node.replaceChildren(new Option(placeholder,''));for(const [v,t] of items)node.add(new Option(t,v));};
const profile=mountBasicProfile(el,form);
fill(el('domain'),Object.entries(GUIDE_OPTIONS).map(([k,c])=>[k,c.label]),'고민 분야를 선택하세요');
function updateChoices(){
 const c=GUIDE_OPTIONS[el('domain').value];
 fill(el('situation'),c?c.situations.map(x=>[x[0],x[1]]):[],c?'현재 상황을 선택하세요':'고민 분야를 먼저 선택하세요');el('situation').disabled=!c;
 const grid=form.querySelector('[data-blockers]');grid.replaceChildren();
 for(const [v,t] of c?.blockers||[]){const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.name='blocker';input.value=v;label.append(input,document.createTextNode(t));grid.append(label);}
}

el('domain').addEventListener('change',updateChoices);
form.querySelector('[data-blockers]').addEventListener('change',e=>{if(form.querySelectorAll('[name=blocker]:checked').length>2){e.target.checked=false;status.textContent='걱정되는 조건은 최대 두 개를 선택할 수 있습니다.';}else status.textContent='';});


const submit=form.querySelector('[type=submit]');
window.addEventListener('pageshow',()=>{submit.disabled=false;});
form.addEventListener('submit',e=>{e.preventDefault();if(submit.disabled)return;try{
 const domain=el('domain').value,situation=el('situation').value,blockers=[...form.querySelectorAll('[name=blocker]:checked')].map(x=>x.value);
 if(!GUIDE_OPTIONS[domain]?.situations.some(x=>x[0]===situation)||!blockers.length||blockers.length>2)throw Error('고민과 걱정되는 조건을 선택해 주세요.');
 if(!el('consent').checked)throw Error('정보 사용에 동의해 주세요.');
 const p=profile.read();
 sessionStorage.setItem('jungwoljae_guide_input',JSON.stringify({...p,domain,situation,blockers,createdAt:Date.now()}));submit.disabled=true;location.assign('./guide-result.html');
 }catch(e){status.textContent=e.message||'입력 정보를 확인해 주세요.';submit.disabled=false;}});
updateChoices();
