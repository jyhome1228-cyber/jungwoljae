import {CHANNELS} from './v2/acquisition.mjs';
import {summarizeTelemetry,LABELS} from './v2/telemetry-summary.mjs';
import { firebaseConfig } from './firebase-config.js?v=20260907-1645';
import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/12.18.0/firebase-app.js';
import { getAuth, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/12.18.0/firebase-auth.js';
import { getFirestore, doc, getDoc, getDocs, collection, getCountFromServer, query, orderBy, limit, where, Timestamp } from 'https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js';

const fixCss=document.createElement('link');
fixCss.rel='stylesheet';
fixCss.href='./admin-fix.css?v=20260907-2130';
document.head.appendChild(fixCss);
const readingCss=document.createElement('link');
readingCss.rel='stylesheet';
readingCss.href='./admin-readings.css?v=20260908-0620';
document.head.appendChild(readingCss);

const app=getApps().length?getApp():initializeApp(firebaseConfig);
const auth=getAuth(app);
const db=getFirestore(app);
const refreshBtn=document.querySelector('[data-admin-refresh]');
const lockBtn=document.querySelector('[data-admin-lock]');
const gate=document.querySelector('[data-admin-auth-gate]');
const gateTitle=document.querySelector('[data-admin-auth-title]');
const gateDescription=document.querySelector('[data-admin-auth-description]');
const gateStatus=document.querySelector('[data-admin-auth-status]');
const loginLink=document.querySelector('[data-admin-login-link]');
const switchAccountBtn=document.querySelector('[data-admin-switch-account]');
const dashboard=document.querySelector('[data-admin-dashboard]');
const readingAuthState=document.querySelector('[data-reading-auth-state]');
const readingPrivateContent=document.querySelector('[data-reading-private-content]');
const readingTable=document.querySelector('[data-reading-table]');
const readingSearch=document.querySelector('[data-reading-search]');
const readingServiceFilter=document.querySelector('[data-reading-service-filter]');
const readingSummary=document.querySelector('[data-reading-summary]');
const readingModal=document.querySelector('[data-reading-modal]');
const readingDetail=document.querySelector('[data-reading-detail]');
let dashboardLoaded=false;
let adminAuthorized=false;
let readingEvents=[];
let readingsLoaded=false;
let resultPageViewsToday=0;
let resultPageViews7d=0;

const esc=(v='')=>String(v).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const toDate=value=>value?.toDate?value.toDate():value?new Date(value):null;
const formatDateTime=value=>{const d=toDate(value);if(!d||Number.isNaN(d.getTime()))return '—';return new Intl.DateTimeFormat('ko-KR',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(d);};
const formatFullDateTime=value=>{const d=toDate(value);if(!d||Number.isNaN(d.getTime()))return '—';return new Intl.DateTimeFormat('ko-KR',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Asia/Seoul'}).format(d);};
const n=v=>new Intl.NumberFormat('ko-KR').format(Number(v)||0);

const resultServices={
  '/saju-result.html':'종합 사주',
  '/ohaeng-result.html':'오행 분석',
  '/fortune-result.html':'오늘·내일 운세',
  '/relationship-result.html':'연애와 인연',
  '/compatibility-result.html':'궁합',
  '/compatibility-report.html':'궁합',
  '/work-money-result.html':'일과 재물',
  '/annual-result.html':'신년운세',
  '/guide-result.html':'정월도감'
};
const readingServiceLabels={saju:'종합 사주',ohaeng:'오행 분석',fortune:'오늘·내일 운세',relationship:'연애와 인연',compatibility:'궁합','work-money':'일과 재물',guide:'정월도감'};
const genderLabels={male:'남성',female:'여성'};
const focusLabels={personality:'나의 성향',future:'앞으로의 흐름',career:'일·직업',money:'재물',love:'연애와 인연',people:'가족·인간관계',change:'변화·이동',overall:'전체적으로 보기',organization:'조직과 독립',business:'사업과 창업',growth:'수입과 축적'};
const domainLabels={work:'일',money:'돈',love:'연애',people:'사람',change:'변화',mind:'마음',choice:'선택'};

function ensureSyncUi(){
  let row=document.querySelector('[data-admin-sync-row]');
  if(row)return row;
  const updated=document.querySelector('.admin-updated');
  if(!updated)return null;
  row=document.createElement('div');
  row.className='admin-sync-row';
  row.dataset.adminSyncRow='true';
  row.innerHTML=`<span class="admin-sync-pill" data-admin-sync-pill>Firebase 확인 중</span><span class="admin-sync-detail" data-admin-sync-detail>${esc(firebaseConfig.projectId||'Firebase')}</span>`;
  updated.insertAdjacentElement('afterend',row);
  return row;
}
function setSync(state,label,detail=''){
  ensureSyncUi();
  const pill=document.querySelector('[data-admin-sync-pill]');
  const detailNode=document.querySelector('[data-admin-sync-detail]');
  if(pill){pill.dataset.state=state;pill.textContent=label;}
  if(detailNode)detailNode.textContent=detail||firebaseConfig.projectId||'';
}
ensureSyncUi();

function setGate(kind,email=''){
  adminAuthorized=false;
  document.body.classList.remove('admin-unlocked');
  if(dashboard)dashboard.hidden=true;
  if(gate)gate.hidden=false;
  if(loginLink)loginLink.hidden=true;
  if(switchAccountBtn)switchAccountBtn.hidden=true;
  const states={
    checking:['운영 계정 확인 중','Firebase 로그인 상태와 관리자 권한을 확인하고 있습니다.','잠시만 기다려주세요.'],
    login:['운영 계정 로그인이 필요합니다.','정월재 운영 대시보드는 Firebase 관리자 계정으로 로그인한 경우에만 열립니다.',''],
    denied:['관리자 권한이 없는 계정입니다.',email?`${email} 계정은 운영 관리자 목록에 등록되어 있지 않습니다.`:'현재 로그인 계정은 운영 관리자 목록에 등록되어 있지 않습니다.','admins 컬렉션에 등록된 운영 계정으로 다시 로그인해주세요.'],
    error:['관리자 권한을 확인하지 못했습니다.','Firebase 연결 또는 Firestore Rules 상태를 확인해주세요.','잠시 후 다시 시도해주세요.']
  };
  const [title,description,status]=states[kind]||states.error;
  if(gateTitle)gateTitle.textContent=title;
  if(gateDescription)gateDescription.textContent=description;
  if(gateStatus)gateStatus.textContent=status;
  if(kind==='login'&&loginLink)loginLink.hidden=false;
  if(kind==='denied'&&switchAccountBtn)switchAccountBtn.hidden=false;
}

async function openDashboard(){
  if(!adminAuthorized)return;
  if(gate)gate.hidden=true;
  if(dashboard)dashboard.hidden=false;
  document.body.classList.add('admin-unlocked');
  if(!dashboardLoaded){dashboardLoaded=true;await loadDashboard();}
  else await loadDashboard();
}

async function doSignOut(){
  try{await signOut(auth);}catch(error){console.error('[Jungwoljae Admin signout]',error);}
  location.href='./login.html?next=./admin.html';
}
lockBtn?.addEventListener('click',doSignOut);
switchAccountBtn?.addEventListener('click',doSignOut);

function seoulDateKey(offsetDays=0){const now=new Date(Date.now()+offsetDays*86400000);const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);const get=t=>parts.find(p=>p.type===t)?.value||'';return `${get('year')}-${get('month')}-${get('day')}`;}
function dayLabel(dateKey){const [,m,d]=dateKey.split('-');return `${Number(m)}/${Number(d)}`;}
async function visitorCount(dateKey){const ref=collection(db,'analytics_daily',dateKey,'visitors');try{return Number((await getCountFromServer(ref)).data().count||0);}catch(error){try{return (await getDocs(ref)).size;}catch(fallback){throw fallback;}}}
async function loadTrafficDay(dateKey){const dailyRef=doc(db,'analytics_daily',dateKey);const pageRef=collection(db,'analytics_daily',dateKey,'pages');const [dailySnap,visitors,pageSnap]=await Promise.all([getDoc(dailyRef),visitorCount(dateKey),getDocs(pageRef)]);return {dateKey,pageViews:dailySnap.exists()?Number(dailySnap.data().pageViews||0):0,visitors:Number(visitors||0),pages:pageSnap.docs||[]};}
function renderTraffic(days){const node=document.querySelector('[data-traffic-chart]');if(!node)return;const max=Math.max(1,...days.map(x=>x.pageViews));const hasData=days.some(x=>x.pageViews||x.visitors);node.innerHTML=hasData?days.map(x=>`<div class="traffic-day"><div class="traffic-bar-wrap" title="${esc(x.dateKey)} · ${n(x.pageViews)} PV · ${n(x.visitors)}명"><div class="traffic-bar" style="height:${Math.max(3,Math.round(x.pageViews/max*100))}%"></div></div><div class="traffic-label"><strong>${n(x.pageViews)}</strong><span>${dayLabel(x.dateKey)} · ${n(x.visitors)}명</span></div></div>`).join(''):`<div class="admin-data-empty" style="grid-column:1/-1"><strong>아직 방문 데이터가 없습니다.</strong>analytics.js 적용 이후 실제 방문부터 날짜별로 누적됩니다. 사이트 메인과 서비스 페이지를 한 번 열어본 뒤 새로고침해보세요.</div>`;}
function renderServiceUsage(days){const counts={};Object.values(resultServices).forEach(label=>counts[label]=0);days.forEach(day=>day.pages.forEach(s=>{const row=s.data();const label=resultServices[row.path];if(label)counts[label]+=Number(row.pageViews||0);}));resultPageViews7d=Object.values(counts).reduce((sum,count)=>sum+Number(count||0),0);const today=days.at(-1);resultPageViewsToday=today?today.pages.reduce((sum,s)=>sum+(resultServices[s.data().path]?Number(s.data().pageViews||0):0),0):0;const items=Object.entries(counts).sort((a,b)=>b[1]-a[1]);const max=Math.max(1,...items.map(x=>x[1]));const node=document.querySelector('[data-service-usage]');if(!node)return;node.innerHTML=items.map(([label,count])=>`<div class="service-row"><span>${esc(label)}</span><div class="service-track"><div class="service-fill" style="width:${count?Math.max(5,Math.round(count/max*100)):0}%"></div></div><strong>${n(count)}</strong></div>`).join('');}
function renderPages(pageDocs,total){const tbody=document.querySelector('[data-page-table]');const totalNode=document.querySelector('[data-pages-total]');if(totalNode)totalNode.textContent=`오늘 ${n(total)} PV`;if(!tbody)return;const rows=pageDocs.map(s=>s.data()).sort((a,b)=>Number(b.pageViews||0)-Number(a.pageViews||0));tbody.innerHTML=rows.length?rows.map(row=>`<tr><td><strong>${esc(row.label||row.path)}</strong></td><td>${esc(row.path||'—')}</td><td class="num">${n(row.pageViews)}</td><td class="num">${total?Math.round(Number(row.pageViews||0)/total*100):0}%</td></tr>`).join(''):'<tr><td colspan="4">오늘 집계된 페이지뷰가 없습니다.</td></tr>';}
function renderReviews(reviewDocs){const node=document.querySelector('[data-review-list]');if(!node)return;const recent=reviewDocs.slice(0,8);node.innerHTML=recent.length?recent.map(s=>{const d=s.data();return `<article class="admin-review"><div class="admin-review-meta"><span>${esc(d.authorLabel||'익명 회원')} · ${esc(d.service||'정월재')}</span><small>${formatDateTime(d.createdAt)}</small></div><p>${esc(d.content||'')}</p><div class="admin-review-actions"><span class="admin-review-rating">★ ${Number(d.rating||0).toFixed(1)}</span></div></article>`;}).join(''):'<p class="admin-caption">아직 등록된 후기가 없습니다.</p>';}
function firestoreHint(error){const code=String(error?.code||error?.message||'');if(code.includes('permission-denied'))return 'Firestore Rules 최신본을 Firebase 콘솔에서 게시하거나 관리자 권한을 확인해주세요.';if(code.includes('unavailable'))return 'Firebase 연결이 일시적으로 불안정합니다. 잠시 후 다시 시도해주세요.';return 'Firebase 프로젝트와 Firestore 상태를 확인해주세요.';}

async function resolveAdmin(user){
  adminAuthorized=false;
  readingsLoaded=false;
  const todayMetric=document.querySelector('[data-metric-readings-today]');
  const totalMetric=document.querySelector('[data-metric-readings-total]');
  if(todayMetric)todayMetric.textContent='—';
  if(totalMetric)totalMetric.textContent='—';
  if(!user){setGate('login');return;}
  setGate('checking',user.email||'');
  try{
    const snap=await getDoc(doc(db,'admins',user.uid));
    if(!snap.exists()){setGate('denied',user.email||'');return;}
    adminAuthorized=true;
    if(readingAuthState)readingAuthState.hidden=true;
    if(readingPrivateContent)readingPrivateContent.hidden=false;
    await openDashboard();
  }catch(error){
    console.error('[Jungwoljae Admin auth]',error);
    
    setGate('error',user.email||'');
  }
}
onAuthStateChanged(auth,resolveAdmin);

function seoulDayBounds(){const key=seoulDateKey();const start=new Date(`${key}T00:00:00+09:00`);const end=new Date(start.getTime()+86400000);return [Timestamp.fromDate(start),Timestamp.fromDate(end)];}
async function loadV2Telemetry(){
 const panel=document.querySelector('[data-v2-telemetry]'),status=document.querySelector('[data-v2-telemetry-status]');
 if(!panel||!status||!adminAuthorized)return;
 const uid=auth.currentUser?.uid;
 for(const key of ['today','total']){const el=document.querySelector('[data-metric-readings-'+key+']');if(el)el.textContent='—';}
 panel.replaceChildren();status.textContent='서비스별 이용 기록을 확인하고 있습니다.';
 try{
  const [start,end]=seoulDayBounds();
  const ref=collection(db,'reading_events_v2');
  const [snap,todayCount,totalCount]=await Promise.all([getDocs(query(ref,where('createdAt','>=',start),where('createdAt','<',end),orderBy('createdAt','desc'),limit(5000))),getCountFromServer(query(ref,where('stage','==','rendered'),where('createdAt','>=',start),where('createdAt','<',end))).catch(()=>null),getCountFromServer(query(ref,where('stage','==','rendered'))).catch(()=>null)]);
  if(!adminAuthorized||auth.currentUser?.uid!==uid)return;
  const rows=snap.docs.map(d=>d.data());
  const log=document.querySelector('[data-recent-ops]');if(log){log.replaceChildren();const terminal=rows.filter(x=>['rendered','failed'].includes(x.stage)).slice(0,100);for(const item of terminal){const tr=document.createElement('tr');for(const value of [formatFullDateTime(item.createdAt),LABELS[item.service]||'기타',item.stage==='rendered'?'성공':'실패',item.stage==='failed'?({expired:'입력 만료',calculator:'계산',content:'콘텐츠',render:'화면 출력',unknown:'기타',storage:'저장',login:'로그인'}[item.errorCode]||'기타'):'—']){const td=document.createElement('td');td.textContent=value;tr.append(td);}log.append(tr);}if(!terminal.length){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=4;td.textContent='오늘 수집된 완료·실패 로그가 없습니다.';tr.append(td);log.append(tr);}}
  const summary=summarizeTelemetry(rows);
  const countRendered=Object.values(summary.services).reduce((sum,c)=>sum+c.rendered,0);
  const todayMetric=document.querySelector('[data-metric-readings-today]'),totalMetric=document.querySelector('[data-metric-readings-total]');
  if(todayMetric)todayMetric.textContent=todayCount?n(todayCount.data().count):snap.size===5000?n(countRendered)+'+':n(countRendered);
  if(totalMetric)totalMetric.textContent=totalCount?n(totalCount.data().count):'조회 실패';
  for(const [service,label] of Object.entries(LABELS)){
   const counts=summary.services[service];
   const tr=document.createElement('tr');
   for(const value of [label,counts.request,counts.calculated,counts.partial,counts.failed,counts.rendered,counts.request?((counts.rendered/counts.request)*100).toFixed(1)+'%':'—',counts.unresolved,counts.orphan,counts.conflicting,Object.entries(counts.errors).map(([k,v])=>({expired:'입력 만료',calculator:'계산',content:'콘텐츠',render:'화면 출력',unknown:'기타',storage:'저장',login:'로그인'}[k]||k)+' '+v).join(' · ')||'—']){
    const td=document.createElement('td');td.textContent=String(value);tr.append(td);
   }
   panel.append(tr);
  }
  status.textContent='오늘 한국시간 기준 · '+snap.size+'개 단계 기록'+(snap.size===5000?' · 최근 5,000건 제한 적용':'')+' · '+summary.attempts+'개 처리 시도 · 중복 '+summary.duplicates+'건 · 형식 오류 '+summary.invalid+'건. 미종료·요청 누락은 이탈, 전송 지연, 날짜 경계 또는 조회 제한을 포함할 수 있습니다.';
 }catch(error){if(!adminAuthorized||auth.currentUser?.uid!==uid)return;status.textContent='운세 로그 조회 실패: '+firestoreHint(error);}
}

async function loadDailyUsers(){
 const uid=auth.currentUser?.uid;
 const today=document.querySelector('[data-metric-users-today]'),week=document.querySelector('[data-metric-users-week]');
 if(!today||!week)return;
 today.textContent=week.textContent='—';
 const results=await Promise.allSettled([-6,-5,-4,-3,-2,-1,0].map(async offset=>{const ref=collection(db,'usage_daily',seoulDateKey(offset),'users');return Number((await getCountFromServer(ref)).data().count);}));
 if(!adminAuthorized||auth.currentUser?.uid!==uid)return;
 today.textContent=results[6].status==='fulfilled'?n(results[6].value):'조회 실패';
 week.textContent=results.every(x=>x.status==='fulfilled')?n(results.reduce((sum,x)=>sum+x.value,0)):'조회 실패';
}
let acquisitionGeneration=0;
async function loadAcquisition(){
 const status=document.querySelector('[data-acquisition-status]'),body=document.querySelector('[data-acquisition-table]'),bars=document.querySelector('[data-acquisition-bars]'),period=document.querySelector('[data-acquisition-period]');
 if(!status||!body||!bars||!adminAuthorized)return;
 const generation=++acquisitionGeneration,uid=auth.currentUser?.uid,days=[1,7,30].includes(Number(period?.value))?Number(period.value):7;
 status.textContent='유입 경로 조회 중';body.replaceChildren();bars.replaceChildren();
 try{
  const dates=Array.from({length:days},(_,i)=>seoulDateKey(i-days+1));
  const snapshots=await Promise.all(dates.map(day=>getDocs(collection(db,'analytics_daily',day,'channels'))));
  if(generation!==acquisitionGeneration||!adminAuthorized||auth.currentUser?.uid!==uid)return;
  const totals=Object.fromEntries(Object.keys(CHANNELS).map(k=>[k,0]));
  for(const snap of snapshots)for(const d of snap.docs){const count=d.data().entries;if(Object.hasOwn(CHANNELS,d.id)&&Number.isSafeInteger(count)&&count>=0)totals[d.id]+=count;}
  const rows=Object.entries(totals).sort((a,b)=>b[1]-a[1]);const sum=rows.reduce((a,x)=>a+x[1],0);
  for(const [key,count] of rows){const tr=document.createElement('tr');for(const [i,value] of [CHANNELS[key],n(count),sum?(count/sum*100).toFixed(1)+'%':'—'].entries()){const td=document.createElement('td');if(i)td.className='num';td.textContent=value;tr.append(td);}body.append(tr);}
  for(const [key,count] of rows.filter(x=>x[1]>0)){const row=document.createElement('div');row.className='service-row';const name=document.createElement('span');name.textContent=CHANNELS[key];const track=document.createElement('div');track.className='service-track';const fill=document.createElement('div');fill.className='service-fill';fill.style.width=(100*count/sum)+'%';track.append(fill);const value=document.createElement('strong');value.textContent=n(count);row.append(name,track,value);bars.append(row);}
  status.textContent=dates[0]+' ~ '+dates.at(-1)+' · '+n(sum)+'회'+(sum?'':' · 수집된 유입 기록 없음');
 }catch(error){if(generation!==acquisitionGeneration||!adminAuthorized||auth.currentUser?.uid!==uid)return;status.textContent='유입 경로 조회 실패: '+firestoreHint(error);}
}
document.querySelector('[data-acquisition-period]')?.addEventListener('change',()=>void loadAcquisition());
async function loadDashboard(){
  if(!adminAuthorized)return;
  if(refreshBtn){refreshBtn.disabled=true;refreshBtn.textContent='집계 중…';}
  setSync('','Firebase 연결 중',firebaseConfig.projectId||'');
  const telemetryTask=Promise.allSettled([loadV2Telemetry(),loadDailyUsers(),loadAcquisition()]);
  try{
    const dates=[-6,-5,-4,-3,-2,-1,0].map(seoulDateKey);
    
    const trafficPromise=Promise.all(dates.map(loadTrafficDay));
    const days=await trafficPromise;
    const today=days.at(-1);
    const weekPageViews=days.reduce((sum,d)=>sum+d.pageViews,0),weekVisitors=days.reduce((sum,d)=>sum+d.visitors,0);
    const setMetric=(selector,value)=>{const el=document.querySelector(selector);if(el)el.textContent=value;};
    setMetric('[data-metric-pageviews]',n(today.pageViews));
    setMetric('[data-metric-visitors]',n(today.visitors));
    setMetric('[data-metric-week-pageviews]',n(weekPageViews));
    setMetric('[data-metric-week-visitors]',n(weekVisitors));
    const updated=document.querySelector('[data-admin-updated]');
    if(updated)updated.textContent=new Intl.DateTimeFormat('ko-KR',{hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(new Date());
    renderTraffic(days);renderServiceUsage(days);renderPages(today.pages,today.pageViews);
    const anyTraffic=weekPageViews>0||weekVisitors>0;
    setSync('ok',anyTraffic?'Firebase 연동 정상':'Firebase 연결 정상 · 집계 대기',`${firebaseConfig.projectId} · ${seoulDateKey()}`);
    
  }catch(error){
    console.error('[Jungwoljae Admin]',error);
    const updated=document.querySelector('[data-admin-updated]');
    if(updated)updated.textContent='집계 실패';
    setSync('warn','데이터 읽기 실패',firestoreHint(error));
    const traffic=document.querySelector('[data-traffic-chart]');
    if(traffic)traffic.innerHTML=`<div class="admin-data-empty" style="grid-column:1/-1"><strong>Firebase 데이터를 읽지 못했습니다.</strong>${esc(firestoreHint(error))}</div>`;
  }finally{
    await telemetryTask;
    if(refreshBtn){refreshBtn.disabled=false;refreshBtn.textContent='새로고침';}
  }
}
refreshBtn?.addEventListener('click',async()=>{if(!adminAuthorized)return;await loadDashboard();});

setGate('checking');
