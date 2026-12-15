(function(){
'use strict';
const fig=document.getElementById('fig-logistic');if(!fig||!window.FigKit) return;
const K=FigKit,out=fig.querySelector('.readout');
// Hours studied and whether the student passed (1) or not (0).
const D=[[.5,0],[1,0],[1.5,0],[2,0],[2.5,1],[3,0],[3.5,0],[4,1],[4.5,0],[5,1],[5.5,1],[6,1],[6.5,0],[7,1],[8,1],[9,1]];
let w=1.2,b=-5,t=.5;
const sig=z=>1/(1+Math.exp(-z));
const st=K.canvas(fig,.66,(s,p)=>{
  const {ctx,W,H}=s,pad=34,X=x=>pad+(x/10)*(W-pad*1.5),Y=y=>H-pad-y*(H-pad*1.8);
  K.frame(ctx,W,H,p,pad);
  K.text(ctx,'hours studied →',W-pad*.5,H-pad-8,p.ink3,'right');
  [0,.5,1].forEach(v=>K.text(ctx,v===.5?'0.5':String(v),pad-6,Y(v)+4,p.ink3,'right'));
  // Threshold line
  ctx.setLineDash([5,5]);ctx.strokeStyle=p.ink3;ctx.lineWidth=1.25;ctx.beginPath();ctx.moveTo(pad,Y(t));ctx.lineTo(W-pad*.5,Y(t));ctx.stroke();ctx.setLineDash([]);
  K.text(ctx,'threshold',W-pad*.5,Y(t)-6,p.ink3,'right');
  // Boundary where the curve crosses the threshold
  const xb=w!==0?(Math.log(t/(1-t))-b)/w:NaN;
  if(xb>0&&xb<10){ctx.strokeStyle=p.accent;ctx.globalAlpha=.35;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(X(xb),Y(0)+6);ctx.lineTo(X(xb),Y(1)-6);ctx.stroke();ctx.globalAlpha=1;}
  // Sigmoid
  ctx.lineWidth=3;ctx.strokeStyle=p.accent;ctx.beginPath();
  for(let i=0;i<=120;i++){const x=i/12,y=sig(w*x+b);i?ctx.lineTo(X(x),Y(y)):ctx.moveTo(X(x),Y(y));}ctx.stroke();
  let right=0;
  D.forEach(d=>{const pred=sig(w*d[0]+b)>=t?1:0,ok=pred===d[1];if(ok)right++;
    K.dot(ctx,X(d[0]),Y(d[1]),6,ok?p.c[d[1]]:p.bg,ok?p.bg:p.c[d[1]]);});
  out.innerHTML=`Points left of the line are predicted to fail, right of it to pass. <b>${right} of ${D.length}</b> are predicted correctly. Hollow dots are mistakes.`+(isFinite(xb)&&xb>0&&xb<10?` The boundary sits at <b>${xb.toFixed(1)} hours</b>.`:'');
});
K.slider(fig,'w',v=>{w=v;st.redraw();},v=>(+v).toFixed(1));
K.slider(fig,'b',v=>{b=v;st.redraw();},v=>(+v).toFixed(1));
K.slider(fig,'t',v=>{t=v;st.redraw();},v=>(+v).toFixed(2));
})();
