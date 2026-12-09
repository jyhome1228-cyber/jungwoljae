import {validateReading} from './member-safety.mjs';
// Explicit member actions only. No background uploads of birth details.
let connection;
export async function memberConnection(){
 if(!connection)connection=Promise.all([
 import('../firebase-config.js?v=20260907-1645'),
 import('https://www.gstatic.com/firebasejs/12.18.0/firebase-app.js'),
 import('https://www.gstatic.com/firebasejs/12.18.0/firebase-auth.js'),
 import('https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js')
 ]).then(([config,app,auth,db])=>{const instance=app.getApps().length?app.getApp():app.initializeApp(config.firebaseConfig);return {auth:auth.getAuth(instance),db:db.getFirestore(instance),api:db};}).catch(e=>{connection=null;throw e;});
 return connection;
}
export async function requireMember(){
 const c=await memberConnection();
 await c.auth.authStateReady();
 const user=c.auth.currentUser;
 if(!user)throw new Error('login-required');
 return {...c,user};
}
export async function readMemberProfile(){
 const {db,api,user,auth}=await requireMember();
 const snap=await api.getDoc(api.doc(db,'users',user.uid));
 if(auth.currentUser?.uid!==user.uid)throw Error('account-changed');
 if(!snap.exists())throw new Error('profile-not-found');
 const p=snap.data();
 return {name:p.name||user.displayName||'',birthDate:p.birthDate||'',birthTime:p.birthTime||'',birthTimeUnknown:Boolean(p.birthTimeUnknown),calendarType:p.calendarType||'solar',isLeapMonth:Boolean(p.isLeapMonth),gender:p.gender||'',city:p.city||''};
}
export function buildReadingRecord({mode,targetDate,headline,text,calculationStatus,version}){
 if(!['today','tomorrow'].includes(mode)||!/^\d{4}-\d{2}-\d{2}$/.test(targetDate)||typeof text!=='string'||!text.trim()||text.length>30000||!['full','partial'].includes(calculationStatus))throw new RangeError('invalid reading');
 const label=mode==='tomorrow'?'내일의 운세':'오늘의 운세';
 return {type:mode==='tomorrow'?'tomorrow':'fortune',mode,title:targetDate+' '+label,targetDate,summary:String(headline||'').slice(0,150),reportText:text,personalized:calculationStatus,reportVersion:String(version||''),schemaVersion:2};
}
export async function saveReading(record,id){
 const clean=validateReading(record,id);
 const {db,api,user,auth}=await requireMember();
 if(auth.currentUser?.uid!==user.uid)throw Error('account-changed');
 const ref=api.doc(db,'users',user.uid,'readings',id);
 // Stable ID makes retries idempotent for the same displayed result.
 await api.runTransaction(db,async tx=>{const existing=await tx.get(ref);if(auth.currentUser?.uid!==user.uid)throw Error('account-changed');if(!existing.exists())tx.set(ref,{...clean,createdAt:api.serverTimestamp()});});
 return ref.id;
}
