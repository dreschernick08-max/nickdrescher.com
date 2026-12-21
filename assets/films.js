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
  document.getElementById('modal-title').textContent = card.querySelector('.cover-caption span').textContent;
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
