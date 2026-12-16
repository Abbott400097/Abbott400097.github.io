/* One reading order for the poster stack, controls, and project links. */
(() => {
  'use strict';
  const works = document.querySelector('.works');
  if (!works) return;
  const cards = [...works.querySelectorAll('article.work')];
  const count = cards.length;
  if (!count) return;
  const numbered = n => String(n).padStart(2,'0');
  const projects = new Map((window.networkWorks || []).map(work => [work.id, work]));
  const root = document.documentElement;
  const lang = (en,zh) => root.lang.startsWith('zh') ? zh : en;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  // Keep the existing illustrations' labels with the artwork, even when
  // the catalog is reordered. New posters take their text from the record.
  const editions = {
    'card-pi0':['Robot learning','机器人学习','Shadow Hand','Shadow Hand','20 actuators','20 个执行器'],
    'card-fm':['Machine learning','机器学习','Models','基础模型','Autograd','自动微分'],
    'card-signal':['Data visualization','数据可视化','SignalMap','SignalMap','Chapel Hill','教堂山']
  };
  function labels(card) {
    const work=projects.get(card.dataset.projectId);
    const base=editions[card.id];
    const title=card.querySelector('h3').textContent.trim();
    const field=work?.category||base?.[0]||'Project';
    const short=work?.short||base?.[2]||work?.name||title;
    const caption=base?.[4]||work?.tools?.[0];
    return [field,work?.categoryZh||base?.[1]||work?.category||'项目',
      short,work?.shortZh||base?.[3]||work?.zh||short,
      caption||field,base?.[5]||caption||work?.categoryZh||work?.category||'项目'];
  }
  const add = (parent,tag,css) => {
    const el = document.createElement(tag);
    el.className = css;
    parent.append(el);
    return el;
  };
  const controls = add(works,'div','folio-index');
  const strip = add(controls,'div','folio-strip');
  const extended=count>3;
  works.classList.toggle('long-list',extended);
  works.style.setProperty('--folios',count);
  const live = add(works,'div','folio-live');
  live.setAttribute('aria-live','polite');
  live.setAttribute('aria-atomic','true');
  works.setAttribute('role','group');
  works.setAttribute('aria-labelledby','project-title');

  const thumbs = cards.map((card,i) => {
    const title = card.querySelector('.project-title');
    const body = add(card,'div','folio-body');
    const tag = add(body,'div','folio-kicker mono');
    add(tag,'span','folio-tag');
    tag.append(title.querySelector('.mono'));
    body.append(title,card.querySelector('p'),card.querySelector('.under'));
    const poster = card.querySelector('.poster');
    if (!poster.querySelector('.caption')) add(poster,'span','caption mono');
    const button = add(strip,'button','folio-thumb');
    button.type = 'button';
    button.setAttribute('aria-controls',card.id);
    const preview = add(button,'canvas','folio-preview');
    preview.width = 240;
    preview.height = 160;
    preview.setAttribute('aria-hidden','true');
    add(button,'span','folio-thumb-title');
    const art = card.querySelector('.poster canvas');
    function copy(){
      if (!art.width || !art.height) return;
      const ctx = preview.getContext('2d');
      if (ctx) ctx.drawImage(art,0,0,240,160);
    }
    art.addEventListener('plate-ready',copy);
    requestAnimationFrame(copy);
    button.onclick = () => choose(i);
    return button;
  });
  // A native jump list lets a long catalog stay compact even on phones.
  const slot = add(controls,'div','folio-jump');
  const counter = add(slot,'span','folio-count mono');
  counter.setAttribute('aria-hidden','true');
  const picker = extended ? add(slot,'select','folio-chooser') : null;
  if(picker){
    cards.forEach((_,i)=>picker.add(new Option('',String(i))));
    picker.onchange=()=>choose(picker.selectedIndex);
  }
  const arrows = [-1,1].map(step => {
    const button = add(controls,'button','folio-arrow');
    button.type = 'button';
    button.innerHTML='<svg class="ic" aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12H21M13 4L21 12L13 20"/></svg>';
    button.onclick = () => choose(current+step);
    return button;
  });

  let current = -1;
  function translate() {
    controls.setAttribute('role','group');
    controls.setAttribute('aria-label',lang('Choose a project','选择项目'));
    arrows[0].setAttribute('aria-label',lang('Previous project','上一个项目'));
    arrows[1].setAttribute('aria-label',lang('Next project','下一个项目'));
    if(picker)picker.setAttribute('aria-label',lang('Jump to project','跳转到项目'));
    cards.forEach((card,i)=>{
      const [a,b,c,d,e,f] = labels(card);
      card.querySelector('.folio-tag').textContent = lang(a,b);
      card.querySelector('.caption').textContent = numbered(i+1)+' / '+lang(e,f);
      thumbs[i].querySelector('span').textContent = lang(c,d);
      const title=card.querySelector('h3').textContent.trim();
      thumbs[i].setAttribute('aria-label',lang('Show ','显示项目 ')+title);
      if(picker)picker.options[i].textContent=numbered(i+1)+' · '+title;
    });
    if (current >= 0) describe();
  }
  function describe(){
    counter.innerHTML='<b>'+numbered(current+1)+'</b> / '+numbered(count);
    if(picker)picker.selectedIndex=current;
    live.textContent = (current+1)+' / '+count+' · '+cards[current].querySelector('h3').textContent;
  }
  function revealThumb(i,instant=false){
    if(strip.scrollWidth<=strip.clientWidth)return;
    const b=thumbs[i].getBoundingClientRect(),r=strip.getBoundingClientRect();
    const delta=b.left<r.left+6?b.left-r.left-6:b.right>r.right-6?b.right-r.right+6:0;
    if(Math.abs(delta)>.75)strip.scrollTo({left:strip.scrollLeft+delta,behavior:instant||quiet()?'instant':'smooth'});
  }

  // Keep the full written case list in the normal flow. Only the illustration
  // shares a location on large displays. A scroll can stop at any aperture.
  controls.before(live);
  works.prepend(controls);
  works.classList.add('showcase');
  const posters=cards.map(el=>el.querySelector('.poster'));
  const texts=cards.map(el=>el.querySelector('.folio-body'));
  const quiet=()=>motion.matches||root.classList.contains('frozen');
  const clamp=x=>Math.min(1,Math.max(0,x));
  let wide=false,frame=0,mid=0,anchor=0,following=false;
  // A focused chooser can scroll into view between keyboard/touch commands.
  // Preserve its selection until the reader steers the page themselves.
  function steer(){following=false;schedule()}
  for(const name of ['wheel','touchmove','pointerdown','hashchange'])window.addEventListener(name,e=>{
    if(name==='pointerdown'&&controls.contains(e.target))return;
    steer();
  },{passive:true});
  window.addEventListener('keydown',e=>{if(!e.defaultPrevented&&['Tab','PageUp','PageDown','Home','End','ArrowUp','ArrowDown',' '].includes(e.key))steer()});
  cards.forEach((el,i)=>el.style.setProperty('--row',i+2));
  function select(id){
    if(id!==current){
      current=id;
      cards.forEach((el,i)=>{
        el.classList.toggle('folio-on',i===id);
        thumbs[i].setAttribute('aria-pressed',String(i===id));
      });
      describe();revealThumb(id);
    }
  }
  function tick(){
    frame=0;
    const b=works.getBoundingClientRect();
    if(b.bottom<0||b.top>innerHeight)return;
    const rows=texts.map(el=>el.getBoundingClientRect());
    const gaps=rows.map(r=>r.top+r.height*.5-mid);
    let id=0;
    for(let i=1;i<gaps.length;i++)if(gaps[i]+gaps[i-1]<0)id=i;
    if(!following||current<0)select(id);
    if(following&&Math.abs(scrollY-anchor)<3&&!controls.contains(document.activeElement))following=false;
    const apertures=gaps.map((gap,i)=>{
      if(!wide||!i)return 1;
      if(quiet())return Number(i<=current);
      const v=clamp(.5-(gap+gaps[i-1])/Math.min(innerHeight*.8,rows[i].height*1.35));
      return v*v*(3-2*v);
    });
    for(let i=0;i<count;i++){
      const p=posters[i],f=apertures[i];
      // Both sides of the reveal should open the exact illustration clicked.
      const covered=wide&&(f===0||apertures[i+1]===1);
      if(p.inert!==covered)p.inert=covered;
      if(extended)p.style.visibility=covered?'hidden':'';
      p.tabIndex=wide&&i!==current?-1:0;
      p.style.clipPath=f>=1?'':f<=0?'inset(50%)':'circle('+(f*87)+'% at '+(i%2?'25% 28%':'75% 72%')+')';
      if(wide){
        p.style.pointerEvents=p.inert?'none':'auto';
        p.style.zIndex=i+1;
      }else{p.style.pointerEvents='';p.style.zIndex=''}
      const mx=wide&&!quiet()?Math.max(-1,Math.min(1,gaps[i]/innerHeight)):0;
      texts[i].style.setProperty('--dist',Math.abs(mx).toFixed(3));
      p.style.setProperty('--arc',(1-f).toFixed(4));
      const active=!wide||Math.abs(gaps[i])<innerHeight*.85||i===current;
      if(active!==(p.dataset.active==='true')){
        p.dataset.active=active;
        p.querySelector('canvas').dispatchEvent(new CustomEvent('plate-active',{detail:active}));
      }
    }
  }
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(tick)};
  function shape(){
    const bar=document.querySelector('.mast').offsetHeight;
    const pinned=extended&&innerHeight>560;
    works.classList.toggle('pinned-index',pinned);
    const rail=pinned?controls.offsetHeight:0;
    wide=innerWidth>760&&works.clientWidth*.54/1.5<innerHeight-bar-rail-20;
    works.classList.toggle('read-through',wide);
    mid=.5*(innerHeight+bar+rail);
    works.style.setProperty('--dock',Math.round(mid-.5*posters[0].offsetHeight)+'px');
    select(Math.max(current,0));revealThumb(current,true);schedule();
  }
  function choose(next,immediate=false){
    const id=(next+count)%count;
    following=true;select(id);
    const el=wide?texts[id]:cards[id];
    const top=el.getBoundingClientRect().top+scrollY;
    const dest=wide?top+el.offsetHeight*.5-mid:top-(2*mid-innerHeight)-22;
    anchor=Math.round(dest);
    scrollTo({top:dest,behavior:immediate||quiet()?'instant':'smooth'});
    schedule();
  }
  function route(){
    const id=cards.findIndex(c=>location.hash==='#'+c.id);
    if(id!==-1)requestAnimationFrame(()=>choose(id,true));
  }
  translate();shape();route();
  window.addEventListener('hashchange',route);window.addEventListener('load',route,{once:true});
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',shape);
  window.addEventListener('focusin',e=>{const i=texts.findIndex(t=>t.contains(e.target));if(i>=0&&wide&&e.target.matches(':focus-visible'))choose(i,true)});
  new MutationObserver(()=>{translate();shape()}).observe(root,{attributes:true,attributeFilter:['lang','class']});
  new ResizeObserver(shape).observe(works);
  motion.addEventListener('change',shape);
  works.addEventListener('keydown',e=>{
    if(e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.target===picker) return;
    const base=thumbs.includes(e.target)?thumbs.indexOf(e.target):current;
    const index = {ArrowLeft:base-1,ArrowRight:base+1,Home:0,End:cards.length-1}[e.key];
    if (typeof index !== 'number') return;
    e.preventDefault();
    const tab = thumbs.includes(e.target);
    choose(index);
    if (tab) thumbs[current].focus({preventScroll:true});
  });

  // Only the artwork owns horizontal swipes. Keep natural page scroll and pinch zoom.
  let start, eatClick = 0;
  for (const [i,card] of cards.entries()) {
    const poster = card.querySelector('.poster');
    poster.addEventListener('pointerdown',e=>{
      if (e.button!==0 || !e.isPrimary) return;
      start={id:e.pointerId,x:e.clientX,y:e.clientY};
      eatClick=0;
      poster.setPointerCapture(e.pointerId);
    });
    poster.addEventListener('pointercancel',()=>{start=null});
    poster.addEventListener('pointerup',e=>{
      if(!start || start.id!==e.pointerId) return;
      const dx=e.clientX-start.x, dy=e.clientY-start.y;
      start=null;
      if(Math.abs(dx)<42 || Math.abs(dx)<Math.abs(dy)*1.5) return;
      eatClick=performance.now()+450;
      choose((wide?current:i)-Math.sign(dx));
    });
  }
  works.addEventListener('click',e=>{
    if(e.detail && e.target.closest('.poster') && performance.now()<eatClick) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  },true);

})();
