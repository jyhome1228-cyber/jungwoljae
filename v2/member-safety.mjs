// Restrict post-login navigation to known local pages.
export function loginDestination(next){
 const allowed=['mypage.html','archive.html','fortune-result.html','guide-result.html','saju-result.html','compatibility-report.html','work-money-result.html','annual-result.html','ohaeng-result.html','relationship-result.html','admin.html'];
 const value=String(next||'').replace(/^\.\//,'');
 return allowed.includes(value)?'./'+value:'./mypage.html';
}
export function validateReading(record,id){
 if(typeof id!=='string'||!/^[a-zA-Z0-9_-]{16,100}$/.test(id))throw new RangeError('invalid reading ID');
 if(!record||!['fortune','tomorrow','guide','saju','compatibility','work-money','annual'].includes(record.type)||record.schemaVersion!==2)throw new RangeError('invalid reading type');
 const result={type:record.type,schemaVersion:2};
 for(const [key,max] of [['title',200],['summary',150],['reportText',30000],['reportVersion',80]]){
  const v=record[key];if(typeof v!=='string'||!v.trim()||v.length>max)throw new RangeError('invalid reading '+key);result[key]=v;
 }
 if(record.personalized!==undefined){if(!['full','partial'].includes(record.personalized))throw new RangeError('invalid status');result.personalized=record.personalized;}
 if(['fortune','tomorrow'].includes(record.type)){if(record.mode!==(record.type==='fortune'?'today':'tomorrow')||!/^\d{4}-\d{2}-\d{2}$/.test(record.targetDate))throw new RangeError('invalid daily record');result.mode=record.mode;result.targetDate=record.targetDate;}
 return result;
}
