/* Enhance the three static articles without changing their URLs or detail handlers. */
(() => {
  'use strict';
  const works = document.querySelector('.works');
  if (!works) return;
  const cards = [...works.querySelectorAll('article.work')];
  if (cards.length !== 3) return;
  const root = document.documentElement;
  const lang = (en,zh) => root.lang.startsWith('zh') ? zh : en;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const labels = [
    ['Robot learning','机器人学习','Shadow Hand','Shadow Hand','20 actuators','20 个执行器'],
    ['Machine learning','机器学习','Models','基础模型','Autograd','自动微分'],
    ['Data visualization','数据可视化','SignalMap','SignalMap','Chapel Hill','教堂山']
  ];
  const add = (parent,tag,css) => {
    const el = document.createElement(tag);
    el.className = css;
    parent.append(el);
    return el;
  };
  const controls = add(works,'div','folio-index');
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
    const button = add(controls,'button','folio-thumb');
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
  const counter = add(controls,'span','folio-count mono');
  counter.setAttribute('aria-hidden','true');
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
    cards.forEach((card,i)=>{
      const [a,b,c,d,e,f] = labels[i];
      card.querySelector('.folio-tag').textContent = lang(a,b);
      card.querySelector('.caption').textContent = '0'+(i+1)+' / '+lang(e,f);
      thumbs[i].querySelector('span').textContent = lang(c,d);
      thumbs[i].setAttribute('aria-label',lang('Show ','显示项目 ')+card.querySelector('h3').textContent);
    });
    if (current >= 0) describe();
  }
  function describe(){
    counter.innerHTML='<b>0'+(current+1)+'</b> / 03';
    live.textContent = (current+1)+' / 3 · '+cards[current].querySelector('h3').textContent;
  }
  function choose(next, immediate = false) {
    const id = (next+cards.length)%cards.length;
    if (current===id) return;
    const old = cards[current], el = cards[id];
    const forward = next > current;
    const entered = !immediate && !motion.matches;
    const focusCard = old?.contains(document.activeElement);
    current=id;
    cards.forEach((item,i)=>{
      item.inert = i!==id;
      item.classList.toggle('folio-on',i===id);
      item.setAttribute('aria-hidden',String(i!==id));
      thumbs[i].setAttribute('aria-pressed',String(i===id));
      item.querySelector('canvas').dispatchEvent(new CustomEvent('plate-active',{detail:i===id}));
    });
    describe();
    if (focusCard) el.querySelector('.poster').focus({preventScroll:true});
    if (!entered || !el.animate) return;
    const wipe = forward ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';
    const ease = 'cubic-bezier(.22,.78,.2,1)';
    const poster = el.querySelector('.poster');
    poster.getAnimations().forEach(a=>a.cancel());
    poster.animate([{clipPath:wipe},{clipPath:'inset(0 0 0 0)'}],{duration:610,easing:ease});
    [...el.querySelector('.folio-body').children].forEach((line,i)=>{
      line.getAnimations().forEach(a=>a.cancel());
      line.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:530,delay:45*i,easing:ease,fill:'backwards'});
    });
  }
  works.classList.add('showcase');
  translate();
  new MutationObserver(translate).observe(root,{attributes:true,attributeFilter:['lang']});
  const route = () => {
    const id = cards.findIndex(c=>location.hash==='#'+c.id || c.querySelector('h3 a').hash===location.hash);
    if (id>=0 || current===-1) choose(Math.max(0,id),true);
  };
  route();
  window.addEventListener('hashchange',route);
  works.addEventListener('keydown',e=>{
    if(e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const index = {ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:cards.length-1}[e.key];
    if (typeof index !== 'number') return;
    e.preventDefault();
    const tab = thumbs.includes(e.target);
    choose(index);
    if (tab) thumbs[current].focus({preventScroll:true});
  });

  // Only the artwork owns horizontal swipes. Keep natural page scroll and pinch zoom.
  let start, eatClick = 0;
  for (const card of cards) {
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
      choose(current-Math.sign(dx));
    });
  }
  works.addEventListener('click',e=>{
    if(e.detail && e.target.closest('.poster') && performance.now()<eatClick) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  },true);
})();
