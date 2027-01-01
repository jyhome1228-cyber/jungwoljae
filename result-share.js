(()=>{
  const SERVICE_PATHS={
    '오행 분석':'/ohaeng.html','오늘의 운세':'/fortune.html','내일의 운세':'/tomorrow.html','연애와 인연':'/relationship.html','궁합':'/compatibility.html','일과 재물':'/work-money.html','정월도감':'/guide.html','정월부적':'/talisman.html','행운의 숫자':'/lucky-number.html','중요한 날':'/important-day.html','이사 택일':'/moving-day.html'
  };
  const serviceUrl=s=>new URL(SERVICE_PATHS[s]||'/',location.origin).href;
  const status=(n,m)=>{if(n)n.textContent=m||'';};

  async function copy(value){
    if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(value);return;}
    const ta=document.createElement('textarea');ta.value=value;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{if(!document.execCommand('copy'))throw Error('copy unavailable');}finally{ta.remove();}
  }

  function context(){
    const key=location.pathname.split('/').pop().replace(/(-result)?(\.html)?$/,'.html');
    const service=Object.keys(SERVICE_PATHS).find(k=>SERVICE_PATHS[k]==='/'+key);
    return service?{service}:null;
  }

  async function shareToKakao(c,node){
    const url=serviceUrl(c.service),message=`정월재 · ${c.service}`;
    if(navigator.share){
      try{await navigator.share({title:`정월재 · ${c.service}`,text:message,url});status(node,'공유 메뉴를 열었습니다. 카카오톡을 선택해 공유할 수 있습니다.');return;}
      catch(e){if(e?.name==='AbortError')return;}
    }
    try{await copy(`정월재 · ${c.service}\n${message}\n${url}`);status(node,'카카오톡에 붙여넣을 문구와 링크를 복사했습니다.');}
    catch(e){status(node,'공유하지 못했습니다. 잠시 후 다시 시도해주세요.');}
  }

  async function shareLink(c,node){
    try{await copy(serviceUrl(c.service));status(node,`${c.service} 링크를 복사했습니다.`);}
    catch(e){status(node,'링크를 복사하지 못했습니다. 잠시 후 다시 시도해주세요.');}
  }

  function mount(host){
    if(!host||host.querySelector(':scope > [data-jw-result-share]'))return;
    const box=document.createElement('div');box.className='jw-result-share';box.dataset.jwResultShare='true';
    box.innerHTML='<button type="button" class="jw-share-button is-kakao" data-jw-kakao>서비스 공유</button><button type="button" class="jw-share-button" data-jw-link>링크 복사</button><p class="jw-share-status" role="status" aria-live="polite" data-jw-share-status></p>';
    host.appendChild(box);
    const msg=box.querySelector('[data-jw-share-status]');
    box.querySelector('[data-jw-kakao]').addEventListener('click',()=>{const c=context();if(c)shareToKakao(c,msg);});
    box.querySelector('[data-jw-link]').addEventListener('click',()=>{const c=context();if(c)shareLink(c,msg);});
  }

  function init(){
    mount(document.querySelector('.report-actions,.fortune-actions,.relationship-actions,.work-actions,.guide-actions'));
    const quick=document.querySelector('[data-quick-result]');
    if(quick){const q=()=>{if(!quick.hidden)mount(quick);};q();new MutationObserver(q).observe(quick,{attributes:true,attributeFilter:['hidden']});}
    const modal=document.querySelector('[data-talisman-modal]'),actions=document.querySelector('.talisman-modal-actions');
    if(modal&&actions){const t=()=>{if(!modal.hidden)mount(actions);};t();new MutationObserver(t).observe(modal,{attributes:true,attributeFilter:['hidden','aria-hidden']});}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
