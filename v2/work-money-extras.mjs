// V5-03: practical suggestions based on existing work-money evidence, not financial forecasts.
const gods={
비견:['독립적인 판단','업무의 결정권과 책임을 문서로 확인하기','필요한 협업을 구체적으로 요청하기','혼자 모든 업무를 떠안기','주변 기대에 맞춰 예산을 초과하기'],
겁재:['협력과 경쟁','공동 목표와 기여 기준을 합의하기','공동 비용과 개인 비용을 나누기','동료의 성과 때문에 무리하게 경쟁하기','친분만으로 비용이나 책임을 떠안기'],
식신:['꾸준한 결과물','결과물의 완료 기준과 마감 정하기','구매 전 실제 사용 빈도 확인하기','완성도만 높이다 전달 시기 놓치기','편의 비용을 기록 없이 늘리기'],
상관:['표현과 개선','개선안을 근거와 함께 제안하기','구매 목적과 필요성을 기록하기','기존 방식을 설명 없이 부정하기','기분 전환을 위한 계획 밖 지출'],
편재:['외부 기회와 교류','새로운 제안의 범위와 납기 확인하기','확정 수입과 예상 수입 구분하기','감당할 수 없는 거래를 동시에 수락하기','미확정 수입을 미리 지출하기'],
정재:['실속과 지속','산출물과 마감 기준 점검하기','정산일과 고정비 기록하기','변경된 조건을 무시하고 절차 고집하기','작은 반복 비용을 방치하기'],
편관:['책임과 긴장','권한과 책임 범위를 합의하기','추가 지출 전 부담 한도 확인하기','마감이 겹쳐도 모든 요청 수락하기','압박에 밀려 비용 확정하기'],
정관:['기준과 신뢰','평가와 보고 기준 확인하기','계약 및 자동 갱신 조건 읽기','현실과 맞지 않는 규칙을 무조건 따르기','약관을 확인하지 않고 계약하기'],
편인:['탐색과 관찰','조사할 질문과 종료 기준 정하기','비용과 조건의 출처 비교하기','정보 수집만 계속하며 실행 미루기','이해하기 어려운 조건에 바로 동의하기'],
정인:['학습과 준비','준비한 자료를 작은 실무에 적용하기','교육비와 활용 계획 함께 기록하기','준비만 반복하며 시작 미루기','사용하지 않은 자료를 계속 구매하기']
};
const contexts={
employee:['업무 요청과 완료 기준을 합의하기','확정 급여와 정기 지출 기록하기','담당 범위를 확인하지 않은 채 업무 수락하기','변동 성과급을 확정 수입처럼 계산하기'],
business:['수주 전 인력과 납기 검토하기','미수금과 고정비, 지급일 구분하기','매출만 보고 수행 능력 이상 계약하기','입금 전 예상 매출을 지출하기'],
freelancer:['수정 횟수와 납기 명확히 하기','프로젝트별 비용과 입금일 기록하기','계약 범위 밖 수정 무제한 수락하기','수입 변동을 무시하고 고정비 늘리기'],
jobseeker:['지원 직무와 근무 조건 비교하기','구직 기간 필수 생활비 계산하기','직무 이름만 보고 지원 여부 판단하기','불안해서 준비 비용을 무리하게 늘리기'],
student:['직무에 필요한 역량을 작은 과제로 경험하기','학습비와 생활비 구분하기','타인의 진로를 그대로 따라가기','활용 계획 없이 교재나 강의 결제하기'],
general:['현재 맡은 일의 결정 범위 확인하기','반복 지출과 일회성 지출 나누기','업무 환경을 경험 없이 단정하기','수입과 지출을 추측으로 관리하기']
};
const focus={
career:['실제 담당 업무와 평가 기준 비교하기','경험에서 완성한 결과를 정리하기','직함만으로 적합한 직무 판단하기'],
organization:['조직의 지원과 독립의 책임 비교하기','결정권과 비용을 구체적으로 기록하기','독립 여부를 운세만으로 결정하기'],
change:['변화를 원하는 이유와 필요한 조건 구분하기','수입 공백과 계약 조건 확인하기','대안 없이 성급하게 퇴사 결정하기'],
business:['예상 수요와 확정 계약을 구분하기','운영비와 책임 범위를 계산하기','근거 없는 매출 예상으로 계약 확대하기'],
money:['정기 지출과 공동 비용 분류하기','실제 지출 내역 점검하기','분위기에 휩쓸려 과도하게 지출하기'],
growth:['추가 수입에 필요한 시간과 비용 기록하기','확정 금액과 기대 금액 구분하기','수익을 보장한다는 말만 믿고 결정하기']
};
const stems={갑:['甲','목','양','방향과 시작'],을:['乙','목','음','유연한 조율'],병:['丙','화','양','표현과 확장'],정:['丁','화','음','세밀한 집중'],무:['戊','토','양','기반과 안정'],기:['己','토','음','관리와 조율'],경:['庚','금','양','판단과 기준'],신:['辛','금','음','정확성과 완성도'],임:['壬','수','양','탐색과 연결'],계:['癸','수','음','관찰과 숙고']};
const elements=['목','화','토','금','수'];
const relationMeaning={육합:'협력의 접점',반합:'공통 방향의 일부',충:'서로 다른 요구의 조율',형:'반복되는 불편의 점검',자형:'익숙한 반응의 점검',해:'의도와 전달의 차이',파:'생활 조건의 차이',동일:'공통된 반응'};
const contextLabels={employee:'직장인',business:'사업자',freelancer:'프리랜서',jobseeker:'취업·이직 준비',student:'학생',general:'상황 미선택'};
const lens={career:'업무 환경과 수행 방식','career-depth':'업무의 강점과 부담',pressure:'업무 요구와 역할의 조율',money:'금전 관리 습관','money-depth':'일상적인 재정 판단'};
function stemText(k){const x=stems[k];return x?k+'('+x[0]+', '+x[2]+'의 '+x[1]+')':k;}
function tenGodBasis(day,month,god){const a=stems[day?.[0]],b=stems[month?.[0]];if(!a||!b)return null;const d=(elements.indexOf(b[1])-elements.indexOf(a[1])+5)%5;const relation=[a[1]+'과 '+b[1]+'은 같은 오행',a[1]+'이 '+b[1]+'을 생하는 관계',a[1]+'이 '+b[1]+'을 극하는 관계',b[1]+'이 '+a[1]+'을 극하는 관계',b[1]+'이 '+a[1]+'을 생하는 관계'][d];return '계산 근거: 출생 일주 '+day+'의 일간 '+stemText(day[0])+'과 월주 '+month+'의 월간 '+stemText(month[0])+'을 비교했습니다. '+relation+'이며 음양이 '+(a[2]===b[2]?'같아':'달라')+' '+god+'에 해당합니다.';}
const value=(r,id)=>r.evidence.find(e=>e.id===id)?.value;
export function workSummary(r){const g=value(r,'month.tenGod');return {headline:gods[g]?.[0]||'나의 업무 기준 돌아보기',god:g||null};}
export function workSectionExtras(s,r){
 const g=value(r,'month.tenGod'),t=gods[g],c=contexts[r.context]||contexts.general;
 const money=s.id.includes('money')||s.id==='focus-growth';const isFocus=s.id.startsWith('focus-'),isContext=s.evidenceIds.includes('user.context'),isGod=s.evidenceIds.includes('month.tenGod');
 const f=isFocus?focus[s.id.slice(6)]:null;
 let recommended,avoid,evidence=[];
 if(f){recommended=[f[0],f[1],money?c[1]:c[0]];avoid=[f[2],money?c[3]:c[2],'실제 조건을 검토하지 않고 중요한 결정 내리기'];evidence.push('선택한 관심 분야: '+s.title+'. 검토 기준은 '+f[0]+' 및 '+f[1]+'입니다. 이 항목은 사용자가 선택한 분야에 맞춘 생활 조언이며 명리 계산 결과가 아닙니다.');}
 else if(isContext){recommended=[money?c[1]:c[0],money?'다음 결제일과 가용 예산 확인하기':'오늘 완료할 업무와 필요한 협조 정리하기',money?'예상 비용과 확정 비용 구분하기':'진행 상황을 기록하고 점검하기'];avoid=[money?c[3]:c[2],money?'조건이 불명확한 금전 약속':'확인 없이 마감이나 책임 약속하기',money?'감당할 수 없는 비용 부담':'휴식 없이 일정 계속 늘리기'];evidence.push('선택한 직업 상황: '+contextLabels[r.context]+'. '+(money?c[1]:c[0])+'을 현실적인 점검 기준으로 삼았습니다. 이 항목은 명리 계산 결과가 아닙니다.');}
 else if(isGod&&t){recommended=[money?t[2]:t[1],money?c[1]:c[0],money?'기존 지출과 새 지출의 실제 부담 비교하기':'업무 목표와 완료 기준 확인하기'];avoid=[money?t[4]:t[3],money?c[3]:c[2],money?'충분한 검토 없는 금전 약속':'업무 범위를 확인하지 않고 약속 늘리기'];const basis=tenGodBasis(value(r,'day.pillar'),value(r,'work.month.pillar'),g);if(basis)evidence.push(basis);evidence.push('명리적 의미: '+g+'은 '+t[0]+'을 살피는 전통적인 상징입니다. 적용 이유: 이 상징을 '+(lens[s.id]||s.title)+'에 연결했습니다. '+(money?t[2]:t[1])+'은 이를 참고한 실천 제안입니다.');}
 else{recommended=['실제로 즐거웠던 업무와 부담스러운 업무 기록하기','자신이 결정할 수 있는 범위 정리하기',c[0]];avoid=['명리 상징만으로 직업을 확정하기','경험과 조건 확인 없이 중요한 선택 하기','다른 사람의 기준을 무조건 따르기'];const stem=value(r,'day.stem');evidence.push('계산 근거: 출생 일주 '+value(r,'day.pillar')+'의 일간 '+stemText(stem)+'. 전통 명리의 '+(stems[stem]?.[3]||'기본 기질')+'이라는 상징을 업무 성향을 돌아보는 참고 관점으로 사용했습니다.');}
 if(s.evidenceIds.includes('work.month-day.relations')){const rel=value(r,'work.month-day.relations')||[];evidence.push('지지 비교: 일지 '+value(r,'day.pillar')[1]+'와 월지 '+value(r,'work.month.pillar')[1]+'의 관계는 '+(rel.join(' · ')||'주요 관계 없음')+'입니다. '+(rel.length?rel.map(x=>x+' — '+relationMeaning[x]).join(' / ')+'의 상징을 업무 조건의 조율에 적용했습니다.':'별도의 합·충 관계를 가정하지 않았습니다.'));}
 return {recommended:[...new Set(recommended)],avoid:[...new Set(avoid)],evidence,basisTitle:isFocus||isContext?'조언의 기준':'이렇게 해석했어요'};
}
export function workExtrasText(r){return r.sections.map(s=>{const x=workSectionExtras(s,r);return [s.title,'추천 행동: '+x.recommended.join(' / '),'피하면 좋은 행동: '+x.avoid.join(' / '),...x.evidence].join('\n');}).join('\n\n');}
