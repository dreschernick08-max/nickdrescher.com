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
  if (closer) closeWindow(closer.closest('dialog'));
});
function showImage() {
  const src = images[imageIndex].querySelector('img');
  const target = imageDialog.querySelector('img');
  target.src = src.currentSrc || src.src; target.alt = src.alt;
  if (imageDialog.open && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    target.classList.remove('image-change'); void target.offsetWidth; target.classList.add('image-change');
  }
  imageDialog.querySelectorAll('.image-arrow').forEach(b => b.hidden = images.length < 2);
}
function advance(delta) { if (images.length) { imageIndex = (imageIndex + delta + images.length) % images.length; showImage(); } }
imageDialog.querySelector('.prev').addEventListener('click', () => advance(-1));
imageDialog.querySelector('.next').addEventListener('click', () => advance(1));
imageDialog.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') advance(-1); if (e.key === 'ArrowRight') advance(1); });
function closeWindow(dialog) {
  if (!dialog.open || dialog.classList.contains('closing')) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {dialog.close(); return;}
  dialog.querySelectorAll('video').forEach(v=>v.pause());
  dialog.querySelectorAll('iframe').forEach(f=>f.remove());
  dialog.classList.add('closing');
  setTimeout(()=>{dialog.close();dialog.classList.remove('closing');},210);
}
for (const dialog of [project, info, imageDialog]) {
  dialog.addEventListener('cancel',e=>{e.preventDefault();closeWindow(dialog);});
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeWindow(dialog);
  });
}
project.addEventListener('close', () => {
  content.replaceChildren(); // Stops video and disconnects the player.
  if (projectOpener) projectOpener.focus({preventScroll:true});
});
imageDialog.addEventListener('close', () => imageDialog.querySelector('img').removeAttribute('src'));
const initial = document.getElementById(location.hash.slice(1));
if (initial?.matches('[data-project]') && project.showModal) openProject(initial);

// Every project stays visible on desktop and mobile. Desktop hover still previews a panel.
const track = document.querySelector('#track');
if (track) {
 const cards = [...track.querySelectorAll('.cover')];
 const prev = document.querySelector('#prev'), next = document.querySelector('#next');
 const motion = matchMedia('(prefers-reduced-motion: reduce)');
 const mobile = matchMedia('(max-width: 760px)');
 // The halo is behind the entire gallery, so covers can widen without clipping it.
 let glowCard = null;
 const fineHover = matchMedia('(hover: hover) and (pointer: fine)');
 function placeGlow() {
   if (!glowCard || !fineHover.matches || mobile.matches) return;
   const box=glowCard.getBoundingClientRect();
   document.body.style.setProperty('--glow-x', box.left+box.width/2+'px');
   document.body.style.setProperty('--glow-y', box.top+box.height/2+'px');
   document.body.classList.add('has-project-glow');
 }
 function lightProject(card){glowCard=card;placeGlow();}
 function clearGlow(){glowCard=null;document.body.classList.remove('has-project-glow');}
 track.addEventListener('pointerleave',clearGlow);
 track.addEventListener('focusout',e=>{if(!track.contains(e.relatedTarget))clearGlow();});
 track.addEventListener('transitionend',e=>{if(e.propertyName==='flex-grow')placeGlow();});
 window.addEventListener('resize',()=>{if(mobile.matches)clearGlow();else placeGlow();},{passive:true});
 project.addEventListener('close',clearGlow);
 cards.forEach(card=>{
   card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')lightProject(card);});
   card.addEventListener('focus',()=>{if(card.matches(':focus-visible'))lightProject(card);});
   card.addEventListener('click',clearGlow);
 });
 let active = -1, wheelTime = 0;
 function setActive(i, preview=false){
   i=Math.max(0,Math.min(cards.length-1,i));
   const changed=active!==i;
   active=i;
   cards.forEach((card,j)=>{
     card.classList.toggle('active',j===i);
     card.classList.toggle('is-preview',preview&&!mobile.matches&&j===i);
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
 }
 cards.forEach((card,i)=>{
   card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!mobile.matches)setActive(i,true);});
   card.addEventListener('focus',()=>setActive(i,!mobile.matches));
   card.addEventListener('click',()=>setActive(i,false));
 });
 track.addEventListener('pointerleave',()=>{cards.forEach(c=>c.classList.remove('is-preview'));});
 track.addEventListener('focusout',e=>{if(!track.contains(e.relatedTarget))cards.forEach(c=>c.classList.remove('is-preview'));});
 prev.addEventListener('click',()=>setActive(active-1,true));
 next.addEventListener('click',()=>setActive(active+1,true));
 document.addEventListener('keydown',e=>{
   if(document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey)return;
   if(['ArrowLeft','ArrowRight'].includes(e.key)){
     e.preventDefault();setActive(active+(e.key==='ArrowRight'?1:-1),true);
   }
 });
 track.addEventListener('wheel',e=>{
   if(e.ctrlKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return;
   if(!mobile.matches){e.preventDefault();const now=performance.now();if(Math.abs(e.deltaY)>3 && now-wheelTime>270){wheelTime=now;setActive(active+Math.sign(e.deltaY),true);}}
 },{passive:false});
 track.addEventListener('dragstart',e=>e.preventDefault());
 mobile.addEventListener('change',()=>setActive(active,false));
 const hash=cards.findIndex(c=>c.id===location.hash.slice(1));
 setActive(hash<0?0:hash,false);
}

