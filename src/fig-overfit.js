(function(){
'use strict';
const fig=document.getElementById('fig-overfit');if(!fig||!window.FigKit) return;
const K=FigKit,out=fig.querySelector('.readout');
// A smooth curve plus noise. Filled dots train the model; hollow dots are held out to test it.
const f=x=>Math.sin(2.6*x)*.6+.15*x;
const noise=[.12,-.18,-.09,.05,.2,.14,-.03,-.21,.16,.08,-.11,-.02,.19,-.16,-.06,.11,.14,.19,-.04,-.17];
const ALL=noise.map((e,i)=>{const x=-1+2*(i+.5)/noise.length;return [x,f(x)+e];});
const TR=ALL.filter((_,i)=>i%2===0),TE=ALL.filter((_,i)=>i%2===1);
function fit(deg){
  const m=deg+1,A=Array.from({length:m},()=>new Float64Array(m+1));
  TR.forEach(([x,y])=>{const pw=[];for(let k=0;k<m;k++)pw[k]=x**k;for(let r=0;r<m;r++){for(let c=0;c<m;c++)A[r][c]+=pw[r]*pw[c];A[r][m]+=pw[r]*y;}});
  for(let r=0;r<m;r++)A[r][r]+=1e-9;
  for(let c=0;c<m;c++){let piv=c;for(let r=c+1;r<m;r++)if(Math.abs(A[r][c])>Math.abs(A[piv][c]))piv=r;[A[c],A[piv]]=[A[piv],A[c]];
    for(let r=0;r<m;r++){if(r===c)continue;const k=A[r][c]/A[c][c];for(let q=c;q<=m;q++)A[r][q]-=k*A[c][q];}}
  return A.map((row,r)=>row[m]/row[r]);
}
const ev=(co,x)=>co.reduce((a,c,k)=>a+c*x**k,0);
const err=(co,S)=>S.reduce((a,[x,y])=>a+(ev(co,x)-y)**2,0)/S.length;
let deg=3;
const st=K.canvas(fig,.66,(s,p)=>{
  const {ctx,W,H}=s,pad=16,X=x=>pad+(x+1)/2*(W-2*pad),Y=y=>H/2-y*(H*.36);
  ctx.fillStyle=p.bg;ctx.fillRect(0,0,W,H);
  const co=fit(deg);
  ctx.save();ctx.beginPath();ctx.rect(0,6,W,H-12);ctx.clip();
  ctx.lineWidth=3;ctx.strokeStyle=p.accent;ctx.beginPath();
  for(let i=0;i<=200;i++){const x=-1+2*i/200,y=ev(co,x);i?ctx.lineTo(X(x),Y(y)):ctx.moveTo(X(x),Y(y));}ctx.stroke();ctx.restore();
  TR.forEach(([x,y])=>K.dot(ctx,X(x),Y(y),5.5,p.c[0],p.bg));
  TE.forEach(([x,y])=>K.dot(ctx,X(x),Y(y),5,p.bg,p.c[1]));
  const a=err(co,TR),b=err(co,TE),fmt=v=>v<1?v.toFixed(3):v.toFixed(1);
  const verdict=deg<=1?'Too simple: it misses the curve, so both errors are high. That is underfitting.':deg>=7?'Too flexible: it chases the noise in the training dots, so training error drops while test error jumps. That is overfitting.':'About right: it follows the trend without chasing the noise.';
  out.innerHTML=`Degree ${deg}. Training error <b>${fmt(a)}</b>, test error <b>${fmt(b)}</b>. ${verdict}`;
});
K.seg(fig,'.seg',v=>{deg=+v;st.redraw();});
})();
