// Operational events only. Never pass a profile, report body or user identifier.
let connection;
async function operationalConnection(){
 if(!connection)connection=Promise.all([import('../firebase-config.js?v=20260907-1645'),import('https://www.gstatic.com/firebasejs/12.18.0/firebase-app.js'),import('https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js')]).then(([config,app,api])=>({db:api.getFirestore(app.getApps().length?app.getApp():app.initializeApp(config.firebaseConfig)),api})).catch(e=>{connection=null;throw e;});
 return connection;
}
export const SERVICES=Object.freeze(['today','tomorrow','guide','saju','compatibility','work-money','annual','ohaeng','relationship','lucky-number','important-day','moving-day']);
export const STAGES=Object.freeze(['request','calculated','partial','failed','rendered','saved','save-failed']);
export const ERROR_CODES=Object.freeze(['none','expired','calculator','content','render','unknown','storage','login']);
export function eventFields(service,stage,attempt,errorCode='none'){
 if(!SERVICES.includes(service)||!STAGES.includes(stage)||!/^[a-zA-Z0-9_-]{16,80}$/.test(attempt)||!ERROR_CODES.includes(errorCode))throw new RangeError('invalid telemetry event');
 if((['failed','save-failed'].includes(stage))!==(errorCode!=='none'))throw new RangeError('invalid error stage');
 return {service,stage,attempt,errorCode,version:2};
}
export function newAttempt(){return globalThis.crypto?.randomUUID?.()||('attempt-'+Date.now()+'-'+Math.random().toString(36).slice(2));}
export function createStageWriter(connect=operationalConnection){
 return async function recordStage(service,stage,attempt,errorCode='none'){
 try{
  const fields=eventFields(service,stage,attempt,errorCode);
  const {db,api}=await connect();
  const ref=api.doc(db,'reading_events_v2',attempt+'-'+stage);
  // Create-only rules: an already written event may not be changed.
  await api.setDoc(ref,{...fields,createdAt:api.serverTimestamp()});
  return true;
 }catch(e){console.warn('[Jungwoljae V2 telemetry]',stage,e?.code||'unavailable');return false;}
}
}
export const recordStage=createStageWriter();
