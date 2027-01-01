// Traditional symbolic rules, not empirical prediction.
const STEMS='갑을병정무기경신임계';
const BRANCHES='자축인묘진사오미신유술해';
const groups={육합:['자축','인해','묘술','진유','사신','오미'],반합:['신자진','해묘미','인오술','사유축'],충:['자오','축미','인신','묘유','진술','사해'],형:['인사신','축미술','자묘'],해:['자미','축오','인사','묘진','신해','유술'],파:['자유','축진','인해','묘오','사신','미술']};
export function branchRelations(a,b){
  if(!BRANCHES.includes(a)||!BRANCHES.includes(b)||a.length!==1||b.length!==1)throw new RangeError('invalid branch');
  if(a===b)return ['동일',...('진오유해'.includes(a)?['자형']:[])];
  return Object.entries(groups).filter(([,g])=>g.some(p=>p.includes(a)&&p.includes(b))).map(([key])=>key);
}
export function tenGod(a,b){
  const i=STEMS.indexOf(a),j=STEMS.indexOf(b);
  if(i<0||j<0||a.length!==1||b.length!==1)throw new RangeError('invalid stem');
  const delta=(Math.floor(j/2)-Math.floor(i/2)+5)%5;
  return [['비견','겁재'],['식신','상관'],['편재','정재'],['편관','정관'],['편인','정인']][delta][(i+j)%2];
}
export function validPillar(p){
  return typeof p==='string'&&p.length===2&&STEMS.includes(p[0])&&BRANCHES.includes(p[1])&&STEMS.indexOf(p[0])%2===BRANCHES.indexOf(p[1])%2;
}
export function solarDateParts(s){
  if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw new RangeError('invalid date');
  const [y,m,d]=s.split('-').map(Number);
  const date=new Date(0);date.setUTCFullYear(y,m-1,d);
  if(y<1||date.getUTCFullYear()!==y||date.getUTCMonth()!==m-1||date.getUTCDate()!==d)throw new RangeError('invalid date');
  return [y,m,d];
}
let seoulFormatter;
export function seoulDate(offset=0,now=new Date()){
  if(!Number.isInteger(offset))throw new RangeError('invalid offset');
  seoulFormatter??=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'});
  const parts=seoulFormatter.formatToParts(now);
  const get=t=>parts.find(p=>p.type===t).value;
  const date=new Date(get('year')+'-'+get('month')+'-'+get('day')+'T00:00:00Z');
  date.setUTCDate(date.getUTCDate()+offset);
  return date.toISOString().slice(0,10);
}

// A Korean calendar day advances both parts of the 60-day cycle by one.
export function dayPillarAtOffset(first,offset){
  if(!validPillar(first)||!Number.isInteger(offset))throw new RangeError('invalid day offset');
  return STEMS[((STEMS.indexOf(first[0])+offset)%10+10)%10]+BRANCHES[((BRANCHES.indexOf(first[1])+offset)%12+12)%12];
}
