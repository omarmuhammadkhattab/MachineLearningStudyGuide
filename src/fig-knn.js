(function(){
'use strict';
const fig=document.getElementById('fig-knn');if(!fig) return;
const cv=fig.querySelector('canvas'),ctx=cv.getContext('2d'),out=fig.querySelector('.readout'),shade=fig.querySelector('input[type=checkbox]');
// Two classes that overlap a little in the middle, so K matters.
const P=[[.12,.20,0],[.22,.32,0],[.18,.55,0],[.30,.18,0],[.35,.42,0],[.10,.78,0],[.28,.70,0],[.42,.62,0],[.46,.30,0],[.55,.48,0],[.40,.85,0],[.60,.20,0],
         [.70,.30,1],[.82,.22,1],[.88,.50,1],[.75,.60,1],[.62,.72,1],[.90,.82,1],[.72,.88,1],[.52,.58,1],[.48,.44,1],[.66,.45,1],[.80,.40,1],[.58,.90,1]];
let K=3,q=[.5,.52],W=0,H=0,dpr=1;
const css=n=>getComputedStyle(fig).getPropertyValue(n).trim();
function size(){
  const w=cv.clientWidth;if(!w) return;
  dpr=Math.min(2,window.devicePixelRatio||1);W=w;H=Math.round(w*0.72);
  cv.style.height=H+'px';cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw();
}
function near(x,y,k){return P.map(p=>({p,d:Math.hypot(p[0]-x,(p[1]-y)*0.72)})).sort((a,b)=>a.d-b.d).slice(0,k);}
function vote(ns){const v=[0,0];ns.forEach(n=>v[n.p[2]]++);return {v,c:v[1]>v[0]?1:0};}
function shape(x,y,c,r){
  ctx.beginPath();
  if(c===0) ctx.arc(x,y,r,0,Math.PI*2);
  else{ctx.moveTo(x,y-r*1.25);ctx.lineTo(x+r*1.25,y);ctx.lineTo(x,y+r*1.25);ctx.lineTo(x-r*1.25,y);ctx.closePath();}
}
function draw(){
  if(!W) return;
  const C=[css('--c0'),css('--c1')],ink=css('--ink'),bg=css('--paper'),rule=css('--rule');
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  if(shade.checked){
    const s=8;ctx.globalAlpha=.16;
    for(let x=0;x<W;x+=s)for(let y=0;y<H;y+=s){ctx.fillStyle=C[vote(near((x+s/2)/W,(y+s/2)/H,K)).c];ctx.fillRect(x,y,s,s);}
    ctx.globalAlpha=1;
  }
  const ns=near(q[0],q[1],K),res=vote(ns),qx=q[0]*W,qy=q[1]*H;
  // Ring out to the K-th neighbour
  const far=ns[ns.length-1].p,R=Math.hypot(far[0]*W-qx,far[1]*H-qy);
  ctx.setLineDash([5,5]);ctx.strokeStyle=ink;ctx.globalAlpha=.35;ctx.lineWidth=1.25;ctx.beginPath();ctx.arc(qx,qy,R+9,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
  ctx.globalAlpha=.55;ctx.lineWidth=1.5;
  ns.forEach(n=>{ctx.strokeStyle=C[n.p[2]];ctx.beginPath();ctx.moveTo(qx,qy);ctx.lineTo(n.p[0]*W,n.p[1]*H);ctx.stroke();});
  ctx.globalAlpha=1;
  const inK=new Set(ns.map(n=>n.p));
  P.forEach(p=>{const r=inK.has(p)?7:5.5;shape(p[0]*W,p[1]*H,p[2],r);ctx.fillStyle=C[p[2]];ctx.globalAlpha=inK.has(p)?1:.55;ctx.fill();
    if(inK.has(p)){ctx.globalAlpha=1;ctx.lineWidth=2;ctx.strokeStyle=bg;ctx.stroke();}});
  ctx.globalAlpha=1;
  // The new point
  ctx.beginPath();ctx.arc(qx,qy,11,0,Math.PI*2);ctx.fillStyle=bg;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=C[res.c];ctx.stroke();
  ctx.beginPath();ctx.arc(qx,qy,4,0,Math.PI*2);ctx.fillStyle=ink;ctx.fill();
  const name=['blue','red'];
  out.innerHTML=`K = ${K}: <b>${res.v[0]} blue</b> and <b>${res.v[1]} red</b> ${K===1?'neighbour':'neighbours'}, so it predicts <b style="color:${C[res.c]}">${name[res.c]}</b>.`;
}
cv.addEventListener('click',e=>{const r=cv.getBoundingClientRect();q=[Math.min(.98,Math.max(.02,(e.clientX-r.left)/r.width)),Math.min(.98,Math.max(.02,(e.clientY-r.top)/r.height))];draw();});
fig.querySelectorAll('.seg button').forEach(b=>b.addEventListener('click',()=>{K=+b.dataset.k;fig.querySelectorAll('.seg button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw();}));
shade.addEventListener('change',draw);
let raf=0;const later=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(size);};
if('ResizeObserver' in window) new ResizeObserver(later).observe(cv); else addEventListener('resize',later);
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',draw);
size();
})();
