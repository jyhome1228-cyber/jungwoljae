// Only allowlisted channel labels leave the browser. Never transmit the URL or referrer.
export const CHANNELS=Object.freeze({naver:'네이버',google:'구글',daum:'다음',bing:'빙',chatgpt:'ChatGPT',perplexity:'Perplexity',gemini:'Gemini',claude:'Claude',copilot:'Copilot',kakao:'카카오톡·카카오',instagram:'인스타그램',facebook:'페이스북',youtube:'유튜브',threads:'Threads',x:'X',other:'기타 외부 유입',direct:'직접 방문·출처 없음'});
const match=(h,d)=>h===d||h.endsWith('.'+d);
const domains={naver:['naver.com','naver.me'],google:['google.com','google.co.kr'],daum:['daum.net'],bing:['bing.com'],chatgpt:['chatgpt.com','chat.openai.com'],perplexity:['perplexity.ai'],gemini:['gemini.google.com'],claude:['claude.ai'],copilot:['copilot.microsoft.com'],kakao:['kakao.com','kakaotalk.com','kakao.link'],instagram:['instagram.com'],facebook:['facebook.com','fb.com'],youtube:['youtube.com','youtu.be'],threads:['threads.net','threads.com'],x:['x.com','twitter.com','t.co']};
const aliases={naver:'naver',google:'google',daum:'daum',bing:'bing',chatgpt:'chatgpt',openai:'chatgpt',perplexity:'perplexity',gemini:'gemini',claude:'claude',copilot:'copilot',kakao:'kakao',kakaotalk:'kakao',instagram:'instagram',facebook:'facebook',youtube:'youtube',threads:'threads',twitter:'x',x:'x'};
export function classifyChannel(url,referrer){
 let target,ref;try{target=new URL(url);}catch{return 'direct';}
 const tag=(target.searchParams.get('utm_source')||'').trim().toLowerCase();
 if(Object.hasOwn(aliases,tag))return aliases[tag];
 try{ref=new URL(referrer);}catch{return 'direct';}
 const host=ref.hostname.toLowerCase();
 if(match(host,'jungwoljae.com')||host===target.hostname)return 'internal';
 if(match(host,'gemini.google.com'))return 'gemini';
 for(const [k,list] of Object.entries(domains))if(list.some(d=>match(host,d)))return k;
 if(/^([a-z0-9-]+\.)*google\.[a-z]{2,3}(\.[a-z]{2})?$/.test(host))return 'google';
 return 'other';
}
export function entryChannel(url,referrer,storage,now=Date.now()){
 const key='jw_channel_session_v1';let prev;try{prev=JSON.parse(storage?.getItem(key)||'null');}catch{}
 const fresh=prev&&Object.hasOwn(CHANNELS,prev.channel)&&Number.isFinite(prev.last)&&now-prev.last>=0&&now-prev.last<30*60000;
 const source=classifyChannel(url,referrer);
 const newEntry=!fresh||(source!=='internal'&&source!=='direct'&&source!==prev.channel);
 const channel=newEntry?(source==='internal'?'direct':source):prev.channel;
 try{storage?.setItem(key,JSON.stringify({channel,last:now}));}catch{}
 return {channel,newEntry};
}
