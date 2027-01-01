// Offline A4 export. Each distinct glyph is drawn once, then reused across pages
// as a PDF Type 3 stencil with a Unicode mapping for selection, search and copy.
// This avoids a remote font, an image of a tall DOM, or one canvas per page.
const hex = n => n.toString(16).padStart(2,'0');
const utf16 = s => s.split('').map(x=>x.charCodeAt(0).toString(16).padStart(4,'0')).join('');
const pause = () => globalThis.scheduler?.yield?.() || new Promise(resolve=>setTimeout(resolve,0));
const ink='0.16 0.14 0.12', brand='0.24 0.18 0.16', accent='0.59 0.25 0.17', muted='0.35 0.32 0.29';
const paper='0.978 0.968 0.938', hairline='0.84 0.80 0.75';
const styles={
  // Font size, leading, gap above, ink, bold
  title:    [23,31,0,brand,true],
  chapter:  [15,22,16,brand,true],
  subtitle: [11.7,17.5,10,brand,true],
  label:    [10,15,9,accent,true],
  basis:    [10,16,10,accent,true],
  body:     [10.7,18.6,6,ink,false],
  item:     [10.4,17.3,2,ink,false],
  fact:     [10.4,16,5,brand,false],
  note:     [9.8,15.9,4,muted,false]
};
const left=49, right=546, top=70, bottom=775, height=842, measure=right-left;

// All PDF syntax is ASCII. Report content is emitted only as hex glyph indices.
function pdfWriter(){
  const objects=[null];
  function add(value){objects.push(value);return (objects.length-1)+' 0 R';}
  function stream(data){return add('<< /Length '+data.length+' >>\nstream\n'+data+'\nendstream');}
  function finish(pages,fonts,entries){
    const pagesId=(objects.length+pages.length)+' 0 R';
    const kids=pages.map(page=>add('<< /Type /Page /Parent '+pagesId+' /Contents '+page+' >>'));
    add('<< /Type /Pages /MediaBox [0 0 595 842] /Resources << /Font << '+fonts.join(' ')+
      ' >> >> /Kids ['+kids.join(' ')+'] /Count '+kids.length+' >>');
    // Outline destinations use the same page objects and exact heading coordinates.
    // Readers without outline support can still open, search and print as usual.
    let outline='';
    if(entries.length>1){
      const root=(objects.length+entries.length)+' 0 R';
      const base=objects.length;
      entries.forEach(({text,page,y},i)=>{
        const prev=i?' /Prev '+(base+i-1)+' 0 R':'';
        const next=i+1<entries.length?' /Next '+(base+i+1)+' 0 R':'';
        add('<< /Title <FEFF'+utf16(text)+'> /Parent '+root+prev+next+
          ' /Dest ['+kids[page]+' /XYZ null '+Math.round(height-y+14)+' null] >>');
      });
      outline=' /Outlines '+add('<< /Type /Outlines /Count '+entries.length+
        ' /First '+base+' 0 R /Last '+(base+entries.length-1)+' 0 R >>');
    }
    const catalog=add('<< /Type /Catalog /Lang (ko-KR) /Pages '+pagesId+outline+' >>');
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
  // Avoid leaving just one short Korean word on the last line.
  if(line && lines.length && !line.includes(' ') &&
     width<limit*0.2){
    const prev=lines.at(-1),split=prev.lastIndexOf(' ');
    if(split>0){
      const joined=prev.slice(split+1)+' '+line;
      if(points(joined,glyphs,em)<=limit){
        lines[lines.length-1]=prev.slice(0,split);
        line=joined;
      }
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
function rule(y,a=left,b=right,color=hairline,width=0.6){
  return color+' RG '+width+' w '+a+' '+(height-y)+' m '+b+' '+(height-y)+' l S\n';
}
function rect(x,y,w,h,color){
  return color+' rg '+x+' '+(height-y-h)+' '+w+' '+h+' re f\n';
}

// A low-ink landscape drawn in PDF coordinates. No image fetch or full-page
// bitmap is required, including in the main-thread fallback.
function landscape(y){
  return 'q 1 0 0 1 '+(right-177)+' '+(height-y)+' cm\n'+
    '0.76 0.36 0.24 rg 143 43 m 143 50.18 137.18 56 130 56 c '+
    '122.82 56 117 50.18 117 43 c 117 35.82 122.82 30 130 30 c '+
    '137.18 30 143 35.82 143 43 c f\n'+
    '0.87 0.86 0.81 rg 0 0 m 28 8 37 21 50 20 c 60 19 76 39 85 39 c '+
    '93 37 94 31 110 29 c 132 26 149 8 177 3 c 177 0 l f\n'+
    '0.76 0.77 0.72 rg 36 0 m 60 4 87 19 104 20 c 119 22 136 38 145 36 c '+
    '152 36 164 29 177 25 c 177 0 l f\n'+
    '0.58 0.62 0.59 rg 84 0 m 105 4 107 10 131 12 c 152 15 168 25 177 23 c 177 0 l f\n'+
    '0.35 0.41 0.39 rg 123 0 m 139 3 164 7 177 14 c 177 0 l f Q\n';
}

const points=(text,set,size)=>{
  let units=0;
  for(const c of text)units+=set.get(c).width;
  return units*size/em;
};

// Combine short facts into a single row when every value fits. The text
// stream stays in document order, including each daily score's explanation.
function layout(blocks,sets){
  const runs=[];
  for(let i=0;i<blocks.length;i++){
    let {style,text}=blocks[i];
    let kicker='';
    if(i===0 && style==='label' && blocks[1]?.style==='title'){
      kicker=text;
      ({style,text}=blocks[++i]);
    }
    // Treat a category above a chapter title as a kicker, not a second divider.
    const section=style==='chapter' && blocks[i+1]?.style==='chapter';
    const [size,leading,gap,color,bold]=styles[section?'label':style];
    const set=sets[Number(bold)];
    if(style==='title'){
      const titleWidth=measure-36;
      const lines=wrap(text,set,titleWidth*em/size);
      const labels=kicker?wrap(kicker,set,(titleWidth-160)*em/styles.label[0]):[];
      const art=lines.every(s=>points(s,set,size)<=titleWidth-160);
      const h=31+lines.length*leading+labels.length*16+(art?6:0);
      runs.push({style,h,gap:0,draw:y=>{
        let s=rect(left,y,measure,h,paper)+(art?landscape(y+h):'');
        let baseline=y+15+(art?3:0);
        for(const label of labels){
          s+=line(label,left+17,baseline+10,10,accent,set);
          baseline+=16;
        }
        for(const t of lines){
          s+=line(t,left+17,baseline+size,size,color,set);
          baseline+=leading;
        }
        return s;
      }});
      continue;
    }
    if(style==='fact'){
      const scores=blocks[i+1]?.style==='note' && blocks[i+2]?.style==='fact';
      const step=scores?2:1,padding=scores?9:11;
      const row=[];
      let widest=0;
      for(let j=i;j<blocks.length&&row.length<(scores?6:5);j+=step){
        const a=blocks[j],b=scores?blocks[j+1]:null;
        if(a.style!=='fact' || (scores && b?.style!=='note'))break;
        widest=Math.max(widest,points(a.text,set,size),b?points(b.text,set,styles.note[0]):0);
        if((widest+padding*2)*(row.length+1)>measure)break;
        row.push([a.text,b?.text]);
      }
      if(row.length){
        // Balance the six-indicator summary across two rows on wider fonts.
        if(scores && row.length>3 && blocks[i+step*row.length]?.style==='fact')row.length=3;
        const h=scores?47:29, width=measure/row.length;
        runs.push({style,h,gap:5,draw:y=>{
          let s=rect(left,y,measure,h,'0.966 0.961 0.942');
          row.forEach(([a,b],j)=>{
            const x=left+j*width;
            if(j)s+=rect(x,y+7,0.55,h-14,hairline);
            s+=line(a,x+padding,y+18,size,color,set);
            if(b)s+=line(b,x+padding,y+34,styles.note[0],muted,set);
          });
          return s;
        }});
        i+=row.length*step-1;
        continue;
      }
    }
    // The daily lucky color and two suggestions arrive as three label/value
    // pairs. Typeset them in compact rows without changing copied text.
    if(style==='subtitle' && blocks[i+1]?.style==='subtitle' &&
       points(text,set,size)<=105 && points(blocks[i+1].text,set,size)<=measure-135){
      const value=blocks[++i].text;
      runs.push({style,h:23,gap:3,draw:y=>
        rule(y)+line(text,left,y+16,10,accent,set)+line(value,left+130,y+16,10.7,brand,set)});
      continue;
    }
    const indent=style==='item'?13:0;
    const lines=wrap(text,set,(measure-indent)*em/size);
    if(!lines.length)continue;
    const hasLabel=style==='chapter' && ['chapter','label'].includes(blocks[i-1]?.style);
    const chapter=style==='chapter' && !section && !hasLabel,basis=style==='basis'||section;
    const before=chapter?8:0;
    const decorated=chapter || basis;
    const h=before+lines.length*leading;
    runs.push({style,text,h,gap:hasLabel?4:gap,leading,before,lines,heading:bold,
      draw:(y,first,last)=>{
        let s='';
        if(first===0 && decorated){
          if(chapter)s+=rule(y)+rule(y,left,left+23,accent,1.3);
          else{
            const end=left+points(lines[0],set,size)+11;
            if(end<right-20)s+=rule(y+size*0.65,end,right);
          }
        }
        if(first===0)y+=before;
        if(indent&&first===0)s+=line('•',left+1,y+size,size,accent,set);
        for(let j=first;j<last;j++){
          s+=line(lines[j],left+indent,y+size,size,color,set);
          y+=leading;
        }
        return s;
      }
    });
  }
  return runs;
}

// Keep consecutive headings together with their opening lines. Short lists
// and small paragraphs move intact; longer prose can split with two lines
// on each side. This is also used for a run that starts midway down a page.
function minimum(runs,index){
  let h=0;
  for(let j=index;j<runs.length;j++){
    const r=runs[j];
    if(j>index)h+=r.gap;
    if(r.heading){h+=r.h;continue;}
    if(r.style==='item'){
      let list=0;
      for(let k=j;runs[k]?.style==='item'&&list<=104;k++){
        list+=runs[k].h+(k===j?0:runs[k].gap);
      }
      if(list<=104)return h+list;
    }
    return h+(r.lines?.length>3?r.leading*2:r.h);
  }
  return h;
}

// Store line ranges before drawing. If only a handful of lines reach a new
// page, reclaim a little space between paragraphs first, without shrinking
// any text. Otherwise share the last section across the final two pages.
function paginate(runs,spacing=1,shorten=-1){
  const plan=[[]];
  let y=top;
  const limit=()=>plan.length===shorten?bottom-152:bottom;
  function next(){plan.push([]);y=top;}
  for(const [i,r] of runs.entries()){
    if(y>top && y+r.gap*spacing+minimum(runs,i)>limit())next();
    if(y>top)y+=r.gap*spacing;
    if(!r.lines){plan.at(-1).push({r,y,first:0});y+=r.h;continue;}
    let first=0;
    while(first<r.lines.length){
      const inset=first===0?r.before:0;
      const count=r.lines.length-first;
      let take=Math.min(count,Math.floor((limit()-y-inset)/r.leading+1e-6));
      if(count-take===1)take--;
      if(take<1){next();continue;}
      plan.at(-1).push({r,y,first,last:first+take});
      y+=inset+r.leading*take;
      first+=take;
      if(first<r.lines.length)next();
    }
  }
  if(plan.length>1 && y<top+190 && spacing===1 && shorten<0){
    const compact=paginate(runs,0.78);
    if(compact.length<plan.length)return compact;
    const balanced=paginate(runs,1,plan.length-1);
    if(balanced.length===plan.length)return balanced;
  }
  return plan;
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
  const pages=[],entries=[],runs=layout(blocks,sets);
  // Short date readings use subheadings rather than chapters.
  const bookmark=runs.some(r=>r.style==='chapter')?'chapter':'subtitle';
  let start=performance.now();
  for(const parts of paginate(runs)){
    let body='';
    for(const {r,y,first,last} of parts){
      if(!first && r.style===bookmark && r.text && entries.at(-1)?.text!==r.text){
        entries.push({text:r.text,page:pages.length,y});
      }
      body+=r.draw(y,first,last);
      if(performance.now()-start>12){await pause();start=performance.now();}
    }
    pages.push(body);
  }
  const titleSize=Math.min(9,326/Math.max(1,points(title,sets[0],1)));
  return pdf.finish(pages.map((body,i)=>pdf.stream(
    line('정월재',left,43,12,brand,sets[1])+rect(left+40,35,5,5,accent)+
    line('JEONGWOLJAE',left+52,42,8,muted,sets[0])+
    line(title,right,43,titleSize,brand,sets[0],true)+rule(56)+body+
    rule(790)+rule(790,left,left+measure*(i+1)/pages.length,brand,0.9)+
    line('jungwoljae.com',left,808,8.5,muted,sets[0])+
    line((i+1)+' / '+pages.length,right,808,9,brand,sets[0],true)
  )),fonts,entries);
}

if(typeof WorkerGlobalScope!=='undefined' && globalThis instanceof WorkerGlobalScope){
  globalThis.onmessage=async({data})=>{
    try{
      const file=await reportPDF(data,progress=>postMessage({progress}));
      postMessage({file});
    }catch{postMessage({error:true});}
  };
}
