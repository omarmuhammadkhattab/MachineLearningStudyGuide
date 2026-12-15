// Small shared helper for the handbook's interactive figures.
window.FigKit=(function(){
'use strict';
function css(el,n){return getComputedStyle(el).getPropertyValue(n).trim();}
function palette(el){return {c:[css(el,'--c0'),css(el,'--c1'),css(el,'--c2'),css(el,'--c3')],ink:css(el,'--ink'),ink2:css(el,'--ink2'),ink3:css(el,'--ink3'),bg:css(el,'--paper'),rule:css(el,'--rule'),accent:css(el,'--accent')};}
// Sets up a crisp canvas that keeps its aspect ratio and redraws on resize or theme change.
function canvas(fig,aspect,draw){
  const cv=fig.querySelector('canvas'),ctx=cv.getContext('2d');
  const st={cv,ctx,W:0,H:0,redraw:()=>{if(st.W)draw(st,palette(fig));}};
  function size(){
    const w=cv.clientWidth;if(!w) return;
    const dpr=Math.min(2,window.devicePixelRatio||1);st.W=w;st.H=Math.round(w*aspect);
    cv.style.height=st.H+'px';cv.width=Math.round(st.W*dpr);cv.height=Math.round(st.H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);st.redraw();
  }
  let raf=0;const later=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(size);};
  if('ResizeObserver' in window) new ResizeObserver(later).observe(cv); else addEventListener('resize',later);
  const mq=matchMedia('(prefers-color-scheme: dark)');mq.addEventListener&&mq.addEventListener('change',st.redraw);
  size();
  return st;
}
// Tap position on the canvas as 0..1 fractions.
function onTap(st,fn){st.cv.addEventListener('click',e=>{const r=st.cv.getBoundingClientRect();fn(Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),Math.min(1,Math.max(0,(e.clientY-r.top)/r.height)));});}
// Segmented buttons: calls fn(value) and keeps aria-pressed in step.
function seg(fig,sel,fn){const bs=[...fig.querySelectorAll(sel+' button')];bs.forEach(b=>b.addEventListener('click',()=>{bs.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));fn(b.dataset.v);}));}
// Range sliders with a live value label.
function slider(fig,name,fn,fmt){const i=fig.querySelector(`input[name="${name}"]`),o=fig.querySelector(`output[for="${name}"]`);const f=fmt||(v=>(+v).toFixed(2));const go=()=>{if(o)o.textContent=f(i.value);fn(+i.value);};i.addEventListener('input',go);go();return v=>{i.value=v;go();};}
function frame(ctx,W,H,p,pad){ctx.fillStyle=p.bg;ctx.fillRect(0,0,W,H);ctx.strokeStyle=p.rule;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pad,pad*.5);ctx.lineTo(pad,H-pad);ctx.lineTo(W-pad*.5,H-pad);ctx.stroke();}
function dot(ctx,x,y,r,fill,stroke){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.lineWidth=2;ctx.strokeStyle=stroke;ctx.stroke();}}
function text(ctx,s,x,y,color,align,size){ctx.fillStyle=color;ctx.textAlign=align||'left';ctx.font=`${size||12}px -apple-system,system-ui,sans-serif`;ctx.fillText(s,x,y);}
return {canvas,onTap,seg,slider,palette,frame,dot,text};
})();
