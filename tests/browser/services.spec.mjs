import {test,expect} from '@playwright/test';
const services=[['fortune','fortune-result'],['tomorrow','fortune-result'],['saju','saju-result'],['work-money','work-money-result'],['annual','annual-result'],['guide','guide-result'],['compatibility','compatibility-report']];
test.beforeEach(async({page})=>{
 // Use the actual local calendar. Isolate external requests, including production Firebase.
 await page.route('**/*',route=>{
  const u=new URL(route.request().url());
  if(u.hostname!=='127.0.0.1'||(page.__qaCalculatorUnavailable&&u.pathname.includes('manseryeok')))return route.abort();
  return route.continue();
 });
});
async function width(page){expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);}
// Check the actual content edges, including the sticky header, on every viewport.
async function alignedFrame(page,...selectors){
 const viewport=await page.evaluate(()=>document.documentElement.clientWidth);
 const gutter=viewport<=360?16:viewport<=700?20:viewport<=880?24:32;
 const expected=Math.min(848,viewport-2*gutter);
 for(const selector of ['.jw2-header-inner',...selectors,'.jw2-footer .jw2-shell']){
  const box=await page.locator(selector).boundingBox();
  expect(box,selector).not.toBeNull();
  expect(box.width,selector).toBeCloseTo(expected,0);
  expect(box.x,selector).toBeCloseTo((viewport-expected)/2,0);
 }
}
async function openHome(page){
 await page.goto('/');
 const invite=page.locator('#annual-invite');
 if(await invite.isVisible())await invite.locator('[data-invite-close]').click();
}
async function profile(root,attr='name'){
 const f=n=>root.locator('['+attr+'="'+n+'"]');
 await f('name').fill('QA synthetic');
 await f('year').selectOption('2000');await f('month').selectOption('02');await f('day').selectOption('29');
 await f('birthTimeUnknown').check();
}
async function chooseFirst(locator){const value=await locator.locator('option').evaluateAll(xs=>xs.find(x=>x.value&&!x.disabled)?.value);expect(value).toBeTruthy();await locator.selectOption(value);}
for(const [input,result] of services)test(input+' input to output',async({page})=>{
 await page.goto('/'+input+'.html');
 const form=page.locator('main form');await width(page);await expect(form.locator('[data-load],[data-save],[data-delete],[data-member-load],[data-member],[data-local]')).toHaveCount(0);
 if(input==='compatibility'){for(const root of await form.locator('[data-person]').all())await profile(root,'data-field');}
 else{await profile(form);if(input==='guide'){await chooseFirst(form.locator('[name=domain]'));await chooseFirst(form.locator('[name=situation]'));await form.locator('[name=blocker]').first().check();}if(input==='work-money')await chooseFirst(form.locator('[name=workStatus]'));}
 await form.locator('[name=consent]').check();await form.locator('[type=submit]').click();
 await expect(page).toHaveURL(new RegExp('/'+result+'\\.html$'));
 await expect(page.locator('main')).toHaveAttribute('data-final-state','ready',{timeout:25000});
 await expect(page.locator('[data-report]')).toBeVisible();await expect(page.locator('[data-report]')).not.toBeEmpty();
 await expect(page.locator('[data-save],[data-save-reading]')).toHaveCount(0);
 await alignedFrame(page,'main.jw2-reading','.jw-chapter-index');
 if(input==='fortune'||input==='tomorrow'){
  await expect(page.locator('.jw4-index-row')).toHaveCount(5);
  await expect(page.locator('.jw4-lucky-ball')).toHaveCount(6);
  await expect(page.locator('.jw4-reading-card')).toHaveCount(6);
  await expect(page.locator('.jw4-top-pdf')).toBeVisible();
  await page.emulateMedia({media:'print'});
  await expect(page.locator('.jw4-print-brand')).toBeVisible();
  await expect(page.locator('.jw2-header')).toBeHidden();
  await expect(page.locator('.jw4-top-pdf')).toBeHidden();
  await page.emulateMedia({media:'screen'});
 }else{
  await expect(page.locator('.jw4-service-hero')).toBeVisible();
  await expect(page.locator('.jw4-fact')).not.toHaveCount(0);
 }

 await expect(page.locator('main')).toHaveAttribute('aria-busy','false');await width(page);
});
test('direct result without session fails safely',async({page})=>{
 for(const result of new Set(services.map(s=>s[1]))){await page.goto('/'+result+'.html');await expect(page.locator('main')).toHaveAttribute('data-final-state','error');await expect(page.locator('[data-report]')).toBeHidden();await expect(page.locator('[data-actions]')).toBeHidden();}
});
test('calculator unavailable shows recovery',async({page})=>{
 page.__qaCalculatorUnavailable=true;
 await page.goto('/fortune.html');const form=page.locator('main form');await profile(form);await form.locator('[name=consent]').check();await form.locator('[type=submit]').click();
 await expect(page.locator('main')).toHaveAttribute('data-final-state','error',{timeout:25000});
 await expect(page.locator('[data-retry]')).toBeVisible();await expect(page.locator('[data-report]')).toBeHidden();await expect(page.locator('main')).toHaveAttribute('aria-busy','false');
 page.__qaCalculatorUnavailable=false;
 await page.locator('[data-retry]').click();
 await expect(page.locator('main')).toHaveAttribute('data-final-state','ready');
 await expect(page.locator('[data-report]')).toBeVisible();
});
test('homepage does not overflow',async({page})=>{await page.goto('/');await width(page);});

for(const [input] of services)test(input+' dependent birth date controls',async({page})=>{
 await page.goto('/'+input+'.html');
 const form=page.locator('main form');
 const roots=input==='compatibility'?await form.locator('[data-person]').all():[form];
 for(const root of roots){
  const attr=input==='compatibility'?'data-field':'name',f=n=>root.locator('['+attr+'="'+n+'"]');
  await expect(f('month')).toBeDisabled();await expect(f('day')).toBeDisabled();
  await f('year').selectOption('2000');await f('month').selectOption('02');await f('day').selectOption('29');
  await f('year').selectOption('2001');await expect(f('day')).toHaveValue('');
  await expect(f('day').locator('option[value="29"]')).toHaveCount(0);
  await root.locator('[data-calendar-choice=lunar]').click();await expect(root.locator('[data-leap]')).toBeVisible();
  await f('day').selectOption('30');await f('isLeapMonth').check();
  await root.locator('[data-calendar-choice=solar]').click();await expect(root.locator('[data-leap]')).toBeHidden();await expect(f('isLeapMonth')).not.toBeChecked();await expect(f('day')).toHaveValue('');
 }
 await width(page);
});

for(const [input] of services)test(input+' birth time controls',async({page})=>{
 await page.goto('/'+input+'.html');
 const form=page.locator('main form');
 const roots=input==='compatibility'?await form.locator('[data-person]').all():[form];
 for(const root of roots){
  const hour=root.locator('[data-birth-hour]'),minute=root.locator('[data-birth-minute]'),unknown=root.locator(input==='compatibility'?'[data-field=birthTimeUnknown]':'[name=birthTimeUnknown]'),canonical=root.locator('input[type=time]');
  await expect(canonical).toBeHidden();
  await expect(hour.locator('option')).toHaveCount(25);await expect(minute.locator('option')).toHaveCount(61);
  await hour.selectOption('23');await expect(minute).toHaveValue('');await expect(canonical).toHaveValue('');
  await minute.selectOption('59');await expect(canonical).toHaveValue('23:59');
  await unknown.check();await expect(hour).toBeDisabled();await expect(minute).toBeDisabled();await expect(canonical).toHaveValue('');
  await unknown.uncheck();await expect(hour).toBeEnabled();await expect(minute).toBeEnabled();
  await hour.selectOption('00');await minute.selectOption('00');await expect(canonical).toHaveValue('00:00');
 }
 if(roots.length===2){await roots[0].locator('[data-birth-hour]').selectOption('12');await expect(roots[1].locator('input[type=time]')).toHaveValue('00:00');}
 await width(page);
});

for(const [input] of services)test(input+' profile alignment and calendar toggle',async({page})=>{
 await page.goto('/'+input+'.html');
 const form=page.locator('main form');
 const roots=input==='compatibility'?await form.locator('[data-person]').all():[form];
 for(const root of roots){
  const attr=input==='compatibility'?'data-field':'name';
  const gender=root.locator('['+attr+'=gender]'),city=root.locator('['+attr+'=city]');
  const solar=root.locator('[data-calendar-choice=solar]'),lunar=root.locator('[data-calendar-choice=lunar]');
  await expect(solar).toHaveAttribute('aria-pressed','true');await expect(root.locator('[data-leap]')).toBeHidden();
  await lunar.click();await expect(lunar).toHaveAttribute('aria-pressed','true');await expect(root.locator('[data-leap]')).toBeVisible();
  await solar.click();await expect(root.locator('[data-leap]')).toBeHidden();
  await expect(gender).toBeVisible();await expect(city).toBeVisible();
  const g=await gender.boundingBox(),c=await city.boundingBox();
  expect(Math.abs(g.height-c.height)).toBeLessThan(2);
  if(page.viewportSize().width>480){expect(Math.abs(g.y-c.y)).toBeLessThan(2);expect(c.x).toBeGreaterThan(g.x);}
  else{expect(Math.abs(g.x-c.x)).toBeLessThan(2);expect(c.y).toBeGreaterThan(g.y+g.height);}
 }
 await width(page);
});

for(const [input] of services)test(input+' checkbox text alignment',async({page})=>{
 await page.goto('/'+input+'.html');
 const form=page.locator('main form');
 const labels=form.locator('.jw2-options label:has(>input[type=checkbox]):visible');
 expect(await labels.count()).toBeGreaterThan(0);
 for(const label of await labels.all()){
  const metrics=await label.evaluate(node=>{
   const input=node.querySelector('input');
   const box=input.getBoundingClientRect(),row=node.getBoundingClientRect(),style=getComputedStyle(node);
   const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
   let text;while((text=walker.nextNode())&&!text.textContent.trim()){}
   if(!text)throw Error('missing label text');
   const range=document.createRange();range.selectNodeContents(text);
   const rect=range.getClientRects()[0];
   return {width:box.width,height:box.height,gap:rect.left-box.right,offset:box.top-row.top-parseFloat(style.paddingTop)-parseFloat(style.borderTopWidth),rowHeight:row.height,display:style.display};
  });
  expect(metrics.width).toBeCloseTo(20,0);expect(metrics.height).toBeCloseTo(20,0);
  expect(metrics.gap).toBeGreaterThanOrEqual(9);expect(metrics.offset).toBeCloseTo(2,0);
  expect(metrics.rowHeight).toBeGreaterThanOrEqual(44);expect(metrics.display).toBe('grid');
 }
 await width(page);
});

for(const [input] of services)test(input+' shared control geometry and tablet width',async({page})=>{
 await page.goto('/'+input+'.html');
 const form=page.locator('main form');
 await expect(form.locator('[data-calendar-choice=solar]').first()).toBeVisible();
 const metrics=await form.evaluate(node=>{
  const visible=e=>e.getClientRects().length>0;
  const fields=[...node.querySelectorAll('.jw2-input:not([type=checkbox]):not([type=radio]),.jw2-calendar-choice button')].filter(visible);
  const buttons=[...node.querySelectorAll('.jw2-form-tools button,button[type=submit]')].filter(visible);
  const sizes=els=>els.map(e=>({height:e.getBoundingClientRect().height,radius:getComputedStyle(e).borderTopLeftRadius,font:getComputedStyle(e).fontSize}));
  return {fields:sizes(fields),buttons:sizes(buttons)};
 });
 expect(metrics.fields.length).toBeGreaterThan(0);
 for(const field of metrics.fields){expect([44,50]).toContain(Math.round(field.height));expect(field.radius).toBe('8px');expect(['15px','16px']).toContain(field.font);}
 for(const button of metrics.buttons){expect(button.height).toBeGreaterThanOrEqual(52);expect(button.radius).toBe('8px');}
 await alignedFrame(page,'main.jw-input');
 await width(page);
});

const legacyInputs=['ohaeng','relationship','lucky-number','important-day','moving-day'];
for(const input of legacyInputs)test(input+' shared legacy form and payload',async({page})=>{
 await page.goto('/'+input+'.html');
 const form=page.locator('main form');
 await expect(form.locator('[data-calendar-choice=solar]')).toBeVisible();
 await alignedFrame(page,'main.jw-input');
 await profile(form);
 await form.locator('[name=birthTimeUnknown]').uncheck();
 await form.locator('[data-birth-hour]').selectOption('14');
 await form.locator('[data-birth-minute]').selectOption('23');
 await expect(form.locator('[name=birthTime]')).toHaveValue('14:23');
 await form.locator('[data-calendar-choice=lunar]').click();
 await expect(form.locator('[data-leap]')).toBeVisible();
 await form.locator('[data-calendar-choice=solar]').click();
 await expect(form.locator('[data-leap]')).toBeHidden();
 await form.locator('[name=day]').selectOption('29');
 await form.locator('[name=city]').selectOption('인천광역시');
 await width(page);
 await form.locator('[name=consent]').check();
 if(input==='important-day')await form.locator('#quick-purpose').selectOption('contract');
 if(input==='ohaeng'||input==='relationship'){
  await page.route('**/'+input+'-result.html',route=>route.fulfill({contentType:'text/html',body:'<html><body>QA payload boundary</body></html>'}));
  await form.locator('[type=submit]').click();
  await expect(page).toHaveURL(new RegExp('/'+input+'-result\\.html$'));
  const data=await page.evaluate(k=>JSON.parse(sessionStorage.getItem(k)),'jungwoljae_'+input+'_input');
  expect(data.birthDate).toBe('2000-02-29');expect(data.birthTime).toBe('14:23');expect(data.city).toBe('인천광역시');
 }else{
  await form.locator('[type=submit]').click();
  await expect(page.locator('[data-quick-result]')).toBeVisible({timeout:25000});
  await alignedFrame(page,'[data-quick-result]');
  const result=page.locator('[data-quick-result-body]');
  await expect(result).not.toBeEmpty();
  if(input==='lucky-number'){
   await expect(result.locator('.number-ball')).toHaveCount(6);
   const balls=await result.locator('.number-ball').allTextContents();
   expect(new Set(balls).size).toBe(6);
   expect(new Set(await result.locator('.number-ball').evaluateAll(nodes=>nodes.map(n=>Math.round(n.getBoundingClientRect().top)))).size).toBe(1);
   expect(await result.innerText()).not.toContain(balls.join(' · '));
  }else{
   const notes=await result.locator('.date-explainer').allTextContents();
   expect(notes.length).toBeGreaterThan(0);
   expect(notes.join(' ')).not.toMatch(/undefined|NaN/);
  }
  await width(page);
 }
});

test('homepage keeps aligned responsive columns and opens the service menu',async({page})=>{
 await openHome(page);await width(page);
 const viewport=page.viewportSize().width;
 await alignedFrame(page,'.jw2-home-hero','#services','.jw2-home-secondary','.jw-home-notes');
 expect(await page.locator('.jw2-feature-grid').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length)).toBe(viewport>700?4:2);
 for(const selector of ['.jw-cover','.jw-day','.jw2-feature>div','.jw-find']){
  const r=await page.locator(selector).first().evaluate(e=>parseFloat(getComputedStyle(e).borderTopLeftRadius));
  expect(r,selector).toBeGreaterThanOrEqual(8);
 }
 await page.locator('.jw-menu summary').click();
 await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:false})));
 await expect(page.locator('.jw-menu a[href="./annual.html"]')).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(page.locator('.jw-menu nav')).toBeHidden();
});

test('daily PDF actual Chromium export',async({page,browserName},testInfo)=>{
 test.skip(browserName!=='chromium','PDF export API is Chromium only');
 await page.goto('/fortune.html');const form=page.locator('main form');await profile(form);
 await form.locator('[name=consent]').check();await form.locator('[type=submit]').click();
 await expect(page.locator('main')).toHaveAttribute('data-final-state','ready',{timeout:25000});
 await page.emulateMedia({media:'print'});
 await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));
 await expect(page.locator('.jw4-print-brand')).toBeVisible();
 await expect(page.locator('.jw4-lucky-ball')).toHaveCount(6);
 await expect(page.locator('.jw4-reading-card')).toHaveCount(6);
 await expect(page.locator('.jw2-result-details')).toHaveJSProperty('open',true);
 const pdf=await page.pdf({path:testInfo.outputPath('synthetic-daily-report.pdf'),format:'A4',preferCSSPageSize:true,printBackground:true});
 expect(pdf.subarray(0,5).toString()).toBe('%PDF-');expect(pdf.length).toBeGreaterThan(5000);
 await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
 await page.emulateMedia({media:'screen'});
 await expect(page.locator('.jw4-print-brand')).toBeHidden();
});

for(const service of ['fortune','tomorrow'])test(service+' Korean mobile wrapping and expanded analysis',async({page})=>{
 await page.goto('/'+service+'.html');const form=page.locator('main form');await profile(form);
 await form.locator('[name=name]').fill('가나다라마바사아자차카타파하가나다라마바사아자차카타파하');
 await form.locator('[name=consent]').check();await form.locator('[type=submit]').click();
 await expect(page.locator('main')).toHaveAttribute('data-final-state','ready',{timeout:25000});
 const cards=page.locator('.jw4-reading-card');await expect(cards).toHaveCount(6);
 await expect(page.locator('.jw4-action-group.recommended li')).toHaveCount(18);
 await expect(page.locator('.jw4-action-group.avoid li')).toHaveCount(18);
 const accordions=page.locator('.jw4-reading-analysis');
 await expect(accordions).toHaveCount(6);
 for(const d of await accordions.all()){
  await expect(d).toHaveJSProperty('open',false);
  await d.locator('summary').click();await expect(d).toHaveJSProperty('open',true);
 }
 await width(page);
 const issues=await page.locator('[data-report]').evaluate(root=>{
  const problems=[];
  const nodes=root.querySelectorAll('.jw4-reading-card,.jw4-reading-card p,.jw4-action-group li,.jw4-reading-analysis,.jw4-reading-analysis summary,.jw4-lucky-card,.jw4-index-panel,.jw4-daily-hero');
  for(const e of nodes){if(!e.getClientRects().length)continue;const r=e.getBoundingClientRect();
   if(e.scrollWidth>e.clientWidth+2||r.left<-1||r.right>innerWidth+1)problems.push(e.className||e.tagName);
   if(e.matches('p,li,h2,h3,summary')&&getComputedStyle(e).whiteSpace==='nowrap')problems.push('nowrap '+e.tagName);
  }return problems;
 });
 expect(issues).toEqual([]);
 if(page.viewportSize().width<=480){
  for(const g of await page.locator('.jw4-action-guide').all())expect(await g.evaluate(e=>getComputedStyle(e).gridTemplateColumns.trim().split(/\s+/).length)).toBe(1);
 }
 await expect(page.locator('[data-share]')).toBeVisible();
 await accordions.first().locator('summary').click();await expect(accordions.first()).toHaveJSProperty('open',false);
 await width(page);
});

test('V5 pair report actions, evidence and responsive layout',async({page})=>{
 await page.goto('/compatibility.html');const form=page.locator('main form');
 for(const person of await form.locator('[data-person]').all())await profile(person,'data-field');
 await form.locator('[name=consent]').check();await form.locator('[type=submit]').click();
 await expect(page.locator('main')).toHaveAttribute('data-final-state','ready',{timeout:25000});
 const notes=page.locator('.jw4-reading-analysis');await expect(notes).toHaveCount(11);
 await expect(page.locator('.jw4-action-group.recommended li')).toHaveCount(33);
 await expect(page.locator('.jw4-action-group.avoid li')).toHaveCount(33);
 for(const n of await notes.all()){await expect(n).toHaveJSProperty('open',false);await n.locator('summary').click();await expect(n).toHaveJSProperty('open',true);}
 await expect(page.locator('[data-share]')).toBeVisible();await width(page);
});

test('V5 work-money practical guidance and responsive evidence',async({page})=>{
 await page.goto('/work-money.html');const form=page.locator('main form');await profile(form);
 await form.locator('[name=workStatus]').selectOption('business');
 await form.locator('[name=consent]').check();await form.locator('[type=submit]').click();
 await expect(page.locator('main')).toHaveAttribute('data-final-state','ready',{timeout:25000});
 const notes=page.locator('.jw4-reading-analysis');expect(await notes.count()).toBeGreaterThan(0);
 await expect(page.locator('.jw4-action-guide')).toHaveCount(await notes.count());
 for(const n of await notes.all()){await expect(n).toHaveJSProperty('open',false);await n.locator('summary').click();await expect(n).toHaveJSProperty('open',true);}
 await expect(page.locator('[data-share]')).toBeVisible();await width(page);
});

test('V5 guide practical guidance and responsive evidence',async({page})=>{
 await page.goto('/guide.html');const form=page.locator('main form');await profile(form);
 await form.locator('[name=domain]').selectOption('work');await form.locator('[name=situation]').selectOption('change');await form.locator('[name=blocker]').first().check();
 await form.locator('[name=consent]').check();await form.locator('[type=submit]').click();
 await expect(page.locator('main')).toHaveAttribute('data-final-state','ready',{timeout:25000});
 const notes=page.locator('.jw4-reading-analysis');await expect(notes).toHaveCount(5);
 await expect(page.locator('.jw4-action-guide')).toHaveCount(5);
 for(const n of await notes.all()){await expect(n).toHaveJSProperty('open',false);await n.locator('summary').click();await expect(n).toHaveJSProperty('open',true);}
 await expect(page.locator('[data-share]')).toBeVisible();await width(page);
});

test('V5 annual twelve months, practical guidance and responsive evidence',async({page})=>{
 await page.goto('/annual.html');const form=page.locator('main form');await profile(form);
 await form.locator('[name=consent]').check();await form.locator('[type=submit]').click();
 await expect(page.locator('main')).toHaveAttribute('data-final-state','ready',{timeout:25000});
 const months=page.locator('.jw4-month-plan').first().locator('article');
 await expect(months).toHaveCount(12);
 const notes=page.locator('.jw4-reading-analysis');await expect(notes).toHaveCount(17);
 await expect(page.locator('.jw4-action-guide')).toHaveCount(17);
 await expect(page.locator('.jw4-action-group.recommended li')).toHaveCount(34);
 await expect(page.locator('.jw4-action-group.avoid li')).toHaveCount(34);
 const hero=page.locator('.jw4-service-hero');
 await expect(hero.locator('.jw4-fact span')).toHaveText(['일','돈','연애']);
 await expect(hero).not.toContainText(/나의 일주|올해의 십성|올해의 간지/);
 await expect(page.locator('.annual-focus-row strong')).toHaveCount(2);
 await expect(page.locator('.annual-focus-basis')).toHaveJSProperty('open',false);
 await expect(page.locator('.jw-source .jw-chart-cell')).toHaveCount(4);
 const tabs=page.locator('.annual-tabs [role=tab]'),chapters=page.locator('.annual-chapter');
 await expect(tabs).toHaveCount(12);await expect(chapters).toHaveCount(5);
 async function checkDetails(section){
  const note=section.locator('.jw4-reading-analysis');
  await expect(note).toHaveJSProperty('open',false);await note.locator('summary').click();await expect(note).toHaveJSProperty('open',true);
  if(page.viewportSize().width<=480)expect(await section.locator('.jw4-action-guide').evaluate(e=>getComputedStyle(e).gridTemplateColumns.trim().split(/\s+/).length)).toBe(1);
  await width(page);
 }
 for(const chapter of await chapters.all()){
  const button=chapter.locator(':scope > summary');
  await button.click();await checkDetails(chapter);await button.click();
 }
 for(const link of await page.locator('.annual-focus-row button').all()){
  const month=await link.locator('..').locator('b').textContent();
  await link.click();await expect(page.locator('.annual-tabs [aria-selected=true]')).toHaveText(month);
 }
 for(let i=0;i<12;i++){
  await tabs.nth(i).click();await expect(tabs.nth(i)).toHaveAttribute('aria-selected','true');
  await expect(months.nth(i)).toBeVisible();await expect(page.locator('.annual-month:visible')).toHaveCount(1);
  await checkDetails(months.nth(i));
 }
 await tabs.last().press('ArrowRight');await expect(tabs.first()).toHaveAttribute('aria-selected','true');
 await page.emulateMedia({media:'print'});await expect(page.locator('.annual-month:visible')).toHaveCount(12);
 await page.emulateMedia({media:'screen'});await expect(page.locator('.annual-month:visible')).toHaveCount(1);
 await expect(page.locator('[data-share]')).toBeVisible();
 await page.evaluate(()=>{Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.__qaShared=data;}});});
 await page.locator('[data-share]').click();
 await expect.poll(()=>page.evaluate(()=>window.__qaShared?.url)).toBe('https://jungwoljae.com/annual.html');
 const shared=await page.evaluate(()=>JSON.stringify(window.__qaShared));expect(shared).not.toContain('QA synthetic');expect(shared).not.toContain('2000-02-29');
});
for(const [input] of services.filter(([s])=>['annual','saju','work-money','guide','compatibility'].includes(s)))test(input+' printable report and restored accordion state',async({page,browserName},testInfo)=>{
 await page.goto('/'+input+'.html');const form=page.locator('main form');
 if(input==='compatibility'){for(const person of await form.locator('[data-person]').all())await profile(person,'data-field');}
 else{await profile(form);if(input==='work-money')await chooseFirst(form.locator('[name=workStatus]'));if(input==='guide'){await chooseFirst(form.locator('[name=domain]'));await chooseFirst(form.locator('[name=situation]'));await form.locator('[name=blocker]').first().check();}}
 await form.locator('[name=consent]').check();await form.locator('[type=submit]').click();
 await expect(page.locator('main')).toHaveAttribute('data-final-state','ready',{timeout:25000});
 const notes=page.locator('[data-report] details');
 const before=await notes.evaluateAll(xs=>xs.map(d=>d.open));
 await page.emulateMedia({media:'print'});await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));
 await expect(page.locator('.jw4-service-print-brand')).toBeVisible();
 await expect(page.locator('.jw2-header')).toBeHidden();
 expect(await notes.evaluateAll(xs=>xs.every(d=>d.open))).toBe(true);
 if(browserName==='chromium'){const pdf=await page.pdf({path:testInfo.outputPath(input+'-synthetic.pdf'),format:'A4',preferCSSPageSize:true,printBackground:true});expect(pdf.subarray(0,5).toString()).toBe('%PDF-');expect(pdf.length).toBeGreaterThan(5000);}
 await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await page.emulateMedia({media:'screen'});
 expect(await notes.evaluateAll(xs=>xs.map(d=>d.open))).toEqual(before);await width(page);
});

test('eight-digit entry, consent, public link and local PDF & TXT downloads',async({page,browserName})=>{
 await page.goto('/annual.html');
 const form=page.locator('main form');
 await form.locator('[name=name]').fill('다운로드검증');
 await form.getByRole('button',{name:'숫자로 입력'}).click();
 const date=form.getByLabel('생년월일 8자리');
 await date.fill('20010229');
 await form.locator('[name=consent]').check();
 await form.locator('[type=submit]').click();
 await expect(date).toHaveAttribute('aria-invalid','true');
 await date.fill('20000229');
 await form.locator('[type=submit]').click();
 await expect(page.locator('main')).toHaveAttribute('data-final-state','ready',{timeout:15000});
 expect(await page.evaluate(()=>localStorage.getItem('jungwoljae_device_profile_v2'))).toBeNull();
 await page.locator('.jw-chapter-index select').selectOption({label:'월별 운세'});
 await page.locator('#annual-tab-11').click();
 await expect(page.locator('#annual-month-11')).toBeVisible();
 await page.evaluate(()=>Object.defineProperty(navigator,'share',{value:async data=>{window.qaPublic=data;},configurable:true}));
 await page.locator('[data-share]').click();
 const data=await page.evaluate(()=>window.qaPublic);
 expect(data.url).toBe('https://jungwoljae.com/annual.html');
 expect(JSON.stringify(data)).not.toMatch(/다운로드검증|2000-02-29/);
 if(browserName==='chromium'){
  for(const [button,ext] of [['[data-print]','pdf'],['[data-download-text]','txt']]){
   const [download]=await Promise.all([page.waitForEvent('download'),page.locator(button).click()]);
   expect(download.suggestedFilename()).toBe('정월재_2027년_신년운세.'+ext);
   const {readFile}=await import('node:fs/promises');
   const bytes=await readFile(await download.path());
   if(ext==='pdf'){
     expect(bytes.subarray(0,5).toString()).toBe('%PDF-');
     const pdf=bytes.toString('latin1');
     for(const marker of ['/Seal Do','/Moon Do','/WolSans-Regular','/WolSans-DemiBold','/Subtype /Link','/Outlines','-0.9000 Tc'])expect(pdf.includes(marker),marker).toBe(true);
   }
   else for(let month=1;month<=12;month++)expect(bytes.toString()).toContain(month+'월 생활 점검');
   await expect(page.locator('#annual-month-11')).toBeVisible();
  }
 }
 await width(page);
});

test('saved input is opt-in and limited to the first person',async({page})=>{
 await page.goto('/fortune.html');
 const form=page.locator('main form');
 await profile(form);
 await form.locator('.jw2-device-profile input').check();
 await form.locator('[name=consent]').check();
 await form.locator('[type=submit]').click();
 await expect(page.locator('main')).toHaveAttribute('data-final-state','ready');
 await page.goto('/compatibility.html');
 const first=page.locator('[data-person=a]');
 await expect(first.locator('[data-field=day]')).toHaveValue('29');
 await expect(first.locator('[data-field=name]')).toHaveValue('QA synthetic');
 await expect(page.locator('[data-person=b] [data-field=year]')).toHaveValue('');
 await expect(form.locator('[name=consent]')).not.toBeChecked();
 await form.getByRole('button',{name:'저장된 기본정보 삭제'}).click();
 await page.goto('/annual.html');
 await expect(form.locator('[name=name]')).toHaveValue('');
});

test('talisman opens and saves the original image',async({page,browserName})=>{
 await page.goto('/talisman.html');
 await page.locator('[data-detail=opening]').first().click();
 await expect(page.getByRole('dialog')).toBeVisible();
 expect(await page.locator('[data-modal-image]').evaluate(async img=>{await img.decode();return img.naturalWidth})).toBe(1024);
 if(browserName==='chromium'){
  const [download]=await Promise.all([page.waitForEvent('download'),page.locator('[data-modal-download]').click()]);
  expect(download.suggestedFilename()).toMatch(/\.webp$/);
 }
 await page.keyboard.press('Escape');
 await expect(page.getByRole('dialog')).toBeHidden();
 await width(page);
});

test('personal reading uses the confirmed birth time and restores the selected month',async({page})=>{
 await page.goto('/annual.html');
 const form=page.locator('main form');
 await profile(form);
 await form.locator('[name=birthTimeUnknown]').uncheck();
 await form.locator('[data-birth-hour]').selectOption('09');
 await form.locator('[data-birth-minute]').selectOption('30');
 await form.locator('[name=consent]').check();
 await form.locator('[type=submit]').click();
 const panel=page.locator('.jw-personal');
 await expect(panel).toBeVisible();
 await panel.locator('summary').click();
 await expect(panel.locator('.jw-chart-cell')).toHaveCount(4);
 await expect(panel.locator('.jw-chart-cell').last()).not.toContainText('미확인');
 await expect(panel.locator('.jw-source-body')).toContainText('시주');
 await page.locator('.jw-chapter-index select').selectOption({label:'월별 운세'});
 await page.locator('#annual-tab-8').click();
 await expect(page.locator('#annual-month-8')).toBeVisible();
 await page.locator('.jw-chapter-index select').selectOption({label:'나의 사주와 정미년'});
 await expect(panel.locator('details')).toHaveJSProperty('open',true);
 await expect(page.locator('#annual-month-8')).toBeVisible();
 await width(page);
});

test('personal explanation excludes unknown hours and legacy reports support navigation',async({page})=>{
 for(const input of ['ohaeng','relationship']){
  await page.goto('/'+input+'.html');
  const form=page.locator('main form');
  await profile(form);
  const state=form.locator('[name=relationshipStatus]');
  if(await state.count())await chooseFirst(state);
  await form.locator('[name=consent]').check();
  await form.locator('[type=submit]').click();
  if(input==='relationship'){
   await expect(page.locator('.jw5-rel-group li').first()).toBeVisible({timeout:25000});
   const tips=await page.locator('.jw5-rel-group li').allTextContents();
   expect(tips.length).toBeGreaterThan(10);
   expect(new Set(tips).size).toBe(tips.length);
  }
  const panel=page.locator('.jw-personal');
  await panel.locator('summary').click();
  await expect(panel.locator('.jw-chart-cell').last()).toContainText('미확인');
  await expect(panel.locator('.jw-source-body')).toContainText('시주를 제외');
  const menu=page.locator('.jw-chapter-index select');
  await menu.selectOption({index:2});
  await expect(menu).toHaveValue('');
  await page.locator('.jw-chapter-index').getByRole('button',{name:'저장·공유'}).click();
  await expect(page.locator('[data-download-text]')).toBeInViewport();
  await width(page);
 }
});

test('date comparisons expose a reproducible component total',async({page})=>{
 await page.goto('/important-day.html');
 const form=page.locator('main form');
 await profile(form);
 await form.locator('#quick-purpose').selectOption('contract');
 await form.locator('#quick-start').fill('2028-01-01');
 await form.locator('#quick-end').fill('2028-12-31');
 await form.locator('[name=consent]').check();
 await form.locator('[type=submit]').click();
 const rows=page.locator('.date-row');
 await expect(rows).toHaveCount(5);
 await rows.first().locator('summary').click();
 await expect(rows.first().locator('details p').last()).toBeVisible();
 const values=await rows.evaluateAll(list=>list.map(row=>{
  const line=row.querySelector('details p:last-child').textContent;
  return [[...line.matchAll(/([+-]?\d+)점/g)].reduce((sum,hit)=>sum+Number(hit[1]),0),Number(row.querySelector('.score').textContent.match(/\d+/)[0])];
 }));
 for(const [total,score] of values)expect(total).toBe(score);
 await width(page);
});

test('home switches Seoul dates and links twenty questions to safe presets',async({page})=>{
 await page.clock.setFixedTime(new Date('2026-12-31T15:10:00Z'));
 await openHome(page);
 const date=page.locator('[data-date]'),lunar=page.locator('[data-lunar]'),link=page.locator('[data-day-link]');
 await expect(date).toHaveAttribute('datetime','2027-01-01');
 await expect(lunar).toContainText('음력');
 const today=await lunar.textContent();
 await page.locator('[data-day="1"]').click();
 await expect(date).toHaveAttribute('datetime','2027-01-02');
 await expect(lunar).toContainText('음력');
 await expect(lunar).not.toHaveText(today);
 await expect(link).toHaveAttribute('href','./tomorrow.html');
 await page.locator('[data-day="0"]').click();
 await expect(link).toHaveAttribute('href','./fortune.html');
 await expect(lunar).toHaveText(today);
 const open=page.locator('[data-open-finder]'),dialog=page.locator('#fortune-finder');
 await open.click();
 const tabs=dialog.locator('.jw-finder-tabs button'),links=dialog.locator('.jw-scenarios a');
 await expect(tabs).toHaveCount(4);
 const paths=new Set();
 for(const tab of await tabs.all()){
  await tab.click();
  await expect(tab).toHaveAttribute('aria-pressed','true');
  await expect(links).toHaveCount(5);
  for(const path of await links.evaluateAll(anchors=>anchors.map(a=>a.getAttribute('href')))){
   expect(path).toMatch(/^\.\/[a-z-]+\.html(?:#topic-[a-z-]+)?$/);
   paths.add(path);
  }
  await width(page);
 }
 expect(paths.size).toBe(20);
 await page.keyboard.press('Escape');
 await expect(dialog).toBeHidden();
 await open.click();
 await tabs.first().click();
 await dialog.locator('a[href$="#topic-job"]').click();
 await expect(page).toHaveURL(/\/guide\.html$/);
 const form=page.locator('main form');
 await expect(form.locator('[name=domain]')).toHaveValue('work');
 await expect(form.locator('[name=situation]')).toHaveValue('change');
 await expect(form.locator('[name=year]')).toHaveValue('');
 await expect(form.locator('[name=consent]')).not.toBeChecked();
 await page.goto('/important-day.html#topic-interview');
 await expect(form.locator('#quick-purpose')).toHaveValue('interview');
 await page.goto('/work-money.html#topic-business');
 await expect(form.locator('[name=focus]:checked')).toHaveCount(1);
 await expect(form.locator('[name=focus][value=business]')).toBeChecked();
 await page.goto('/guide.html#topic-unknown');
 await expect(form.locator('[name=domain]')).toHaveValue('');
 await expect(form.locator('[name=situation]')).toBeDisabled();
});

test('entry errors follow the first missing field and clear on correction',async({page})=>{
 await page.goto('/annual.html');
 const form=page.locator('main form'),submit=form.locator('[type=submit]');
 const consent=form.locator('[name=consent]'),minute=form.locator('[data-birth-minute]');
 await profile(form);
 await form.locator('[name=birthTimeUnknown]').uncheck();
 await form.locator('[data-birth-hour]').selectOption('09');
 await submit.click();
 await expect(minute).toBeFocused();
 await expect(minute).toHaveAttribute('aria-invalid','true');
 await expect(minute).toHaveAttribute('aria-describedby',/jw-entry-error/);
 await expect(form.locator('#jw-entry-error')).toContainText('분');
 await minute.selectOption('30');
 await expect(form.locator('#jw-entry-error')).toHaveCount(0);
 await expect(minute).not.toHaveAttribute('aria-invalid','true');
 await submit.click();
 await expect(consent).toBeFocused();
 await expect(form.locator('#jw-entry-error')).toContainText('동의');
 await expect(form.locator('[name=day]')).toHaveValue('29');
 await expect(minute).toHaveValue('30');
 await consent.check();
 await expect(form.locator('#jw-entry-error')).toHaveCount(0);
 await expect(page).toHaveURL(/\/annual\.html$/);
});

test('monthly bookmark restores the selected month and fallback share only copies the form URL',async({page})=>{
 await page.goto('/annual.html');
 const form=page.locator('main form');
 await profile(form);
 await form.locator('[name=consent]').check();
 await form.locator('[type=submit]').click();
 await expect(page.locator('main')).toHaveAttribute('data-final-state','ready',{timeout:25000});
 const menu=page.locator('.jw-chapter-index select'),mark=page.locator('.jw-reader-mark');
 await expect(page.locator('.jw-reader-caption')).toBeVisible();
 await expect(page.locator('.jw-reader-current')).toBeHidden();
 await menu.selectOption({label:'월별 운세'});
 await page.locator('#annual-tab-10').click();
 await mark.click();
 await expect(mark).toHaveAttribute('aria-pressed','true');
 const bookmark=menu.locator('optgroup[label="내 갈피"] option');
 await expect(bookmark).toHaveCount(1);
 await expect(bookmark).toContainText('10월');
 await page.locator('#annual-tab-4').click();
 await expect(mark).toHaveAttribute('aria-pressed','false');
 await expect(page.locator('#annual-month-10')).toBeHidden();
 await menu.selectOption(await bookmark.getAttribute('value'));
 await expect(page.locator('#annual-month-10')).toBeVisible();
 await expect(mark).toHaveAttribute('aria-pressed','true');
 await page.evaluate(()=>{
  Object.defineProperty(navigator,'share',{value:undefined,configurable:true});
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.qaClip=text;}},configurable:true});
 });
 await page.locator('[data-share]').click();
 expect(await page.evaluate(()=>window.qaClip)).toBe('https://jungwoljae.com/annual.html');
 await page.locator('[data-copy]').click();
 const text=await page.evaluate(()=>window.qaClip);
 expect(text).toContain('10월 생활 점검');
 expect(text).not.toMatch(/내 갈피|갈피 표시|저장·공유|맨 위로/);
 await width(page);
});

test('brand type and alignment remain stable across cards, questions and long dates',async({page})=>{
 await openHome(page);
 const brand=page.locator('.jw2-brand img');
 await expect(brand).toHaveAttribute('src','./logo.svg');
 await page.evaluate(async()=>{await document.fonts.ready;await document.querySelector('.jw2-brand img').decode()});
 const faces=await page.locator('header, .jw2-home-copy h1, .jw-home h3, .jw-day-lunar, .jw2-seo-faq summary, .jw4-footer-bottom').evaluateAll(nodes=>nodes.map(el=>{
   const s=getComputedStyle(el);
   return [s.fontFamily,parseFloat(s.letterSpacing)/parseFloat(s.fontSize)];
 }));
 for(const [family,tracking] of faces){expect(family).toContain('Pretendard Variable');expect(tracking).toBeCloseTo(-0.03,4);}
 const before=await brand.boundingBox();
 await page.locator('[data-open-finder]').click();
 await expect(page.locator('#fortune-finder')).toBeVisible();
 expect((await brand.boundingBox()).x).toBeCloseTo(before.x,0);
 await page.locator('[data-finder-close]').click();
 await page.locator('[data-day="1"]').click();
 const geometry=await page.evaluate(()=>{
  document.querySelector('[data-date]').textContent='12월 31일';
  document.querySelector('[data-week]').textContent='목요일';
  document.querySelector('[data-lunar]').textContent='음력 윤11월 30일 · 경진일';
  const box=selector=>document.querySelector(selector).getBoundingClientRect();
  const daily=box('[data-day-link]'),annual=box('.jw-cover .jw2-button');
  const links=box('.jw-home-notes .jw-search-links a:last-child'),answers=box('.jw-home-notes details:last-child');
  return {gap:daily.left-Math.max(box('.jw-day-lunar').right,box('.jw-day h2').right),
    offset:Math.abs(daily.bottom-annual.bottom),list:Math.abs(links.bottom-answers.bottom)};
 });
 if(page.viewportSize().width>700){
  expect(geometry.offset).toBeLessThan(1.5);
  expect(geometry.list).toBeLessThan(1.5);
 }else expect(geometry.gap).toBeGreaterThan(5);
 await width(page);
});

test('annual guide spacing and top PDF actions preserve the reading position',async({page})=>{
 const viewport=page.viewportSize().width;
 const inset=viewport<=700?'18px':viewport<=880?'24px':'28px';
 await page.goto('/annual.html');
 await alignedFrame(page,'main');
 if(viewport>700)await expect(page.locator('.jw-entry')).toHaveCSS('padding-left',inset);
 const form=page.locator('main form');
 await profile(form);
 await form.locator('[name=consent]').check();
 await form.locator('[type=submit]').click();
 await expect(page.locator('main')).toHaveAttribute('data-final-state','ready',{timeout:25000});
 const cover=page.locator('.jw4-service-hero');
 await page.evaluate(async()=>{await document.fonts.ready;});
 await alignedFrame(page,'main','.jw4-result-heading','.jw4-service-hero');
 await expect(cover).toHaveCSS('padding-left',inset);
 await expect(cover.locator('h2')).toHaveCSS('font-size',viewport<=700?'20px':'22px');
 await expect(cover.locator('.jw4-fact span').first()).toHaveCSS('font-size','14px');
 const before=await cover.boundingBox();
 const [pdf]=await Promise.all([page.waitForEvent('download'),page.locator('.jw4-top-pdf').click()]);
 expect(await pdf.failure()).toBeNull();
 const status=page.locator('[data-annual-download]');
 await expect(status).toBeInViewport();
 expect((await cover.boundingBox()).y).toBeCloseTo(before.y,0);
 await status.getByRole('button',{name:'다운로드 안내 닫기'}).click();
 await expect(status).toHaveCount(0);
 await expect(page.locator('.jw4-top-pdf')).toBeFocused();
 expect((await cover.boundingBox()).y).toBeCloseTo(before.y,0);
 await width(page);
});

test('annual invitation opens the reading once and does not interrupt the way back',async({page})=>{
 await page.clock.setFixedTime(new Date('2027-01-01T01:00:00Z'));
 await page.goto('/');
 const popup=page.locator('#annual-invite');
 await expect(popup).toBeVisible();
 await expect(popup.locator('a')).toBeInViewport();
 await expect(popup.locator('#invite-desc')).toHaveCSS('font-size','14px');
 await expect(popup.locator('[data-invite-today]')).toBeInViewport();
 const bounds=await popup.boundingBox();
 expect(bounds.x).toBeGreaterThan(0);
 expect(bounds.y).toBeGreaterThan(0);
 await popup.locator('a').click();
 await expect(page).toHaveURL(/\/annual\.html$/);
 await expect(page.locator('main form')).toBeVisible();
 await page.goBack();
 await expect(popup).toBeHidden();
 await page.locator('[data-open-finder]').click();
 await expect(page.locator('#fortune-finder')).toBeVisible();
});

test('invitation respects deep links and expires at Seoul midnight',async({page})=>{
 await page.clock.setFixedTime(new Date('2027-01-01T14:59:30Z'));
 await page.goto('/#services');
 const popup=page.locator('#annual-invite');
 await expect(popup).toBeHidden();
 await page.goto('/index.html');
 await expect(popup).toBeVisible();
 await popup.locator('[data-invite-today]').click();
 await expect(popup).toBeHidden();
 await page.evaluate(()=>sessionStorage.clear());
 await page.reload();
 await expect(popup).toBeHidden();
 await page.clock.setFixedTime(new Date('2027-01-01T15:00:01Z'));
 await page.goto('/');
 await expect(popup).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(popup).toBeHidden();
 await page.reload();
 await expect(popup).toBeHidden();
});

test('first visit and annual entry keep working without external scripts or styles',async({page})=>{
 await page.clock.setFixedTime(new Date('2027-01-01T03:00:00Z'));
 await page.route(/\.(?:m?js|css)(?:\?|$)/,route=>route.abort());
 await page.goto('/');
 const popup=page.locator('#annual-invite');
 await expect(popup).toBeInViewport();
 await expect(popup.locator('#invite-desc')).toHaveCSS('font-size','14px');
 await popup.locator('a').click();
 const form=page.locator('main form');
 await profile(form);
 await expect(form.locator('[name=day]')).toHaveValue('29');
 await expect(form.locator('[type=submit]')).toBeEnabled();
 await alignedFrame(page,'main');
});

test('annual report and PDF still include every month when workers are unavailable',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(window,'Worker',{value:undefined}));
 await page.goto('/annual.html');
 const form=page.locator('main form');
 await profile(form);
 await form.locator('[name=consent]').check();
 await form.locator('[type=submit]').click();
 await expect(page.locator('main')).toHaveAttribute('data-final-state','ready',{timeout:20000});
 await expect(page.locator('.annual-month')).toHaveCount(12);
 const [download]=await Promise.all([page.waitForEvent('download'),page.locator('.jw4-top-pdf').click()]);
 const {readFile}=await import('node:fs/promises');
 const pdf=(await readFile(await download.path())).toString('latin1');
 expect(pdf.startsWith('%PDF-')).toBe(true);
 expect(pdf).toContain('/Seal Do');
 expect(pdf).toContain('/Moon Do');
 expect(pdf.match(/\/Type \/Page\b/g)?.length).toBeGreaterThanOrEqual(12);
});
