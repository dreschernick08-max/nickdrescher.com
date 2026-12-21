'use strict';
(()=>{
 const root=document.documentElement;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const opening=document.querySelector('.opening');
 const camera=document.querySelector('.camera-cutout');
 const intro=document.querySelector('.name-intro');
 document.querySelectorAll('.camera-cutout,.hero-word').forEach(el=>el.addEventListener('animationend',()=>el.classList.remove('is-entering')));
 let seen=false;
 try{seen=sessionStorage.getItem('nick-cinema-intro')==='1';sessionStorage.setItem('nick-cinema-intro','1');}catch{}
 const type=performance.getEntriesByType('navigation')[0]?.type;
 let introTimer,removeTimer;
 const finish=()=>{
  root.classList.remove('has-intro');intro?.remove();
  if(scrollY<100 && !reduced){camera?.classList.add('is-entering');document.querySelector('.hero-word')?.classList.add('is-entering');}
 };
 if(intro && !reduced && type!=='back_forward' && (!seen||type==='reload') && !location.hash){
  root.classList.add('has-intro');
  introTimer=setTimeout(()=>{intro.classList.add('is-leaving');root.classList.remove('has-intro');root.classList.add('intro-fading');camera?.classList.add('is-entering');document.querySelector('.hero-word')?.classList.add('is-entering');},1920);
  removeTimer=setTimeout(()=>{intro.remove();root.classList.remove('intro-fading');},2600);
 }else finish();
 addEventListener('pageshow',event=>{if(event.persisted){clearTimeout(introTimer);clearTimeout(removeTimer);finish();}});
 if(!reduced)root.classList.add('js-motion');
 const rises=document.querySelectorAll('[data-rise]');
 if(!reduced && 'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}
  }),{threshold:.12});rises.forEach(el=>observer.observe(el));
 }else rises.forEach(el=>el.classList.add('is-visible'));
 const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
 let frame=0;

 function paint(){
  frame=0;
  const header=document.querySelector('.site-header');
  const lightPanels=[...document.querySelectorAll('.about-section,.contact-section')];
  const hero=document.querySelector('.hero-panel'),wall=document.querySelector('.mosaic-panel');
  const heroIsLight=hero && hero.getBoundingClientRect().bottom>70 && (!wall || wall.getBoundingClientRect().top>90);
  const otherLight=lightPanels.some(el=>{const b=el.getBoundingClientRect();return b.top<=70 && b.bottom>70;});
  header?.classList.toggle('is-over-light',!!heroIsLight || otherLight);

  let showHeader=!opening;
  if(opening && !reduced){
   const rect=opening.getBoundingClientRect();
   // The shared curved boundary rolls the hero away into the full-bleed wall.
   const raw=clamp(-rect.top/Math.max(1,rect.height-innerHeight));
   const p=clamp((raw-.06)/.84);
   opening.style.setProperty('--opening-p',p.toFixed(5));

   const wall=opening.querySelector('.mosaic-panel');
   const h=innerHeight,base=(1.08-p*1.15)*h,bend=Math.sin(p*Math.PI)*h*.16;
   const points=[];
   for(let i=0;i<=32;i++){
    const x=i/32,q=x*2-1,y=base-bend*(1-q*q);
    points.push(`${(x*100).toFixed(3)}% ${y.toFixed(2)}px`);
   }
   wall.style.clipPath=`polygon(${points.join(',')},100% 100%,0 100%)`;
   showHeader=p>.84;
   wall.inert=p<.2;
   opening.querySelector('.hero-panel').inert=p>.85;
  }
  if(opening && reduced)showHeader=opening.querySelector('.hero-panel').getBoundingClientRect().bottom<=80;
  if(header){header.classList.toggle('is-revealed',showHeader);header.inert=!showHeader;}
  if(!reduced)document.querySelectorAll('[data-stack] .film-card').forEach((card,i,all)=>{
   const next=all[i+1];if(!next)return;
   const approach=clamp((innerHeight*.75-next.getBoundingClientRect().top)/(innerHeight*.65));
   card.style.transform=`scale(${1-approach*.035})`;
   card.style.filter=`brightness(${1-approach*.15})`;
  });

 }
 const request=()=>{if(!frame)frame=requestAnimationFrame(paint);};
 addEventListener('scroll',request,{passive:true});addEventListener('resize',request);addEventListener('load',request);paint();
 // Refit after the local display font resolves without moving the scroll position.
 document.fonts?.ready.then(request);
 initMosaicLens();
})();

// One continuous barrel lens across all nine photographs, not nine flat zooms.
async function initMosaicLens(){
 const panel=document.querySelector('.mosaic-panel');
 if(!panel || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 panel.dataset.lens='initializing';
 const links=[...panel.querySelectorAll('.mosaic-tile')];
 const images=links.map(link=>link.querySelector('img'));
 const canvas=document.createElement('canvas');canvas.className='mosaic-lens';canvas.setAttribute('aria-hidden','true');
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});
 if(!gl){return initMosaicLens2D(panel,links,images);}
 const vertex=`attribute vec2 position;varying vec2 uv;void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}`;
 const fragment=`precision mediump float;varying vec2 uv;uniform sampler2D photos;uniform float strength;
 void main(){vec2 q=uv*2.-1.;float r2=dot(q,q);float corner=abs(q.x*q.y);
 vec2 source=q*(1.-strength+strength*r2)/(1.+strength*corner);
 gl_FragColor=texture2D(photos,source*.5+.5);}`;
 function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('Lens shader unavailable');return s;}
 try{
  const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return initMosaicLens2D(panel,links,images);gl.useProgram(program);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
  const position=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.uniform1i(gl.getUniformLocation(program,'photos'),0);gl.uniform1f(gl.getUniformLocation(program,'strength'),.48);
  await Promise.all(images.map(img=>img.decode?img.decode().catch(()=>{}):Promise.resolve()));
  if(!images.some(img=>img.naturalWidth))return;
  const source=document.createElement('canvas');const ctx=source.getContext('2d');
  function draw(){
   const box=panel.getBoundingClientRect();if(!box.width || !box.height)return;
   const ratio=Math.min(devicePixelRatio||1,1.5);
   canvas.width=Math.min(2048,Math.round(box.width*ratio));canvas.height=Math.min(1536,Math.round(box.height*ratio));
   source.width=canvas.width;source.height=canvas.height;
   ctx.fillStyle='#111';ctx.fillRect(0,0,source.width,source.height);
   const gap=7*ratio,cw=(source.width-gap*2)/3,ch=(source.height-gap*2)/3;
   images.forEach((img,i)=>{
    if(!img.naturalWidth)return;
    const scale=Math.max(cw/img.naturalWidth,ch/img.naturalHeight),sw=cw/scale,sh=ch/scale;
    ctx.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,(i%3)*(cw+gap),Math.floor(i/3)*(ch+gap),cw,ch);
   });
   gl.viewport(0,0,canvas.width,canvas.height);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
   gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
   gl.drawArrays(gl.TRIANGLES,0,6);
  }
  panel.append(canvas);draw();panel.classList.add('mosaic-ready');panel.dataset.lens='ready';
  let resizeFrame=0;const resize=()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(draw);};
  addEventListener('resize',resize);
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(panel);
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();panel.classList.remove('mosaic-ready');});
  canvas.addEventListener('click',event=>{
   const b=canvas.getBoundingClientRect();const x=(event.clientX-b.left)/b.width*2-1,y=(event.clientY-b.top)/b.height*2-1;
   const s=(.52+.48*(x*x+y*y))/(1+.48*Math.abs(x*y));
   const u=Math.max(0,Math.min(.999,(x*s+1)/2)),v=Math.max(0,Math.min(.999,(y*s+1)/2));
   const link=links[Math.floor(v*3)*3+Math.floor(u*3)];if(!link)return;
   if(event.ctrlKey || event.metaKey || event.shiftKey)window.open(link.href,'_blank','noopener');else location.assign(link.href);
  });
 }catch(error){canvas.remove();panel.classList.remove('mosaic-ready');return initMosaicLens2D(panel,links,images);}
}

// The same radial mapping, rendered once with Canvas 2D when WebGL is unavailable.
async function initMosaicLens2D(panel,links,images){
 try{
  await Promise.all(images.map(img=>img.decode?img.decode().catch(()=>{}):Promise.resolve()));
  const canvas=document.createElement('canvas');canvas.className='mosaic-lens';canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d',{alpha:false});
  const source=document.createElement('canvas');const src=source.getContext('2d',{willReadFrequently:true,alpha:false});
  if(!ctx || !src)return;
  let lastW=0,lastH=0;
  function draw(){
   const box=panel.getBoundingClientRect(),w=Math.min(1400,Math.round(box.width)),h=Math.min(1000,Math.round(box.height));
   if(!w || !h || (w===lastW && h===lastH))return;lastW=w;lastH=h;
   canvas.width=source.width=w;canvas.height=source.height=h;
   src.fillStyle='#111';src.fillRect(0,0,w,h);
   const gap=7,cw=(w-gap*2)/3,ch=(h-gap*2)/3;
   images.forEach((img,i)=>{
    if(!img.naturalWidth)return;
    const scale=Math.max(cw/img.naturalWidth,ch/img.naturalHeight),sw=cw/scale,sh=ch/scale;
    src.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,(i%3)*(cw+gap),Math.floor(i/3)*(ch+gap),cw,ch);
   });
   const input=src.getImageData(0,0,w,h).data,output=ctx.createImageData(w,h),data=output.data;
   for(let y=0;y<h;y++){
    const qy=(y+.5)/h*2-1;
    for(let x=0;x<w;x++){
     const qx=(x+.5)/w*2-1,s=(.52+.48*(qx*qx+qy*qy))/(1+.48*Math.abs(qx*qy));
     const sx=Math.max(0,Math.min(w-1,(qx*s+1)*.5*w-.5)),sy=Math.max(0,Math.min(h-1,(qy*s+1)*.5*h-.5));
     const x0=Math.floor(sx),y0=Math.floor(sy),x1=Math.min(w-1,x0+1),y1=Math.min(h-1,y0+1),fx=sx-x0,fy=sy-y0;
     const a=(y0*w+x0)*4,b=(y0*w+x1)*4,c=(y1*w+x0)*4,d=(y1*w+x1)*4,o=(y*w+x)*4;
     for(let k=0;k<3;k++)data[o+k]=(input[a+k]*(1-fx)+input[b+k]*fx)*(1-fy)+(input[c+k]*(1-fx)+input[d+k]*fx)*fy;
     data[o+3]=255;
    }
   }
   ctx.putImageData(output,0,0);
  }
  panel.append(canvas);draw();panel.classList.add('mosaic-ready');panel.dataset.lens='ready-2d';
  let resizeTimer;const resize=()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(draw,120);};
  addEventListener('resize',resize);if('ResizeObserver' in window)new ResizeObserver(resize).observe(panel);
  canvas.addEventListener('click',event=>{
   const b=canvas.getBoundingClientRect(),x=(event.clientX-b.left)/b.width*2-1,y=(event.clientY-b.top)/b.height*2-1;
   const s=(.52+.48*(x*x+y*y))/(1+.48*Math.abs(x*y));
   const u=Math.max(0,Math.min(.999,(x*s+1)/2)),v=Math.max(0,Math.min(.999,(y*s+1)/2));
   const link=links[Math.floor(v*3)*3+Math.floor(u*3)];if(!link)return;
   if(event.ctrlKey || event.metaKey || event.shiftKey)window.open(link.href,'_blank','noopener');else location.assign(link.href);
  });
 }catch{panel.classList.remove('mosaic-ready');}
}
