(() => {
 const figures = document.querySelectorAll('article figure.research-figure, article figure.evidence, article figure.comm-figure');
 if (!figures.length || typeof HTMLDialogElement === 'undefined') return;
 const modal = document.createElement('dialog');
 modal.className = 'figure-reader';
 modal.setAttribute('aria-label','Expanded figure');
 modal.innerHTML = `<div class="reader-bar"><button type="button" aria-label="Zoom out">−</button><button type="button" aria-label="Fit figure">Fit</button><button type="button" aria-label="Zoom in">+</button><a target="_blank" rel="noopener">Original ↗</a><button type="button" autofocus>Close ×</button></div><div class="reader-scroll" tabindex="0"><div class="reader-content"></div></div><div class="reader-note"></div>`;
 document.body.append(modal);
 const [minus,fit,plus,close] = modal.querySelectorAll('button');
 const original = modal.querySelector('a');
 const scroll = modal.querySelector('.reader-scroll');
 const content = modal.querySelector('.reader-content');
 const note = modal.querySelector('.reader-note');
 let scale = 1, opener, image;
 function zoom(next) {
   const center=(scroll.scrollLeft+scroll.clientWidth/2)/Math.max(1,scroll.scrollWidth);
   const mid=(scroll.scrollTop+scroll.clientHeight/2)/Math.max(1,scroll.scrollHeight);
   scale=Math.min(4,Math.max(1,next));
   content.style.width=(100*scale)+'%';
   if(image)image.style.maxHeight=scale===1?scroll.clientHeight+'px':'none';
   scroll.scrollLeft=center*scroll.scrollWidth-scroll.clientWidth/2;
   scroll.scrollTop=scale===1?0:mid*scroll.scrollHeight-scroll.clientHeight/2;
   minus.disabled=scale===1;plus.disabled=scale===4;
 }
 minus.onclick=()=>zoom(scale-.5);plus.onclick=()=>zoom(scale+.5);fit.onclick=()=>zoom(1);
 close.onclick=()=>modal.close();
 modal.addEventListener('close',()=>{
   document.documentElement.classList.remove('reader-open');
   content.replaceChildren();opener?.focus({preventScroll:true});
 });
 window.addEventListener('resize',()=>{if(modal.open)zoom(scale)});
 figures.forEach((figure,i)=>{
   const img=figure.querySelector('img');
   const caption=figure.querySelector('figcaption');
   const link=img?.closest('a');
   const trigger=document.createElement('button');
   trigger.type='button';trigger.className='reader-launch';
   trigger.textContent='Expand figure ⤢';
   trigger.setAttribute('aria-haspopup','dialog');
   trigger.setAttribute('aria-label','Expand figure '+(i+1)+(img?.alt?' · '+img.alt:''));
   figure.append(trigger);
   function open(event){
     if(event.ctrlKey||event.metaKey||event.shiftKey)return;
     event.preventDefault();
     opener=event.currentTarget===link?link:trigger;
     note.textContent=caption?.innerText.trim()||'';
     note.hidden=!note.textContent;
     original.hidden=!img;
     image=null;
     if(img){
       original.href=link?.href||img.currentSrc||img.src;
       image=new Image();image.alt=img.alt;image.src=original.href;
       content.replaceChildren(image);
     } else {
       const copy=figure.cloneNode(true);
       if(figure.id==='sleep-forest')copy.classList.add('rf-expanded');
       copy.removeAttribute('aria-labelledby');
       copy.querySelectorAll('figcaption,.reader-launch').forEach(el=>el.remove());
       copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
       copy.removeAttribute('id');content.replaceChildren(copy);
     }
     document.documentElement.classList.add('reader-open');
     modal.showModal();zoom(1);scroll.scrollTo(0,0);note.scrollTop=0;
   }
   trigger.addEventListener('click',open);
   if(img){img.style.cursor='zoom-in';(link||img).addEventListener('click',open)}
 });
})();
