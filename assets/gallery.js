'use strict';
const project = document.getElementById('project-dialog');
const info = document.getElementById('info-dialog');
const imageDialog = document.getElementById('image-dialog');
const content = document.getElementById('project-content');
let projectOpener = null;
let images = [], imageIndex = 0;
function openProject(card) {
  const template = document.getElementById('film-' + card.dataset.project);
  if (!template || !project.showModal) return;
  projectOpener = card;
  document.getElementById('modal-title').textContent = card.dataset.title;
  content.replaceChildren(template.content.cloneNode(true));
  project.showModal();
  project.scrollTop = 0;
}
document.addEventListener('click', event => {
  const cover = event.target.closest('[data-project]');
  if (cover && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && project.showModal) {
    event.preventDefault(); openProject(cover); return;
  }
  const link = event.target.closest('[data-info]');
  if (link && info.showModal && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) { event.preventDefault(); info.showModal(); return; }
  const play = event.target.closest('[data-play]');
  if (play) {
    const player = play.closest('[data-video]');
    if (!/^[\w-]{11}$/.test(player.dataset.video)) return;
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' + player.dataset.video + '?autoplay=1&rel=0';
    frame.title = document.getElementById('modal-title').textContent;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    player.replaceChildren(frame); frame.focus();
    return;
  }
  const img = event.target.closest('[data-image]');
  if (img && imageDialog.showModal) {
    images = [...img.parentElement.querySelectorAll('[data-image]')];
    imageIndex = images.indexOf(img); showImage(); imageDialog.showModal(); return;
  }
  const closer = event.target.closest('[data-close]');
  if (closer) closer.closest('dialog').close();
});
function showImage() {
  const src = images[imageIndex].querySelector('img');
  const target = imageDialog.querySelector('img');
  target.src = src.currentSrc || src.src; target.alt = src.alt;
  imageDialog.querySelectorAll('.image-arrow').forEach(b => b.hidden = images.length < 2);
}
function advance(delta) { if (images.length) { imageIndex = (imageIndex + delta + images.length) % images.length; showImage(); } }
imageDialog.querySelector('.prev').addEventListener('click', () => advance(-1));
imageDialog.querySelector('.next').addEventListener('click', () => advance(1));
imageDialog.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') advance(-1); if (e.key === 'ArrowRight') advance(1); });
for (const dialog of [project, info, imageDialog]) {
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
}
project.addEventListener('close', () => {
  content.replaceChildren(); // Stops video and disconnects the player.
  if (projectOpener) projectOpener.focus({preventScroll:true});
});
imageDialog.addEventListener('close', () => imageDialog.querySelector('img').removeAttribute('src'));
const initial = document.getElementById(location.hash.slice(1));
if (initial?.matches('[data-project]') && project.showModal) openProject(initial);

// A compact gallery: every project is visible on desktop. Hover or keyboard
// selection gently widens a single panel, without scaling or moving the image vertically.
const track = document.querySelector('#track');
if (track) {
 const cards = [...track.querySelectorAll('.cover')];
 const prev = document.querySelector('#prev'), next = document.querySelector('#next');
 const motion = matchMedia('(prefers-reduced-motion: reduce)');
 const mobile = matchMedia('(max-width: 760px)');
 let active = -1, raf = 0, drag = null, suppress = false, autoScroll = 0, wheelTime = 0;
 function setActive(i, preview=false, scroll=false){
   i=Math.max(0,Math.min(cards.length-1,i));
   const changed=active!==i;
   active=i;
   cards.forEach((card,j)=>{
     card.classList.toggle('active',j===i);
     card.classList.toggle('is-preview',preview&&j===i);
   });
   const card=cards[i];
   document.querySelector('#work-title').textContent=card.dataset.title;
   document.querySelector('#work-details').textContent=card.dataset.category+' / '+card.dataset.year;
   document.querySelector('#position').textContent=String(i+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');
   prev.disabled=i===0;next.disabled=i===cards.length-1;
   if(changed&&!motion.matches){
      const meta=document.querySelector('.current-work');
      meta.classList.remove('changed');void meta.offsetWidth;meta.classList.add('changed');
   }
   if(scroll&&mobile.matches){
     autoScroll=performance.now()+650;
     const r=track.getBoundingClientRect(),b=card.getBoundingClientRect();
     track.scrollBy({left:b.left+b.width/2-r.left-r.width/2,behavior:motion.matches?'instant':'smooth'});
   }
 }
 function nearest(){
   const center=track.getBoundingClientRect().left+track.clientWidth/2;
   let ix=0,dist=Infinity;
   cards.forEach((card,i)=>{const b=card.getBoundingClientRect(),d=Math.abs(b.left+b.width/2-center);if(d<dist){dist=d;ix=i;}});
   return ix;
 }
 cards.forEach((card,i)=>{
   card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!drag&&!mobile.matches)setActive(i,true);});
   card.addEventListener('focus',()=>setActive(i,!mobile.matches,true));
   card.addEventListener('click',()=>setActive(i,false));
 });
 track.addEventListener('pointerleave',()=>{if(!drag)cards.forEach(c=>c.classList.remove('is-preview'));});
 track.addEventListener('focusout',e=>{if(!track.contains(e.relatedTarget))cards.forEach(c=>c.classList.remove('is-preview'));});
 prev.addEventListener('click',()=>setActive(active-1,true,true));
 next.addEventListener('click',()=>setActive(active+1,true,true));
 document.addEventListener('keydown',e=>{
   if(document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey)return;
   if(['ArrowLeft','ArrowRight'].includes(e.key)){
     e.preventDefault();setActive(active+(e.key==='ArrowRight'?1:-1),true,true);
   }
 });
 track.addEventListener('wheel',e=>{
   if(e.ctrlKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return;
   if(!mobile.matches){e.preventDefault();const now=performance.now();if(Math.abs(e.deltaY)>3 && now-wheelTime>270){wheelTime=now;setActive(active+Math.sign(e.deltaY),true);}}
   else{e.preventDefault();track.scrollLeft+=e.deltaY;}
 },{passive:false});
 track.addEventListener('scroll',()=>{
   if(!mobile.matches||performance.now()<autoScroll)return;
   if(!raf)raf=requestAnimationFrame(()=>{raf=0;setActive(nearest(),false);});
 },{passive:true});
 track.addEventListener('pointerdown',e=>{
   if(!mobile.matches||e.pointerType!=='mouse'||e.button!==0)return;
   drag={id:e.pointerId,x:e.clientX,left:track.scrollLeft,moved:false};suppress=false;
 });
 track.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x;
   if(!drag.moved&&Math.abs(dx)>7){drag.moved=true;track.setPointerCapture(e.pointerId);}
   if(drag.moved){track.scrollLeft=drag.left-dx;e.preventDefault();}
 });
 function endDrag(e){if(!drag||drag.id!==e.pointerId)return;if(drag.moved){suppress=true;setActive(nearest(),false,true);setTimeout(()=>suppress=false,250);}drag=null;}
 track.addEventListener('pointerup',endDrag);track.addEventListener('pointercancel',endDrag);
 track.addEventListener('dragstart',e=>e.preventDefault());
 track.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopPropagation();suppress=false;}},{capture:true});
 const hash=cards.findIndex(c=>c.id===location.hash.slice(1));
 setActive(hash<0?0:hash,false,hash>=0);
}
