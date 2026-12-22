'use strict';
document.querySelectorAll('.glass-control,.hero-socials .social-icon').forEach(el=>{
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
// Historic project links from the former homepage keep opening their project.
if(document.body.classList.contains('noir-home') && /^#project-(?:[1-6]|spider-man)$/.test(location.hash)){
 const target=new URL('./projects/index.html',location.href);
 target.hash=location.hash;location.replace(target.href);
}
