import {readReport,readReportInSlices,textFile,reportAsText} from './report-download.mjs?v=270101j';
import {reportPDF,printAssets} from './report-pdf.mjs?v=270101k';

// Retain at most one completed PDF for this reading, in memory only.
// Compare the exported content so toggling details or a month still hits the cache.
const jobs = new WeakMap();
const recent = new WeakMap();
function sameContent(previous,report){
  return previous?.title===report.title && previous.blocks.length===report.blocks.length &&
    previous.blocks.every(({style,text},i)=>style===report.blocks[i].style && text===report.blocks[i].text);
}
function forgetPDF(root){
  clearTimeout(recent.get(root)?.timer);
  recent.delete(root);
}
function rememberPDF(root,report,file){
  forgetPDF(root);
  recent.set(root,{report,file,timer:setTimeout(()=>forgetPDF(root),120000)});
}
// Extract the long annual reading in small idle slices. Never send its
// text to the PDF worker until the visitor explicitly requests a download.
const prepared=new WeakMap();
function discardReading(root){
  const entry=prepared.get(root);
  if(!entry)return;
  prepared.delete(root);
  entry.observer.disconnect();
  entry.controller.abort();
  clearTimeout(entry.timer);
}
// Notices are inserted next to the heading. They are controls, never
// content, and must not invalidate the snapshot they are downloading.
function changed(records){
  return records.some(({target,addedNodes,removedNodes,type,attributeName,oldValue})=>{
    const owner=target.nodeType===Node.ELEMENT_NODE?target:target.parentElement;
    if(owner?.closest('nav,button,[data-action-feedback]'))return false;
    // All months are exported, whether or not a tab is selected.
    if(attributeName==='class' && target.matches('.annual-month') &&
      oldValue?.replace(/\bis-current\b/g,'').trim()===target.className.replace(/\bis-current\b/g,'').trim())return false;
    if(type!=='childList')return true;
    return [...addedNodes,...removedNodes].some(n=>!n.matches?.('[data-action-feedback]'));
  });
}
function annualReading(root){
  const content=root.querySelector('[data-report]');
  const old=prepared.get(root);
  if(old && old.content===content && !changed(old.observer.takeRecords()))return old.result;
  discardReading(root);
  const controller=new AbortController();
  const observer=new MutationObserver(records=>{
    if(changed(records))discardReading(root);
  });
  observer.observe(content,{subtree:true,childList:true,characterData:true,attributes:true,attributeOldValue:true,
    attributeFilter:['class','role','data-no-export','data-actions','data-meta']});
  const result=readReportInSlices(root,controller.signal);
  const timer=setTimeout(()=>discardReading(root),120000);
  prepared.set(root,{content,observer,controller,result,timer});
  return result;
}

const links = new WeakMap();
const pdfSelector = '.jw4-top-pdf,[data-print],[data-pdf]';
const actionSelector = '[data-actions],.action-buttons,.relationship-action-buttons';

function release(root){
  const old=links.get(root);
  if(!old)return;
  clearTimeout(old.timer);
  old.stopPreview?.();
  URL.revokeObjectURL(old.link.href);
  old.link.remove();
  links.delete(root);
}

function feedback(root,message,top=false){
  release(root);
  root.querySelector('[data-manual-copy]')?.remove();
  let status=root.querySelector('[data-action-feedback]');
  if(!status){
    status=document.createElement('p');
    status.className='jw4-action-feedback no-print';
    status.dataset.actionFeedback='';
    status.setAttribute('role','status');
    status.setAttribute('aria-live','polite');
  }
  const location=top && root.querySelector('.jw4-result-heading') || root.querySelector(actionSelector);
  status.toggleAttribute('data-annual-download',top && root.hasAttribute('data-annual-result'));
  location?.after(status);
  status.textContent=message;
  return status;
}
export function showActionStatus(root,message){feedback(root,message);}

// A status inserted between the title and cover displaced every chapter twice.
// Keep the retry controls available at the end once the reader moves on.
function previewDownload(root,status,entry){
  const controller=new AbortController();
  const {signal}=controller;
  const close=document.createElement('button');
  close.type='button';
  close.textContent='닫기';
  close.setAttribute('aria-label','다운로드 안내 닫기');
  status.append(close);
  function settle(){
    if(links.get(root)!==entry)return;
    entry.stopPreview();
    status.removeAttribute('data-annual-download');
    close.remove();
    root.querySelector(actionSelector)?.after(status);
  }
  function dismiss(){
    if(!status.contains(document.activeElement))settle();
  }
  const timer=setTimeout(dismiss,9000);
  entry.stopPreview=()=>{clearTimeout(timer);controller.abort();};
  close.addEventListener('click',()=>{
    settle();
    root.querySelector('.jw4-top-pdf')?.focus({preventScroll:true});
  },{signal});
  window.addEventListener('scroll',dismiss,{passive:true,signal});
}
function offerDownload(root,blob,name,status,canPrint){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);
  link.download=name;
  link.textContent='다시 다운로드';
  link.style.textDecoration='underline';
  const entry={link};
  links.set(root,entry);
  const preview=status.hasAttribute('data-annual-download');
  if(preview)link.textContent='다시 받기';
  status.replaceChildren(preview?'PDF 준비 완료':'다운로드를 요청했어요. ',link);
  if(canPrint && typeof window.print==='function'){
    const print=document.createElement('button');
    print.type='button';
    print.textContent='인쇄';
    print.style.cssText='border:none;background:none;text-decoration:underline;padding:0';
    print.addEventListener('click',()=>window.print());
    if(!preview)status.append(' · ');
    status.append(print);
  }
  if(preview)previewDownload(root,status,entry);
  link.click();
  // Keep one retry link for webviews that require a new user gesture.
  entry.timer=setTimeout(()=>{
    if(links.get(root)!==entry)return;
    release(root);
    status.remove();
  },120000);
}

// One idle, empty worker per page. No report is sent before an explicit save.
let idleWorker=null,workerExpiry;
// The vector font path needs no canvas. Unpacked glyphs can still fall
// back to the time-sliced main-thread renderer on older WebKit.
const workerSupported=()=>typeof Worker==='function';
function createWorker(){
  return new Worker(new URL('./report-pdf.mjs?v=270101k',import.meta.url),{type:'module'});
}
function releaseWorker(){
  clearTimeout(workerExpiry);
  idleWorker?.terminate();
  idleWorker=null;
}
function warmWorker(){
  if(idleWorker||!workerSupported()||document.hidden)return;
  try{
    const worker=createWorker();
    idleWorker=worker;
    worker.onerror=e=>{
      e.preventDefault();
      if(idleWorker===worker)releaseWorker();
    };
    workerExpiry=setTimeout(releaseWorker,45000);
  }catch{/* A browser may restrict workers. The export has a local fallback. */}
}
async function makePDF(report,progress,signal){
  if(signal.aborted)throw Error('cancelled');
  let worker,timer,cancel,started=false,stalled=false;
  try{
    // Start the resource request and worker compilation in parallel on a cold save.
    const assets=printAssets(report.title==='2027년 신년운세');
    if(workerSupported()){
      try{
        if(idleWorker){
          clearTimeout(workerExpiry);
          worker=idleWorker;idleWorker=null;
        }else worker=createWorker();
        worker.onerror=e=>{e.preventDefault();worker?.terminate();worker=null;};
      }catch{/* fall through */}
    }
    // Cancel this job promptly even when the shared print assets are
    // still in flight. A retry can continue using those same requests.
    const cancelled=new Promise((_,reject)=>{
      cancel=()=>reject(new Error('cancelled'));
      signal.addEventListener('abort',cancel,{once:true});
    });
    report={...report,assets:await Promise.race([assets,cancelled])};
    signal.removeEventListener('abort',cancel);
    if(signal.aborted)throw Error('cancelled');
    if(worker){
      return await new Promise((resolve,reject)=>{
        cancel=()=>reject(new Error('cancelled'));
        signal.addEventListener('abort',cancel,{once:true});
        // Watch for lost workers. Never restart a slow but progressing export on
        // the UI thread, which would repeat all work after the previous timeout.
        function watch(){
          clearTimeout(timer);
          // If a network/cache miss prevents startup, the already-imported
          // main-thread module can still render from the current snapshot.
          timer=setTimeout(()=>{stalled=started;reject(new Error('worker stalled'));},started?12000:3000);
        }
        watch();
        worker.onerror=e=>{e.preventDefault();reject(new Error('worker unavailable'));};
        worker.onmessageerror=()=>reject(new Error('worker transfer failed'));
        worker.onmessage=({data})=>{
          started=true;
          if(data.error)reject(new Error('canvas unavailable'));
          else if(data.file)resolve(data.file);
          else{watch();progress(data.progress);}
        };
        worker.postMessage(report);
      });
    }
  }catch(error){
    if(signal.aborted||stalled)throw error;
    // A restricted worker can still use the time-sliced renderer on this page.
  }finally{
    clearTimeout(timer);
    if(cancel)signal.removeEventListener('abort',cancel);
    worker?.terminate();
  }
  return reportPDF(report,progress,signal);
}

function invalidate(root){
  discardReading(root);
  jobs.get(root)?.abort();
  forgetPDF(root);
  release(root);
  root.querySelector('[data-action-feedback]')?.remove();
  root.querySelector('[data-manual-copy]')?.remove();
}

function ready(root){
  if(root.matches('[data-quick-result]'))return !root.hidden && root.querySelector('[data-quick-result-body]')?.childElementCount;
  if(root.matches('[data-ohaeng-result],[data-relationship-result]'))return root.querySelector('[data-meta]')?.childElementCount;
  return root.dataset.finalState==='ready';
}
async function save(root,pdf,top=false){
  if(!ready(root)||jobs.has(root))return;
  const controller=new AbortController();
  const {signal}=controller;
  jobs.set(root,controller);
  const controls=[...root.querySelectorAll(pdfSelector+',[data-download-text],[data-copy],[data-share]')].filter(c=>!c.disabled);
  const source=document.activeElement;
  for(const c of controls)c.disabled=true;
  const status=feedback(root,pdf?'PDF를 만들고 있어요.':'텍스트를 준비하고 있어요.',top);
  try{
    const annual=pdf&&root.hasAttribute('data-annual-result');
    const reading=annual?annualReading(root):null;
    const report=annual?await reading:readReport(root);
    if(signal.aborted||!ready(root)||!status.isConnected)return;
    if(!report||(annual&&prepared.get(root)?.result!==reading))throw Error('reading changed');
    if(!report.blocks.length)throw Error('empty report');
    const cached=recent.get(root);
    let file;
    if(!pdf)file=textFile(report);
    else if(cached&&sameContent(cached.report,report))file=cached.file;
    else{
      forgetPDF(root);
      const message=document.createElement('span');
      const percent=document.createElement('span');
      percent.setAttribute('aria-hidden','true');
      message.append('PDF를 만들고 있어요.',percent);
      const cancel=document.createElement('button');
      cancel.type='button';
      cancel.dataset.cancelDownload='';
      cancel.textContent='취소';
      cancel.setAttribute('aria-label','PDF 만들기 취소');
      cancel.style.cssText='border:none;background:none;color:inherit;font:inherit;text-decoration:underline;padding:8px 12px;cursor:pointer';
      cancel.addEventListener('click',()=>controller.abort(),{once:true});
      status.replaceChildren(message,' ',cancel);
      let pct=0;
      file=await makePDF(report,p=>{
        const next=Math.floor(p*9)*10;
        if(next>pct){pct=next;percent.textContent=' '+pct+'%';}
      },signal);
    }
    if(signal.aborted||!ready(root)||!status.isConnected)return;
    if(pdf&&file!==cached?.file)rememberPDF(root,report,file);
    const name='정월재_'+report.title.replace(/[^가-힣0-9A-Za-z]+/gu,'_')+(pdf?'.pdf':'.txt');
    offerDownload(root,file,name,status,pdf);
  }catch{
    if(!status.isConnected)return;
    if(signal.aborted){
      status.textContent='PDF 만들기를 취소했어요.';
      if(status.hasAttribute('data-annual-download')){
        const text=status.textContent;
        setTimeout(()=>{if(status.textContent===text)status.remove()},3000);
      }
      return;
    }
    if(status.hasAttribute('data-annual-download'))status.removeAttribute('data-annual-download');
    status.textContent='다운로드를 시작하지 못했어요. ';
    if(pdf && typeof window.print==='function'){
      const print=document.createElement('button');
      print.type='button';
      print.textContent='인쇄 화면에서 PDF 저장';
      print.className='jw2-button jw2-button-secondary';
      print.addEventListener('click',()=>window.print());
      status.append(print);
    }else status.append('브라우저의 다운로드 설정을 확인해 주세요.');
  }finally{
    jobs.delete(root);
    for(const c of controls)c.disabled=false;
    if(signal.aborted&&status.isConnected&&controls.includes(source))source.focus({preventScroll:true});
  }
}

// Preserve the existing click handlers for all V2 reports.
export function printReport(root){
  // The heading button calls save directly. Footer buttons on touch
  // screens need no layout query to infer which button was pressed.
  return save(root,true);
}

async function shareForm(root){
  if(!ready(root))return;
  root.querySelector('[data-manual-copy]')?.remove();
  const form=root.querySelector('.jw2-result-error a, [data-back]');
  const href=form?.getAttribute('href') || (root.matches('[data-ohaeng-result]')?'./ohaeng.html':'./relationship.html');
  const url=new URL(href,'https://jungwoljae.com/').href;
  const title='정월재 · '+(root.matches('[data-fortune-result]')?root.querySelector('h1').textContent:document.title.split(/ [—|] /)[0].replace(/ 결과$/,''));
  if(navigator.share){
    try{await navigator.share({title,url});return;}
    catch(error){if(error.name==='AbortError')return;}
  }
  await copyText(root,url,'개인 정보가 없는 운세 입력 페이지 링크를 복사했습니다.');
}

function addControls(root){
  root.querySelector('[data-share]')?.addEventListener('click',()=>shareForm(root));
  const quick=root.matches('[data-quick-result]');
  const legacy=root.matches('[data-ohaeng-result],[data-relationship-result]');
  // A new in-page calculation must not complete or offer a previous person's file.
  const observer=new MutationObserver(()=>invalidate(root));
  observer.observe(root,{attributes:true,attributeFilter:[quick?'hidden':'data-final-state']});
  const content=quick?root.querySelector('[data-quick-result-body]'):legacy?root.querySelector('[data-meta]'):null;
  if(content)observer.observe(content,{childList:true});
  window.addEventListener('pagehide',()=>invalidate(root));
  let pdf=root.querySelector('[data-print],[data-pdf]');
  if(quick){
    const actions=document.createElement('div');
    actions.className='jw2-result-actions no-print';
    actions.dataset.actions='';
    pdf=document.createElement('button');
    pdf.type='button';
    pdf.className='jw2-button jw2-button-secondary';
    pdf.dataset.print='';
    actions.append(pdf);
    root.append(actions);
    pdf.addEventListener('click',()=>save(root,true));
  }
  if(!pdf || root.querySelector('[data-download-text]'))return;
  pdf.textContent='PDF 저장';
  const txt=document.createElement('button');
  txt.type='button';
  txt.className=pdf.className;
  txt.dataset.downloadText='';
  txt.textContent='텍스트 저장';
  txt.addEventListener('click',()=>save(root,false));
  pdf.before(txt);
  if(legacy){
    pdf.addEventListener('click',()=>save(root,true));
    root.querySelector('[data-copy]').textContent='내용 복사';
    addReportHeading(root);
  }
}
export function addReportHeading(fragment){
  const heading=fragment.querySelector('h1');
  if(!heading||fragment.querySelector('.jw4-top-pdf'))return;
  const row=document.createElement('div'),button=document.createElement('button');
  row.className='jw4-result-heading';
  button.type='button';
  button.className='jw2-button jw2-button-secondary jw4-top-pdf no-print';
  button.textContent='PDF 저장';
  button.addEventListener('click',()=>save(button.closest('main'),true,true));
  heading.replaceWith(row);
  row.append(heading,button);
}

if(typeof document!=='undefined'){
  const root=document.querySelector('main.jw2-reading,main[data-relationship-result],main[data-ohaeng-result],[data-quick-result]');
  if(root){
    addControls(root);
    if(!navigator.connection?.saveData){
      const annual=root.hasAttribute('data-annual-result');
      const warm=()=>{
        if(!ready(root)||document.hidden)return;
        if(!annual)void printAssets(false);
        else if(!jobs.has(root)&&!recent.has(root))void annualReading(root).catch(()=>discardReading(root));
        if(!jobs.has(root)&&!recent.has(root))warmWorker();
      };
      let scheduled=false;
      function schedule(){
        if(scheduled||!ready(root)||document.hidden)return;
        // Start the two static print resources as soon as a valid annual
        // report exists. An immediate tap shares these same pending requests.
        if(annual)void printAssets(true);
        scheduled=true;
        const run=()=>{scheduled=false;warm();};
        if('requestIdleCallback' in window)window.requestIdleCallback(run,{timeout:1000});
        else setTimeout(run,80);
      }
      const observer=new MutationObserver(schedule);
      observer.observe(root,{attributes:true,attributeFilter:['data-final-state','hidden']});
      const meta=root.querySelector('[data-meta]');
      if(meta)observer.observe(meta,{childList:true});
      schedule();
      root.addEventListener('pointerover',e=>{
        if(e.target.closest?.(pdfSelector))schedule();
      },{passive:true});
      window.addEventListener('pagehide',releaseWorker);
    }
  }
}
function manualCopy(root,text){
 let panel=root.querySelector('[data-manual-copy]');
 if(!panel){panel=document.createElement('section');panel.dataset.manualCopy='';panel.className='jw4-manual-copy';const label=document.createElement('label');label.textContent='자동 복사가 제한되어 있습니다. 아래 내용을 길게 눌러 복사해 주세요.';const field=document.createElement('textarea');field.readOnly=true;field.rows=5;field.id='jw4-manual-copy-text';label.htmlFor=field.id;const close=document.createElement('button');close.type='button';close.className='jw2-button jw2-button-secondary';close.textContent='닫기';close.addEventListener('click',()=>{panel.hidden=true;root.querySelector('[data-copy]')?.focus();});panel.append(label,field,close);root.querySelector('[data-action-feedback]').after(panel);}
 panel.hidden=false;const field=panel.querySelector('textarea');field.value=text;field.focus();field.select();field.setSelectionRange(0,text.length);
}
export function copyReport(root,text){
 if(text===undefined||root.querySelector('.jw-personal'))text=reportAsText(readReport(root));
 return copyText(root,text,'내용을 복사했습니다.');
}

// Sharing a public form must never substitute the private report text.
async function copyText(root,text,success){
 root.querySelector('[data-manual-copy]')?.remove();
 if(!text)return false;
 try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);showActionStatus(root,success);return true;}}catch{}
 const field=document.createElement('textarea');field.value=text;field.readOnly=true;field.style.cssText='position:fixed;left:0;top:0;opacity:0.01;width:1px;height:1px;font-size:16px';document.body.append(field);let copied=false;const previous=document.activeElement;
 try{field.focus({preventScroll:true});field.select();field.setSelectionRange(0,text.length);copied=document.execCommand('copy');}catch{}finally{field.remove();previous?.focus({preventScroll:true});}
 if(copied){showActionStatus(root,success);return true;}
 showActionStatus(root,'자동 복사가 제한되어 수동 복사창을 열었습니다.');manualCopy(root,text);return false;
}
