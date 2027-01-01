// Offline A4 export. Each distinct glyph is drawn once, then reused across pages
// as a PDF Type 3 stencil with a Unicode mapping for selection, search and copy.
// This avoids a remote font, an image of a tall DOM, or one canvas per page.
const hex = n => n.toString(16).padStart(2,'0');
const utf16 = s => s.split('').map(x=>x.charCodeAt(0).toString(16).padStart(4,'0')).join('');
const pause = () => globalThis.scheduler?.yield?.() || new Promise(resolve=>setTimeout(resolve,0));
const ink='0.18 0.15 0.14', brand='0.33 0.23 0.23', accent='0.54 0.34 0.22', muted='0.39 0.35 0.32';
const styles={
  // font size, leading, top gap, color, bold
  title:    [22,31,6,brand,true],
  chapter:  [15,23,18,brand,true],
  subtitle: [12,18,10,brand,true],
  label:    [10,15,10,accent,true],
  basis:    [10,16,10,accent,true],
  body:     [10.7,18.6,6,ink,false],
  item:     [10.4,17,2,ink,false],
  fact:     [10.5,16,4,brand,false],
  note:     [9.4,15,4,muted,false]
};
const left=49, right=546, top=70, bottom=775, height=842;

// All PDF syntax is ASCII. Report content is emitted only as hex glyph indices.
function pdfWriter(){
  const objects=[null];
  function add(value){objects.push(value);return (objects.length-1)+' 0 R';}
  function stream(data){return add('<< /Length '+data.length+' >>\nstream\n'+data+'\nendstream');}
  function finish(pages,fonts){
    const pagesId=(objects.length+pages.length)+' 0 R';
    const kids=pages.map(page=>add('<< /Type /Page /Parent '+pagesId+' /Contents '+page+' >>'));
    add('<< /Type /Pages /MediaBox [0 0 595 842] /Resources << /Font << '+fonts.join(' ')+
      ' >> >> /Kids ['+kids.join(' ')+'] /Count '+kids.length+' >>');
    const catalog=add('<< /Type /Catalog /Pages '+pagesId+' >>');
    let text='%PDF-1.4\n',xref='0000000000 65535 f \n';
    for(let i=1;i<objects.length;i++){
      xref+=String(text.length).padStart(10,'0')+' 00000 n \n';
      text+=i+' 0 obj\n'+objects[i]+'\nendobj\n';
    }
    const offset=text.length;
    text+='xref\n0 '+objects.length+'\n'+xref+'trailer\n<< /Size '+objects.length+
      ' /Root '+catalog+' >>\nstartxref\n'+offset+'\n%%EOF\n';
    return new Blob([text],{type:'application/pdf'});
  }
  return {add,stream,finish};
}

function unicodeMap(chars){
  let ranges='';
  for(let start=0;start<chars.length;start+=100){
    const group=chars.slice(start,start+100);
    ranges+=group.length+' beginbfchar\n'+group.map(g=>'<'+g.code+'> <'+utf16(g.char)+'>').join('\n')+'\nendbfchar\n';
  }
  return '/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n'+
    '/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n'+
    '/CMapName /JW-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<00> <FF>\nendcodespacerange\n'+
    ranges+'endcmap\nCMapName currentdict /CMap defineresource pop\nend end';
}

const em=96, cell=120, baseline=94, inset=8, cols=8, batch=32;
const hexes=Array.from({length:256},(_,i)=>hex(i));
function stencil(data,index,advance){
  // Crop transparent scanlines. An ASCIIHex mask has no ambiguous inline-image end marker.
  const x=index%cols*cell,y=Math.floor(index/cols)*cell;
  let mask='',first=-1,last=-1;
  for(let row=0;row<cell;row++){
    let bits=0,line='',used=false,offset=((row+y)*cols*cell+x)*4+3;
    for(let col=0;col<cell;col++,offset+=4){
      bits=2*bits+(data[offset]>=120?1:0);
      if(col%8===7){line+=hexes[bits];if(bits)used=true;bits=0;}
    }
    if(used){if(first<0)first=row;last=row;}
    if(first>=0)mask+=line;
  }
  const prefix=advance+' 0 '+(-inset)+' '+(baseline-cell)+' '+(cell-inset)+' '+baseline+' d1\n';
  if(first<0)return prefix;
  const h=last-first+1;
  return prefix+'q '+cell+' 0 0 '+h+' '+(-inset)+' '+(baseline-last-1)+' cm\n'+
    'BI /W '+cell+' /H '+h+' /IM true /BPC 1 /D [1 0] /F /AHx ID\n'+mask.slice(0,h*cell/4)+'>\nEI\nQ';
}

async function embedFont(pdf,sets,onProgress){
  const canvas=typeof document==='undefined'?new OffscreenCanvas(1,1):document.createElement('canvas');
  canvas.width=cols*cell;canvas.height=batch/cols*cell;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if(!ctx)throw Error('canvas unavailable');
  const fonts=[];
  let done=0,start=performance.now();
  const total=sets[0].size+sets[1].size;
  for(const [weight,set] of sets.entries()){
    ctx.font=(weight?700:400)+' '+em+'px system-ui, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans CJK KR", sans-serif';
    const glyphs=Array.from(set.values());
    for(let i=0;i<glyphs.length;i+=batch){
      const group=glyphs.slice(i,i+batch);
      ctx.clearRect(0,0,canvas.width,canvas.height);
      group.forEach((g,j)=>{
        g.width=Math.min(cell-inset,Math.round(ctx.measureText(g.char).width));
        ctx.fillText(g.char,j%cols*cell+inset,Math.floor(j/cols)*cell+baseline,cell-inset);
      });
      const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
      group.forEach((g,j)=>g.stream=pdf.stream(stencil(pixels,j,g.width)));
      done+=group.length;
      if(performance.now()-start>10){
        onProgress(done/total);
        await pause();start=performance.now();
      }
    }
    // Single-byte Type 3 encoding supports up to 255 nonzero codes per font.
    for(let i=0;i<glyphs.length;i+=255){
      const group=glyphs.slice(i,i+255),name='/F'+fonts.length;
      group.forEach((g,j)=>{g.code=hex(j+1);g.font=name;});
      const chars=group.map(g=>'/g'+g.code+' '+g.stream).join(' ');
      const names=group.map(g=>'/g'+g.code).join(' ');
      const widths=group.map(g=>g.width).join(' '),scale=(1/em).toFixed(9);
      fonts.push(name+' '+pdf.add('<< /Type /Font /Subtype /Type3 /Name '+name+
        ' /FontBBox ['+(-inset)+' '+(baseline-cell)+' '+(cell-inset)+' '+baseline+'] /FontMatrix ['+scale+' 0 0 '+scale+' 0 0]'+
        ' /CharProcs << '+chars+' >> /Encoding << /Type /Encoding /Differences [1 '+names+'] >>'+
        ' /FirstChar 1 /LastChar '+group.length+' /Widths ['+widths+'] /Resources << >> /ToUnicode '+pdf.stream(unicodeMap(group))+' >>'));
    }
  }
  canvas.width=canvas.height=0;
  return fonts;
}

function wrap(text,glyphs,limit){
  const lines=[];
  let line='',width=0;
  for (const word of text.split(' ')) {
    const wordSize=Array.from(word).reduce((sum,char)=>sum+glyphs.get(char).width,0);
    const gap=glyphs.get(' ').width;
    if(line && width+gap+wordSize>limit){lines.push(line);line='';width=0;}
    if(line){line+=' ';width+=gap;}
    if(wordSize<=limit){line+=word;width+=wordSize;continue;}
    for(const char of word){
      const size=glyphs.get(char).width;
      if(width+size>limit){lines.push(line);line='';width=0;}
      line+=char;width+=size;
    }
  }
  if(line)lines.push(line);
  return lines;
}

function line(text,x,y,size,color,set,alignRight=false){
  let encoded='',font='',width=0;
  for(const char of text){
    const g=set.get(char);
    if(font!==g.font){encoded+=(font?'> Tj ':'')+g.font+' '+size+' Tf <';font=g.font;}
    encoded+=g.code;
    width+=g.width;
  }
  const start=alignRight?x-width*size/em:x;
  return 'BT '+color+' rg '+start.toFixed(2)+' '+(height-y).toFixed(2)+' Td '+encoded+'> Tj ET\n';
}
function rule(y){
  return '0.84 0.79 0.74 RG 0.6 w '+left+' '+(height-y)+' m '+right+' '+(height-y)+' l S\n';
}

export async function reportPDF({title,blocks},onProgress=()=>{}){
  const pdf=pdfWriter(),sets=[new Map(),new Map()];
  function collect(text,bold=false){
    const set=sets[Number(bold)];
    for(const char of text)if(!set.has(char))set.set(char,{char});
  }
  collect('정월재 ',true); collect(title+' jungwoljae.com 0123456789 / • JEONGWOLJAE');
  for(const b of blocks)collect(b.text,styles[b.style][4]);
  const fonts=await embedFont(pdf,sets,onProgress);
  const pages=[];
  let y=top,page='',start=performance.now();
  for(const block of blocks){
    const [size,leading,gap,color,bold]=styles[block.style];
    const set=sets[Number(bold)],indent=block.style==='item'?13:0;
    const lines=wrap(block.text,set,(right-left-indent)*em/size);
    const needed=(bold?lines.length:Math.min(2,lines.length))*leading+(bold?43:0);
    if(page && y+gap+needed>bottom){pages.push(page);page='';y=top;}
    if(page) y+=gap;
    if(block.style==='chapter' && page){page+=rule(y-6);}
    for(const [i,text] of lines.entries()){
      const keep=i===lines.length-2 ? 2 : 1;
      if(y+leading*keep>bottom){pages.push(page);page='';y=top;}
      if(indent && i===0)page+=line('•',left,y+size,size,accent,set);
      page+=line(text,left+indent,y+size,size,color,set);
      y+=leading;
    }
    if(performance.now()-start>12){await pause();start=performance.now();}
  }
  if(page)pages.push(page);
  return pdf.finish(pages.map((body,i)=>pdf.stream(
    line('정월재',left,43,12,brand,sets[1])+line('JEONGWOLJAE',left+42,42,8,accent,sets[0])+
    line(title,right,43,9,brand,sets[0],true)+rule(56)+body+rule(790)+
    line('jungwoljae.com',left,808,8.5,muted,sets[0])+
    line((i+1)+' / '+pages.length,right,808,9,brand,sets[0],true)
  )),fonts);
}

if(typeof WorkerGlobalScope!=='undefined' && globalThis instanceof WorkerGlobalScope){
  globalThis.onmessage=async({data})=>{
    try{
      const file=await reportPDF(data,progress=>postMessage({progress}));
      postMessage({file});
    }catch{postMessage({error:true});}
  };
}
