(function(){
'use strict';
const fig=document.getElementById('fig-kmeans');if(!fig||!window.FigKit) return;
const K=FigKit,out=fig.querySelector('.readout'),stepBtn=fig.querySelector('[data-act="step"]');
// Three loose groups of points.
const P=[];
const blob=(cx,cy,seed)=>{let s=seed;const r=()=>(s=(s*9301+49297)%233280)/233280;for(let i=0;i<14;i++){const a=r()*Math.PI*2,d=Math.sqrt(r())*.14;P.push([cx+Math.cos(a)*d,cy+Math.sin(a)*d*1.2]);}};
blob(.25,.3,7);blob(.72,.32,19);blob(.5,.74,31);
let k=3,C=[],lab=[],phase=0,iter=0,done=false;
function reset(){let s=k*13+5;const r=()=>(s=(s*9301+49297)%233280)/233280;C=Array.from({length:k},()=>P[Math.floor(r()*P.length)].slice());lab=P.map(()=>-1);phase=0;iter=0;done=false;}
const near=q=>C.reduce((bi,c,i)=>Math.hypot(q[0]-c[0],q[1]-c[1])<Math.hypot(q[0]-C[bi][0],q[1]-C[bi][1])?i:bi,0);
function step(){
  if(done) return;
  if(phase===0){const old=lab.join();lab=P.map(near);if(iter>0&&old===lab.join()){done=true;}phase=1;}
  else{C=C.map((c,i)=>{const m=P.filter((_,j)=>lab[j]===i);return m.length?[m.reduce((a,q)=>a+q[0],0)/m.length,m.reduce((a,q)=>a+q[1],0)/m.length]:c;});phase=0;iter++;}
  st.redraw();
}
const st=K.canvas(fig,.75,(s,p)=>{
  const {ctx,W,H}=s,X=x=>x*W,Y=y=>y*H;
  ctx.fillStyle=p.bg;ctx.fillRect(0,0,W,H);
  P.forEach((q,j)=>{K.dot(ctx,X(q[0]),Y(q[1]),5.5,lab[j]<0?p.ink3:p.c[lab[j]],p.bg);});
  C.forEach((c,i)=>{const x=X(c[0]),y=Y(c[1]);ctx.lineWidth=3.5;ctx.strokeStyle=p.bg;ctx.beginPath();ctx.moveTo(x-9,y-9);ctx.lineTo(x+9,y+9);ctx.moveTo(x+9,y-9);ctx.lineTo(x-9,y+9);ctx.stroke();ctx.lineWidth=2.5;ctx.strokeStyle=p.c[i];ctx.stroke();});
  let msg;
  if(done) msg=`<b>Converged.</b> Assignments stopped changing, so K-means is finished after ${iter} rounds. Try another K, or Restart.`;
  else if(lab[0]<0) msg='The crosses are K starting centres. Press <b>Next step</b> to give every point to its nearest centre.';
  else if(phase===1) msg=`Round ${iter+1}: each point now belongs to its nearest centre. Next, every centre moves to the average of its points.`;
  else msg=`Round ${iter}: the centres moved to the middle of their points. Next, points are reassigned.`;
  out.innerHTML=msg;stepBtn.disabled=done;
});
stepBtn.addEventListener('click',step);
fig.querySelector('[data-act="restart"]').addEventListener('click',()=>{reset();st.redraw();});
K.seg(fig,'.seg',v=>{k=+v;reset();st.redraw();});
reset();st.redraw();
})();
