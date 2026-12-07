import {readFileSync} from 'node:fs';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,deleteDoc,updateDoc,serverTimestamp,collection,getDocs} from 'firebase/firestore';
const projectId='demo-jungwoljae-qa';
if(!process.env.FIRESTORE_EMULATOR_HOST)throw Error('Run against emulator only');
const env=await initializeTestEnvironment({projectId,firestore:{rules:readFileSync('firestore.rules','utf8')}});
let count=0;
const allow=async p=>{await assertSucceeds(p);count++};
const deny=async p=>{await assertFails(p);count++};
try{
 await env.clearFirestore();
 await env.withSecurityRulesDisabled(async ctx=>{
  const db=ctx.firestore();
  await setDoc(doc(db,'admins','qa-admin'),{enabled:true});
  await setDoc(doc(db,'users','qa-owner'),{name:'synthetic fixture'});
 });
 const anon=env.unauthenticatedContext().firestore(),owner=env.authenticatedContext('qa-owner').firestore(),other=env.authenticatedContext('qa-other').firestore(),admin=env.authenticatedContext('qa-admin').firestore();
 const services=['today','tomorrow','guide','saju','compatibility','work-money','annual'];
 const stages=['request','calculated','partial','failed','rendered','saved','save-failed'];
 for(const service of services){
  const attempt='qa-fixture-'+service+'-000001';
  for(const stage of stages){
   const data={service,stage,attempt,errorCode:stage==='failed'?'calculator':stage==='save-failed'?'storage':'none',version:2,createdAt:serverTimestamp()};
   const id=attempt+'-'+stage;
   await allow(setDoc(doc(anon,'reading_events_v2',id),data));
   await deny(setDoc(doc(anon,'reading_events_v2',id),data));
   await deny(getDoc(doc(anon,'reading_events_v2',id)));
   await deny(getDoc(doc(owner,'reading_events_v2',id)));
   await allow(getDoc(doc(admin,'reading_events_v2',id)));
  }
 }
 const attempt='qa-invalid-00000001',valid={service:'today',stage:'request',attempt,errorCode:'none',version:2,createdAt:serverTimestamp()};
 for(const extra of [{name:'fixture'},{birthDate:'2000-01-01'},{uid:'fixture'},{service:'invalid'},{errorCode:'calculator'},{version:1}]){
  await deny(setDoc(doc(anon,'reading_events_v2',attempt+'-request'),{...valid,...extra}));
 }
 await deny(setDoc(doc(anon,'reading_events_v2','incorrect-id'),valid));
 await deny(setDoc(doc(anon,'reading_events_v2',attempt+'-request'),{...valid,createdAt:new Date(0)}));
 await deny(getDocs(collection(anon,'reading_events_v2')));
 await allow(getDocs(collection(admin,'reading_events_v2')));
 await allow(getDoc(doc(owner,'users','qa-owner')));
 await deny(getDoc(doc(other,'users','qa-owner')));
 await deny(getDoc(doc(anon,'users','qa-owner')));
 await allow(getDoc(doc(admin,'users','qa-owner')));
 const reading=['users','qa-owner','readings','fixture-record'];
 await allow(setDoc(doc(owner,...reading),{title:'synthetic',reportText:'fixture'}));
 await allow(getDoc(doc(owner,...reading)));
 await deny(getDoc(doc(other,...reading)));
 await deny(setDoc(doc(other,...reading),{title:'invalid'}));
 await deny(deleteDoc(doc(other,...reading)));
 await allow(deleteDoc(doc(owner,...reading)));
 await deny(setDoc(doc(other,'admins','qa-other'),{enabled:true}));
 const daily=['analytics_daily','2099-01-01'];
 await allow(setDoc(doc(anon,...daily),{pageViews:1,updatedAt:serverTimestamp()}));
 await allow(updateDoc(doc(anon,...daily),{pageViews:2,updatedAt:serverTimestamp()}));
 await deny(updateDoc(doc(anon,...daily),{pageViews:5,updatedAt:serverTimestamp()}));
 await deny(updateDoc(doc(anon,...daily),{name:'fixture'}));
 console.log('Firestore emulator assertions passed: '+count);
}finally{await env.cleanup();}
