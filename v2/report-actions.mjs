// Local-only report actions. No report content is sent to a server.
export function showActionStatus(root,message){
 let status=root.querySelector('[data-action-feedback]');
 if(!status){status=document.createElement('p');status.className='jw4-action-feedback';status.dataset.actionFeedback='';status.setAttribute('role','status');status.setAttribute('aria-live','polite');root.querySelector('[data-actions]')?.after(status);}
 status.textContent=message;
}
function manualCopy(root,text){
 let panel=root.querySelector('[data-manual-copy]');
 if(!panel){panel=document.createElement('section');panel.dataset.manualCopy='';panel.className='jw4-manual-copy';const label=document.createElement('label');label.textContent='자동 복사가 제한되어 있습니다. 아래 내용을 길게 눌러 복사해 주세요.';const field=document.createElement('textarea');field.readOnly=true;field.rows=5;field.id='jw4-manual-copy-text';label.htmlFor=field.id;const close=document.createElement('button');close.type='button';close.className='jw2-button jw2-button-secondary';close.textContent='닫기';close.addEventListener('click',()=>{panel.hidden=true;root.querySelector('[data-copy]')?.focus();});panel.append(label,field,close);root.querySelector('[data-action-feedback]').after(panel);}
 panel.hidden=false;const field=panel.querySelector('textarea');field.value=text;field.focus();field.select();field.setSelectionRange(0,text.length);
}
export async function copyReport(root,text){
 if(!text)return false;
 try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);showActionStatus(root,'내용을 복사했습니다.');return true;}}catch{}
 const field=document.createElement('textarea');field.value=text;field.readOnly=true;field.style.cssText='position:fixed;left:0;top:0;opacity:0.01;width:1px;height:1px;font-size:16px';document.body.append(field);let copied=false;const previous=document.activeElement;
 try{field.focus({preventScroll:true});field.select();field.setSelectionRange(0,text.length);copied=document.execCommand('copy');}catch{}finally{field.remove();previous?.focus({preventScroll:true});}
 if(copied){showActionStatus(root,'내용을 복사했습니다.');return true;}
 showActionStatus(root,'자동 복사가 제한되어 수동 복사창을 열었습니다.');manualCopy(root,text);return false;
}
export function printReport(root){
 if(root.dataset.finalState!=='ready')return;
 showActionStatus(root,'인쇄 화면에서 PDF로 저장할 수 있습니다. iPhone은 인쇄 미리보기의 공유 메뉴에서 파일에 저장을 선택하세요.');
 try{if(typeof window.print!=='function')throw Error('print unavailable');window.print();}catch{showActionStatus(root,'인쇄 기능을 사용할 수 없습니다. Safari에서 페이지를 열고 공유 메뉴의 인쇄를 이용해 주세요.');}
}
