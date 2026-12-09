// A result entry must settle even if a local module request never completes.
(function(){
 const root=document.querySelector('main[data-fortune-result],main[data-guide-result],main[data-natal-result],main[data-pair-result],main[data-work-result],main[data-annual-result]');
 if(!root)return;
 const status=root.querySelector('[role=status]'),output=root.querySelector('[data-report]'),actions=root.querySelector('[data-actions]');
 let timer;
 function fail(){
  if(root.dataset.finalState==='ready')return;
  root.dataset.bootExpired='true';root.dataset.finalState='error';root.dataset.calculationStatus='failed';root.setAttribute('aria-busy','false');
  if(output){output.hidden=true;output.replaceChildren();}if(actions)actions.hidden=true;
  if(status)status.textContent='화면 연결 시간이 초과되었습니다. 페이지를 새로고침하거나 다시 입력해 주세요.';
  const retry=root.querySelector('[data-retry]');if(retry){retry.hidden=false;retry.addEventListener('click',()=>location.reload(),{once:true});}
 }
 root.dataset.finalState='loading';
 timer=setTimeout(fail,20000);
 // Watch only initial boot; renderer retries are managed by the module's own timeout.
 const observer=new MutationObserver(()=>{if(['ready','error'].includes(root.dataset.finalState)){clearTimeout(timer);observer.disconnect();}});
 observer.observe(root,{attributes:true,attributeFilter:['data-final-state']});
})();
