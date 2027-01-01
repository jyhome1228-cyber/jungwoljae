// PDF assets contain only the project's licensed font subsets and original logo.
// The annual landscape is loaded only on the annual report. All layout,
// personal data and the finished file stay in this tab.
const ink='0.115 0.105 0.098', brand='0.19 0.14 0.13', accent='0.53 0.26 0.18', muted='0.35 0.33 0.31';
const hairline='0.84 0.82 0.79';
const styles={
  // Size, line height, space above, ink, semibold
  title:    [27,35,0,ink,true],
  chapter:  [17,24,23,ink,true],
  subtitle: [12.5,18,15,brand,true],
  label:    [10.5,15,12,accent,true],
  basis:    [10.8,16,13,brand,true],
  body:     [11.2,18.9,6,ink,false],
  item:     [10.9,17.6,2,ink,false],
  fact:     [11,16,6,brand,false],
  note:     [10.1,16.3,3.2,muted,false]
};
const left=52, right=543, top=77, bottom=773, height=842, measure=right-left;
const hex=n=>n.toString(16).padStart(2,'0');
const utf16=s=>s.split('').map(x=>x.charCodeAt(0).toString(16).padStart(4,'0')).join('');
const pause=()=>globalThis.scheduler?.yield?.()||new Promise(resolve=>setTimeout(resolve,0));
const cache=new Map();
function fetchAsset(path){
  if(!cache.has(path)){
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),8000);
    cache.set(path,fetch(new URL(path,import.meta.url),{priority:'low',signal:controller.signal})
      .then(async r=>{
        if(!r.ok)throw Error('print resource unavailable');
        return new Uint8Array(await r.arrayBuffer());
      })
      .catch(()=>{cache.delete(path);return null;})
      .finally(()=>clearTimeout(timeout)));
  }
  return cache.get(path);
}
export async function printAssets(annual){
  return Promise.all([fetchAsset('./fonts/print.jwf?v=270101k'),
    annual?fetchAsset('./images/print.jpg?v=270101c'):null]);
}

function pdfWriter(){
  const objects=[null];
  function add(value){objects.push(value);return (objects.length-1)+' 0 R';}
  function stream(data,params=''){
    return add(['<< /Length '+data.length+' '+params+' >>\nstream\n',data,'\nendstream']);
  }
  function finish(pages,fonts,entries,objectsUsed,links){
    const pagesId=(objects.length+pages.length)+' 0 R';
    const startPage=objects.length;
    const kids=pages.map((page,i)=>{
      const anchors=links.filter(link=>link.from===i).map(link=>
        '<< /Type /Annot /Subtype /Link /Border [0 0 0] /Rect ['+link.rect.join(' ')+
        '] /Dest ['+(startPage+link.to)+' 0 R /XYZ 0 '+Math.min(height,Math.round(height-link.y+14))+' null] >>');
      return add('<< /Type /Page /Parent '+pagesId+' /Contents '+page+
        (anchors.length?' /Annots ['+anchors.join(' ')+']':'')+' >>');
    });
    add('<< /Type /Pages /MediaBox [0 0 595 842] /Resources << /Font << '+fonts.join(' ')+
      ' >> /XObject << '+objectsUsed.join(' ')+' >> >> /Kids ['+kids.join(' ')+'] /Count '+kids.length+' >>');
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
          ' /Dest ['+kids[page]+' /XYZ 0 '+Math.round(height-y+14)+' null] >>');
      });
      outline=' /Outlines '+add('<< /Type /Outlines /Count '+entries.length+
        ' /First '+base+' 0 R /Last '+(base+entries.length-1)+' 0 R >>');
    }
    const catalog=add('<< /Type /Catalog /Lang (ko-KR) /Pages '+pagesId+outline+' >>');
    // Keep binary streams as byte buffers. Cross-reference offsets are byte
    // counts, never JavaScript UTF-16 lengths of binary data.
    const chunks=[];
    let offset=0,xref='0000000000 65535 f \n';
    function put(data){offset+=data.length;chunks.push(data);}
    put('%PDF-1.4\n');
    for(let i=1;i<objects.length;i++){
      xref+=String(offset).padStart(10,'0')+' 00000 n \n';
      put(i+' 0 obj\n');
      if(Array.isArray(objects[i]))objects[i].forEach(put);else put(objects[i]);
      put('\nendobj\n');
    }
    put('xref\n0 '+objects.length+'\n'+xref+'trailer\n<< /Size '+objects.length+
      ' /Root '+catalog+' >>\nstartxref\n'+offset+'\n%%EOF\n');
    return new Blob(chunks,{type:'application/pdf'});
  }
  return {add,stream,finish};
}

function unicodeMap(chars,wide=false){
  let ranges='';
  for(let start=0;start<chars.length;start+=100){
    const group=chars.slice(start,start+100);
    ranges+=group.length+' beginbfchar\n'+group.map(g=>'<'+g.code+'> <'+utf16(g.char)+'>').join('\n')+'\nendbfchar\n';
  }
  return '/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n'+
    '/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n'+
    '/CMapName /JW-UCS def\n/CMapType 2 def\n1 begincodespacerange\n'+(wide?'<0000> <FFFF>':'<00> <FF>')+'\nendcodespacerange\n'+
    ranges+'endcmap\nCMapName currentdict /CMap defineresource pop\nend end';
}

// JWP1 stores length-prefixed blocks. The width table and compressed TrueType
// stream come from the same font, independent of the viewer's installed fonts.
function readPack(bytes){
  if(!bytes || ascii.decode(bytes.subarray(0,4))!=='JWP1')return;
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  let p=4;
  function block(){
    const size=view.getUint32(p);p+=4;
    if(p+size>bytes.length)throw Error('print data truncated');
    p+=size;return bytes.subarray(p-size,p);
  }
  const faces=Array.from({length:3},()=>{
    const meta=JSON.parse(ascii.decode(block()));
    const table=block(),data=block(),metrics=new DataView(table.buffer,table.byteOffset,table.byteLength);
    const map=new Map();
    for(let i=0;i<table.length;i+=6){
      map.set(String.fromCharCode(metrics.getUint16(i)),[metrics.getUint16(i+2),metrics.getUint16(i+4)]);
    }
    return {meta,map,data,used:new Map()};
  });
  return {faces,seal:block()};
}

function addVectors(pdf,pack,sets){
  const fonts=[],fallback=[new Map(),new Map()];
  for(const [weight,set] of sets.entries()){
    for(const [c,g] of set){
      const index=pack.faces[weight].map.has(c)?weight:2;
      const face=pack.faces[index],entry=face.map.get(c);
      // Names and free text can contain characters outside the editorial subset.
      if(!entry){fallback[weight].set(c,g);continue;}
      const [gid,width]=entry;
      g.code=gid.toString(16).padStart(4,'0');
      g.font='/V'+index;
      g.width=width*em/1000;
      face.used.set(gid,{...g,advance:width});
    }
  }
  for(const [index,{meta,data,used}] of pack.faces.entries()){
    if(!used.size)continue;
    const file=pdf.stream(data,'/Filter /FlateDecode /Length1 '+meta.size);
    const base='/'+meta.name;
    const desc=pdf.add('<< /Type /FontDescriptor /FontName '+base+' /Flags 4 /FontBBox ['+
      meta.bbox.join(' ')+'] /ItalicAngle 0 /Ascent '+meta.asc+' /Descent '+meta.desc+
      ' /CapHeight 730 /StemV '+(index===1?112:80)+' /FontFile2 '+file+' >>');
    const entries=[...used].sort((a,b)=>a[0]-b[0]);
    const widths=entries.map(([gid,g])=>gid+' ['+g.advance+']').join(' ');
    const cid=pdf.add('<< /Type /Font /Subtype /CIDFontType2 /BaseFont '+base+
      ' /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >>'+
      ' /CIDToGIDMap /Identity /FontDescriptor '+desc+' /W ['+widths+'] >>');
    fonts.push('/V'+index+' '+pdf.add('<< /Type /Font /Subtype /Type0 /BaseFont '+base+
      ' /Encoding /Identity-H /DescendantFonts ['+cid+'] /ToUnicode '+
      pdf.stream(unicodeMap(entries.map(e=>e[1]),true))+' >>'));
  }
  return {fonts,fallback};
}

const em=96, cell=120, baseline=94, inset=8, cols=8, batch=32;
// Pack the alpha channel eight pixels at a time. Reuse a fixed-size mask
// across all characters, preserving the original threshold, crop and PDF bytes.
const digits=Uint8Array.from('0123456789abcdef',c=>c.charCodeAt(0));
const ascii=new TextDecoder();
function stencil(data,index,advance,mask){
  const x=index%cols*cell,y=Math.floor(index/cols)*cell;
  const rowBytes=cell/4;
  let first=-1,last=-1,cursor=0;
  for(let row=0;row<cell;row++){
    let used=0,offset=((row+y)*cols*cell+x)*4+3;
    for(let col=0;col<cell;col+=8,offset+=32){
      const bits=((data[offset]>=120)<<7) | ((data[offset+4]>=120)<<6) |
        ((data[offset+8]>=120)<<5) | ((data[offset+12]>=120)<<4) |
        ((data[offset+16]>=120)<<3) | ((data[offset+20]>=120)<<2) |
        ((data[offset+24]>=120)<<1) | (data[offset+28]>=120);
      used|=bits;
      mask[cursor++]=digits[bits>>4];
      mask[cursor++]=digits[bits&15];
    }
    if(used){if(first<0)first=row;last=row;}
  }
  const prefix=advance+' 0 '+(-inset)+' '+(baseline-cell)+' '+(cell-inset)+' '+baseline+' d1\n';
  if(first<0)return prefix;
  const h=last-first+1;
  return prefix+'q '+cell+' 0 0 '+h+' '+(-inset)+' '+(baseline-last-1)+' cm\n'+
    'BI /W '+cell+' /H '+h+' /IM true /BPC 1 /D [1 0] /F /AHx ID\n'+
    ascii.decode(mask.subarray(first*rowBytes,(last+1)*rowBytes))+'>\nEI\nQ';
}

function check(signal){
  if(signal?.aborted)throw Error('cancelled');
}

async function embedFont(pdf,sets,onProgress,signal){
  const mask=new Uint8Array(cell*cell/4);
  // Smaller readbacks keep the fallback responsive on a phone.
  const step=typeof document==='undefined'?batch:cols;
  const canvas=typeof document==='undefined'?new OffscreenCanvas(1,1):document.createElement('canvas');
  canvas.width=cols*cell;canvas.height=step/cols*cell;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if(!ctx)throw Error('canvas unavailable');
  const fonts=[];
  let done=0,start=performance.now();
  const total=sets[0].size+sets[1].size;
  for(const [weight,set] of sets.entries()){
    ctx.font=(weight?700:400)+' '+em+'px "Pretendard Variable", "Pretendard", system-ui, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans CJK KR", sans-serif';
    const glyphs=Array.from(set.values());
    for(let i=0;i<glyphs.length;i+=step){
      check(signal);
      const group=glyphs.slice(i,i+step);
      ctx.clearRect(0,0,canvas.width,canvas.height);
      group.forEach((g,j)=>{
        g.width=Math.min(cell-inset,Math.round(ctx.measureText(g.char).width));
        ctx.fillText(g.char,j%cols*cell+inset,Math.floor(j/cols)*cell+baseline,cell-inset);
      });
      const pixels=ctx.getImageData(0,0,canvas.width,Math.ceil(group.length/cols)*cell).data;
      group.forEach((g,j)=>g.stream=pdf.stream(stencil(pixels,j,g.width,mask)));
      done+=group.length;
      if(performance.now()-start>8){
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
  // Give short last lines enough context to read naturally. Rebalance
  // only the last two lines, without adding lines or splitting words.
  if(line && lines.length && width<limit*.30){
    const last=lines.length-1;
    let prev=lines[last],previous=points(prev,glyphs,em);
    while(width<limit*.30){
      const split=prev.lastIndexOf(' ');
      if(split<=0)break;
      const word=prev.slice(split+1);
      const shift=points(word,glyphs,em)+glyphs.get(' ').width;
      if(previous-shift<width+shift || width+shift>limit)break;
      prev=prev.slice(0,split);
      line=word+' '+line;
      width+=shift;previous-=shift;
    }
    lines[last]=prev;
  }
  if(line)lines.push(line);
  return lines;
}

function line(text,x,y,size,color,set,alignRight=false){
  if(!text)return '';
  let encoded='',font='',width=0;
  for(const char of text){
    const g=set.get(char);
    if(font!==g.font){encoded+=(font?'> Tj ':'')+g.font+' '+size+' Tf <';font=g.font;}
    encoded+=g.code;
    width+=g.width;
  }
  const start=alignRight?x-width*size/em:x;
  return 'BT '+color+' rg '+start.toFixed(2)+' '+(height-y).toFixed(2)+' Td '+(-0.03*size).toFixed(4)+' Tc '+encoded+'> Tj ET\n';
}
function rule(y,a=left,b=right,color=hairline,width=0.6){
  return color+' RG '+width+' w '+a+' '+(height-y)+' m '+b+' '+(height-y)+' l S\n';
}
function rect(x,y,w,h,color){
  return color+' rg '+x+' '+(height-y-h)+' '+w+' '+h+' re f\n';
}

const points=(text,set,size)=>{
  let units=0;
  for(const c of text)units+=set.get(c).width;
  return units*size/em;
};

const monthHeading=/^(1[0-2]|[1-9])월 · /;
const monthStyles={
  chapter:[19,27,0,ink,true],subtitle:[12,17,11,brand,true],
  body:[10.8,17.2,4,ink,false],item:[10.6,16,1,ink,false],
  basis:[10.4,15,10,brand,true],note:[9.8,14.8,2.6,muted,false]
};
async function layout(blocks,sets,annual,illustrated,signal){
  // On browsers without worker support, long text wrapping must not
  // block input. Dedicated workers can run straight through.
  const onPage=typeof document!=='undefined';
  let start=performance.now();
  const [regular,bold]=sets;
  const runs=[];
  const fixed=(style,h,gap,draw,extra={})=>runs.push({style,h,gap,draw,...extra});
  const mono=(s,x,y,size,inkColor=ink)=>line(s,x,y,size,inkColor,regular);
  const strong=(s,x,y,size,inkColor=ink)=>line(s,x,y,size,inkColor,bold);
  const spread=(s,size,width=measure)=>wrap(s,regular,width*em/size);
  const lead=blocks[0]?.style==='label'&&blocks[1]?.style==='title'?blocks[0].text:'';
  const firstTitle=lead?1:0;
  let i=0,monthly=false;
  if(blocks[firstTitle]?.style==='title'){
    const title=blocks[firstTitle].text;
    i=firstTitle+1;
    const size=annual?30:26;
    const tagWidth=points(lead,regular,10.5);
    const inline=lead && points(title,bold,size)+tagWidth+24<=measure;
    const labels=inline?[]:spread(lead,10.5);
    const titles=wrap(title,bold,measure*em/size);
    const textH=labels.length*17+titles.length*(size+7);
    const h=textH+(illustrated?201:17);
    fixed('title',h,0,y=>{
      let out='';
      for(const l of labels){out+=mono(l,left,y+11,10.5,muted);y+=17;}
      if(inline)out+=line(lead,right,y+size-2,10.5,muted,regular,true);
      for(const l of titles){out+=strong(l,left,y+size,size);y+=size+7;}
      if(illustrated){
        const artH=measure*784/1760;
        out+='q '+left+' '+(height-y-201)+' '+measure+' 182 re W n '+
          measure+' 0 0 '+artH+' '+left+' '+(height-y-201-(artH-182)*0.61)+' cm /Moon Do Q\n';
      }else out+=rule(y+14);
      return out;
    });
  }
  for(;i<blocks.length;i++){
    if(onPage&&performance.now()-start>=5){
      await pause();check(signal);start=performance.now();
    }
    const {style,text}=blocks[i],prev=blocks[i-1],next=blocks[i+1];
    // The year at a glance occupies one page. Keep the source order, including
    // the reason for picking each month, for selection and assistive readers.
    if(annual && i===2 && style==='label'){
      fixed(style,15,28,y=>strong(text,left,y+11,11,accent),{heading:true});
      continue;
    }
    if(annual && i===3 && style==='chapter'){
      const lines=wrap(text,bold,measure*em/22);
      fixed(style,lines.length*28,6,y=>lines.map((t,j)=>strong(t,left,y+22+j*28,22)).join(''),{text,heading:true});
      continue;
    }
    if(annual && i===5 && blocks.slice(i,i+3).every(b=>b.style==='fact')){
      const facts=blocks.slice(i,i+3).map(b=>b.text.match(/^(일|돈|연애|나의 일주|올해의 간지|올해의 십성) (.+)$/));
      if(facts.every(Boolean)){
        fixed(style,58,23,y=>rule(y)+facts.map(([,label,value],j)=>{
          const x=left+j*measure/3;
          return mono(label,x,y+22,10,muted)+strong(value,x,y+46,16);
        }).join(''));
        i+=2;continue;
      }
    }
    if(annual && i===8 && style==='fact' && next?.style==='fact'){
      const focus=[text,next.text].map(s=>s.match(/^(\d+월) (.+? 달) (.+)$/));
      if(focus.every(Boolean)){
        const w=measure/2;
        const lines=focus.map(f=>spread(f[3],10.8,w-67));
        const h=46+Math.max(...lines.map(l=>l.length))*16;
        fixed(style,h,15,y=>rule(y)+focus.map(([,month,label],j)=>{
          const x=left+j*w;
          return strong(month,x,y+33,19,accent)+strong(label,x+49,y+28,12.5)+
            lines[j].map((l,k)=>mono(l,x+49,y+47+16*k,10.8,muted)).join('');
        }).join(''),{months:focus.map(m=>m[1])});
        i++;continue;
      }
    }
    if(annual && i===10 && style==='basis'){
      fixed(style,29,10,y=>rule(y)+strong(text,left,y+26,11.5),{heading:true});
      continue;
    }
    // The two short checklists form a single comparison, in reading
    // order. Keep the headings and all their bullets on the same sheet.
    if(style==='subtitle' && text==='추천 행동' && next?.style==='item'){
      const gutter=24,w=(measure-gutter)/2;
      const size=monthly?10.6:10.9,step=monthly?16.4:17.8;
      let end=i+1;
      const list=()=>{
        const rows=[];
        while(blocks[end]?.style==='item'){
          rows.push(spread(blocks[end++].text,size,w-12));
        }
        return rows;
      };
      const yes=list();
      const no=blocks[end];
      if(no?.style==='subtitle' && no.text==='피하면 좋은 행동'){
        end++;
        const groups=[yes,list()];
        const lines=groups.map(rows=>rows.reduce((n,part)=>n+part.length,0));
        if(lines[1] && Math.max(...lines)<=7 && Math.abs(lines[0]-lines[1])<=3){
          const h=23+Math.max(...lines)*step;
          fixed('actions',h,monthly?12:17,y=>groups.map((rows,col)=>{
            const x=left+col*(w+gutter);
            let out=strong(col?no.text:text,x,y+12,12,col?accent:brand);
            let base=y+33;
            for(const row of rows){
              out+=mono('•',x,base,10,accent);
              for(const line of row){
                out+=mono(line,x+12,base,size);
                base+=step;
              }
            }
            return out;
          }).join(''));
          i=end-1;continue;
        }
      }
    }
    // Keep a ranked date, its explanation and both scoring notes together.
    // A short, fixed rank column gives the dates a common left edge.
    const rank=style==='subtitle' && text.match(/^(\d+위(?: ·)?) (.+) ((?:· )?택일 \d+)$/u);
    if(rank && next?.style==='body' && blocks[i+2]?.style==='note' && blocks[i+3]?.style==='note' &&
        points(rank[1],bold,13)<42 && points(rank[2],bold,13)<measure-140 && points(rank[3],bold,12)<85){
      const lines=[next,blocks[i+2],blocks[i+3]].map((b,j)=>spread(b.text,j?10:11,measure-46));
      const h=34+lines[0].length*18+(lines[1].length+lines[2].length)*15.8;
      fixed(style,h,12,y=>{
        let out=rule(y)+strong(rank[1],left,y+21,13,accent)+strong(rank[2],left+46,y+21,13)+
          line(rank[3],right,y+21,12,brand,bold,true);
        y+=29;
        for(const [j,group] of lines.entries()){
          for(const l of group){
            out+=mono(l,left+46,y+(j?10:11),j?10:11,j?muted:ink);
            y+=j?15.8:18;
          }
          if(!j)y+=2;
        }
        return out;
      },{text});
      i+=3;continue;
    }
    // The daily number, colour and suggestions should read as one compact
    // sequence, including when a long profile moves them onto the next page.
    if(style==='subtitle' && text==='행운의 숫자' && next?.style==='fact' &&
       blocks[i+2]?.style==='body' && /^중심 숫자 /.test(blocks[i+2].text) &&
       points(next.text,bold,13.5)+points(blocks[i+2].text,regular,10.7)+130<measure){
      const center=blocks[i+2].text;
      fixed(style,24,8,y=>strong(text,left,y+16,10.7,muted)+
        strong(next.text,left+108,y+16,13.5,accent)+line(center,right,y+16,10.7,muted,regular,true),
        {heading:true});
      i+=2;continue;
    }
    if(style==='subtitle' && next?.style==='subtitle' &&
       points(text,bold,10.7)<=94 && points(next.text,bold,11.4)<=measure-108){
      fixed(style,21,3,y=>strong(text,left,y+15,10.7,muted)+strong(next.text,left+108,y+15,11.4),
        {heading:true});
      i++;continue;
    }
    // Short numbered headings on legacy reports, e.g. 01 followed by a
    // separate subtitle. Keep full-length headings on two lines if needed.
    if(style==='label' && /^\d\d(?: · .+)?$/.test(text) && next?.style==='subtitle'){
      const labelWidth=text.length===2?28:154;
      if(points(text,bold,10.6)<labelWidth-10 && points(next.text,bold,12.5)<measure-labelWidth){
        fixed(style,20,13,y=>strong(text,left,y+14,10.6,accent)+strong(next.text,left+labelWidth,y+14,12.5),{heading:true});
        i++;continue;
      }
    }
    // A six-number draw needs more visual weight than its supporting notes.
    if(style==='fact' && /^\d+(?: · \d+){5}$/.test(text) && points(text,bold,21)<measure){
      // Only the actual centre number uses the seal colour, just as
      // on the result screen. Match the entire number, not a substring.
      const center=next?.text==='오늘의 중심 숫자'?blocks[i+2]?.text:null;
      fixed(style,42,13,y=>{
        let x=left,out=rule(y);
        for(const part of text.split(/( · )/u)){
          out+=strong(part,x,y+30,21,part===center?accent:ink);
          x+=points(part,bold,21);
        }
        return out;
      });
      continue;
    }
    if(style==='label' && /^(?:오늘의 (?:중심 숫자|행운 번호)|다음 번호가 나오는 시간)$/.test(text) && next?.style==='subtitle' &&
       points(next.text,bold,13.5)<measure-130){
      fixed('subtitle',25,15,y=>strong(text,left,y+17,10.8,muted)+strong(next.text,left+124,y+17,13.5,text==='오늘의 중심 숫자'?accent:ink),
        {text:next.text,heading:true});
      i++;continue;
    }
    // The same profile data appears as fact cells in the main chapters and
    // as labels in the calculation appendix. Align both to four fixed stops.
    if((style==='fact'||style==='label') && /^[연월일시]주 /.test(text)){
      const cells=[];
      for(let j=i;j<blocks.length&&cells.length<4;j++){
        const match=blocks[j].style===style && blocks[j].text.match(/^([연월일시]주) (\S+)$/);
        if(!match || points(match[2],bold,11.8)>84)break;
        cells.push(match);
      }
      if(cells.length>1){
        fixed(style,30,8,y=>rule(y)+cells.map(([,key,value],j)=>{
          const x=left+measure/4*j;
          return mono(key,x,y+20,10.2,muted)+strong(value,x+26,y+20,11.8,brand);
        }).join(''),{heading:next?.style==='label' || blocks[i+cells.length]?.style==='body'});
        i+=cells.length-1;continue;
      }
    }
    // Separate names from values in the opening profile summaries. Never
    // truncate a set of conditions; wrap to the width of its own column.
    if(style==='fact' && i<7){
      const cells=[];
      for(let j=i;j<blocks.length && cells.length<3;j++){
        const match=blocks[j].style==='fact' && blocks[j].text.match(/^(나의 관점|상대방의 관점|일지의 관계|고민 분야|현재 상황|고려 조건|관심 분야|확인된 사주 기둥|일주) (.+)$/);
        if(!match)break;
        cells.push(match);
      }
      if(cells.length>=2){
        const w=measure/cells.length;
        const values=cells.map(c=>wrap(c[2],bold,(w-13)*em/12.6));
        const h=28+Math.max(...values.map(l=>l.length))*17;
        fixed(style,h,14,y=>rule(y)+cells.map(([,key],j)=>{
          const x=left+j*w;
          return mono(key,x,y+18,10.2,muted)+values[j].map((v,k)=>strong(v,x,y+37+k*17,12.6,brand)).join('');
        }).join(''));
        i+=cells.length-1;continue;
      }
    }
    // Put the daily byline and keywords on opposite ends of one row
    // when they fit. Longer names keep the stacked presentation.
    if(style==='note' && i===4 && next?.style==='fact' && /님을 위한 운세 리포트$/.test(text) &&
       points(text,regular,10.4)+points(next.text,regular,10.6)+28<measure){
      fixed(style,18,6,y=>mono(text,left,y+12,10.4,muted)+line(next.text,right,y+12,10.6,brand,regular,true));
      i++;continue;
    }
    // A single line of birth or keyword metadata is subordinate to the
    // profile introduction. It does not need another separator.
    if(style==='fact' && i<7 && next?.style!=='fact' && prev?.style!=='fact' &&
       points(text,regular,10.6)<=measure){
      fixed(style,16,6,y=>mono(text,left,y+11,10.6,muted));
      continue;
    }
    if(style==='fact'){
      const paired=next?.style==='note' && blocks[i+2]?.style==='fact';
      const step=paired?2:1;
      const row=[];
      let widest=0;
      for(let j=i;j<blocks.length&&row.length<(paired?6:5);j+=step){
        const a=blocks[j],b=paired?blocks[j+1]:null;
        if(a.style!=='fact'||(paired && b?.style!=='note'))break;
        widest=Math.max(widest,points(a.text,bold,11.2),b?points(b.text,regular,10):0);
        if((widest+19)*(row.length+1)>measure)break;
        row.push([a.text,b?.text]);
      }
      if(row.length){
        if(paired && row.length>3 && blocks[i+step*row.length]?.style==='fact')row.length=3;
        const w=measure/row.length;
        const scores=paired && row.map(([a])=>a.match(/^(\S+) (\d+)( \/ \d+)?$/));
        if(scores && scores.every(m=>m && points(m[2],bold,14)+points(m[3]||'',regular,10)<w-12)){
          fixed(style,61,10,y=>rule(y)+row.map(([,note],j)=>{
            const x=left+j*w;
            const [,label,value,unit]=scores[j];
            return mono(label,x,y+17,10.2,muted)+strong(value,x,y+36,14,j?ink:accent)+
              mono(unit||'',x+points(value,bold,14)+2,y+36,10,muted)+
              mono(note,x,y+53,10,muted);
          }).join(''));
          i+=row.length*step-1;continue;
        }
        const h=paired?45:27;
        fixed(style,h,9,y=>rule(y)+row.map(([a,b],j)=>{
          const x=left+j*w;
          return strong(a,x,y+19,11.2,brand)+(b?mono(b,x,y+35,10,muted):'');
        }).join(''));
        i+=row.length*step-1;continue;
      }
    }
    const newMonth=annual && style==='chapter' && monthHeading.test(text);
    if(newMonth)monthly=true;
    if(monthly && style==='basis' && text==='해석 범위와 참고 사항'){
      monthly=false;
      // The final spread is also an index. Destinations are filled in after pagination.
      fixed('index',382,0,()=>'',{pageBreak:true,text:'차례'});
    }
    const section=style==='chapter' && next?.style==='chapter';
    const hasLabel=style==='chapter' && ['chapter','label'].includes(prev?.style);
    const chapter=style==='chapter'&&!section&&!hasLabel;
    const intro=!annual && style==='chapter' && hasLabel && i===3;
    const [size,leading,gap,color,heavy]=intro?[19,26,5,ink,true]:monthly&&monthStyles[style]||styles[section?'label':style];
    const set=sets[Number(heavy)],indent=style==='item'?12:0;
    const lines=wrap(text,set,(measure-indent)*em/size);
    if(!lines.length)continue;
    const before=chapter&&!newMonth?14:0;
    const h=before+lines.length*leading;
    runs.push({style,text,h,gap:hasLabel?4:section?22:gap,leading,before,lines,heading:heavy,
      // Give work and money a shared spread, then relationships and plans.
      pageBreak:newMonth||(annual && (i===12 || (style==='chapter' && ['직업과 사업','연애와 인간관계'].includes(text)))),newMonth,
      draw:(y,first,last)=>{
        let out='';
        if(first===0){
          if(chapter && y>top)out+=rule(y);
          if(y>top)y+=before;
          if(indent)out+=mono('•',left,y+size,10,accent);
        }
        for(let j=first;j<last;j++){
          out+=line(lines[j],left+indent,y+size,size,color,set);
          y+=leading;
        }
        return out;
      }
    });
  }
  // Let the score and daily actions share a page when a slight change
  // to the gaps is sufficient. Point sizes and leading remain untouched.
  const luck=runs.findIndex(r=>r.style==='chapter' && /^(오늘|내일)의 행운$/.test(r.text));
  if(luck>0){
    let end=luck+1;
    while(runs[end]?.heading)end++;
    if(runs[end]?.style==='note'){
      const opening=runs.slice(0,end+1);
      const h=opening.reduce((sum,r)=>sum+r.h+r.gap,0);
      const gaps=opening.reduce((sum,r)=>sum+r.gap,0);
      const factor=(bottom-top-4-h+gaps)/Math.max(1,gaps);
      if(factor>.7 && factor<1)for(const r of opening)r.gap*=factor;
    }
  }
  // Give each month its own page. Adjust only inter-paragraph whitespace.
  // If a longer reading still needs two pages, preserve it in full.
  for(let j=0;j<runs.length;j++){
    if(!runs[j].newMonth)continue;
    let h=0,gaps=0,end=j;
    while(end<runs.length && (end===j||!runs[end].pageBreak)){
      h+=runs[end].h;gaps+=runs[end++].gap;
    }
    const factor=Math.max(0.55,Math.min(1.88,(bottom-top-h-6)/Math.max(1,gaps)));
    for(let k=j;k<end;k++)runs[k].gap*=factor;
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
    // Explanations may contain multiple short notes. If they fit as a
    // unit, avoid stranding the final sentences above the next chapter.
    if(r.style==='basis' && runs[j+1]?.style==='note'){
      let group=r.h;
      for(let k=j+1;runs[k]?.style==='note' && group<=172;k++){
        group+=runs[k].gap+runs[k].h;
      }
      if(group<=172)return h+group;
    }
    if(r.heading){h+=r.h;continue;}
    if(r.style==='note' && runs[j+1]?.style==='note' && runs[j-1]?.style==='basis'){
      const following=runs[j+1];
      const pair=r.h+following.gap+following.h;
      if(pair<=105)return h+pair;
    }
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
    if(y>top && (r.pageBreak || y+r.gap*spacing+minimum(runs,i)>limit()))next();
    if(y>top)y+=r.gap*spacing;
    if(!r.lines){plan.at(-1).push({r,y,first:0});y+=r.h;continue;}
    let first=0;
    while(first<r.lines.length){
      const inset=first===0 && y>top?r.before:0;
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
  if(plan.length>1 && y<top+275 && spacing===1 && shorten<0){
    const compact=paginate(runs,0.78);
    if(compact.length<plan.length){
      const relaxed=paginate(runs,0.9);
      return relaxed.length===compact.length?relaxed:compact;
    }
    if(y>=top+268)return plan;
    const balanced=paginate(runs,1,plan.length-1);
    if(balanced.length===plan.length)return balanced;
  }
  return plan;
}

export async function reportPDF({title,blocks,assets},onProgress=()=>{},signal){
  check(signal);
  const annual=title==='2027년 신년운세';
  const [bytes,image]=assets||await printAssets(annual);
  check(signal);
  const pack=readPack(bytes),objects=[];
  const pdf=pdfWriter(),sets=[new Map(),new Map()];
  function collect(text,bold=false){
    const set=sets[Number(bold)];
    for(const char of text)if(!set.has(char))set.set(char,{char});
  }
  collect('정월재 차례 ',true);collect(title+' jungwoljae.com 0123456789 / • 차례');
  for(const b of blocks){
    collect(b.text,styles[b.style][4]);
    if(b.style==='fact'||b.style==='label'||(annual&&b.style==='chapter'))collect(b.text,!styles[b.style][4]);
  }
  const {fonts,fallback}=pack?addVectors(pdf,pack,sets):{fonts:[],fallback:sets};
  if(fallback.some(set=>set.size)){
    fonts.push(...await embedFont(pdf,fallback,onProgress,signal));
  }
  // Tc is exact -3% tracking. Apply the same advance during line breaking,
  // alignment and measurement. Leave the font's own advance table unmodified.
  for(const set of sets)for(const glyph of set.values())glyph.width-=em*0.03;
  if(pack){
    objects.push('/Seal '+pdf.stream(pack.seal,'/Type /XObject /Subtype /Form /BBox [0 0 252.79 246.06] /Resources << >> /Filter /FlateDecode'));
  }
  const art=annual&&image?.[0]===255&&image[1]===216;
  if(art)objects.push('/Moon '+pdf.stream(image,'/Type /XObject /Subtype /Image /Width 1760 /Height 784 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode'));
  check(signal);
  if(typeof document!=='undefined'){await pause();check(signal);}
  const pages=[],entries=[],links=[],featured=[],runs=await layout(blocks,sets,annual,art,signal);
  const bookmark=runs.some(r=>r.style==='chapter')?'chapter':'subtitle';
  let start=performance.now();
  for(const parts of paginate(runs)){
    let body='';
    for(const {r,y,first,last} of parts){
      if(!first && r.style===bookmark && r.text && entries.at(-1)?.text!==r.text){
        entries.push({text:r.text,page:pages.length,y});
      }
      if(r.style==='index')entries.push({text:r.text,y,page:pages.length});
      if(r.months){
        const w=measure/r.months.length;
        r.months.forEach((month,i)=>featured.push({month,from:pages.length,
          rect:[left+i*w,height-y-r.h,left+(i+1)*w,height-y]}));
      }
      body+=r.draw(y,first,last);
      if(performance.now()-start>8){await pause();check(signal);start=performance.now();}
    }
    pages.push(body);
  }
  const titleSize=Math.min(9.6,330/Math.max(1,points(title,sets[0],1)));
  const folio=n=>String(n).padStart(2,'0');
  const directory=entries.find(e=>e.text==='차례');
  if(directory){
    const from=directory.page;
    let index=line('차례',left,top+20,20,ink,sets[1]);
    const topics=entries.filter(e=>e!==directory);
    // One unbroken column for January through December. The other column
    // contains the overview and life areas, in their original reading order.
    const split=topics.findIndex(e=>monthHeading.test(e.text));
    const rows=split>0?split:Math.ceil(topics.length/2),width=(measure-32)/2;
    const pitch=Math.min(27,324/Math.max(rows,topics.length-rows));
    for(const [j,destination] of topics.entries()){
      const second=j>=rows;
      const x=second?left+width+32:left,y=top+44+(second?j-rows:j)*pitch;
      const size=Math.min(10.8,(width-25)/points(destination.text,sets[0],1));
      index+=rule(y,x,x+width)+line(destination.text,x,y+17.5,size,ink,sets[0])+
        line(folio(destination.page+1),x+width,y+17.5,10,accent,sets[0],true);
      links.push({from,rect:[x,height-y-pitch,x+width,height-y],to:destination.page,y:destination.y});
    }
    pages[from]=index+pages[from];
  }
  const streams=pages.map((body,i)=>{
    const scale=(i?20:27)/252.79;
    const seal=pack?'q 0.329 0.227 0.227 rg '+scale+' 0 0 '+(-scale)+' '+left+' '+(height-43+scale*123.03)+' cm /Seal Do Q\n':'';
    const logo=seal+line('정월재',left+(pack?(i?26:35):0),i?47:48,i?11.5:14.5,'0.329 0.227 0.227',sets[1]);
    const running=i?line(title,right,47,titleSize,muted,sets[0],true)+rule(62):'';
    let jump='';
    if(directory && i!==directory.page){
      jump=line('차례',right-54,806,9.4,brand,sets[1],true);
      links.push({from:i,rect:[right-88,23,right-44,53],to:directory.page,y:0});
    }
    return pdf.stream(logo+running+body+rule(787)+jump+
      line('jungwoljae.com',left,806,9,muted,sets[0])+
      line(folio(i+1)+' / '+folio(pages.length),right,806,9.4,brand,sets[0],true));
  });
  // Use chapter destinations rather than assuming a fixed page number.
  for(const {month,from,rect} of featured){
    const chapter=entries.find(e=>e.text.startsWith(month+' · '));
    if(chapter)links.push({from,rect,to:chapter.page,y:chapter.y});
  }
  return pdf.finish(streams,fonts,entries,objects,links);
}

if(typeof WorkerGlobalScope!=='undefined' && globalThis instanceof WorkerGlobalScope){
  globalThis.onmessage=async({data})=>{
    try{
      postMessage({progress:0});
      const file=await reportPDF(data,progress=>postMessage({progress}));
      postMessage({file});
    }catch{postMessage({error:true});}
  };
}
