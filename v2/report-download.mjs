// Extract authored content, including closed disclosures and inactive months.
// Reading text nodes instead of innerText avoids laying out the entire report.
const ignore = [
  'button', 'nav', 'style', 'script', 'svg', 'meter', '[role=tablist]', '[data-no-export]',
  '[data-actions]', '[data-action-feedback]', '[data-jw-result-share]', '.no-print',
  '.jw4-print-brand', '.jw4-service-print-brand', '.jw4-print-end', '.annual-index',
  '.quick-result-head span', '.quick-methodology-head span', '.result-kicker', '.relationship-kicker'
].join(',');
const compact = '.jw-chart-cell,.jw4-fact,.jw2-pillar,.jw2-element-row,.jw4-index-row-label,.jw4-index-ring-inner,.annual-focus-row';
const group = '.jw4-lucky-balls,.number-set,.jw4-lucky-keywords,[data-meta]';
const flat = 'p,li,summary,h1,h2,h3,h4,small,time';
const clean = value => value.replace(/\s+/gu,' ').trim();

function inlineText(node, separator='') {
  if (node.nodeType===Node.TEXT_NODE) return node.nodeValue;
  if (node.nodeType!==Node.ELEMENT_NODE || node.matches(ignore)) return '';
  if (node.tagName==='BR') return ' ';
  return Array.from(node.childNodes,child=>inlineText(child)).filter(Boolean).join(separator);
}

function reader(root) {
  const report = root.querySelector('[data-report]') || root;
  const title = (root.matches('[data-fortune-result]') && report.querySelector('h1')?.textContent)
    || document.title.split(/ [—|] /)[0].replace(/ 결과$/,'');
  const blocks=[];
  function add(style, raw){
    const text=clean(raw);
    if (!text || blocks.at(-1)?.text===text) return;
    blocks.push({style,text});
  }
  // Preserve document order without forcing a layout or visiting every
  // inactive month in the same task on slower browsers.
  const pending=[report];
  function visit(node){
    if(node.nodeType===Node.TEXT_NODE) return add('body',node.nodeValue);
    if(node.nodeType!==Node.ELEMENT_NODE || node.matches(ignore)) return;
    if(node.matches(compact)) return add('fact',inlineText(node,'   '));
    if(node.matches('.flow-chain')) return add('fact',Array.from(node.querySelectorAll('span'),s=>s.textContent).join(' → '));
    if(node.matches('.element-bar'))return add('fact',node.querySelector('.label').textContent+' '+node.querySelector('.score').textContent);
    if(node.matches(group)) return add('fact',inlineText(node,' · '));
    if(node.matches('.date-row')){
      add('subtitle',[node.querySelector('.rank')?.textContent+'위',node.querySelector('time')?.textContent,
        node.querySelector('.score')?.textContent].join(' '));
      for(const line of node.querySelectorAll('p'))add(line.closest('details')?'note':'body',line.textContent);
      return;
    }
    if(node.matches(flat) || (node.matches('.quick-note') && !node.querySelector('p')) || !node.childElementCount) {
      const style = node.matches('h1,[data-quick-result-title]') ? 'title'
        : node.matches('h2,.annual-month > h3,.annual-chapter > summary') ? 'chapter'
        : node.matches('h3,h4,strong,time') ? 'subtitle'
        : node.matches('summary') ? 'basis'
        : node.matches('li') ? 'item'
        : node.matches('.jw2-result-label,.jw4-service-kicker,.jw4-result-date,.jw4-hero-label,.section-label,small,span') ? 'label'
        : node.matches('.jw2-help,.jw2-notice,.jw4-index-note,.jw4-index-description,.jw4-service-name,.jw4-hero-name')
          || node.closest('.jw4-reading-analysis,.jw2-result-details,.jw5-rel-evidence') ? 'note'
        : 'body';
      // Avoid allocating arrays for plain paragraphs.
      const simple=node.firstChild===node.lastChild && node.firstChild?.nodeType===Node.TEXT_NODE;
      add(style,simple?node.firstChild.nodeValue:inlineText(node,style==='basis'||node.matches('.quick-methodology-note')?' ':''));
      return;
    }
    for(let child=node.lastChild;child;child=child.previousSibling)pending.push(child);
  }
  return function readSlice(budget=Infinity){
    const end=performance.now()+budget;
    while(pending.length){
      visit(pending.pop());
      if(budget!==Infinity && pending.length && performance.now()>=end)return null;
    }
    return {title,blocks};
  };
}

export function readReport(root){
  return reader(root)();
}

export async function readReportInSlices(root,signal){
  const next=reader(root);
  while(!signal.aborted){
    const report=next(4);
    if(report)return report;
    if(globalThis.scheduler?.yield)await globalThis.scheduler.yield();
    else await new Promise(resolve=>setTimeout(resolve,0));
  }
  return null;
}

export function reportAsText({title,blocks}){
  const paragraphs=blocks.map(({text,style})=>style==='item' ? '• '+text : text);
  return ['정월재 · '+title,...paragraphs,'jungwoljae.com'].join('\r\n\r\n')+'\r\n';
}
export function textFile(report){
  return new Blob(['\uFEFF',reportAsText(report)],
    {type:'text/plain;charset=utf-8'});
}
