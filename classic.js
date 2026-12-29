// All skill text and project links are in the homepage markup.
(() => {
 const section = document.querySelector('#skills');
 if (!section) return;
 const buttons = Array.from(section.querySelectorAll('.skill-logo'));
 const panel = section.querySelector('#skill-panel');
 const details = buttons.map(button => section.querySelector('#skill-'+button.dataset.skill));
 const pop = section.querySelector('#skill-pop');
 const [heading,body,links] = pop.children;
 document.body.append(pop);
 function render(i){
  details.forEach((item,j)=>item.hidden=i!==j);
  buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(j===i)));
 }
 let timer,active=null;
 const cancel=()=>clearTimeout(timer);
 function hide(){cancel();pop.hidden=true;active=null;}
 function leave(){cancel();timer=setTimeout(hide,150);}
 function position(){
  if(!active)return;
  const r=active.getBoundingClientRect();
  const width=document.documentElement.clientWidth;
  const top=innerHeight>480 ? 76 : 8;
  if(r.bottom<=top||r.top>=innerHeight){hide();return;}
  const gap=9, edge=12;
  pop.style.maxHeight=Math.max(80,innerHeight-top-edge)+'px';
  const w=pop.offsetWidth;
  let x=r.right+gap;
  if(x+w>width-edge)x=r.left-w-gap;
  let y=r.top+(r.height-pop.offsetHeight)/2;
  if(x<edge){
   // In narrow browser windows put the card above or below the button.
   x=Math.max(edge,Math.min(width-edge-w,r.left+(r.width-w)/2));
   const below=innerHeight-edge-r.bottom-gap,above=r.top-top-gap;
   pop.style.maxHeight=Math.max(64,above,below)+'px';
   y=below>=above?r.bottom+gap:r.top-gap-pop.offsetHeight;
  }
  pop.style.left=x+'px';
  pop.style.top=Math.max(top,Math.min(innerHeight-pop.offsetHeight-edge,y))+'px';
 }
 function preview(i){
  cancel();active=buttons[i];render(i);
  heading.textContent=details[i].querySelector('h3').textContent;
  body.textContent=details[i].querySelector('p').textContent;
  const examples=details[i].querySelector('.skill-links');
  links.replaceChildren(...Array.from(examples.children,a=>a.cloneNode(true)));
  pop.hidden=false;position();
 }
 buttons.forEach((button,i)=>{
  // Respond to the actual input device, including mice on hybrid screens.
  button.addEventListener('pointerenter',e=>{
   if(e.pointerType==='mouse' || (e.pointerType==='pen' && !e.buttons))preview(i);
  });
  button.addEventListener('pointerleave',leave);
  button.addEventListener('focus',()=>{if(button.matches(':focus-visible')){hide();render(i);}});
  button.addEventListener('click',e=>{
   hide();render(i);
   if(e.detail===0)panel.focus({preventScroll:true});

   panel.scrollIntoView({block:'nearest'});
  });
 });
 pop.addEventListener('pointerenter',cancel);
 pop.addEventListener('pointerleave',leave);
 pop.addEventListener('focusin',cancel);
 pop.addEventListener('focusout',e=>{if(!pop.contains(e.relatedTarget))hide();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){
  if(pop.contains(document.activeElement))active?.focus();
  hide();
  if(panel.contains(document.activeElement))buttons.find(b=>b.getAttribute('aria-pressed')==='true')?.focus();
 }});
 window.addEventListener('scroll',position,{passive:true});
 window.addEventListener('resize',position);

 render(0);
 section.querySelector('.skill-groups').hidden=false;
 section.querySelector('.skill-instructions').hidden=false;
})();
const quotes=[["Magic is just what’s not yet been explained by science.", "Terry Pratchett"], ["Humans need fantasy to be human. To be the place where the falling angel meets the rising ape.", "Terry Pratchett"], ["The Guide is definitive. Reality is frequently inaccurate.", "Douglas Adams"], ["If the human brain were so simple that we could understand it, we would be so simple that we couldn’t.", "Emerson M. Pugh"], ["You are who you are not because of your memories. You are who you are because of the choices you make.", "Terry Pratchett"], ["Sometimes it's important to know when to stop. Sometimes it's important to know when not to stop.", "Terry Pratchett"]];
let quoteIndex = 0, quoteTimer;
const quoteToggle = document.querySelector('#quote-toggle');
function nextQuote(){
 quoteIndex=(quoteIndex+1)%quotes.length;
 document.querySelector('#quote-text').textContent='“'+quotes[quoteIndex][0]+'”';
 document.querySelector('#quote-author').textContent=quotes[quoteIndex][1];
}
function rotateQuotes(){
 quoteTimer=setInterval(nextQuote,7000);
 quoteToggle.textContent='Pause';
 quoteToggle.setAttribute('aria-label','Pause quote rotation');
}
function pauseQuotes(){
 clearInterval(quoteTimer);quoteTimer=null;
 quoteToggle.textContent='Play';
 quoteToggle.setAttribute('aria-label','Start quote rotation');
}
if(quoteToggle){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)pauseQuotes();else rotateQuotes();
 quoteToggle.addEventListener('click',()=>quoteTimer?pauseQuotes():rotateQuotes());
 document.querySelector('#quote-next').addEventListener('click',()=>{nextQuote();if(quoteTimer){clearInterval(quoteTimer);rotateQuotes();}});
}

(()=>{
 const deck=document.querySelector('.experience-boxes');
 if(!deck)return;
 const cards=Array.from(deck.children);
 const bar=document.createElement('div');bar.className='career-bar';
 deck.after(bar);deck.classList.add('carousel');
 deck.setAttribute('aria-live','polite');
 const dots=document.createElement('div');dots.className='career-dots';bar.prepend(dots);
 const steps=cards.map((card,k)=>{
  card.onclick=()=>{if(k!==i)move(k)};
  const panel=document.createElement('div');panel.className='career-art';
  panel.append(card.firstElementChild);card.prepend(panel);
  const b=document.createElement('button');b.setAttribute('aria-label',card.querySelector('b').textContent);
  b.onclick=()=>move(k);dots.append(b);return b;
 });
 function arrow(dir,title){
  const b=document.createElement('button');b.className='career-arrow '+(dir<0?'back':'forward');
  b.setAttribute('aria-label',title);b.onclick=()=>move(i+dir);if(dir<0)bar.prepend(b);else bar.append(b);return b
 }
 arrow(-1,'Previous position');arrow(1,'Next position');
 let i=0;
 function move(n){
  i=(n+cards.length)%cards.length;
  cards.forEach((card,k)=>{
   const pos=(k-i+cards.length)%cards.length;
   card.dataset.place=['center','right','far-right','far-left','left'][pos];
   card.setAttribute('aria-hidden',String(pos!==0));
   steps[k].setAttribute('aria-pressed',String(pos===0));
  });
 }
 deck.parentElement.addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(i+(e.key==='ArrowLeft'?-1:1));if(dots.contains(e.target))steps[i].focus()}
 });
 let start;
 deck.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
 deck.addEventListener('touchend',e=>{
  if(!start)return;
  const end=e.changedTouches[0],dx=end.clientX-start.clientX;
  if(Math.abs(dx)>52&&Math.abs(dx)>Math.abs(end.clientY-start.clientY)){if(e.cancelable)e.preventDefault();move(i+(dx<0?1:-1))}
  start=null;
 });
 move(0);
})();

(()=>{
 const rail=document.createElement('div');
 rail.className='section-rail';rail.setAttribute('role','navigation');rail.setAttribute('aria-label','Jump to section');
 const entries=[['introText','About me'],['projects','Featured projects'],['tools','Interactive tools'],['lab','More from the lab'],['outside','Outside the lab'],['skills','Skills'],['experience','Experience'],['papers','Publications'],['leadership','Leadership & recognition']];
 let links=entries.map(([id,name])=>{
  const a=document.createElement('a');a.href='#'+id;a.setAttribute('aria-label',name);
  const title=document.createElement('span');title.textContent=name;a.append(title);rail.append(a);
  return [a,document.getElementById(id)];
 });
 rail.hidden=true;document.body.append(rail);
 const end=document.getElementById('quote');
 let last=-1,queued=false;
 function update(){
  queued=false;
  rail.hidden=links[0][1].getBoundingClientRect().top>innerHeight*.53 || end.getBoundingClientRect().top<=innerHeight*.53;
  if(rail.hidden)return;
  let active=0;
  const remaining=document.documentElement.scrollHeight-window.innerHeight;
  const offset=Math.min(160,innerHeight*.23);
  links.forEach(([,el],k)=>{
   if(el.getBoundingClientRect().top<=offset)active=k;
  });
  if(scrollY>=remaining-2)active=links.length-1;
  const requested=links.findIndex(([a])=>a.hash===location.hash);
  if(requested>=0){
   const y=links[requested][1].getBoundingClientRect().top;
   if(Math.abs(y-offset)<75 || (scrollY>=remaining-2 && y>=-2 && y<innerHeight))active=requested;
  }
  if(active!==last){
   if(last>=0)links[last][0].removeAttribute('aria-current');
   links[active][0].setAttribute('aria-current','location');last=active;
  }
 }
 function queue(){if(!queued){queued=true;requestAnimationFrame(update)}}
 const allLinks = links.slice();
 function syncRail(){
  links=allLinks.filter(([a,el])=>{
   a.removeAttribute('aria-current');
   a.hidden=el.hidden;
   return !el.hidden;
  }).sort(([,a],[,b])=>a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  links.forEach(([a])=>rail.append(a));
  last=-1;
  queue();
 }
 document.addEventListener('projectlayout',syncRail);
 syncRail();
 addEventListener('hashchange',queue);addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);
 new ResizeObserver(queue).observe(document.body);update();
})();
