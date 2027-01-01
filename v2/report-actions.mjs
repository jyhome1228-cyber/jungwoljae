import {readReport,textFile,reportAsText} from './report-download.mjs?v=270101b';
import {reportPDF} from './report-pdf.mjs?v=270101b';

const busy = new WeakSet();
const links = new WeakMap();
const pdfSelector = '.jw4-top-pdf,[data-print],[data-pdf]';
const actionSelector = '[data-actions],.action-buttons,.relationship-action-buttons';

function release(root){
  const old=links.get(root);
  if(!old)return;
  URL.revokeObjectURL(old.href);
  old.remove();
  links.delete(root);
}

function feedback(root,message,top=false){
  release(root);
  let status=root.querySelector('[data-action-feedback]');
  if(!status){
    status=document.createElement('p');
    status.className='jw4-action-feedback no-print';
    status.dataset.actionFeedback='';
    status.setAttribute('role','status');
    status.setAttribute('aria-live','polite');
  }
  const location=top && root.querySelector('.jw4-result-heading') || root.querySelector(actionSelector);
  location?.after(status);
  status.textContent=message;
  return status;
}
export function showActionStatus(root,message){feedback(root,message);}

function offerDownload(root,blob,name,status,canPrint){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);
  link.download=name;
  link.textContent='다시 다운로드';
  link.style.textDecoration='underline';
  links.set(root,link);
  status.replaceChildren('다운로드를 요청했어요. ',link);
  if(canPrint && typeof window.print==='function'){
    const print=document.createElement('button');
    print.type='button';
    print.textContent='인쇄';
    print.style.cssText='border:none;background:none;text-decoration:underline;padding:0';
    print.addEventListener('click',()=>window.print());
    status.append(' · ',print);
  }
  link.click();
  // Keep one retry link for webviews that require a new user gesture.
  setTimeout(()=>{
    if(links.get(root)!==link)return;
    release(root);
    status.remove();
  },120000);
}

async function makePDF(report,progress){
  if(typeof Worker==='function' && typeof OffscreenCanvas==='function'){
    let worker,timer;
    try{
      worker=new Worker(new URL('./report-pdf.mjs?v=270101b',import.meta.url),{type:'module'});
      return await new Promise((resolve,reject)=>{
        timer=setTimeout(reject,12000);
        worker.onerror=e=>{e.preventDefault();reject();};
        worker.onmessage=({data})=>{
          if(data.error)reject();
          else if(data.file)resolve(data.file);
          else progress(data.progress);
        };
        worker.postMessage(report);
      });
    }catch{
      // Cached copy also works offline and on browsers that restrict workers.
    }finally{clearTimeout(timer);worker?.terminate();}
  }
  return reportPDF(report,progress);
}

function ready(root){
  if(root.matches('[data-quick-result]'))return !root.hidden && root.querySelector('[data-quick-result-body]')?.childElementCount;
  if(root.matches('[data-ohaeng-result],[data-relationship-result]'))return root.querySelector('[data-meta]')?.childElementCount;
  return root.dataset.finalState==='ready';
}
async function save(root,pdf,top=false){
  if(!ready(root)||busy.has(root))return;
  busy.add(root);
  const controls=[...root.querySelectorAll(pdfSelector+',[data-download-text]')];
  const status=feedback(root,pdf?'PDF를 만들고 있어요.':'텍스트를 준비하고 있어요.',top);
  for(const c of controls)c.disabled=true;
  try{
    const report=readReport(root);
    if(!report.blocks.length)throw Error('empty report');
    let pct=0;
    const file=pdf?await makePDF(report,p=>{
      const next=Math.floor(p*9)*10;
      if(next>pct){pct=next;status.textContent='PDF를 만들고 있어요. '+pct+'%';}
    }):textFile(report);
    if(!ready(root)||!status.isConnected)return;
    const name='정월재_'+report.title.replace(/[^가-힣0-9A-Za-z]+/gu,'_')+(pdf?'.pdf':'.txt');
    offerDownload(root,file,name,status,pdf);
  }catch{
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
    busy.delete(root);
    for(const c of controls)c.disabled=false;
  }
}

// Preserve the existing click handlers for all V2 reports.
export function printReport(root){
  const atTop=document.activeElement?.matches('.jw4-top-pdf') ||
    (document.activeElement===document.body && root.querySelector('.jw4-result-heading')?.getBoundingClientRect().bottom>0);
  return save(root,true,atTop);
}

async function shareForm(root){
  if(!ready(root))return;
  const form=root.querySelector('.jw2-result-error a, [data-back]');
  const href=form?.getAttribute('href') || (root.matches('[data-ohaeng-result]')?'./ohaeng.html':'./relationship.html');
  const url=new URL(href,'https://jungwoljae.com/').href;
  const title='정월재 · '+(root.matches('[data-fortune-result]')?root.querySelector('h1').textContent:document.title.split(/ [—|] /)[0].replace(/ 결과$/,''));
  if(navigator.share){
    try{await navigator.share({title,url});return;}
    catch(error){if(error.name==='AbortError')return;}
  }
  if(await copyReport(root,url))feedback(root,'개인 정보가 없는 운세 입력 페이지 링크를 복사했습니다.');
}

function addControls(root){
  root.querySelector('[data-share]')?.addEventListener('click',()=>shareForm(root));
  const quick=root.matches('[data-quick-result]');
  const legacy=root.matches('[data-ohaeng-result],[data-relationship-result]');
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
    // A new in-page calculation must not offer a previous person's file.
    new MutationObserver(()=>{
      release(root);
      root.querySelector('[data-action-feedback]')?.remove();
    }).observe(root.querySelector('[data-quick-result-body]'),{childList:true});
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
  if(root)addControls(root);
}
function manualCopy(root,text){
 let panel=root.querySelector('[data-manual-copy]');
 if(!panel){panel=document.createElement('section');panel.dataset.manualCopy='';panel.className='jw4-manual-copy';const label=document.createElement('label');label.textContent='자동 복사가 제한되어 있습니다. 아래 내용을 길게 눌러 복사해 주세요.';const field=document.createElement('textarea');field.readOnly=true;field.rows=5;field.id='jw4-manual-copy-text';label.htmlFor=field.id;const close=document.createElement('button');close.type='button';close.className='jw2-button jw2-button-secondary';close.textContent='닫기';close.addEventListener('click',()=>{panel.hidden=true;root.querySelector('[data-copy]')?.focus();});panel.append(label,field,close);root.querySelector('[data-action-feedback]').after(panel);}
 panel.hidden=false;const field=panel.querySelector('textarea');field.value=text;field.focus();field.select();field.setSelectionRange(0,text.length);
}
export async function copyReport(root,text){
 if(root.querySelector('.jw-personal'))text=reportAsText(readReport(root));
 if(!text)return false;
 try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);showActionStatus(root,'내용을 복사했습니다.');return true;}}catch{}
 const field=document.createElement('textarea');field.value=text;field.readOnly=true;field.style.cssText='position:fixed;left:0;top:0;opacity:0.01;width:1px;height:1px;font-size:16px';document.body.append(field);let copied=false;const previous=document.activeElement;
 try{field.focus({preventScroll:true});field.select();field.setSelectionRange(0,text.length);copied=document.execCommand('copy');}catch{}finally{field.remove();previous?.focus({preventScroll:true});}
 if(copied){showActionStatus(root,'내용을 복사했습니다.');return true;}
 showActionStatus(root,'자동 복사가 제한되어 수동 복사창을 열었습니다.');manualCopy(root,text);return false;
}
