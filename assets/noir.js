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
  if(Math.hypot(dx,dy)>6){dragged=true;el.classList.add('dragging');try{el.setPointerCapture(e.pointerId)}catch{}}
  if(dragged){el.style.setProperty('--drag-x',Math.max(-15,Math.min(15,dx*.24))+'px');el.style.setProperty('--drag-y',Math.max(-12,Math.min(12,dy*.24))+'px');}
 });
 el.addEventListener('pointerdown',e=>{if(e.button!==0)return;dragged=false;start={x:e.clientX,y:e.clientY};});
 el.addEventListener('pointerup',reset);
 el.addEventListener('pointercancel',reset);
 el.addEventListener('lostpointercapture',reset);
 el.addEventListener('pointerleave',()=>{if(!dragged)reset()});
 el.addEventListener('click',e=>{if(dragged){e.preventDefault();e.stopImmediatePropagation();dragged=false;}},true);
});
// Keep the indicator aligned at rest. Only deliberate clicks/drags animate it.
const glassNav=document.querySelector('.glass-nav');
if(glassNav){
 const tabs=[...glassNav.querySelectorAll('a.glass-control')];
 const current=tabs.find(a=>a.classList.contains('current'))||null;
 let selected=current,drag=null,suppressUntil=0,navTimer=0,navigating=false;
 const set=(name,value)=>glassNav.style.setProperty('--pill-'+name,value);
 const box=tab=>({x:tab.offsetLeft,y:tab.offsetTop,w:tab.offsetWidth,h:tab.offsetHeight});
 function reveal(tab){
  if(!tab){set('visible',0);return;}
  const b=box(tab);set('x',b.x+'px');set('y',b.y+'px');set('w',b.w+'px');set('h',b.h+'px');set('visible',1);
 }
 function snap(tab){
  glassNav.classList.remove('animate-nav','dragging-nav');
  reveal(tab);
 }
 function nearest(x){return tabs.reduce((best,t)=>Math.abs(box(t).x+box(t).w/2-x)<Math.abs(box(best).x+box(best).w/2-x)?t:best,tabs[0]);}
 function commit(tab){
  if(navigating)return;
  glassNav.classList.add('animate-nav');
  reveal(tab);
  if(tab===current)return;
  selected=tab;navigating=true;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  navTimer=setTimeout(()=>location.assign(tab.href),reduced?0:180);
 }
 snap(current);glassNav.classList.add('glass-ready');
 new ResizeObserver(()=>{if(!drag&&!navigating)snap(selected);}).observe(glassNav);
 window.addEventListener('pageshow',()=>{
  clearTimeout(navTimer);drag=null;navigating=false;suppressUntil=0;selected=current;snap(current);
 });
 glassNav.addEventListener('pointermove',e=>{
  const hovered=e.target.closest('a.glass-control');
  if(hovered){const r=hovered.getBoundingClientRect();hovered.style.setProperty('--shine-x',((e.clientX-r.left)/r.width*100)+'%');hovered.style.setProperty('--shine-y',((e.clientY-r.top)/r.height*100)+'%');}
  if(!drag||drag.id!==e.pointerId||navigating)return;
  const dx=e.clientX-drag.origin,dy=e.clientY-drag.originY;
  if(!drag.moved && (Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)))return;
  if(!drag.moved){drag.moved=true;glassNav.classList.remove('animate-nav');glassNav.classList.add('dragging-nav');try{glassNav.setPointerCapture(e.pointerId)}catch{}}
  const x=e.clientX-glassNav.getBoundingClientRect().left-glassNav.clientLeft;const t=nearest(x);const b=box(t);
  const min=box(tabs[0]).x,max=box(tabs[tabs.length-1]).x+box(tabs[tabs.length-1]).w-b.w;
  set('x',Math.max(min,Math.min(max,x-b.w/2))+'px');set('y',b.y+'px');set('w',b.w+'px');set('h',b.h+'px');set('visible',1);
  drag.target=t;
 });
 glassNav.addEventListener('pointerdown',e=>{
  if(navigating||!e.isPrimary||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const tab=e.target.closest('a.glass-control');if(!tab)return;
  drag={id:e.pointerId,origin:e.clientX,originY:e.clientY,target:tab,moved:false};
 });
 function finish(e,cancel=false){
  if(!drag||drag.id!==e.pointerId)return;
  const d=drag;drag=null;glassNav.classList.remove('dragging-nav');
  if(!d.moved)return; // A tap is handled once, by click. Never bounce back on pointerup.
  suppressUntil=performance.now()+400;
  if(cancel){glassNav.classList.add('animate-nav');reveal(selected);return;}
  commit(d.target);
 }
 glassNav.addEventListener('pointerup',e=>finish(e));
 glassNav.addEventListener('pointercancel',e=>finish(e,true));
 glassNav.addEventListener('lostpointercapture',e=>finish(e,true));
 glassNav.addEventListener('pointerleave',()=>{if(drag&&!drag.moved)drag=null;});
 glassNav.addEventListener('click',e=>{
  const tab=e.target.closest('a.glass-control');
  if(!tab||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
  e.preventDefault();
  if(performance.now()<suppressUntil||navigating)return;
  commit(tab);
 },true);
}
// Historic project links from the former homepage keep opening their project.
if(document.body.classList.contains('noir-home') && /^#project-(?:[1-6]|spider-man)$/.test(location.hash)){
 const target=new URL('./projects/index.html',location.href);
 target.hash=location.hash;location.replace(target.href);
}
