(()=>{
  const tool=document.body.dataset.quickTool;
  if(!['lucky-number','important-day','moving'].includes(tool))return;
  const result=document.querySelector('[data-quick-result]');
  const body=document.querySelector('[data-quick-result-body]');
  if(!result||!body)return;

  const purposeLabels={contract:'계약·서명',open:'개업·오픈',interview:'면접·중요 미팅',exam:'시험·평가',presentation:'발표·제안',project:'프로젝트 시작',relationship:'고백·관계 시작',travel:'여행·출발'};
  const purposeRules={
    contract:'계약은 판단·정리와 안정·관리 성향을 조금 더 높게 반영합니다.',
    open:'개업·오픈은 시작·성장과 표현·활동 성향을 조금 더 높게 반영합니다.',
    interview:'면접·중요 미팅은 표현·활동을 우선하고 판단·정리 성향을 함께 봅니다.',
    exam:'시험·평가는 관찰·유연과 판단·정리 성향을 함께 반영합니다.',
    presentation:'발표·제안은 표현·활동을 우선하고 관찰·유연 성향을 보조 기준으로 봅니다.',
    project:'프로젝트 시작은 시작·성장과 표현·활동 성향을 함께 반영합니다.',
    relationship:'고백·관계 시작은 표현·활동과 시작·성장 성향을 중심으로 봅니다.',
    travel:'여행·출발은 이동과 연결을 뜻하는 관찰·유연 성향을 조금 더 반영합니다.'
  };

  function currentMethod(){
    if(tool==='lucky-number'){
      return {
        label:'NUMBER METHODOLOGY',
        title:'행운의 숫자를 고른 방법',
        intro:'정월재는 출생 정보와 오늘 날짜를 조합합니다. 같은 날 같은 정보로 다시 보면 같은 숫자가 나옵니다.',
        rows:[
          ['① 개인 기준','생년월일로 일주를 구합니다. 출생 시간을 모른다고 선택하면 시간 정보는 제외합니다.'],
          ['② 오늘 기준','오늘의 천간과 지지를 조합해 일진을 구합니다.'],
          ['③ 숫자 변환','출생 정보, 일주, 일진과 날짜를 함께 사용해 1부터 45까지 서로 다른 여섯 숫자를 뽑습니다. 그중 하나가 중심 숫자입니다.']
        ],
        note:'여섯 숫자는 크기순으로 배열했습니다. 진한 색으로 표시한 중심 숫자는 순서와 관계없이 고릅니다.'
      };
    }
    if(tool==='important-day'){
      const purpose=document.querySelector('#quick-purpose')?.value||'';
      const purposeName=purposeLabels[purpose]||'선택한 일정';
      return {
        label:'DATE SCORE METHODOLOGY',
        title:`${purposeName} 날짜를 이렇게 비교했어요`,
        intro:'택일 점수는 기간 안의 날짜를 서로 비교하기 위해 1~99로 표시합니다. 일정의 성공 확률을 뜻하지 않습니다.',
        rows:[
          ['① 날짜 관계','52점에서 시작해 출생일과 후보일의 지지를 비교합니다. 육합 +18, 반합 +12, 충 −18, 형·자형 −12, 해 −10, 파 −7, 그 외 동일 지지 +5, 나머지 +2 중 먼저 해당하는 하나를 적용합니다.'],
          ['② 목적 가중치',purposeRules[purpose]||'선택한 일정의 성격과 후보 날짜 천간의 오행 성향이 얼마나 잘 맞는지 보조 가중치로 반영합니다.'],
          ['③ 천간과 순위','두 날짜의 천간을 오행과 음양으로 비교해 −7점부터 +8점까지 반영합니다. 높은 점수 순으로 최대 5일을 고르며, 동점이면 앞선 날짜가 우선입니다.']
        ],
        note:'같은 점수를 받은 날짜끼리는 준비 시간과 실제 방문 가능 여부를 비교해 보세요.'
      };
    }
    const movingWeights={
      home:'주거 이사는 토 +14, 수 +5, 목 +3을 더합니다.',
      movein:'입주는 목 +12, 토 +10, 화 +4를 더합니다.',
      office:'사무실 이전은 목 +11, 화 +10, 금 +6, 토 +3을 더합니다.'
    };
    return {
      label:'MOVING SCORE METHODOLOGY',
      title:'이사 날짜를 이렇게 비교했어요',
      intro:'택일 점수는 선택한 기간 안에서 날짜를 비교하기 위한 값입니다. 이사가 순조롭게 끝날 확률을 뜻하지 않습니다.',
      rows:[
        ['① 출생일과 후보일 관계','52점에서 시작해 출생일과 후보일의 지지를 비교합니다. 육합·반합에는 가점을, 충·형·자형·해·파에는 감점을 적용합니다. 두 날짜의 천간은 오행과 음양으로 비교해 −7점부터 +8점까지 반영합니다.'],
        ['② 이사 종류에 따른 가중치',movingWeights[document.querySelector('#quick-move-type')?.value]||movingWeights.home],
        ['③ 순위','높은 점수 순으로 최대 5일을 고릅니다. 동점이면 앞선 날짜가 우선입니다. 나머지 날짜 중 점수가 낮은 날을 최대 3일까지 따로 표시합니다.']
      ],
      note:'이사업체 예약 시간과 관리실에서 허용하는 승강기 사용 시간이 맞는지 미리 확인하세요.'
    };
  }

  function render(){
    if(result.hidden||!body.children.length)return;
    body.querySelector('.quick-methodology')?.remove();
    const m=currentMethod();
    const box=document.createElement('section');
    box.className='quick-methodology';
    box.innerHTML=`<div class="quick-methodology-head"><span>${m.label}</span><h3>${m.title}</h3><p>${m.intro}</p></div><div class="quick-methodology-list">${m.rows.map(([title,copy])=>`<article><strong>${title}</strong><p>${copy}</p></article>`).join('')}</div><p class="quick-methodology-note"><strong>해석 기준 안내</strong>${m.note}</p>`;
    body.appendChild(box);
  }

  // showResult finishes replacing its content before revealing the section.
  // Observing the subtree here would repeatedly trigger render on our own writes.
  new MutationObserver(render).observe(result,{attributes:true,attributeFilter:['hidden']});
  render();
})();
