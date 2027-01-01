// Download and compile the public calculator alongside the viewer. Only the
// viewer may send a validated session payload, and only once, to this worker.
(()=>{
 if(typeof Worker!=='function'||navigator.connection?.saveData)return;
 let worker,timeout;
 function discard(){
  clearTimeout(timeout);
  worker?.terminate();
  worker=null;
  delete globalThis.takeAnnualWorker;
  window.removeEventListener('pagehide',discard);
 }
 try{
  const raw=JSON.parse(sessionStorage.getItem('jungwoljae_annual_input')||'null');
  if(raw?.year!==2027||!Number.isFinite(raw.createdAt)||Math.abs(Date.now()-raw.createdAt)>1800000)return;
  worker=new Worker('./v2/annual-worker.mjs?v=270101k',{type:'module'});
  worker.onerror=e=>{e.preventDefault();discard();};
  timeout=setTimeout(discard,20000);
  window.addEventListener('pagehide',discard,{once:true});
  globalThis.takeAnnualWorker=()=>{
   const pending=worker;
   worker=null;
   discard();
   return pending;
  };
 }catch{discard();}
})();
