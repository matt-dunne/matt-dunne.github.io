const skillButtons = Array.from(document.querySelectorAll('.skill-logo'));
let pinned = null;
function showSkill(index){
  const template = document.querySelector('#skill-'+index);
  if(!template)return;
  document.querySelector('#skill-preview').src = template.dataset.src;
  document.querySelector('#skill-name').textContent = template.dataset.name;
  document.querySelector('#skill-desc').textContent = template.content.textContent;
  const examples=document.querySelector('#examples');
  examples.replaceChildren();
  const pages=['sleep motion foraging','vo2max fantasy_football','','shift sleep','gaze navigation','sleep shift','sleep gaze mixtures','navigation shift exercise','states sleep foraging','shift navigation','motion tuning-curves','face-memory-task foraging exercise','','','reminders','study-coordination','study-coordination reminders','infrastructure'];
  const titles={sleep:'Sleep classification',motion:'Motion QC',foraging:'Virtual navigation',vo2max:'Fitness estimation',fantasy_football:'Fantasy football',shift:'Wearable data drift',gaze:'Gaze estimation',navigation:'Spatial regression',mixtures:'Gaussian mixtures',exercise:'Exercise trial',states:'Brain connectivity','tuning-curves':'Tuning curves','face-memory-task':'Face memory',reminders:'Study reminders','study-coordination':'Study app',infrastructure:'REDCap'};
  for(const key of pages[index].split(' ').filter(Boolean)){
   const a=document.createElement('a');a.href='/'+key+'.html';a.textContent=titles[key]+' →';examples.append(a);
  }
  skillButtons.forEach((item,i)=>item.setAttribute('aria-pressed',String(index===i)));
}
if(skillButtons.length){
 showSkill(0);
 skillButtons.forEach((item,index)=>{
   item.addEventListener('mouseenter',()=>{if(pinned===null)showSkill(index)});
   item.addEventListener('focus',()=>{if(pinned===null)showSkill(index)});
   item.addEventListener('click',event=>{
      pinned=index;showSkill(index);
      if(event.detail===0){const panel=document.querySelector('#skill-panel');panel.focus();panel.scrollIntoView({block:'nearest'});}
      if(event.detail!==0)document.querySelector('#skill-panel').scrollIntoView({block:'nearest'});
   });
 });
 // Keep the last selected description visible so it can be read or followed.
 document.querySelector('#skills').addEventListener('keydown',event=>{
   if(event.key==='Escape'&&pinned!==null){const previous=pinned;pinned=null;skillButtons[previous].focus();}
 });
}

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

// The original site enlarged the hovered logo and faded the rest of the grid.
// Keep that effect while retaining a persistent detail panel for touch and keyboard.
const skillGrid = document.querySelector('.skill-groups');
const skillOverlay = document.querySelector('#skill-overlay');
if(skillGrid && skillOverlay){
 skillButtons.forEach((item,index)=>{
  item.addEventListener('mouseenter',()=>{
   if(pinned!==null || !matchMedia('(min-width: 951px) and (hover: hover)').matches)return;
   const template=document.querySelector('#skill-'+index);
   skillOverlay.querySelector('img').src=template.dataset.src;
   skillOverlay.querySelector('h3').textContent=template.dataset.name;
   skillOverlay.querySelector('p').textContent=template.content.textContent;
   skillGrid.classList.add('previewing');
  });
  item.addEventListener('mouseleave',()=>skillGrid.classList.remove('previewing'));
  item.addEventListener('click',()=>skillGrid.classList.remove('previewing'));
 });
 skillGrid.addEventListener('mouseleave',()=>skillGrid.classList.remove('previewing'));
 document.addEventListener('keydown',e=>{if(e.key==='Escape')skillGrid.classList.remove('previewing')});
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
