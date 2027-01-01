import {annualExpansion} from './annual-expansion.mjs?v=270101k';
import {validPillar,tenGod,branchRelations,solarDateParts} from './calculation-rules.mjs?v=270101';
import {annualDepth} from './annual-depth.mjs?v=270101k';
import {annualCalendarPlan} from './annual-calendar-plan.mjs?v=270101k';
import {knownPerspectives,applyYearPerspectives,applyMonthPerspectives} from './annual-perspectives.mjs?v=270101k';
export const ANNUAL_VERSION='3.21.0';
const topics={
  "비견": [
    "먼저 손들면 기회가 보여요",
    "올해는 내 의견을 분명히 밝힐수록 하고 싶던 일에 가까워져요. 나를 잘 아는 사람도 내가 다음에 무슨 일을 맡고 싶은지까지는 모를 수 있거든요.",
    "내가 낸 아이디어를 직접 실행에 옮길 때 일에 재미가 붙어요.",
    "올해는 “다들 그 정도는 쓴대”라는 말에 지갑을 열기 쉬워요.",
    "좋아하는 사람과 잘 지내려면 가끔은 혼자만의 저녁도 필요해요."
  ],
  "겁재": [
    "은근한 경쟁에서 뜻밖의 우정으로",
    "나랑 비슷한데 한 발 앞서가는 사람이 유난히 눈에 들어올 수 있어요. 올해는 그 사람에게 먼저 말을 걸어 보세요. 은근히 의식하던 그 사람이 알고 보면 나와 제일 호흡이 잘 맞을지도 몰라요.",
    "나와 실력이 비슷한 동료와 한 팀이 되면 승부욕이 살아나요.",
    "친해서 꺼내기 어려운 돈 얘기가 올해는 특히 중요해요.",
    "가까운 친구처럼 티격태격하다가 정이 깊어질 수 있어요."
  ],
  "식신": [
    "좋아서 하던 일이 실력이 되는 해",
    "시간 가는 줄 모르고 하는 일이 있나요? 올해는 그렇게 즐겨 온 솜씨를 남에게 보여 주기 좋은 해예요. 나한테는 손쉬운 일이 다른 사람에겐 꼭 배우고 싶은 재주일 수 있어요.",
    "자주 부탁받는 일에 내 이름을 알릴 기회가 숨어 있어요.",
    "취미에 드는 돈을 다시 벌어들일 기회가 보여요.",
    "자꾸 같이 밥을 먹고 싶은 사람이 있다면 그 마음을 눈여겨봐요."
  ],
  "상관": [
    "말 한마디로 달라지는 일상",
    "“이걸 꼭 이렇게 해야 할까?” 올해는 무심코 던진 그 질문이 꽤 쓸모 있어요. 남들은 익숙해서 그냥 지나치는 불편이 내 눈에는 잘 보이거든요.",
    "일터에서 내 의견이 힘을 얻으려면 말하는 순서가 중요해요.",
    "기분을 바꾸고 싶을 때 지출이 커지기 쉬워요.",
    "올해 연애운은 하고 싶었던 말을 어떻게 꺼내느냐에 달려 있어요."
  ],
  "편재": [
    "사람을 따라 새 기회가 오는 해",
    "올해는 오랜만에 온 연락 한 통이 반가운 제안으로 이어질 수 있어요. 가던 곳만 다니고 만나던 사람만 만났다면 한 번쯤 평소와 다른 자리에 나가 봐요.",
    "내가 해 온 일을 새로운 곳에서 써 볼 기회가 생길 수 있어요.",
    "가끔 들어오는 돈도, 약속을 따라 나가는 돈도 눈에 띄는 해예요.",
    "평소 내 이상형과 조금 다른 사람에게 마음이 갈 수 있어요."
  ],
  "정재": [
    "해 둔 일이 보람으로 돌아오는 해",
    "올해는 마무리만 남은 일에서 먼저 좋은 소식을 기대해 볼 만해요. 묵혀 둔 초안도, 견적만 보내고 잊은 일도 다시 꺼내 볼 때예요.",
    "새 손님을 찾아 나서기 전에 한 번 나를 믿고 맡겼던 사람을 떠올려 봐요.",
    "올해 재물운은 받을 돈을 제때 챙기는 데 달려 있어요.",
    "작은 약속을 잊지 않는 사람에게 마음이 기울기 쉬워요."
  ],
  "편관": [
    "큰일을 앞두고 드러나는 내 실력",
    "올해는 조금 벅차 보이는 일에서 의외의 배짱이 나올 수 있어요. 다른 사람들이 어쩔 줄 몰라 할 때 오히려 나는 무엇부터 해야 할지 보이는 식이에요.",
    "까다로운 일을 맡을수록 첫 단추를 잘 끼워야 해요.",
    "올해는 급하다는 말에 지갑부터 여는 일을 조심해요.",
    "일이 바빠질 때 가까운 사람에게 건네는 첫마디가 중요해요."
  ],
  "정관": [
    "지켜 온 약속이 힘을 발휘하는 해",
    "시간을 잘 지키고 맡은 일을 끝까지 챙겨 온 사람이라면 올해 그 평판이 든든한 힘이 될 수 있어요. 누군가 믿고 맡길 사람을 찾을 때 내 이름이 떠오르기 좋은 해예요.",
    "일터에서는 지금껏 해 온 일에 정식으로 내 이름을 붙일 때예요.",
    "올해 돈을 아끼는 데는 계약서 한 줄이 큰 도움이 될 수 있어요.",
    "서로 어떤 사이인지 솔직하게 이야기하고 싶어지는 해예요."
  ],
  "편인": [
    "남들이 지나친 곳에서 찾는 답",
    "다들 괜찮다는데 유독 나만 마음에 걸리는 일이 있나요? 올해는 그런 작은 의문을 그냥 흘려보내지 마세요. 오래 애먹던 문제를 전혀 다른 쪽에서 풀 실마리가 될 수 있어요.",
    "일이 막힐 때는 그 일에 익숙하지 않은 사람의 눈을 빌려 봐요.",
    "올해는 싸게 보이는 이유를 알아보는 데 시간을 조금 더 써도 좋아요.",
    "내가 푹 빠진 이야기를 나눌 사람이 유난히 반갑게 느껴질 수 있어요."
  ],
  "정인": [
    "나를 알아보는 사람에게 배우는 해",
    "올해는 나도 몰랐던 내 장점을 짚어 주는 사람에게 귀 기울여 봐요. 예전에 내 가능성을 알아봐 준 선생님이나 선배에게 요즘 하는 일을 보여 주기 좋은 때예요.",
    "내가 배우고 싶던 일을 이미 해 본 사람이 가까이에 있을 수 있어요.",
    "수강료를 내기 전에 배운 걸 언제 써 볼 수 있을지 떠올려 봐요.",
    "누군가에게 편하게 기대고 싶어지는 해예요."
  ]
};
const stems='갑을병정무기경신임계',branches='자축인묘진사오미신유술해';
const mod=(n,m)=>((n%m)+m)%m;
// Label for the year beginning at Ipchun, not a calculation of the exact boundary.
export function annualPillar(year){
 if(!Number.isInteger(year)||year<1||year>9999)throw new RangeError('invalid year');
 return stems[mod(year-4,10)]+branches[mod(year-4,12)];
}
function periodReading(natal,pillar,id){
 const god=tenGod(natal.day[0],pillar[0]),p=topics[god];
 const rel=branchRelations(natal.day[1],pillar[1]);
 const link=rel.some(x=>['육합','반합'].includes(x)),tension=rel.some(x=>['충','형','자형','해','파'].includes(x));
 const tone=link&&tension?'mixed':tension?'friction':link?'connection':rel.includes('동일')?'familiar':'neutral';
 const note={
  mixed:'마음이 잘 맞는 사람과도 일하는 속도는 다를 수 있어요. 같이 시작할 때 서로 기다려 줄 수 있는 시간을 이야기해 보세요.',
  friction:'올해는 약속 두 개가 같은 날에 겹칠 때가 고비예요. 먼저 잡은 약속을 지키고 새 약속에 다른 날짜를 제안해 보세요.',
  connection:'혼자 끙끙대던 일이 있다면 전에 손발이 잘 맞았던 사람에게 연락해 보세요. 그 사람에게는 의외로 쉬운 일일 수 있어요.',
  familiar:'예전에 재미있게 하다가 그만둔 일이 떠오르나요? 그때 좋아했던 부분만 다시 해 보면 지금도 나와 잘 맞는지 알 수 있어요.',
  neutral:'평소에 별생각 없이 “그래, 좋아”라고 답하던 순간을 눈여겨보세요. 잠깐 멈추고 고른 대답 하나가 이번 주를 꽤 다르게 만들 수 있어요.'
 }[tone];
 return {id,pillar,god,relations:rel,tone,title:p[0],overview:[p[1],note],work:p[2],money:p[3],relationship:p[4],evidenceIds:[id+'.pillar',id+'.tenGod',id+'.relations']};
}
// Monthly scenarios are independently authored for each symbolic theme, not predictions.
const monthThemes={
 비견:['내가 먼저 정할 때',
  '내 이름을 걸고 하는 일에 힘이 실려요. 여럿이 모인 자리라면 남들이 고른 안을 듣기 전에 내가 해 보고 싶은 일부터 꺼내 보세요.',
  '남의 씀씀이에 맞추다 보면 정작 갖고 싶던 물건을 미루기 쉬워요. 이번 달엔 내가 즐기는 취미에 쓸 몫부터 남겨 두면 어떨까요?',
  '마음에 드는 사람이 있다면 먼저 가고 싶은 곳을 말해도 좋아요. “난 강가를 걷는 게 좋은데, 너는 어때?” 취향을 드러내야 서로 통하는 점도 보여요.'],
 겁재:['같이하면 힘이 나요',
  '비슷한 일을 하는 사람이 눈에 밟힐 수 있어요. 혼자 속을 태우던 문제를 그 사람도 겪었다면, 뜻밖에 좋은 짝을 만난 셈이에요.',
  '여럿이 모일 일이 늘면 한 번에 내는 돈은 작아도 한 달 치는 꽤 커져요. 회비가 부담될 땐 식사 대신 차 한잔을 먼저 제안해 봐요.',
  '친구의 연애 소식에 괜히 마음이 급해질 수 있어요. 내가 부러운 건 그 사람이 만난 상대일까요, 하루 끝에 안부를 물어주는 다정함일까요?'],
 식신:['내 솜씨가 빛나요',
  '손에 익은 일을 남에게 보여 주기 좋은 달이에요. 서랍에 묵혀 둔 글이나 사진이 있다면, 마음에 드는 한 편을 골라 가까운 사람에게 보여 주세요.',
  '자주 손이 가는 물건에 돈을 쓸 때 만족감이 큰 달이에요. 새 도구를 눈여겨봤다면 지금 쓰는 물건에서 제일 불편한 점부터 떠올려 봐요.',
  '마음을 표현하기에 평범한 날도 충분해요. 좋아한다고 했던 빵 하나를 기억했다가 건네는 일에 의외로 긴 여운이 남을 수 있어요.'],
 상관:['말 한마디가 통할 때',
  '평소 삼켰던 의견을 꺼낼 기회가 있어요. “왜 늘 이렇게 하죠?”라는 말이 나올 때, 머릿속에 그린 다른 방법부터 들려주면 귀 기울일 사람이 생겨요.',
  '지친 날엔 기분을 바꿔 줄 물건이 유독 눈에 들어와요. 결제 전에 잠깐 산책을 다녀와도 여전히 갖고 싶은지 살펴보세요.',
  '농담처럼 꺼낸 말에 진심이 묻히기 쉬워요. “사실은 네가 먼저 물어봐 주면 좋겠어.” 바라는 걸 한 문장으로 전할 때 마음이 잘 닿아요.'],
 편재:['소개로 열리는 기회',
  '아는 사람이 무심코 꺼낸 얘기에서 일거리를 발견할 수 있어요. “요즘 어떤 사람을 찾으세요?”라는 한마디로 내가 도울 자리도 보일 거예요.',
  '새로 벌 기회와 먼저 써야 할 돈이 함께 보이는 달이에요. 제안을 받았다면 준비물과 오가는 차비를 빼고 얼마가 남는지 따져 봐요.',
  '늘 보던 친구가 데려온 낯선 사람과 뜻밖에 말이 통할 수 있어요. 첫 만남이 즐거웠다면 그날 나눈 얘기로 가볍게 안부를 건네 보세요.'],
 정재:['챙길수록 남는 돈',
  '미루던 마무리에서 내 몫을 찾기 좋은 달이에요. 다 끝낸 줄 알았던 일 중에도 마지막 확인 한 번이면 대금을 받을 수 있는 게 있나요?',
  '이번 달 재물운은 작은 금액을 챙기는 데 있어요. 돌려받을 보증금이나 기한이 다 된 적립금처럼 잊고 있던 돈부터 떠올려 보세요.',
  '믿음은 제시간에 도착한 짧은 연락에서 자라요. 바빠서 자주 만나지 못한다면 다음에 만날 날을 확실히 잡아 두는 것만으로도 마음이 놓여요.'],
 편관:['혼자 다 맡지 않기',
  '어려운 일을 믿고 맡기는 사람이 생길 수 있어요. 반가운 마음에 바로 답하기 쉽지만, 혼자 해낼 부분과 손을 빌릴 부분을 나눠 두면 끝까지 힘이 남아요.',
  '급한 일이 생기면 평소엔 따지던 금액도 지나치기 쉬워요. 수리나 배송을 서둘러야 한다면 오늘과 내일의 비용 차이부터 물어보세요.',
  '좋아하는 사람의 고민까지 짊어지면 금세 지칠 수 있어요. “내가 오늘 같이 갈 수는 있어.” 지금 해 줄 수 있는 만큼만 약속해도 든든한 힘이 돼요.'],
 정관:['약속이 힘이 돼요',
  '약속한 날짜를 지키는 모습이 다음 기회로 이어지기 좋은 때예요. 제때 끝나기 어려운 일이라면 언제 무엇을 볼 수 있는지 먼저 알려 주는 게 좋아요.',
  '몇 달씩 묶이는 돈은 첫 달 가격에 눈이 가기 쉬워요. 할인이 끝난 뒤 매달 얼마가 나가는지 알면 부담 없이 이어 갈 수 있을지 보여요.',
  '둘 사이를 어떻게 생각하는지 묻고 싶어질 수 있어요. “난 앞으로도 너를 자주 보고 싶어.” 내 마음을 먼저 말하면 상대도 자기 생각을 꺼내기 편해져요.'],
 편인:['다시 보니 보이는 것',
  '다들 지나친 한 가지가 눈에 들어오는 달이에요. 손님이 같은 걸 두 번 묻는다면 대답을 고치기 전에 안내문을 어디에 붙였는지부터 살펴보세요.',
  '눈앞의 할인보다 숨어 있는 비용이 더 클 수 있어요. 값이 비슷한 두 물건이라면 나중에 갈아 끼울 부품의 가격이 선택을 도와줄 거예요.',
  '짧은 답장 하나를 여러 번 읽고 있다면 해석이 앞서기 쉬워요. “어제 많이 바빴어?” 하고 묻는 편이 혼자 밤새 이유를 찾는 것보다 가벼워요.'],
 정인:['도움을 청하기 좋은 달',
  '먼저 해 본 사람의 말에서 길이 보일 때예요. “처음에 뭘 제일 어려워하셨어요?” 막막할 때 건넨 질문 하나가 시행착오를 덜어 줄 수 있어요.',
  '새로 배우는 일에 돈을 쓰고 싶어질 수 있어요. 수업료를 한꺼번에 내기 전에 딱 하루 들어 보면 오래 다닐 만한 곳인지 감이 와요.',
  '늘 챙겨 주던 사람에게 이번엔 기대어 봐도 좋아요. “오늘 목소리 좀 듣고 싶어.” 솔직한 부탁이 서로에게 한층 가까워질 기회가 돼요.']
};
// The last two months revisit earlier themes with a fresh, year-end example.
const reviews={
 비견:['내가 고른 길의 보람','올해 직접 정한 일 중 뜻대로 풀린 게 있나요? 내 판단이 빛났던 순간을 함께 일할 사람에게 들려줄 좋은 기회예요.','올 한 해 나를 위해 쓴 돈 중 아깝지 않았던 한 가지를 꼽아 봐요. 새해에도 그 즐거움을 누릴 몫을 남겨 두면 좋겠어요.','둘이 붙어 있는 시간만큼 각자 보내는 시간도 편안해졌나요? 혼자 보낸 좋은 하루를 들려주는 것도 다정한 연말 선물이 돼요.'],
 겁재:['함께한 사람의 힘','내 공을 알아줬으면 하는 마음이 클 수 있어요. 올해 누구와 무엇을 해냈는지 내 말로 남겨 두면 다음 일을 소개할 때도 든든해요.','해마다 한 사람이 도맡던 모임 비용이 있나요? 이번엔 예약할 때 각자 몫을 미리 보내면 한결 가벼운 마음으로 만날 수 있어요.','모임 때마다 분위기를 살려 준 사람에게 따로 인사를 건네 보세요. 여럿이 있을 땐 몰랐던 그 사람의 속마음이 들릴지도 몰라요.'],
 식신:['꾸준함의 결실','처음 만든 것과 가장 최근에 만든 것을 나란히 두면 내 실력이 어디서 늘었는지 보여요. 둘의 차이가 올해를 설명할 멋진 이야기가 돼요.','들인 돈이 아깝지 않은 물건엔 공통점이 있어요. 서랍에 넣을 새도 없이 자주 쓴 물건을 떠올리면 내게 맞는 소비가 보여요.','함께 만든 음식이나 직접 쓴 카드처럼 내 손길이 닿은 선물에 마음이 잘 담겨요. 올해 기억에 남은 한마디를 곁들여도 좋아요.'],
 상관:['솔직해서 더 가까이','내가 냈던 의견이 어떻게 됐는지 궁금하다면 이번에 물어봐요. 받아들여지지 않은 이유를 알면 내년엔 언제 말을 꺼내야 할지도 보여요.','올해 기분을 풀려고 썼던 돈 중 오래 기억에 남은 건 무엇인가요? 사 놓고 잊은 물건보다 친구와 보낸 한 끼가 먼저 떠오를 수도 있어요.','올해 가장 듣고 싶었던 한마디를 내가 먼저 건네도 좋은 때예요. “그때 네가 곁에 있어 줘서 마음이 놓였어.” 그날의 고마움은 지금 말해도 늦지 않아요.'],
 편재:['다시 이어질 인연','한동안 소식이 뜸했던 사람과 다시 일할 기회를 만들어 보세요. 예전에 관심을 보인 일이 그 뒤 어떻게 됐는지 알려 주면 대화가 자연스럽게 이어져요.','뜻밖에 들어온 돈으로 즐거웠던 기억이 있나요? 새해에도 같은 돈이 들어올지는 아직 모르니 매달 나갈 돈을 정할 땐 따로 생각해요.','올해 우연히 만난 사람 중 한 번 더 보고 싶은 얼굴이 떠오르나요? “그때 얘기한 가게가 문을 열었대.” 둘만 아는 소식이면 안부로 충분해요.'],
 정재:['놓쳤던 내 몫 찾기','끝낸 일 중 아직 답을 기다리는 건을 챙기기 좋은 때예요. 상대가 휴가를 떠나기 전에 마지막으로 확인할 내용을 보내 두면 마음도 가벼워요.','함께 쓴 돈을 돌려달라고 말하기 어색하다면 영수증을 꺼내 봐요. 각자 얼마씩 냈는지 먼저 보여 주면 남은 얘기가 쉬워져요.','올 한 해 꾸준히 곁을 지켜 준 사람이 눈에 들어오는 달이에요. 그 사람이 늘 먼저 하던 연락을 이번엔 내가 먼저 해 봐도 좋겠어요.'],
 편관:['내 짐을 덜어낼 때','바쁜 시기를 무사히 넘긴 덕에 또 부탁받을 수 있어요. 다음에도 맡을 마음이 있다면 이번엔 꼭 필요한 인원과 시간을 먼저 말해요.','급한 사정으로 대신 냈던 돈이 아직 남아 있나요? 내년으로 넘기기 전에 언제 돌려받을 수 있을지 편하게 물어볼 때예요.','상대가 부탁할 때마다 일정을 바꿨다면 이번엔 내 사정을 알릴 차례예요. 어렵다고 말한 뒤에도 편히 만날 수 있는 사이인지 살펴봐요.'],
 정관:['새로 쓰는 약속','오래 맡은 일을 이어 갈지 고민이라면 처음 들었던 얘기와 지금 하는 일을 비교해 봐요. 새로 생긴 일에 맞춰 조건을 바꿀 기회예요.','지난해와 같은 가격일 거라고 생각했던 청구서에 눈길을 줄 때예요. 내게 필요 없어진 혜택이 있다면 더 가벼운 요금도 찾아볼 만해요.','몇 달 전의 약속이 어느새 부담스러워졌을 수 있어요. 다음 만남에서 요즘 편한 요일을 물으면 두 사람 모두 속으로 반길지도 몰라요.'],
 편인:['생각이 바뀌는 순간','올해 가장 의외였던 반응을 떠올려 보세요. 내가 뒷전으로 미뤘던 일을 누군가 다시 찾았다면 새해엔 그 일부터 보여 줘도 좋아요.','처음 예상한 돈과 가장 차이가 컸던 지출은 무엇인가요? 미처 몰랐던 비용 하나를 알아 두면 다음에 같은 일을 할 때 훨씬 든든해요.','처음엔 무뚝뚝해 보였는데 시간이 갈수록 편해진 사람이 있나요? 첫인상에 가려졌던 다정함을 알아보기 좋은 때예요.'],
 정인:['배운 만큼 나눌 때','올해 배운 요령을 이제 막 시작하는 사람에게 알려 줘 보세요. 그 사람의 질문을 듣다 보면 나도 모르게 익숙해진 내 솜씨가 보여요.','값을 치른 수업 중 지금도 꺼내 쓰는 게 있나요? 내년엔 새 강의를 더 고르기 전에 배운 걸 자주 써 볼 자리를 만드는 것도 좋아요.','내 얘기를 오래 들어 준 사람에게 그 뒤 어떻게 지내는지 들려주세요. 마음을 써 준 사람에겐 한결 편해진 내 목소리가 반가운 소식이에요.']
};
const reviewTitles=Object.fromEntries(Object.entries(reviews).map(([god,[title]])=>[god,title]));
const monthTone={
 mixed:'마음이 통하는 사람과도 시간이나 비용은 다르게 생각할 수 있어요.',
 friction:'약속이 엇갈릴 수 있으니 당일에 바꿔도 되는 일은 가볍게 잡아 둬요.',
 connection:'혼자 고민하던 일을 꺼내면 반갑게 손을 내밀 사람이 있을 수 있어요.',
 familiar:'전에 한 번 재미를 봤던 방법을 다시 꺼내기 좋아요.',
 neutral:'사소해 보여도 내 하루를 편하게 해 주는 선택에 힘을 실어 보세요.'
};
const monthQuestions=[
 '누가 묻기 전에 내가 먼저 비워 두고 싶은 날이 있나요?',
 '시작하기 전에 누구 얘기를 꼭 들어 보고 싶나요?',
 '한 번 더 해 보고 싶을 만큼 즐거운 일은 뭐였나요?',
 '내가 먼저 알려 주면 누가 제일 반가워할까요?',
 '매일 하던 일 중 일주일에 한 번이면 충분한 건 뭘까요?',
 '새해에 적은 목표 중 지금도 마음이 뛰는 게 있나요?',
 '하나만 끝내도 뿌듯할 일을 고른다면 어느 쪽인가요?',
 '쉬는 날에도 마음에 걸리는 일을 미리 끝낼 수 있을까요?',
 '요즘 새로 배운 걸 누구에게 먼저 보여 주고 싶나요?',
 '내가 다음 사람이라면 어떤 설명이 가장 반가울까요?',
 '새해에도 기꺼이 이어 가고 싶은 약속은 무엇인가요?',
 '올해 마음껏 웃었던 날, 누구와 함께 있었나요?'
];
const monthFocus=[
 '새해 첫 달엔 남의 약속으로 내 달력이 먼저 채워지기 쉬워요.',
 '처음부터 곁에 누가 있느냐가 새 일의 속도를 바꿀 수 있어요.',
 '망설였던 일에 한 발 들여놓기 좋은 봄이에요.',
 '답을 기다리는 동안 기회가 지나가지 않도록 먼저 말을 걸어 봐요.',
 '늘 해 오던 일 하나만 줄여도 숨 돌릴 틈이 생기는 달이에요.',
 '벌써 반년이 흘렀어요. 연초에 품은 마음도 달라졌을 수 있어요.',
 '올해 남은 시간에 무얼 꼭 해낼지 고르기 좋은 달이에요.',
 '몸은 쉬는데 머릿속은 여전히 바쁠 수 있어요.',
 '배워 둔 솜씨를 처음으로 써 볼 기회에 눈길이 가는 달이에요.',
 '마무리를 앞두고 건네는 짧은 말 한마디가 다음 일을 쉽게 만들어요.',
 '올해 맺은 인연 중 오래 갈 사람을 알아보기 좋은 때예요.',
 '한 해를 떠올릴 때 뜻밖에 사소한 순간이 가장 선명할 수 있어요.'
];
const monthlyScenes=[
 ['작년 일을 그대로 하는데 새 일까지 맡게 됐다면 다른 사람에게 넘길 일도 함께 정해요.','한꺼번에 낸 연회비 때문에 첫 달 지출이 유독 커 보일 수 있어요. 매달 되풀이될 금액만 따로 보면 부담이 줄어요.','새해에 같이 해 보고 싶은 일 하나씩만 골라 봐요. 먼저 둘 다 좋아하는 일로 시작하면 다음 약속도 기다려져요.'],
 ['새 일을 맡기 전, 잘 끝난 지난 사례를 하나 보여 달라고 해도 좋아요. 긴 설명보다 눈에 쏙 들어와요.','새로 시작한 취미에 드는 돈은 등록비가 전부가 아니에요. 일주일에 두 번씩 오가는 차비와 준비물 값도 꽤 쌓여요.','하루 중 서로 한가한 때가 달라졌다면 전화하기 편한 시간부터 맞춰 봐요. 짧아도 반가운 통화가 될 거예요.'],
 ['첫 시도에서 마음에 드는 부분이 작아도 괜찮아요. 다음에는 그 한 곳에 힘을 줘 봐요.','한 달 무료로 시작한 서비스가 있나요? 결제 날짜가 오기 전에 지난주에 몇 번이나 열어 봤는지 확인해요.','마음에 둔 사람에겐 부담 없는 초대가 어울려요. “날이 풀렸는데 점심 먹고 잠깐 걸을래?”'],
 ['서로 상대가 할 줄 알고 비워 둔 일이 있나요? “이건 누가 언제 보내기로 했죠?” 한 번만 확인하면 돼요.','여럿이 예매할 땐 누가 먼저 결제할지도 정해야 해요. 혹시 못 가게 됐을 때 수수료를 어떻게 나눌지도 미리 얘기해요.','약속을 바꿔야 할 땐 “다음 주 수요일은 어때?” 하고 만날 수 있는 날을 같이 전하면 아쉬움이 덜해요.'],
 ['매번 새로 쓰느라 오래 걸리는 답장이 있으면 가장 잘 쓴 한 통을 남겨 뒀다가 꺼내 써요.','선물할 곳이 부쩍 많아지는 달이에요. 한 사람씩 고르기 전에 챙길 이름을 다 적어 보면 무리하지 않을 금액이 보여요.','바쁜 주말이라면 가까운 동네에서 늦은 아침을 같이 먹어도 충분히 즐거운 데이트가 돼요.'],
 ['상반기에 가장 오래 붙잡고 있던 일이 아직 아쉽다면 그동안 해낸 부분만 먼저 보여 주는 건 어떨까요?','상반기에 받기로 한 돈 중 아직 통장에 안 들어온 건 없나요? 큰 지출을 앞두고 있다면 입금일을 다시 물어봐요.','상반기에 고마웠던 장면 하나를 콕 집어 얘기하면 상대도 어떤 순간에 내가 행복했는지 알게 돼요.'],
 ['남은 반년 안에 해내고 싶은 일이 있다면 이번 주에 도와줄 사람부터 떠올려 봐요.','하반기에 큰돈 들어갈 날을 달력에 동그라미로 표시해 봐요. 이사나 여행을 어느 달에 잡으면 좋을지 한눈에 보여요.','서로 바라는 게 다른 달에도 상대를 응원할 방법은 있어요. “그날 저녁은 내가 챙길게.”'],
 ['쉬기 전에 다음에 할 일을 한 줄만 써 두면 돌아온 날 한결 가볍게 시작할 수 있어요.','여행을 계획한다면 돌아온 다음 주의 생활비를 먼저 남겨 둬요. 마지막 날까지 편한 마음으로 쓸 수 있어요.','한 사람은 걷고 싶고 다른 사람은 낮잠을 자고 싶을 수 있어요. 저녁에 다시 만나 서로의 오후를 들려주면 어때요?'],
 ['전에 배운 걸 실제로 써 본 순간을 사진으로 남겨 두면 다음에 누가 내 솜씨를 물을 때 보여 주기 좋아요.','처음 쓰는 장비라면 하루쯤 빌려서 내 손에 맞는지 알아봐요. 꼭 필요한 기능이 뭔지 직접 써야 보일 때가 있어요.','서로의 취미가 다르다면 내가 좋아하는 걸 하루씩 번갈아 소개해 봐요. 평소 못 보던 표정을 만날 수 있어요.'],
 ['끝낸 뒤에도 수정할 일이 남는다면 언제까지 누가 맡을지 마지막 연락에 적어 둬요.','연말까지 받을 돈과 그 전에 보낼 돈을 날짜순으로 놓아 봐요. 같은 액수라도 순서에 따라 여유가 달라져요.','미뤄 둔 대화가 있다면 오늘 제일 마음에 걸리는 한 장면부터 이야기해도 충분해요.'],
 ['내년까지 이어질 일을 의논할 땐 바쁜 달에 일감이 더 늘어날 수 있는지도 물어봐요.','지난해 이맘때 신청한 연간 이용권이 있다면 다음 결제일을 챙겨 둬요. 이제는 안 쓰는 것까지 자동으로 연장되기 쉬워요.','멀리 내다본 약속이 부담스럽다면 지금 기쁘게 답할 수 있는 기간까지만 얘기해도 좋아요.'],
 ['올해 가장 잘 풀렸던 날의 작업 순서를 적어 두면 내년 첫 일을 시작할 때 좋은 힌트가 돼요.','연말에 한꺼번에 받은 돈이 있다면 내년 첫 달에 낼 돈을 먼저 덜어 두고 가벼운 마음으로 연휴를 즐겨요.','올해 찍은 사진을 한 장씩 고른 뒤 그날 제일 좋았던 순간을 맞혀 보면 서로 달랐던 기억에 웃음이 날 수 있어요.']
];
function monthlyReading(natal,m){
 const base=periodReading(natal,m.pillar,'month-'+m.month);
 const [title,...prompts]=(m.month>10?reviews:monthThemes)[base.god];
 const scene=monthlyScenes[m.month-1];
 const lens=monthFocus[m.month-1]+' '+monthTone[base.tone];
 return {...base,title,overview:[lens],
 workParagraphs:[prompts[0],scene[0]],
 moneyParagraphs:[prompts[1],scene[1]],
 relationshipParagraphs:[prompts[2],scene[2]]};
}

export function generateAnnualReport({natal,year,months=[],timeKnown=Boolean(natal?.hour)}){
 if(!validPillar(natal?.day))throw new RangeError('invalid day pillar');
 if(!Array.isArray(months)||months.length>12)throw new RangeError('invalid months');
 const pillar=annualPillar(year),annual=periodReading(natal,pillar,'annual');
 const depth=annualDepth(annual.god);
 annual.overview.push(depth[0]);annual.work+=' '+depth[1];annual.money+=' '+depth[2];annual.relationship+=' '+depth[3];
 annual.planning=depth[4];
 const expansion=annualExpansion(annual.god);
 annual.overview.push(expansion[0]);
 annual.workParagraphs=[annual.work,expansion[1]];
 annual.moneyParagraphs=[annual.money,expansion[2]];
 annual.relationshipParagraphs=[annual.relationship,expansion[3]];
 const perspectives=knownPerspectives(natal,timeKnown);
 applyYearPerspectives(annual,perspectives);
 const seen=new Set();let previousEnd='';
 const ordered=[...months].sort((a,b)=>String(a.startDate).localeCompare(String(b.startDate)));
 const monthly=ordered.map(m=>{
  if(!m||!Number.isInteger(m.month)||m.month<1||m.month>12||seen.has(m.month)||!validPillar(m.pillar)||typeof m.source!=='string'||!m.source.trim())throw new RangeError('invalid monthly data');
  solarDateParts(m.startDate);solarDateParts(m.endDate);
  if(m.startDate>=m.endDate||m.startDate<previousEnd||Number(m.startDate.slice(0,4))!==year)throw new RangeError('invalid monthly interval');
  seen.add(m.month);previousEnd=m.endDate;
  const reading=monthlyReading(natal,m);
  applyMonthPerspectives(reading,m.month,perspectives);
  return {...reading,month:m.month,startDate:m.startDate,endDate:m.endDate,source:m.source};
 });
 // Keep the first explanation of a repeated branch tone. On later visits,
 // turn the month's scene into a concrete question instead.
 const explained=new Set();
 for(const m of monthly){
  if(explained.has(m.tone))m.overview[0]=monthFocus[m.month-1]+' '+monthQuestions[m.month-1];
  explained.add(m.tone);
  const first=monthly.find(x=>x.god===m.god);
  if(first!==m){
   m.revisit=true;
   m.title=reviewTitles[m.god];
   m.overview.push(m.month===11?first.month+'월에 마음먹은 일 중 지금도 설레는 게 있나요? 내년에도 하고 싶다면 오늘 딱 한 번 더 해 봐요.':first.month+'월에는 어렵게 느껴졌는데 지금은 쉬워진 일이 있나요? 올해 얼마나 달라졌는지 거기서 보여요.');
   m.evidenceIds.push(first.id+'.tenGod');
  }else if(annual.god===m.god&&m.month>1){
   m.overview.push('올해의 주제가 특히 잘 드러나는 달이에요. 연초에 망설였던 일을 지금 다시 고른다면 마음이 어느 쪽으로 기우나요?');
   m.evidenceIds.push('annual.tenGod');
  }
 }
 const periods=[annual,...monthly];
 const evidence=[{id:'natal.day',value:natal.day},...periods.flatMap(p=>[{id:p.id+'.pillar',value:p.pillar},{id:p.id+'.tenGod',value:p.god},{id:p.id+'.relations',value:p.relations}])];
 for(const {key,pillar,god} of perspectives){
  evidence.push({id:'natal.'+key,value:pillar},{id:'natal.'+key+'.tenGod',value:god});
 }
 for(const m of monthly)for(const link of m.links)evidence.push({id:m.id+'.'+link.key+'Relations',value:link.relations});
 const limitations=['한 해는 입춘부터, 한 달은 절기가 바뀌는 날부터 살펴봤어요. 정확한 입춘 시각이나 10년 단위로 보는 대운은 따로 계산하지 않았어요.'];
 if(perspectives.length)limitations.push('일 이야기는 태어난 달, 돈 이야기는 태어난 해, 대화 예시는 태어난 시간을 참고했어요. 확인할 수 있는 정보만 썼어요.');
 if(!perspectives.some(x=>x.key==='hour'))limitations.push('태어난 시간을 몰라 시주는 풀이에서 뺐어요.');
 if(!perspectives.some(x=>x.key==='month'))limitations.push('태어난 달의 기둥을 정하기 어려워 월주는 풀이에서 뺐어요.');
 if(monthly.length<12)limitations.push('날짜를 확인할 수 있는 달만 표시했어요.');
 limitations.push('상반기와 하반기 계획, 달마다 소개하는 생활 점검은 직접 해 볼 수 있는 제안이에요.');
 return {version:ANNUAL_VERSION,year,annual,monthly,perspectives:perspectives.map(({key,label,pillar,god,area})=>({key,label,pillar,god,area})),calendarPlan:annualCalendarPlan(),evidence,limitations,notice:'전통 사주를 바탕으로 쓴 풀이예요. 실제로 어떤 일이 생길지는 정해져 있지 않아요.'};
}
export function annualToText(r,{introduction='',periodLabel}={}){
 const body=x=>[
  x.title,...x.overview,'일과 사업',...(x.workParagraphs||[x.work]),
  '재물관리',...(x.moneyParagraphs||[x.money]),'연애와 관계',...(x.relationshipParagraphs||[x.relationship]),
  ...(x.planning?['상·하반기 점검 계획 (월운 예측 아님)',x.planning]:[])
 ].join('\n\n');
 return [
  r.year+'년 신년운세',introduction,body(r.annual),
  ...r.monthly.map(m=>{
   const range=periodLabel?periodLabel(m.month-1):m.startDate+' ~ '+m.endDate+' (종료일 미포함)';
   return m.month+'월 · '+range+'\n'+body(m);
  }),
  '월별 생활 점검 계획 (월운 예측 아님)',...r.calendarPlan.map(m=>m.month+'월 · '+m.title+'\n'+m.body),
  ...r.limitations,r.notice
 ].filter(Boolean).join('\n\n');
}
