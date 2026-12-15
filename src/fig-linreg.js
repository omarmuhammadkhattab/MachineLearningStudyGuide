(function(){
'use strict';
const fig=document.getElementById('fig-linreg');if(!fig||!window.FigKit) return;
const K=FigKit,out=fig.querySelector('.readout');
// Hours studied and exam score for 12 students.
const D=[[1,48],[2,58],[2.5,52],[3,63],[4,62],[4.5,72],[5,68],[6,78],[6.5,74],[7,86],[8,84],[9,93]];
const n=D.length,mx=D.reduce((a,d)=>a+d[0],0)/n,my=D.reduce((a,d)=>a+d[1],0)/n;
const bw=D.reduce((a,d)=>a+(d[0]-mx)*(d[1]-my),0)/D.reduce((a,d)=>a+(d[0]-mx)**2,0),bb=my-bw*mx;
const mse=(w,b)=>D.reduce((a,d)=>a+(d[1]-(w*d[0]+b))**2,0)/n,best=mse(bw,bb);
let w=1,b=60;
const st=K.canvas(fig,.72,(s,p)=>{
  const {ctx,W,H}=s,pad=34,X=x=>pad+(x/10)*(W-pad*1.5),Y=y=>H-pad-((y-30)/80)*(H-pad*1.5);
  K.frame(ctx,W,H,p,pad);
  K.text(ctx,'hours studied →',W-pad*.5,H-pad-8,p.ink3,'right');K.text(ctx,'score',pad+4,pad*.5+10,p.ink3,'left');
  [0,5,10].forEach(v=>K.text(ctx,String(v),X(v),H-pad+16,p.ink3,'center'));[40,70,100].forEach(v=>K.text(ctx,String(v),pad-6,Y(v)+4,p.ink3,'right'));
  // Errors as vertical sticks
  ctx.lineWidth=2;ctx.strokeStyle=p.c[1];ctx.globalAlpha=.7;
  D.forEach(d=>{ctx.beginPath();ctx.moveTo(X(d[0]),Y(d[1]));ctx.lineTo(X(d[0]),Y(w*d[0]+b));ctx.stroke();});
  ctx.globalAlpha=1;
  ctx.save();ctx.beginPath();ctx.rect(pad,0,W,H-pad);ctx.clip();
  ctx.lineWidth=3;ctx.strokeStyle=p.accent;ctx.beginPath();ctx.moveTo(X(0),Y(b));ctx.lineTo(X(10),Y(w*10+b));ctx.stroke();ctx.restore();
  D.forEach(d=>K.dot(ctx,X(d[0]),Y(d[1]),5.5,p.c[0],p.bg));
  const m=mse(w,b),ratio=m/best;
  out.innerHTML=`Your line: score = <b>${w.toFixed(1)}</b> × hours + <b>${b.toFixed(0)}</b>. MSE = <b>${m.toFixed(1)}</b>. The best line scores ${best.toFixed(1)}`+(ratio<1.05?', so you have found it.':`, so yours is ${ratio.toFixed(1)}× worse.`);
});
const setW=K.slider(fig,'w',v=>{w=v;st.redraw();},v=>(+v).toFixed(1));
const setB=K.slider(fig,'b',v=>{b=v;st.redraw();},v=>(+v).toFixed(0));
fig.querySelector('[data-act="fit"]').addEventListener('click',()=>{setW(bw.toFixed(1));setB(Math.round(bb));w=bw;b=bb;st.redraw();});
})();
