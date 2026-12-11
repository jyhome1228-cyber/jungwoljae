// Shared provisional calendar reference; exact boundaries require independent verification.
export const annualTerms=[["소한","2027-01-05","23:10","신축"],["입춘","2027-02-04","10:46","임인"],["경칩","2027-03-06","04:40","계묘"],["청명","2027-04-05","09:17","갑진"],["입하","2027-05-06","02:25","을사"],["망종","2027-06-06","06:26","병오"],["소서","2027-07-07","16:37","정미"],["입추","2027-08-08","02:27","무신"],["백로","2027-09-08","05:28","기유"],["한로","2027-10-08","21:17","경술"],["입동","2027-11-08","00:39","신해"],["대설","2027-12-07","17:38","임자"],["소한","2028-01-06","04:55","계축"]];
const termSource='https://astro.kasi.re.kr/kor/life/post/calendarData?year=2027';
export const monthlyPeriods=annualTerms.slice(0,12).map((t,i)=>({month:i+1,pillar:t[3],startDate:t[1],endDate:annualTerms[i+1][1],source:termSource}));
export const periodLabel=i=>annualTerms[i][0]+' '+annualTerms[i][1]+' '+annualTerms[i][2]+' ~ '+annualTerms[i+1][1]+' '+annualTerms[i+1][2]+' (한국시간, 종료 시각 미포함)';
