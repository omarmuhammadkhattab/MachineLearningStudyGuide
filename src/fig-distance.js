(function(){
'use strict';
const fig=document.getElementById('fig-distance');if(!fig||!window.FigKit) return;
const K=FigKit,out=fig.querySelector('.readout'),GX=9,GY=6,PAD=22;
let A=[2,5],B=[7,2],moving='B';
const geo=s=>{const u=Math.min((s.W-2*PAD)/GX,(s.H-2*PAD)/GY),ox=(s.W-u*GX)/2,oy=(s.H+u*GY)/2;return {u,X:x=>ox+x*u,Y:y=>oy-y*u,ix:px=>Math.round((px-ox)/u),iy:py=>Math.round((oy-py)/u)};};
const st=K.canvas(fig,.72,(s,p)=>{
  const {ctx,W,H}=s,g=geo(s);
  ctx.fillStyle=p.bg;ctx.fillRect(0,0,W,H);
  ctx.strokeStyle=p.rule;ctx.lineWidth=1;
  for(let i=0;i<=GX;i++){ctx.beginPath();ctx.moveTo(g.X(i),g.Y(0));ctx.lineTo(g.X(i),g.Y(GY));ctx.stroke();}
  for(let j=0;j<=GY;j++){ctx.beginPath();ctx.moveTo(g.X(0),g.Y(j));ctx.lineTo(g.X(GX),g.Y(j));ctx.stroke();}
  // Arrows from the corner, used by cosine similarity.
  ctx.globalAlpha=.45;ctx.lineWidth=1.5;ctx.strokeStyle=p.ink3;
  [A,B].forEach(P=>{ctx.beginPath();ctx.moveTo(g.X(0),g.Y(0));ctx.lineTo(g.X(P[0]),g.Y(P[1]));ctx.stroke();});ctx.globalAlpha=1;
  // Manhattan: along the grid.
  ctx.lineWidth=3;ctx.strokeStyle=p.c[1];ctx.setLineDash([7,5]);
  ctx.beginPath();ctx.moveTo(g.X(A[0]),g.Y(A[1]));ctx.lineTo(g.X(B[0]),g.Y(A[1]));ctx.lineTo(g.X(B[0]),g.Y(B[1]));ctx.stroke();ctx.setLineDash([]);
  // Euclidean: straight line.
  ctx.strokeStyle=p.c[0];ctx.beginPath();ctx.moveTo(g.X(A[0]),g.Y(A[1]));ctx.lineTo(g.X(B[0]),g.Y(B[1]));ctx.stroke();
  [[A,'A'],[B,'B']].forEach(([P,l])=>{K.dot(ctx,g.X(P[0]),g.Y(P[1]),10,moving===l?p.accent:p.ink,p.bg);K.text(ctx,l,g.X(P[0]),g.Y(P[1])+4,p.bg,'center',11);});
  const dx=B[0]-A[0],dy=B[1]-A[1],eu=Math.hypot(dx,dy),man=Math.abs(dx)+Math.abs(dy);
  const na=Math.hypot(A[0],A[1]),nb=Math.hypot(B[0],B[1]),cos=na&&nb?(A[0]*B[0]+A[1]*B[1])/(na*nb):0;
  out.innerHTML=`A = (${A}) and B = (${B}).<br><span class="key k0"></span>Euclidean, the straight line: <b>${eu.toFixed(2)}</b><br><span class="key k1"></span>Manhattan, along the grid: <b>${man}</b><br>Cosine similarity of the grey arrows: <b>${cos.toFixed(2)}</b> (1 means same direction)`;
});
K.onTap(st,(fx,fy)=>{const g=geo(st);const P=[Math.max(0,Math.min(GX,g.ix(fx*st.W))),Math.max(0,Math.min(GY,g.iy(fy*st.H)))];if(moving==='A')A=P;else B=P;st.redraw();});
K.seg(fig,'.seg',v=>{moving=v;st.redraw();});
})();
