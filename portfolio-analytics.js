// Matthew Dunne portfolio. Load GA only after a visitor permits analytics.
(async () => {
  'use strict';
  if (window.mdPrivacyReady) return;
  window.mdPrivacyReady = true;
  const cfToken='f95015ce442b429a93d0703b77594069'; // Web Analytics public site token only
  const id='G-F6RC4EYJND';
  const key='md.choices.v2',ttl=180*86400;
  const gpc=navigator.globalPrivacyControl===true;
  const allowed=['matthewdunnephd.com','www.matthewdunnephd.com'].includes(location.hostname);
  const page=location.pathname.split('/').pop().replace(/\.html$/,'')||'index';
  let writable=false,local=null;
  try{
    const test=key+'.probe';localStorage.setItem(test,'1');
    writable=localStorage.getItem(test)==='1';localStorage.removeItem(test);
  }catch{writable=false}
  function saved(){
    if(local)return local;
    try{
      const read=k=>JSON.parse(localStorage.getItem(k)||'null');
      const choice=read(key);
      if(choice && choice.until>Date.now() && typeof choice.ga==='boolean' &&
          (typeof choice.cf==='boolean'||choice.cf===null))return choice;
      if(!choice){
        const legacyDecline=k=>{const p=read(k);return p?.until>Date.now()&&p.value==='no'};
        if(legacyDecline('md.cloudflare.v1')||legacyDecline('md.analytics.v1'))return {ga:false,cf:false};
      }
    }catch{writable=false}
    return null;
  }
  async function usa(){
    if(!allowed||gpc||!writable||typeof saved()?.cf==='boolean')return false;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),1800);
    try{
      const res=await fetch('https://region.matthewdunnephd.com/',{
        signal:controller.signal,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'
      });
      return res.ok && (await res.text()).trim()==='US';
    }catch{return false}finally{clearTimeout(timer)}
  }
  const us=await usa();
  function choices(){
    if(gpc)return {cf:false,ga:false,ask:false};
    const p=saved();
    if(p && typeof p.cf==='boolean')return {...p,ask:false};
    // A US Google choice is not permission for Cloudflare in another region.
    if(us&&writable)return {cf:true,ga:p?.ga===true,ask:!p};
    return {cf:false,ga:false,ask:true};
  }
  const demos=['vo2max-demo','btact-calculator-demo','study-coordination-demo'];
  const demo=demos.includes(page);
  const projects='3dbrain cognition exercise face-memory-task fantasy_football foraging gaze gf_food infrastructure mapping mixtures motion navigation reminders segmentation shift sleep states study-coordination tuning-curves vaccine vo2max'.split(' ');
  const ads={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
  let live=false,started=false,finished=false;
  function gtag(){window.dataLayer.push(arguments)}
  function track(name,params={}){
    if(live)gtag('event',name,{send_to:id,...params});
  }
  function enable(){
    if(live || !allowed || page==='privacy') return;
    live=true;
    window.dataLayer=window.dataLayer||[];
    window.gtag=gtag;
    gtag('consent','default',{...ads,analytics_storage:'granted'});
    gtag('js',new Date());
    const query=new URLSearchParams(location.search);
    const clean=new URL(location.origin+location.pathname);
    // Only known campaign labels go into the reported page URL.
    const labels={utm_source:['resume','linkedin','github','email_signature','cover_letter','application'],utm_medium:['pdf','social','referral','email'],utm_campaign:['job_search'],utm_content:['data_scientist','research_scientist','applied_scientist','health','general']};
    for(const [k,values] of Object.entries(labels)){
      if(values.includes(query.get(k)))clean.searchParams.set(k,query.get(k));
    }
    const opts={allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:ttl,cookie_update:false,page_location:clean.href,page_referrer:document.referrer?new URL(document.referrer).origin:''};
    // Assign a campaign only for known entry routes, after opt-in. Never change the browser URL.
    const route=location.pathname.replace(/index\.html$/,'').replace(/\/$/,'');
    const channels=new Map([
      ['/resume',['resume','pdf','general']],
      ['/resume/data-scientist',['resume','pdf','data_scientist']],
      ['/resume/research-scientist',['resume','pdf','research_scientist']],
      ['/resume/applied-scientist',['resume','pdf','applied_scientist']],
      ['/resume/health',['resume','pdf','health']],
      ['/linkedin',['linkedin','social']],['/github',['github','referral']],
      ['/apply',['application','referral']],['/email',['email_signature','email']],
      ['/cover-letter',['cover_letter','pdf']]
    ]);
    if(channels.has(route)){
      const [source,medium,content]=channels.get(route);
      opts.campaign_source=source;opts.campaign_medium=medium;opts.campaign_name='job_search';
      if(content)opts.campaign_content=content;
      opts.page_location=location.origin+route+'/';
    }
    if(query.get('ga_debug')==='1')opts.debug_mode=true;
    gtag('config',id,opts);
    const script=document.createElement('script');
    script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+id;
    document.head.append(script);
    if(projects.includes(page))track('project_open',{project_name:page});
  }
  function clearCookies(){
    for(const n of document.cookie.split(';').map(x=>x.split('=')[0].trim())){
      if(/^_ga(?:_|$)/.test(n))for(const suffix of ['','; Domain=matthewdunnephd.com']){
        document.cookie=n+'=; Max-Age=0; Path=/'+suffix;
      }
    }
  }
  let cfLive=false;
  function startCloudflare(){
    if(!allowed || page==='privacy' || cfLive || !choices().cf)return;
    const script=document.createElement('script');
    script.type='module';
    script.src='https://static.cloudflareinsights.com/beacon.min.js';
    script.setAttribute('data-cf-beacon',JSON.stringify({token:cfToken}));
    cfLive=true;
    document.head.append(script);
  }
  const host=document.createElement('div');
  host.id='md-privacy';
  const ui=host.attachShadow({mode:'open'});
  ui.innerHTML=`<style>
    :host{display:block;clear:both;color-scheme:light;font:14px/1.42 system-ui,sans-serif;color:#182f3a;text-align:left}
    *{box-sizing:border-box}[hidden]{display:none!important}
    .bar{background:#f5f7f8;text-align:center;padding:10px}
    section{position:fixed;z-index:2147483000;bottom:max(12px,env(safe-area-inset-bottom));right:14px;width:min(440px,calc(100vw - 28px));max-height:78vh;overflow:auto;padding:14px 16px;background:#fff;color:#182f3a;border:1px solid #c4d3d5;border-radius:13px;box-shadow:0 5px 24px #10263426}
    #notice{color:#435961;font-size:13px} .row{margin-bottom:6px}p{margin:0 0 9px} a,.link{color:#15596a;text-decoration:underline}
    button{font:inherit;cursor:pointer}.link,.close{background:none;border:none;padding:6px}
    .close{float:right;font-size:22px;line-height:1;margin:-5px -6px 0 6px;color:#344d56}
    .row{display:flex;align-items:center;flex-wrap:wrap;gap:7px}
    .action{flex:1 1 auto;border:1px solid #135265;border-radius:7px;background:#135265;color:white;min-height:40px;padding:7px 10px}
    .action:hover{background:#082e3b}:focus-visible{outline:3px solid #bc6518;outline-offset:2px}
    label{display:block;padding:8px 0}input{accent-color:#135265;width:17px;height:17px;vertical-align:middle}
    @media(max-width:420px){section{padding:12px;font-size:13px}.row{gap:5px}.action{padding:6px}.link{padding:5px}}
    </style><div class="bar" role="region" aria-label="Privacy and analytics settings"><a href="/privacy.html">Privacy</a> · <button class="link" aria-expanded="false" aria-controls="choices">Analytics settings</button></div>
    <section id="choices" aria-label="Analytics choices" hidden>
    <button class="close" aria-label="Close without changing preferences">×</button>
    <div id="prompt"><p id="message"></p>
    <p id="notice">Basic cookieless analytics are enabled by default. You can turn them off in Privacy settings.</p>
    <div class="row"><button class="link" id="manage">Privacy settings</button><button class="action" id="no"></button><button class="action" id="yes"></button></div>
    <a href="/privacy.html">Privacy details</a></div>
    <div id="prefs" hidden><strong>Analytics settings</strong>
    <label id="cfrow"><input type="checkbox" id="cf"> Cloudflare · cookieless traffic and speed</label>
    <label><input type="checkbox" id="ga"> Google Analytics · cookies and interactions</label>
    <p id="info"></p><p><a href="/privacy.html">Privacy details</a></p>
    <div class="row"><button class="action" id="off">Turn off both</button><button class="action" id="save">Save choices</button></div></div></section>`;
  document.body.append(host);
  const get=s=>ui.querySelector(s),toggle=get('.link'),panel=get('section');
  function show(open,details=false){
    const c=choices();
    panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
    get('#prompt').hidden=details;get('#prefs').hidden=!details;
    get('#cf').checked=c.cf;get('#ga').checked=c.ga;
    get('#cf').disabled=get('#ga').disabled=gpc;
    get('#message').textContent=us
      ?'Help me understand which projects visitors find most useful by allowing optional analytics cookies.'
      :'Help me understand which projects visitors find most useful by allowing optional analytics cookies. You can also let me count visits and measure page speed without cookies. You can choose each separately in Privacy settings.';
    get('#notice').hidden=!us;
    get('#no').textContent=us?'Decline':'Decline both';
    get('#yes').textContent=us?'Allow':'Allow both';
    get('#info').textContent=gpc?'Global Privacy Control is on. Both services are off.':(live||cfLive)?'Turning off an active service reloads this page. Save any work first.':'Both services are optional. You can use the entire site either way.';
    if(open&&details)get('.close').focus();
  }
  function dismiss(){
    try{sessionStorage.setItem('md.dismissed.v2','1')}catch{}
    show(false);
  }
  toggle.onclick=()=>show(true,true);
  get('#manage').onclick=toggle.onclick;
  if(page==='privacy'){
    const manage=document.getElementById('privacy-options');
    if(manage){manage.onclick=toggle.onclick;manage.disabled=false;}
  }
  get('.close').onclick=dismiss;
  host.addEventListener('keydown',e=>{if(e.key==='Escape')dismiss()});
  function choose(ga,cf){
    if(gpc){show(false);return}
    const next={ga,cf,until:Date.now()+ttl*1000};
    try{
      localStorage.setItem(key,JSON.stringify(next));local=null;
    }catch{
      local=next;
      if((live&&!ga)||(cfLive&&cf===false)){
        window.alert('Your browser blocked saving this change. Clear site data or block analytics scripts to keep both services off on future visits.');
      }
    }
    show(false);
    if(!ga)clearCookies();
    apply();
  }
  get('#no').onclick=()=>choose(false,us?null:false);
  get('#yes').onclick=()=>choose(true,us?null:true);
  get('#save').onclick=()=>{
    const cf=get('#cf').checked;
    // Saving unrelated preferences must not convert the default into worldwide consent.
    choose(get('#ga').checked,us&&cf&&saved()?.cf==null?null:cf);
  };
  get('#off').onclick=()=>choose(false,false);
  function apply(){
    const c=choices();
    if((live&&!c.ga)||(cfLive&&!c.cf)){
      if(live&&!c.ga){live=false;window['ga-disable-'+id]=true;clearCookies();gtag('consent','update',{...ads,analytics_storage:'denied'})}
      location.reload();return;
    }
    if(c.cf)startCloudflare();
    if(c.ga)enable();
    let dismissed=false;
    try{dismissed=sessionStorage.getItem('md.dismissed.v2')==='1'}catch{}
    show(c.ask&&!dismissed&&page!=='privacy');
  }
  window.addEventListener('storage',e=>{if(!e.key||e.key===key){local=null;apply()}});
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
  apply();
  function start(){
    if(live && demo && !started){started=true;track('demo_start',{demo_name:page})}
  }
  if(demo){
    document.addEventListener('input',e=>{if(e.isTrusted && e.target!==host)start()},true);
    document.addEventListener('md-demo-complete',()=>{
      if(live&&!finished){start();finished=true;track('demo_complete',{demo_name:page})}
    });
  }
  document.addEventListener('click',e=>{
    if(!live||e.target===host)return;
    const el=e.target.closest('a,button');if(!el)return;
    if(demo && el.tagName==='BUTTON' && !['reset','clear'].includes(el.id))start();
    const filter=el.dataset.filter;
    if(['all','health','brain','models','systems'].includes(filter))track('project_filter',{filter_name:filter});
    if(el.tagName!=='A')return;
    const u=new URL(el.href,location.href);
    const area=el.closest('header,nav')?'navigation':el.closest('footer')?'footer':el.closest('#introText')?'intro':el.closest('#experience')?'experience':el.closest('.lantern')?'hero':'body';
    if(u.pathname.endsWith('/Matthew-Dunne-Resume.pdf'))track('resume_click',{link_area:area});
    else if(u.protocol==='mailto:')track('email_click',{link_area:area});
    else if(u.pathname.endsWith('/contact.html'))track('contact_click',{link_area:area});
    else if(['doi.org','pubmed.ncbi.nlm.nih.gov','pmc.ncbi.nlm.nih.gov'].includes(u.hostname))track('publication_click');
    else if(['github.com','www.linkedin.com','linkedin.com'].includes(u.hostname))track('profile_click',{profile_site:u.hostname.includes('linkedin')?'linkedin':'github'});
  },true);
  document.addEventListener('md-email-copied',()=>track('email_copy'));
  document.addEventListener('submit',e=>{
    if(e.target.id==='contact-form'&&!e.defaultPrevented)track('contact_submit_attempt');
  });
})();
