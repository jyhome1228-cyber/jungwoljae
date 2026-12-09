(()=>{
  const file=(location.pathname.split('/').pop()||'').toLowerCase();
  if(file!=='fortune-result.html')return;

  let input={};
  try{input=JSON.parse(sessionStorage.getItem('jungwoljae_fortune_input')||'{}');}catch(e){}
  const tomorrow=input.mode==='tomorrow';
  const startedAt=Date.now();
  const MIN_VISIBLE=400;
  const HARD_CLOSE=12000;
  let closed=false;
  let closeTimer=null;

  const overlay=document.createElement('div');
  overlay.className='saju-loading-overlay is-visible';
  overlay.dataset.sajuLoading='';
  overlay.setAttribute('role','status');
  overlay.setAttribute('aria-live','polite');
  overlay.setAttribute('aria-label',tomorrow?'내일의 운세 준비 중':'오늘의 운세 준비 중');
  overlay.innerHTML=`
    <div class="saju-loading-inner">
      <div class="saju-loading-mark" aria-hidden="true">
        <span class="saju-loading-ring"></span>
        <span class="saju-loading-ring"></span>
        <img class="saju-loading-logo" src="./logo.svg?v=20260911-1955" alt="" />
      </div>
      <p class="saju-loading-eyebrow">JUNGWOLJAE · ${tomorrow?'TOMORROW':'DAILY'} FORTUNE</p>
      <h2 class="saju-loading-title">${tomorrow?'내일의 흐름을 신중하게 정리하고 있습니다.':'오늘의 흐름을 신중하게 정리하고 있습니다.'}</h2>
      <p class="saju-loading-message" data-fortune-loader-message>${tomorrow?'내 사주와 내일의 흐름을 맞춰보고 있습니다.':'내 사주와 오늘의 흐름을 맞춰보고 있습니다.'}</p>
      <div class="saju-loading-dots" aria-hidden="true"><span></span><span></span><span></span></div>
    </div>`;
  document.body.appendChild(overlay);
  document.body.classList.add('saju-loading-open');

  const message=overlay.querySelector('[data-fortune-loader-message]');
  const messages=tomorrow
    ? ['입력 정보를 확인하고 있습니다.','운세 결과를 불러오는 중입니다.','연결에 시간이 걸리고 있습니다.']
    : ['입력 정보를 확인하고 있습니다.','운세 결과를 불러오는 중입니다.','연결에 시간이 걸리고 있습니다.'];
  setTimeout(()=>{if(!closed&&message)message.textContent=messages[1];},1050);
  setTimeout(()=>{if(!closed&&message)message.textContent=messages[2];},2200);

  function finish(reason='ready'){
    if(closed)return;
    const root=document.querySelector('[data-fortune-result]');
    const state=root?.dataset.finalState;
    if(reason!=='hard-timeout'&&state!=='ready'&&state!=='error')return;
    if(reason==='hard-timeout'&&state==='loading'){
      const container=root.querySelector('.fortune-result-container')||root;
      const notice=document.createElement('section');
      notice.setAttribute('role','alert');
      notice.style.cssText='padding:32px 20px;max-width:640px;margin:auto';
      const heading=document.createElement('h2');
      heading.textContent='운세 결과를 불러오지 못했습니다.';
      const copy=document.createElement('p');
      copy.textContent='연결 상태를 확인한 뒤 다시 시도해 주세요.';
      const retry=document.createElement('button');
      retry.type='button';retry.className='fortune-button primary';
      retry.textContent='다시 시도';retry.addEventListener('click',()=>location.reload());
      const back=document.createElement('a');
      back.href=tomorrow?'./tomorrow.html':'./fortune.html';
      back.textContent='다시 입력하기';back.style.marginLeft='16px';
      notice.append(heading,copy,retry,back);
      container.before(notice);
      container.hidden=true;
      const recover=()=>{
        if(root.dataset.finalState==='ready'||root.dataset.finalState==='error'){
          notice.remove();container.hidden=false;
          window.removeEventListener('jw:fortune-rendered',recover);
          window.removeEventListener('jw:result-ready',recover);
        }
      };
      window.addEventListener('jw:fortune-rendered',recover);
      window.addEventListener('jw:result-ready',recover);
      window.dispatchEvent(new CustomEvent('jw:fortune-load-timeout'));
    }
    const elapsed=Date.now()-startedAt;
    if(elapsed<MIN_VISIBLE){
      clearTimeout(closeTimer);
      closeTimer=setTimeout(()=>finish(reason),MIN_VISIBLE-elapsed);
      return;
    }
    closed=true;
    window.__jwFortuneLoaderClosed=true;
    overlay.classList.add('is-leaving');
    setTimeout(()=>{
      overlay.classList.remove('is-visible','is-leaving');
      overlay.hidden=true;
      overlay.style.display='none';
      document.body.classList.remove('saju-loading-open','reading-result-pending');
      document.documentElement.classList.remove('saju-loading-open','reading-result-pending');
    },260);
  }

  window.__jwFinishFortuneLoader=finish;
  window.addEventListener('jw:fortune-rendered',()=>finish('fortune-rendered'));
  window.addEventListener('jw:result-ready',()=>finish('result-ready'));
  setTimeout(()=>finish('hard-timeout'),HARD_CLOSE);
})();
