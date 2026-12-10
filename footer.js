(()=>{
  const footer=document.querySelector('.site-footer');
  if(!footer) return;

  // Recover transient submit/loading state when a page is restored from the
  // browser back-forward cache. Without this, submitted forms can come back
  // with a disabled aria-busy button or a stale full-screen loader.
  window.addEventListener('pageshow',event=>{
    if(!event.persisted)return;
    document.querySelectorAll('form[data-submitting="true"]').forEach(form=>{
      form.dataset.submitting='false';
      form.querySelectorAll('button[type="submit"][aria-busy="true"],button[type="submit"]:disabled').forEach(button=>{
        button.disabled=false;
        button.removeAttribute('aria-busy');
      });
    });
    document.querySelectorAll('[data-saju-loading],.saju-loading-overlay').forEach(overlay=>{
      overlay.classList.remove('is-visible','is-leaving');
      overlay.hidden=true;
      overlay.setAttribute('hidden','');
      overlay.style.setProperty('display','none','important');
      overlay.style.setProperty('pointer-events','none','important');
    });
    document.body.classList.remove('saju-loading-open','reading-result-pending','menu-open');
    document.documentElement.classList.remove('jw-entry-first','saju-loading-open','reading-result-pending');
    document.body.style.removeProperty('overflow');
    document.documentElement.style.removeProperty('overflow');
    document.querySelectorAll('main[aria-busy="true"]').forEach(main=>main.removeAttribute('aria-busy'));
  });

  // Keep the global cohesion layer that unifies all page geometry.
  if(!document.querySelector('link[data-site-cohesion]')){
    const cohesion=document.createElement('link');
    cohesion.rel='stylesheet';
    cohesion.href='./site-cohesion-v19.css?v=20260911-1545';
    cohesion.dataset.siteCohesion='true';
    document.head.appendChild(cohesion);
  }

  // Homepage final-pass fixes must run after the shared runtime theme files.
  const currentFile=location.pathname.split('/').pop()||'index.html';
  if(currentFile==='index.html' && !document.getElementById('home-hero-contrast-fix')){
    const style=document.createElement('style');
    style.id='home-hero-contrast-fix';
    style.textContent=`
      .home-image-hero .home-image-hero-copy,
      .home-image-hero .home-image-hero-copy .eyebrow,
      .home-image-hero .home-image-hero-copy h1,
      .home-image-hero .home-image-hero-copy > p:not(.eyebrow){
        color:#fff!important;
      }
      .home-image-hero .button.secondary{
        color:#fff!important;
      }

      .home-services .service-visual-card[href="./guide.html"]{
        grid-column:auto!important;
        grid-row:auto!important;
        width:auto!important;
        min-width:0!important;
        background-color:#3a2e2c!important;
        background-image:url('https://nineworksdatabase.planus253.workers.dev/cdn/uncategorized/20260908-101633-996b4914-fc05-4d0f-a690-8f4b684c6a0b-67d8544d.webp')!important;
        background-position:center!important;
        background-size:cover!important;
        background-repeat:no-repeat!important;
      }
      .home-services .service-visual-card[href="./guide.html"]::before{
        background:linear-gradient(to top,rgba(20,12,12,.94) 0%,rgba(20,12,12,.56) 38%,rgba(20,12,12,.14) 72%,rgba(20,12,12,.05) 100%)!important;
      }
      .home-services .service-visual-card[href="./guide.html"]::after{
        content:none!important;
        display:none!important;
      }
    `;
    document.head.appendChild(style);

    const main=document.querySelector('main#main');
    if(main){
      const walker=document.createTreeWalker(main,NodeFilter.SHOW_TEXT);
      const nodes=[];
      let node;
      while((node=walker.nextNode()))nodes.push(node);
      nodes.forEach(textNode=>{
        const before=textNode.nodeValue||'';
        const after=before.replace(/무료로\s*/g,'').replace(/무료\s*/g,'');
        if(after!==before)textNode.nodeValue=after;
      });
      const serviceLabel=main.querySelector('.home-services .section-label');
      if(serviceLabel && serviceLabel.textContent.trim()==='FREE SERVICES')serviceLabel.textContent='SERVICES';
    }

    document.title='오늘의 운세·궁합·오행 | 정월재';
    const setMeta=(selector,value)=>{const el=document.querySelector(selector);if(el)el.setAttribute('content',value);};
    setMeta('meta[name="description"]','정월재에서 오행 분석, 오늘의 운세, 내일의 운세, 궁합, 연애·인연, 일·재물, 택일을 쉽고 차분하게 확인하세요.');
    setMeta('meta[name="keywords"]','정월재,운세,오늘의운세,오늘의 운세,내일의운세,내일의 운세,궁합,사주궁합,오행분석,오행 분석,오행,음양오행,연애운,인연운,재물운,직업운,택일,이사택일');
    setMeta('meta[property="og:title"]','오늘의 운세·궁합·오행 | 정월재');
    setMeta('meta[name="twitter:title"]','오늘의 운세·궁합·오행 | 정월재');
    setMeta('meta[name="twitter:description"]','오행 분석과 오늘·내일 운세, 궁합, 재물운, 택일을 확인하세요.');
  }

  // Restore the original branded footer design.
  footer.dataset.enhanced='true';
  const year=new Date().getFullYear();
  footer.innerHTML=`
    <div class="container footer-shell jw4-legacy-footer">
      <a class="jw4-footer-brand" href="./index.html"><img src="./logo.svg" alt="" width="30" height="30"><strong>정월재</strong></a>
      <p class="jw4-footer-description">일상 속에서 만나는 전통 명리 이야기. 누구나 무료로 이용할 수 있습니다.</p>
      <nav class="jw4-footer-links" aria-label="하단 메뉴"><a href="./index.html#services">전체 운세</a><a href="./about.html">정월재 소개</a><a href="./privacy.html">개인정보처리방침</a></nav>
      <p class="jw4-footer-bottom">운세는 전통 명리의 상징을 바탕으로 한 참고 콘텐츠입니다.<br>© ${year} JEONGWOLJAE · 대표자 박재영</p>
    </div>`;

  // Explicit guard so the restored footer cannot be flattened by later global styles.
  if(!document.getElementById('footer-restore-guard')){
    const style=document.createElement('style');
    style.id='footer-restore-guard';
    style.textContent=`
      .site-footer{display:block!important;visibility:visible!important;opacity:1!important;margin-top:32px!important;padding:32px 0 24px!important;background:#F8F7F5!important;color:#655C56!important;border-top:1px solid #EEEAE5!important}
      .site-footer .footer-shell{display:grid!important;gap:16px!important;width:min(calc(100% - 64px),756px)!important;max-width:756px!important;margin-inline:auto!important}.site-footer .jw4-footer-brand{display:flex!important;align-items:center;gap:10px;color:#543A3A!important;font-size:16px;font-weight:700}.site-footer .jw4-footer-brand img{width:30px;height:30px;object-fit:contain}.site-footer .jw4-footer-description{font-size:13px!important;line-height:1.65!important;color:#655C56!important;margin:0!important}.site-footer .jw4-footer-links{display:flex!important;flex-wrap:wrap;gap:10px 20px}.site-footer .jw4-footer-links a{font-size:13px!important;color:#302723!important}.site-footer .jw4-footer-bottom{border-top:1px solid #E6E1DB;padding-top:14px;font-size:11px!important;line-height:1.65!important;color:#655C56!important;margin:0!important}
      
      @media(max-width:600px){.site-footer{margin-top:24px!important;padding:28px 0 20px!important}.site-footer .footer-shell{width:calc(100% - 40px)!important}}
    `;
    document.head.appendChild(style);
  }
})();
