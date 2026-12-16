/* Link the hand instruments, atlas and flight chart without coupling their clocks. */
(()=>{
 'use strict';
 const $=s=>document.querySelector(s),root=document.documentElement,v=window.voyage,works=window.networkWorks;
 const connections=$('#connections'),map=$('#orb-map'),select=$('.or-picker select'),host=$('#flight');
 const music=$('#music'),panel=$('#orbit-console');
 const T=(en,zh)=>root.lang.startsWith('zh')?zh:en;
 const quiet=()=>root.classList.contains('frozen')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const dispatch=(name,detail)=>document.dispatchEvent(new CustomEvent(name,{detail}));
 function button(id,svg='',parent){
   const btn=document.createElement('button');btn.id=id;btn.type='button';
   btn.innerHTML=svg+'<span></span>';parent.append(btn);return btn;
 }
 function label(btn,text,title=text){
   const span=btn.querySelector('span');
   if(span.textContent!==text)span.textContent=text;
   btn.setAttribute('aria-label',title);btn.title=title;
 }
 const svg=path=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
 const wing=svg('<path d="M2 10 22 3l-8 18-3-8-9-3Zm9 3L22 3"/>');
 const envelope=svg('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7 M3 18l6-7m6 0 6 7"/>');
 const ticket=button('orbit-ticket',wing,panel);
 const invite=$('#mirror-invite'),wrap=document.createElement('div');
 wrap.className='flight-invites';panel.insertBefore(wrap,invite);wrap.append(invite,ticket);
 const trail=document.createElement('div');
 trail.className='star-record';
 trail.innerHTML='<div class="star-actions"><output aria-live="polite"></output></div><div class="star-scroll"><div class="star-notes"><svg viewBox="0 0 '+works.length*50+' 48" preserveAspectRatio="none" aria-hidden="true"><polyline/><polyline/></svg></div></div>';
 $('.or-guide').after(trail);
 const next=button('postcard-link',envelope,$('.star-actions'));
 const previous=button('previous-postcard','',trail);
 previous.setAttribute('aria-haspopup','dialog');
 previous.onclick=()=>window.openKeepsake?.(true);
 const tune=[26,17,29,36,21,13,24,34,26,14];
 const scroll=$('.star-scroll'),notes=$('.star-notes');
 notes.style.setProperty('--stars',works.length);
 const heights=works.map((_,i)=>tune[i%tune.length]),positions=heights.map((y,i)=>(25+i*50)+','+y);
 const [line,progress]=trail.querySelectorAll('polyline');
 line.setAttribute('points',positions.join(' '));
 const keys=works.map((item,i)=>{
   const key=button('project-star-'+i,'',$('.star-notes'));
   key.style.setProperty('--y',heights[i]/48*100+'%');
   key.setAttribute('aria-controls','orb-catalog orb-map');
   key.onclick=()=>{select.value=i;select.dispatchEvent(new Event('change'))};
   return key;
 });
 const satellite=button('kite-cay',`<svg viewBox="0 0 106 80" aria-hidden="true">
   <defs><radialGradient id="cay-lake" cx=".27" cy=".16" r=".9"><stop stop-color="#fef2a5"/><stop offset=".3" stop-color="#f4ac60"/><stop offset=".65" stop-color="#f67152"/><stop offset="1" stop-color="#582176"/></radialGradient>
   <clipPath id="cay-disc"><circle cx="53" cy="39" r="25"/></clipPath></defs>
   <g transform="rotate(-24 53 39)"><ellipse cx="53" cy="39" rx="47" ry="10" stroke="currentColor" fill="none" stroke-width="1.4"/>
   <circle cx="53" cy="39" r="25" fill="url(#cay-lake)"/>
   <g clip-path="url(#cay-disc)"><path d="M20 31Q39 35 51 31T80 32L80 35Q65 33 46 37T20 34 M25 46Q47 41 81 46L81 66Q53 52 25 52" fill="#ab2956" opacity=".45"/><path d="M26 28Q58 35 79 27M30 53Q52 46 75 52" stroke="#ffd58b" stroke-width="1.4" opacity=".7" fill="none"/></g>
   <path d="M6 39a47 10 0 0 0 94 0" stroke="currentColor" fill="none" stroke-width="2.6"/><circle cx="13" cy="34" r="3.5" fill="#91d9ff"/></g>
   <path d="M23 8q0 9 8 9-8 0-8 9 0-9-8-9 8 0 8-9M86 53q0 5 5 5-5 0-5 5 0-5-5-5 5 0 5-5" fill="currentColor"/></svg>`,connections);
 const log=document.createElement('div');log.id='air-log';host.append(log);
 const logbook=button('flight-rank',wing,log);
 const cloud=button('cloud-route',svg('<path d="M3 14c-4-5 4-10 6-6 3-9 16-3 11 5M5 17h8a2.5 2.5 0 1 0-2.5-2.5M3 20h16q3 0 2-3"/>'),log);
 const ending=button('play-signal',svg('<path d="M6 3 21 12 6 21Z"/>'),log);
 const listen=button('night-music',svg('<path d="M8 17V5l12-3v12M8 17c0 4-6 5-6 1s6-4 6-1Zm12-3c0 4-6 5-6 1s6-4 6-1Z"/>'),log);
 function locate(){
   if(!map.clientWidth)return;
   satellite.style.top=(map.offsetTop+map.clientHeight*.018)+'px';
   satellite.style.right=Math.max(0,connections.clientWidth-map.offsetLeft-map.clientWidth*.964)+'px';
 }
 new ResizeObserver(locate).observe(map);
 new ResizeObserver(locate).observe(connections);
 const names=()=>[T('Paper wings','纸翼'),T('Sunrise','朝霞涂装'),T('Cloud Run','穿云航线'),T('Night flight','星夜航线')];
 function pilot(){
   const r=v.rank,dark=host.dataset.route==='night',live=host.dataset.flight==='live';
   const flying=dark&&live,gates=Number(host.dataset.gates)||0;
   const inCloud=live&&host.dataset.cloudRun==='true'&&gates<4;
   logbook.hidden=r>=3;
   label(logbook,r===0?T('One perfect catch unlocks new wings ↗','完美抓取一次，解锁新涂装 ↗'):r===2?T('Three golds unlock the finale ↗','三金解锁隐藏结局 ↗'):T('Sunrise wings · Two golds open Cloud Run ↗','朝霞涂装 · 两金解锁穿云航线 ↗'));
   cloud.hidden=r<2;
   label(cloud,inCloud?(gates===3?T('Land on Kite Cay','降落风筝岛'):T('Next gate','下一座风门')+' · '+(gates+1)+'/3'):names()[2]+(v.route?' ✓':''),inCloud?T('Fly to the next stop','飞往下一站'):T('Fly through three gates to Kite Cay','穿过三座风门，前往风筝岛'));
   ending.hidden=r<3;label(ending,T('Finale','隐藏结局'),T('Watch Return Signal','观看《回信》'));
   listen.hidden=r<3||!flying||music.hidden;
   const playing=music.getAttribute('aria-pressed')==='true';
   listen.setAttribute('aria-pressed',playing);
   label(listen,playing?T('Music on','音乐开'):T('Music off','音乐关'),T('Night flight music','夜航配乐'));
   if(live)v.visit('flight');
 }
 function refresh(e){
   const r=v.rank,seen=v.visits,ready=seen.length===works.length;
   wrap.classList.toggle('has-ticket',r>0);
   ticket.hidden=!r;
   label(ticket,[T('Fly','出发'),T('Fly Sunrise','试飞朝霞'),names()[2],names()[3]][r]+' ↗');
   const desc=trail.querySelector('output');
   const status=String(seen.length).padStart(2,'0')+' / '+works.length+T(' explored',' 已探索');
   if(status!==desc.textContent)desc.textContent=status;
   trail.classList.toggle('complete',ready);
   label(next,ready?T('Open postcard','打开明信片'):T('Trace your postcard →','点亮明信片 →'),ready?T('Open your flight postcard','打开专属飞行明信片'):T('Explore all '+works.length+' projects to make a postcard','点亮全部 '+works.length+' 个项目，绘制专属明信片'));
   previous.hidden=ready||!v.edition.length;
   if(!previous.hidden)label(previous,T('Revisit your last postcard','回看上一张明信片')+' ↗');
   if(ready)next.setAttribute('aria-haspopup','dialog');
   progress.setAttribute('points',seen.map(i=>positions[i]).join(' '));
   keys.forEach((key,i)=>{
     const visited=seen.includes(i),w=works[i],name=T(w.name,w.zh||w.name);
     key.title=String(i+1).padStart(2,'0')+' · '+name;
     key.setAttribute('aria-label',key.title+(visited?T(' · visited',' · 已探索'):''));
     key.classList.toggle('lit',visited);
     const current=connections.dataset.selected===w.name;
     if(current&&!key.hasAttribute('data-current')&&scroll.scrollWidth>scroll.clientWidth){
       scroll.scrollTo({left:key.offsetLeft+(key.offsetWidth-scroll.clientWidth)/2,behavior:quiet()?'instant':'smooth'});
     }
     key.toggleAttribute('data-current',current);
     if(e?.detail?.type==='visit'&&e.detail.id===i&&!quiet()){
       key.firstChild.animate([{scale:.3,rotate:'-72deg'},{scale:1.8,rotate:'38deg',offset:.49},{scale:1,rotate:'0deg'}],{duration:670,easing:'ease-out'});
     }
   });
   satellite.hidden=r<2;
   label(satellite,T('Kite Cay','风筝岛')+(v.route?' ✓':' ↗'),T('Kite Cay · Fly Cloud Run','风筝岛 · 开启穿云航线'));
   pilot();
 }
 function launch(mode){
   if(!panel.hidden)$('#quit-orbit').click();
   const here=host.getBoundingClientRect();
   if(here.top<65||here.bottom>innerHeight||connections.dataset.view!=='flight')$('[data-show=flight]').click();
   dispatch('voyage-launch',{mode});
 }
 ticket.onclick=()=>launch(['day','day','route','night'][v.rank]);
 satellite.onclick=()=>launch('route');
 cloud.onclick=()=>{
   if(host.dataset.cloudRun==='true'&&host.dataset.flight==='live'&&+host.dataset.gates<4){
     dispatch('voyage-next');return;
   }
   launch('route');
 };
 listen.onclick=()=>music.click();
 ending.onclick=()=>dispatch('voyage-ending');
 logbook.onclick=()=>{
   if(host.dataset.flight==='live')$('#run-switch').click();
   $('.hero').scrollIntoView({behavior:quiet()?'instant':'smooth',block:'start'});
   (panel.hidden?$('#play-orbit'):$('#strike')).focus({preventScroll:true});
 };
 next.onclick=()=>{
   const key=keys.find((_,i)=>!v.seen(i));
   if(key)key.click();else window.openKeepsake?.();
 };
 document.addEventListener('voyage-change',refresh);
 const observe=(el,fn,...attributeFilter)=>new MutationObserver(()=>fn()).observe(el,{attributes:true,attributeFilter});
 observe(root,refresh,'lang');observe(connections,refresh,'data-selected');
 observe(host,pilot,'data-flight','data-route','data-cloud-run','data-gates');
 observe(music,pilot,'aria-pressed','hidden');
 observe($('#mirror'),()=>{if($('#mirror').open)v.visit('mirror')},'open');
 // Deliberate opens count, scrolling past a project or hovering does not.
 const lookup=url=>{const i=works.findIndex(w=>w.link===url);if(i>=0)v.visit(i)};
 document.addEventListener('click',e=>{
   const a=e.target.closest?.('[data-detail],[data-lab],a[href]');
   if(!a)return;
   const href=a.getAttribute('href');
   const id=a.closest('[data-project-id]')?.dataset.projectId;
   if(id)v.visit(id);
   else if(a.hasAttribute('data-lab'))v.visit('ideal');
   else if(a.dataset.detail)lookup('#'+a.dataset.detail+'-details');
   else if(href!=='#flight'||a.closest('.or-links'))lookup(href);
 },true);
 const deep=()=>{if(location.hash.endsWith('-details'))lookup(location.hash)};
 window.addEventListener('hashchange',deep);
 locate();refresh();deep();
})();
