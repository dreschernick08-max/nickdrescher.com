'use strict';
document.querySelectorAll('.glass-control:not(.glass-nav .glass-control)').forEach(el=>{
 let start=null,dragged=false;
 function reset(){start=null;el.classList.remove('dragging');el.style.removeProperty('--drag-x');el.style.removeProperty('--drag-y');}
 el.addEventListener('pointermove',e=>{
  const r=el.getBoundingClientRect();
  el.style.setProperty('--shine-x',((e.clientX-r.left)/r.width*100)+'%');
  el.style.setProperty('--shine-y',((e.clientY-r.top)/r.height*100)+'%');
  if(!start)return;
  const dx=e.clientX-start.x,dy=e.clientY-start.y;
  if(!dragged&&Math.hypot(dx,dy)>6){dragged=true;el.classList.add('dragging');try{el.setPointerCapture(e.pointerId)}catch{}}
  if(dragged){el.style.setProperty('--drag-x',Math.max(-15,Math.min(15,dx*.24))+'px');el.style.setProperty('--drag-y',Math.max(-12,Math.min(12,dy*.24))+'px');}
 });
 el.addEventListener('pointerdown',e=>{if(e.button!==0)return;dragged=false;start={x:e.clientX,y:e.clientY};});
 el.addEventListener('pointerup',reset);
 el.addEventListener('pointercancel',reset);
 el.addEventListener('lostpointercapture',reset);
 el.addEventListener('pointerleave',()=>{if(!dragged)reset()});
 el.addEventListener('click',e=>{if(dragged){e.preventDefault();e.stopImmediatePropagation();dragged=false;}},true);
});
// Navigation has exactly one glass surface: the independent moving thumb.
const glassNav=document.querySelector('.glass-nav');
if(glassNav){
 const tabs=[...glassNav.querySelectorAll('a.glass-control')];
 const current=tabs.find(a=>a.classList.contains('current'))||null;
 let preview=null,drag=null,navigating=false,navTimer=0,suppressUntil=0;
 const set=(name,value)=>glassNav.style.setProperty('--pill-'+name,value);
 const box=tab=>({x:tab.offsetLeft,y:tab.offsetTop,w:tab.offsetWidth,h:tab.offsetHeight});
 const center=b=>b.x+b.w/2;
 function label(tab){
  if(preview===tab)return;
  preview?.classList.remove('nav-preview');
  preview=tab;
  preview?.classList.add('nav-preview');
 }
 function place(b){
  set('x',b.x+'px');set('y',b.y+'px');set('w',b.w+'px');set('h',b.h+'px');set('visible',1);
 }
 function reveal(tab){
  label(tab);
  if(tab)place(box(tab));else set('visible',0);
 }
 function snap(){
  glassNav.classList.remove('animate-nav','dragging-nav');
  reveal(current);
 }
 function nearest(x,boxes){
  return boxes.reduce((best,b,i)=>Math.abs(center(b)-x)<Math.abs(center(boxes[best])-x)?i:best,0);
 }
 // Interpolate widths continuously; no jumping when the pointer crosses a tab.
 function follow(x){
  const boxes=tabs.map(box),first=boxes[0],last=boxes[boxes.length-1];
  x=Math.max(center(first),Math.min(center(last),x));
  let i=0;
  while(i<boxes.length-2&&x>center(boxes[i+1]))i++;
  const a=boxes[i],b=boxes[i+1],f=(x-center(a))/(center(b)-center(a)||1);
  const w=a.w+(b.w-a.w)*f;
  place({x:x-w/2,y:a.y+(b.y-a.y)*f,w,h:a.h+(b.h-a.h)*f});
  drag.target=tabs[nearest(x,boxes)];label(drag.target);
 }
 function commit(tab){
  if(!tab||navigating)return;
  glassNav.classList.remove('dragging-nav');
  glassNav.classList.add('animate-nav');
  reveal(tab);
  if(tab===current)return;
  navigating=true;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  navTimer=setTimeout(()=>location.assign(tab.href),reduced?0:180);
 }
 snap();glassNav.classList.add('glass-ready');
 new ResizeObserver(()=>{if(!drag&&!navigating)snap();}).observe(glassNav);
 window.addEventListener('pageshow',e=>{
  if(!e.persisted)return;
  clearTimeout(navTimer);drag=null;navigating=false;suppressUntil=0;snap();
 });
 glassNav.addEventListener('dragstart',e=>e.preventDefault());
 glassNav.addEventListener('pointerdown',e=>{
  if(navigating||!e.isPrimary||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const tab=e.target.closest('a.glass-control');if(!tab)return;
  suppressUntil=0;
  const navLeft=glassNav.getBoundingClientRect().left+glassNav.clientLeft;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,target:tab,offset:e.clientX-navLeft-center(box(tab))};
 });
 glassNav.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId||navigating)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved&&(Math.abs(dx)<7||Math.abs(dx)<Math.abs(dy)))return;
  if(!drag.moved){
   drag.moved=true;
   glassNav.classList.remove('animate-nav');glassNav.classList.add('dragging-nav');
   try{glassNav.setPointerCapture(e.pointerId)}catch{}
  }
  if(e.cancelable)e.preventDefault();
  const navLeft=glassNav.getBoundingClientRect().left+glassNav.clientLeft;
  follow(e.clientX-navLeft-drag.offset);
 });
 function finish(e,cancel=false){
  if(!drag||drag.id!==e.pointerId)return;
  const d=drag;drag=null;
  if(!d.moved)return;
  suppressUntil=performance.now()+500;
  if(cancel){
   glassNav.classList.remove('dragging-nav');glassNav.classList.add('animate-nav');reveal(current);
  }else commit(d.target);
 }
 glassNav.addEventListener('pointerup',e=>finish(e));
 glassNav.addEventListener('pointercancel',e=>finish(e,true));
 glassNav.addEventListener('lostpointercapture',e=>finish(e,true));
 glassNav.addEventListener('pointerleave',()=>{if(drag&&!drag.moved)drag=null;});
 glassNav.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
  const tab=e.target.closest('a.glass-control');
  if(performance.now()<suppressUntil||navigating){e.preventDefault();e.stopImmediatePropagation();return;}
  if(!tab)return;
  e.preventDefault();commit(tab);
 },true);
}
// Historic project links from the former homepage keep opening their project.
if(document.body.classList.contains('noir-home') && /^#project-(?:[1-6]|spider-man)$/.test(location.hash)){
 const target=new URL('./projects/index.html',location.href);
 target.hash=location.hash;location.replace(target.href);
}
