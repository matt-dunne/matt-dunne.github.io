// Load privacy controls and optional GA4 on pages using this shared file.
;(() => {
  const tag=document.createElement('script');
  tag.src='/portfolio-analytics.js?v=privacy3';
  document.head.append(tag);
})();
const filters = document.querySelector('.research-heading .filters');
if (filters) {
  const buttons = filters.querySelectorAll('button[data-filter]');
  const projects = document.querySelectorAll('#featured-projects > [data-topics], #lab-projects > [data-topics]');
  const featured = document.getElementById('featured-projects');
  const lab = document.getElementById('lab-projects');
  const tools = document.getElementById('tools');
  const grid = tools.querySelector('.demo-feature-grid');
  const cards = [...grid.querySelectorAll('.demo-card')];
  const heading = tools.querySelector('h3');
  const originalTitle = heading.textContent;
  function filterProjects(selected) {
    const topic = selected.dataset.filter;
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button === selected)));
    projects.forEach(project => {
      project.hidden = topic !== 'all' && !project.dataset.topics.split(' ').includes(topic);
    });
    // Move the actual demo cards so their links and accessible names stay unique.
    for (const card of cards) {
      const matches = topic !== 'all' && card.dataset.topics.split(' ').includes(topic);
      (matches ? featured : grid).append(card);
    }
    if (topic === 'all') featured.after(tools);
    else lab.after(tools);
    tools.hidden = !grid.childElementCount;
    heading.textContent = grid.childElementCount === cards.length ? originalTitle : 'Other interactive tools';
    document.dispatchEvent(new Event('projectlayout'));
  }
  buttons.forEach(button => button.addEventListener('click', () => filterProjects(button)));
  function revealSummary() {
    if (!location.hash.startsWith('#lab-')) return;
    const target = document.getElementById(location.hash.slice(1));
    if (target && target.hidden && buttons.length) {
      filterProjects(buttons[0]);
      requestAnimationFrame(() => target.scrollIntoView({block:'start'}));
    }
  }
  window.addEventListener('hashchange', revealSummary);
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#lab-"]');
    if (!link) return;
    const target = document.getElementById(link.getAttribute('href').slice(1));
    if (target && target.hidden && buttons.length) filterProjects(buttons[0]);
  });
  if (buttons.length) {
    filterProjects(buttons[0]);
    filters.hidden = false;
    revealSummary();
  }
}
const demo = document.querySelector('aside[hidden]:not(.example)');
if (demo) {
  demo.hidden = false;
  const slider = demo.querySelector('input');
  const output = demo.querySelector('output');
  const result = demo.querySelector('b');
  function draw(){
    if (demo.id === 'states') {
      const n = 2 ** Number(slider.value);
      output.textContent = n;
      const width = 100*n/64;
      demo.querySelector('.strip').style.background =
        'repeating-linear-gradient(90deg,#196857 0 '+width+'%,#c37247 '+width+'% '+2*width+'%)';
      result.textContent = (64/n-1)+' transitions in 64 windows. Each state covers 32 windows.';
      return;
    }
    const t = slider.value/100;
    output.textContent = t.toFixed(2);
    let mins = 0, art = '';
    for(let i=0;i<72;i++){
      const p = Math.max(.03, Math.min(.99, .14+.72/(1+Math.exp((Math.abs(i-39)-21)/2))+.11*Math.sin(4*i)+.08*Math.cos(i*1.1)-.55*Math.exp(-(((i-43)/2)**2))));
      if(p>=t) mins+=10;
      art+='<rect x="'+(18+i*7)+'" y="'+(130-115*p)+'" width="5" height="'+115*p+'" fill="'+(p>=t?'#116954':'#83939c')+'"/>';
    }
    demo.querySelector('svg').innerHTML=art+'<path d="M12 '+(130-115*t)+'h516" stroke="#182733" stroke-width="2" stroke-dasharray="6 4"/><g font-size="16"><text x="16" y="154">8 PM</text><text x="165" y="154">12 AM</text><text x="333" y="154">4 AM</text><text x="479" y="154">8 AM</text></g>';
    result.textContent = Math.floor(mins/60)+' h '+mins%60+' min classified as sleep';
  }
  slider.oninput=draw;
  draw();
}

const example = document.querySelector('.example');
if(example) {
  const find = s=>example.querySelector(s);
  const input=find('input');
  const [title,label,min,max,value,caption]={
    motion:['One record, several thresholds','Flag displacement above',1,30,10,'The same trace can yield very different flag counts. This example illustrates sensitivity to the threshold and does not specify a recommended cutoff.'],
    setup:['How repeated delays accumulate','Sessions per month',1,60,18,'This projection assumes a ten-minute saving per session. It illustrates potential capacity at a hypothetical monthly volume.'],
    segmentation:['Move one outline across the other','Horizontal offset',0,100,30,'Both squares always cover the same area. Dice similarity reaches 1 when they coincide and falls to 0 when they no longer overlap.']
  }[example.id];
  input.min=min;input.max=max;input.value=value;
  find('h3').textContent=title;find('span').textContent=label;find('p').textContent=caption;
  function render(){
    const n=+input.value;
    let art='',result='',display=n;
    if(example.id==='segmentation'){
      art=[0,n].map((dx,i)=>'<rect x="'+(110+dx)+'" y="22" width="100" height="100" stroke-width="2" stroke="'+(i?'#c35725':'#116954')+'" fill="'+(i?'#c3572540':'#11695450')+'"/>').join('');
      result='Dice similarity of '+(1-n/100).toFixed(2)+' with identical areas';display=n+'% of width';
    }else if(example.id==='motion'){
      let flagged=0;
      for(let i=0;i<100;i++){
        const v=.1+.38*Math.abs(Math.sin(i*7))+(i%23===9?2.1:i%17===0?.8:0);
        if(v>n/10)flagged++;
        art+='<rect x="'+(10+i*4)+'" y="'+(134-40*v)+'" width="3" height="'+(40*v)+'" fill="'+(v>n/10?'#b74c17':'#116954')+'"/>';
      }
      art+='<path stroke="currentColor" stroke-dasharray="4 3" d="M10 '+(134-4*n)+'h400"/>';
      display=(n/10).toFixed(1)+' mm';result=flagged+' of 100 frames flagged';
    }else{
      for(let i=0;i<60;i++)art+='<rect rx="3" x="'+(10+i%12*34)+'" y="'+(6+Math.floor(i/12)*27)+'" width="27" height="23" fill="'+(i<n?'#116954':'#c9d8d2')+'"/>';
      result=Math.floor(n/6)+' h '+(n%6*10)+' min saved per month';
    }
    find('svg').innerHTML=art;find('output').textContent=display;find('b').textContent=result;
  }
  input.oninput=render;render();example.hidden=false;
}

(()=>{
 const nav=document.querySelector('header nav'), links=nav?.querySelector('.links');
 if(links){
  const toggle=document.createElement('button');
  toggle.className='navtoggle';toggle.textContent='Menu';links.id='site-links';toggle.setAttribute('aria-controls',links.id);
  const open=v=>{nav.classList.toggle('expanded',v);toggle.setAttribute('aria-expanded',String(v));toggle.textContent=v?'Close':'Menu'};
  open(false);nav.append(toggle);nav.classList.add('compact');
  toggle.onclick=()=>open(!nav.classList.contains('expanded'));
  document.addEventListener('click',e=>{if(!toggle.contains(e.target))open(false)});
  nav.addEventListener('focusout',e=>{if(!nav.contains(e.relatedTarget))open(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('expanded')){open(false);toggle.focus()}});
 }
 const days=document.querySelector('#days');
 if(days)days.onchange=()=>{const n=+days.value;document.querySelector('#follow').textContent=n===0?'Follow-up skipped. Continue to the next topic.':n===1?'On that 1 day, how long did you exercise?':'On those '+n+' days, how long did you usually exercise?'};
 document.querySelectorAll('.data-table').forEach(table=>{
  const tip=document.createElement('small');tip.className='pan';tip.textContent='Scroll sideways to see the full table ↔';table.before(tip);
  const update=()=>{const wide=table.scrollWidth>table.clientWidth+2;tip.hidden=!wide;table.tabIndex=wide?0:-1};
  new ResizeObserver(update).observe(table);update();
 });
})();
