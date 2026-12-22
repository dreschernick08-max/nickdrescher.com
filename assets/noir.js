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
// A single sliding thumb follows a drag continuously and commits to the nearest tab.
const glassNav=document.querySelector('.glass-nav');
if(glassNav){
 const tabs=[...glassNav.querySelectorAll('a.glass-control')];
 let selected=tabs.find(a=>a.classList.contains('current'))||null,drag=null,suppressUntil=0,navTimer=0;
 const set=(name,value)=>glassNav.style.setProperty('--pill-'+name,value);
 const box=tab=>({x:tab.offsetLeft,y:tab.offsetTop,w:tab.offsetWidth,h:tab.offsetHeight});
 function reveal(tab){
  if(!tab){set('visible',0);return;}
  const b=box(tab);set('x',b.x+'px');set('y',b.y+'px');set('w',b.w+'px');set('h',b.h+'px');set('visible',1);
 }
 function nearest(x){return tabs.reduce((best,t)=>Math.abs(box(t).x+box(t).w/2-x)<Math.abs(box(best).x+box(best).w/2-x)?t:best,tabs[0]);}
 reveal(selected);glassNav.classList.add('glass-ready');
 new ResizeObserver(()=>{if(!drag)reveal(selected);}).observe(glassNav);
 glassNav.addEventListener('pointermove',e=>{
  const hovered=e.target.closest('a.glass-control');
  if(hovered){const r=hovered.getBoundingClientRect();hovered.style.setProperty('--shine-x',((e.clientX-r.left)/r.width*100)+'%');hovered.style.setProperty('--shine-y',((e.clientY-r.top)/r.height*100)+'%');}
  if(!drag||drag.id!==e.pointerId)return;
  if(!drag.moved && Math.abs(e.clientX-drag.origin)<6)return;
  if(!drag.moved){drag.moved=true;glassNav.classList.add('dragging-nav');try{glassNav.setPointerCapture(e.pointerId)}catch{}}
  const x=e.clientX-glassNav.getBoundingClientRect().left;const t=nearest(x);const b=box(t);
  const min=box(tabs[0]).x,max=box(tabs[tabs.length-1]).x+box(tabs[tabs.length-1]).w-b.w;
  set('x',Math.max(min,Math.min(max,x-b.w/2))+'px');set('y',b.y+'px');set('w',b.w+'px');set('h',b.h+'px');set('visible',1);
  drag.target=t;
 });
 glassNav.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const tab=e.target.closest('a.glass-control');if(!tab)return;
  drag={id:e.pointerId,origin:e.clientX,target:tab,moved:false};reveal(tab);
 });
 function finish(e,cancel=false){
  if(!drag||drag.id!==e.pointerId)return;
  const d=drag;drag=null;glassNav.classList.remove('dragging-nav');
  if(cancel){reveal(selected);return;}
  if(!d.moved){reveal(selected);return;}
  suppressUntil=performance.now()+500;
  const changed=d.target!==selected;reveal(d.target);selected=d.target;
  if(changed){
   clearTimeout(navTimer);navTimer=setTimeout(()=>location.assign(d.target.href),matchMedia('(prefers-reduced-motion: reduce)').matches?0:160);
  }
 }
 glassNav.addEventListener('pointerup',e=>finish(e));
 glassNav.addEventListener('pointercancel',e=>finish(e,true));
 glassNav.addEventListener('lostpointercapture',e=>finish(e,true));
 glassNav.addEventListener('pointerleave',()=>{if(drag&&!drag.moved){drag=null;reveal(selected)}});
 glassNav.addEventListener('click',e=>{
  if(performance.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation();return;}
  const tab=e.target.closest('a.glass-control');if(tab&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){reveal(tab);selected=tab;}
 },true);
}
// Historic project links from the former homepage keep opening their project.
if(document.body.classList.contains('noir-home') && /^#project-(?:[1-6]|spider-man)$/.test(location.hash)){
 const target=new URL('./projects/index.html',location.href);
 target.hash=location.hash;location.replace(target.href);
}
