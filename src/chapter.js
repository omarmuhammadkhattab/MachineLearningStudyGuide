(function(){
'use strict';
const D=window.CHAPTER,STORE=D.store||'mlHandbook.v3';
let store={};try{store=JSON.parse(localStorage.getItem(STORE))||{};}catch(e){}
const save=()=>{try{localStorage.setItem(STORE,JSON.stringify(store));}catch(e){}};
const mine=store[D.id]||(store[D.id]={});
mine.last=Date.now();store.lastId=D.id;save();
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const reduced=matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── Top bar: reading progress and title, one cheap update per frame ──
const bar=$('.bar'),fill=$('.bar-progress'),h1=$('h1');
let ticking=false;
function onScroll(){
  if(ticking) return;ticking=true;
  requestAnimationFrame(()=>{
    ticking=false;
    const y=window.scrollY,max=document.documentElement.scrollHeight-innerHeight;
    fill.style.transform=`scaleX(${max>0?Math.min(1,y/max):0})`;
    bar.classList.toggle('scrolled',y>4);
    bar.classList.toggle('titled',h1.getBoundingClientRect().bottom<0);
  });
}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll,{passive:true});onScroll();

// ── One multiple-choice question, used by the quick checks and the review quiz ──
function shuffle(n){const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;}
let qid=0;
function question(box,q,opts){
  const id='q'+(++qid),ord=shuffle(q.opts.length);
  box.innerHTML=`${opts.top||''}${q.from?`<p class="q-from">${esc(q.from)}</p>`:''}<p class="q-text" id="${id}">${q.q}</p>
    <div class="opts" role="group" aria-labelledby="${id}">${ord.map((oi,k)=>`<button type="button" class="opt" data-oi="${oi}"><span class="k">${'ABCD'[k]}</span><span>${q.opts[oi]}</span></button>`).join('')}</div>
    <div class="q-after" aria-live="polite"></div>`;
  box.querySelector('.opts').addEventListener('click',e=>{
    const o=e.target.closest('.opt');if(!o||o.disabled) return;
    const oi=+o.dataset.oi,ok=oi===q.ans;
    box.querySelectorAll('.opt').forEach(b=>{const v=+b.dataset.oi;b.disabled=true;b.classList.add(v===q.ans?'right':v===oi?'wrong':'dim');});
    box.querySelector('.q-after').innerHTML=`<p class="why"><b>${ok?'Right.':'Not quite.'}</b> ${q.exp}</p>${opts.next?`<div class="q-next"><button class="btn primary" type="button" data-act="next">${opts.next}</button></div>`:''}`;
    opts.onAnswer&&opts.onAnswer(ok);
  });
  if(opts.focus) box.querySelector('.q-text').scrollIntoView?.({block:'nearest',behavior:reduced?'auto':'smooth'});
}

// ── Quick checks after the main sections ──
mine.checks=mine.checks||{};
document.querySelectorAll('.qcheck').forEach(el=>{
  const i=+el.dataset.q,q=D.questions[i],box=el.querySelector('.qbox');
  const prior=mine.checks[i];
  question(box,q,{top:prior!==undefined?`<p class="q-prior">${prior?'You got this one before. Still sure?':'You missed this one last time. Try it again.'}</p>`:'',onAnswer:ok=>{mine.checks[i]=ok;save();}});
});

// ── Review quiz at the end, one question at a time ──
const qz=$('#quiz'),R=D.review;
let marks=[],at=0;
function dots(){return `<span class="dots" aria-hidden="true">${R.map((_,i)=>`<i class="${marks[i]===true?'ok':marks[i]===false?'no':i===at?'cur':''}"></i>`).join('')}</span>`;}
function drawR(focus){
  if(at>=R.length){
    const right=marks.filter(Boolean).length,pct=Math.round(100*right/R.length);
    const first=mine.bestPct===undefined||mine.bestPct<80;
    if(mine.bestPct===undefined||pct>mine.bestPct){mine.bestPct=pct;mine.best=right;save();}
    const pass=pct>=80;
    const msg=pct===100?'Every one right.':pass?'That clears the 80% mark.':'Under 80% this time. The explanations above point to what to reread.';
    const nxt=$('.next a.r');
    qz.innerHTML=`<div class="result" role="status" tabindex="-1"><p class="big">${right} of ${R.length}</p><p>${msg}${pass&&first?' This chapter is marked done on the contents page.':''}</p><div class="result-actions"><button class="btn" type="button" data-act="again">Try again</button>${pass&&nxt?`<a class="btn primary" href="${nxt.getAttribute('href')}">Next chapter →</a>`:''}</div></div>`;
    if(focus) $('.result',qz).focus?.();
    return;
  }
  question(qz,R[at],{top:`<div class="q-top"><span>Question ${at+1} of ${R.length}</span>${dots()}</div>`,next:at===R.length-1?'See your score':'Next question',focus,
    onAnswer:ok=>{marks[at]=ok;const d=qz.querySelector('.dots');if(d)d.outerHTML=dots();}});
}
qz.addEventListener('click',e=>{
  const a=e.target.closest('[data-act]');if(!a) return;
  if(a.dataset.act==='next'){at++;drawR(true);}
  if(a.dataset.act==='again'){marks=[];at=0;drawR(true);}
});
drawR(false);

// ── Worked example: one step at a time, with a way to see them all ──
document.querySelectorAll('.body.worked').forEach(body=>{
  const kids=[...body.children],first=kids.findIndex(k=>k.classList.contains('step'));
  if(first<0) return;
  const chunks=[];let cur=null;
  kids.slice(first+1).forEach(k=>{if(k.classList.contains('step')||!cur){cur=[];chunks.push(cur);}cur.push(k);});
  if(!chunks.length) return;
  const total=chunks.length+1;let shown=1;
  chunks.forEach(c=>c.forEach(k=>k.hidden=true));
  const ctl=document.createElement('div');ctl.className='step-ctl';
  const nextB=document.createElement('button'),allB=document.createElement('button');
  nextB.type=allB.type='button';nextB.className='btn primary';allB.className='btn quiet';allB.textContent='Show all steps';
  ctl.append(nextB,allB);chunks[0][0].before(ctl);
  const label=()=>{nextB.textContent=`Show step ${shown+1} of ${total}`;};label();
  const showChunk=c=>{c.forEach(k=>k.hidden=false);};
  const finish=()=>ctl.remove();
  nextB.addEventListener('click',()=>{
    const c=chunks[shown-1];showChunk(c);shown++;
    if(shown>=total){finish();} else {c[c.length-1].after(ctl);label();}
    c[0].scrollIntoView?.({block:'nearest',behavior:reduced?'auto':'smooth'});
  });
  allB.addEventListener('click',()=>{chunks.forEach(showChunk);finish();});
});

// ── Where the reader is: current section, and whether they reached the recap ──
const secs=[...document.querySelectorAll('.sec')];
if('IntersectionObserver' in window){
  let saveT=0;
  const io=new IntersectionObserver(es=>{
    es.forEach(e=>{if(e.isIntersecting){const n=+e.target.dataset.sec;if(n&&n!==mine.at){mine.at=n;clearTimeout(saveT);saveT=setTimeout(save,400);}}});
  },{rootMargin:'-45% 0px -50% 0px'});
  secs.forEach(s=>io.observe(s));
  const recap=$('#recap');
  if(recap){const ro=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){ro.disconnect();if(!mine.read){mine.read=true;save();}}});ro.observe(recap);}
}
// Offer a way back to the last section read, unless the link already points somewhere.
(function(){
  const n=mine.at,el=$('#resume-here');
  if(!el||location.hash||!n||n<2||n>D.sections.length) return;
  el.innerHTML=`<a href="#s${n}">Pick up where you left off: <b>${esc(D.sections[n-1])}</b> →</a>`;el.hidden=false;
})();

// ── Python exercise: Skulpt loads only when it is needed ──
const CD=D.code,ta=$('#editor'),out=$('#out');
if(CD&&ta){
  ta.value=mine.code||CD.template;
  const grow=()=>{ta.style.height='auto';ta.style.height=ta.scrollHeight+'px';};
  grow();
  ta.addEventListener('input',()=>{grow();if(ta.value===CD.template)delete mine.code;else mine.code=ta.value;save();});
  ta.addEventListener('keydown',e=>{
    if(e.key==='Tab'&&!e.shiftKey&&!e.metaKey&&!e.ctrlKey){e.preventDefault();document.execCommand?document.execCommand('insertText',false,'    '):ta.setRangeText('    ',ta.selectionStart,ta.selectionEnd,'end');}
    if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();run(false);}
  });
  let sk=null,busy=false;
  const SK='https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/';
  const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('load'));document.head.appendChild(s);});
  const loadSk=()=>sk||(sk=script(SK+'skulpt.min.js').then(()=>script(SK+'skulpt-stdlib.js')).catch(e=>{sk=null;throw e;}));
  if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){io.disconnect();setTimeout(()=>loadSk().catch(()=>{}),300);}},{rootMargin:'600px'});io.observe(ta);}
  const btns=[...document.querySelectorAll('[data-run]')];
  const setBusy=v=>{busy=v;btns.forEach(b=>b.disabled=v);};
  function py(code,onOut){
    setBusy(true);
    if(!window.Sk) out.textContent='Loading Python (first run only)…';
    return loadSk().catch(()=>{throw new Error('Python could not load. Check your connection and try again.');}).then(()=>{
      Sk.configure({output:onOut,execLimit:10000,yieldLimit:50,read:f=>{if(Sk.builtinFiles&&Sk.builtinFiles.files[f])return Sk.builtinFiles.files[f];throw new Error("File not found: '"+f+"'");}});
      return Sk.misceval.asyncToPromise(()=>Sk.importMainWithBody('<stdin>',false,code,true));
    }).finally(()=>setBusy(false));
  }
  const perr=e=>/TimeLimitError/.test(String(e))?'Your code ran for more than 10 seconds and was stopped. Look for a loop that never ends.':String(e);
  function run(check){
    if(busy) return;
    out.className='out';out.textContent=check?'Checking…':'Running…';
    let txt='';
    const code=check?ta.value+'\n'+D.harness+'\n'+CD.tests:ta.value;
    py(code,t=>{txt+=t;if(!check)out.textContent=txt;}).then(()=>{
      if(!check){if(!txt)out.textContent='(No output. Add a print() to see results.)';return;}
      const res=txt.split('\n').filter(l=>l.startsWith('__T__')).map(l=>({ok:l[5]==='1',name:l.slice(7)}));
      const pass=res.filter(r=>r.ok).length,all=res.length>0&&pass===res.length;
      out.className='out'+(all?' ok':'');
      out.innerHTML=`<ul>${res.map(r=>`<li class="${r.ok?'pass':'fail'}">${esc(r.name)}</li>`).join('')}</ul><p class="sum">${all?'All checks passed. Nice work.':`${pass} of ${res.length} checks passed. Fix the ones marked ✗ and check again.`}</p>`;
      if(all){mine.passed=true;save();}
    }).catch(e=>{out.className='out err';out.textContent=(txt&&!check?txt+'\n\n':'')+perr(e);});
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-run]');if(!b) return;
    const a=b.dataset.run;
    if(a==='run') run(false);
    else if(a==='check') run(true);
    else if(a==='solution'){
      if(ta.value!==CD.template&&ta.value!==CD.solution&&!confirm('Replace your code with the solution? Reset brings back the starter.')) return;
      ta.value=CD.solution;mine.code=CD.solution;save();grow();out.className='out';out.textContent='Solution loaded. Press Run to see it work.';
    } else if(a==='reset'){ta.value=CD.template;delete mine.code;save();grow();out.className='out';out.textContent='Press Run to see the output, or Check to test your code.';}
  });
}

// ── Fresh copy: reload once if this page is older than the published one ──
(function(){
  const B=D.build;if(!B||!window.fetch) return;
  const check=()=>fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(v=>{
    if(!v||!v.build||v.build===B) return;
    let t=null;try{t=sessionStorage.getItem('mlHandbook.reload');}catch(e){}
    if(t===v.build) return;try{sessionStorage.setItem('mlHandbook.reload',v.build);}catch(e){}
    location.replace(location.pathname+'?v='+encodeURIComponent(v.build)+location.hash);
  }).catch(()=>{});
  check();document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check();});
})();
})();
