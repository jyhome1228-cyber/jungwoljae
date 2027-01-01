import {test, expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';

// Exercise the public flow with synthetic data and a local copy of the deployed site.
// Measure browser events rather than the time spent waiting for the test driver.
const services=['annual','fortune','tomorrow','saju','compatibility','work-money','guide',
 'relationship','ohaeng','lucky-number','moving-day','important-day'];

function monitor(){
 const clock=()=>performance.timeOrigin+performance.now();
 const times=window.readingTimes={files:[],tasks:[]};
 const key='qa.result.click';
 if(globalThis.PerformanceObserver?.supportedEntryTypes?.includes('longtask')){
  new PerformanceObserver(list=>{
   for(const t of list.getEntries())times.tasks.push([performance.timeOrigin+t.startTime,t.duration]);
  }).observe({type:'longtask',buffered:true});
 }
 document.addEventListener('submit',()=>sessionStorage.setItem(key,String(clock())),true);
 document.addEventListener('click',event=>{
  if(event.target.closest('[data-pdf],[data-print],.jw4-top-pdf'))times.download=clock();
  if(event.target.closest('a[download]')&&times.download)times.files.push([times.download,clock()]);
 },true);
 const observer=new MutationObserver(()=>{
  if(times.frame||!document.querySelector('[data-download-text]'))return;
  times.frame=requestAnimationFrame(()=>{
   times.frame=0;
   const button=document.querySelector('[data-download-text]');
   if(!button?.getClientRects().length)return;
   observer.disconnect();
   times.start=Number(sessionStorage.getItem(key));
   times.result=clock();
  });
 });
 observer.observe(document,{attributes:true,childList:true,subtree:true});
}

async function fillForm(page,service){
 await page.goto('/'+service+'.html',{waitUntil:'domcontentloaded'});
 const form=page.locator('main form').first();
 const pair=service==='compatibility';
 const people=pair?form.locator('[data-person]'):form;
 for(let i=0;i<(pair?2:1);i++){
  const scope=people.nth(i);
  const field=n=>scope.locator('['+(pair?'data-field':'name')+'='+n+']');
  await field('name').fill(i?'한여름':'한가람');
  await field('year').selectOption(i?'1998':'2000');
  await field('month').selectOption(i?'05':'02');
  await field('day').selectOption(i?'12':'29');
  if(i)await field('birthTimeUnknown').check();
  else{
   await field('birthTimeUnknown').uncheck();
   await scope.locator('[data-birth-hour]').selectOption('09');
   await scope.locator('[data-birth-minute]').selectOption('30');
  }
 }
 if(service==='guide'){
  await form.locator('[name=domain]').selectOption('work');
  await form.locator('[name=situation]').selectOption('change');
  await form.locator('[name=blocker]').first().check();
 }
 if(service==='work-money')await form.locator('[name=workStatus]').selectOption('business');
 if(service==='important-day')await form.locator('#quick-purpose').selectOption('interview');
 if(service==='moving-day'||service==='relationship'){
  const field=form.locator(service==='moving-day'?'#quick-move-type':'[name=relationshipStatus]').first();
  const value=await field.evaluate(el=>Array.from(el.options).find(o=>o.value&&!o.disabled).value);
  await field.selectOption(value);
 }
 await form.locator('[name=consent]').check();
 await form.locator('[type=submit]').click();
 await expect(page.locator('[data-download-text]').first()).toBeVisible({timeout:25000});
 await page.waitForFunction(()=>window.readingTimes?.result>0);
}

test('result paint and two matching PDF saves',async({page},info)=>{
 test.setTimeout(180000);
 await page.route('**/*',route=>{
  const url=new URL(route.request().url());
  return url.hostname==='127.0.0.1'&&route.request().method()==='GET'?route.continue():route.abort();
 });
 await page.addInitScript(monitor);
 const full=['desktop','mobile'].includes(info.project.name);
 for(const service of full?services:['annual']){
  await test.step(service,async()=>{
   await fillForm(page,service);
   const button=page.locator('[data-print]:visible,[data-pdf]:visible,.jw4-top-pdf:visible').last();
   const files=[];
   for(let i=0;i<2;i++){
    const [dl]=await Promise.all([page.waitForEvent('download',{timeout:25000}),button.click()]);
    const bytes=await readFile(await dl.path());
    expect(bytes.subarray(0,5).toString()).toBe('%PDF-');
    files.push(bytes);
   }
   expect(files[0].equals(files[1])).toBe(true);
   const t=await page.evaluate(()=>window.readingTimes);
   expect(t.start).toBeGreaterThan(0);
   expect(t.files).toHaveLength(2);
   const spans=[[t.start,t.result],...t.files];
   const ms=spans.map(([a,b])=>Math.round(b-a));
   const longest=spans.map(([a,b])=>Math.round(Math.max(0,...t.tasks.filter(([s,d])=>s+d>a&&s<b).map(([,d])=>d))));
   console.log('READING_MS',info.project.name,service,ms.join(','),'LONG_TASK_MS',longest.join(','));
  });
 }
});
