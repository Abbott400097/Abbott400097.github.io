/* Resolve the public registry before the gallery, language switch and globe start.
   A project id is a permanent save key. The array is only its display order. */
(()=>{
  'use strict';
  const works=[], ids=new Set(), tools=window.networkTools;
  const text=value=>typeof value==='string'?value.trim():'';
  const safeLink=value=>{
    if(!text(value))return false;
    if(/^#[\w-]+$/.test(value)){
      const detail=value.match(/^#([\w-]+)-details$/);
      return !!(document.getElementById(value.slice(1))||
        detail&&document.querySelector('[data-detail="'+detail[1]+'"]'));
    }
    try{return new URL(value).protocol==='https:'}catch{return false}
  };
  for(const raw of window.networkWorks){
    const id=raw?.id,section=raw?.section??'build';
    if(typeof id!=='string'||id!==text(id)||!/^[a-z][a-z0-9-]*$/.test(text(id))||ids.has(id)||!text(raw.name)||!text(raw.en)||
       !safeLink(raw.link)||!['native','selected','build','orbit'].includes(section)||
       (section!=='native'&&document.getElementById('card-'+id))){
      console.warn('Skipped incomplete or duplicate project',id);
      continue;
    }
    ids.add(id);
    const list=Array.isArray(raw.tools)?[...new Set(raw.tools.map(text).filter(Boolean))]:[];
    works.push({...raw,id,section,zh:text(raw.zh)||raw.name,cn:text(raw.cn)||raw.en,tools:list});
    for(const item of list){
      if(Object.prototype.hasOwnProperty.call(tools,item))continue;
      Object.defineProperty(tools,item,{enumerable:true,value:[
        'Explore the projects that use '+item+'.','探索使用 '+item+' 的项目。'
      ]});
    }
  }
  window.networkWorks=works;
  function append(parent,tag,cls='',en='',zh=en){
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(en){
      // site.js supports rich text for native records. Registry copy stays plain.
      el.textContent=zh;el.dataset.zh=el.innerHTML;el.textContent=en;
    }
    parent.append(el);return el;
  }
  function anchor(parent,cls,url){
    const a=append(parent,'a',cls);a.href=url;
    if(url.startsWith('https:')){a.target='_blank';a.rel='noopener'}
    return a;
  }
  function link(parent,url,en,zh){
    const a=anchor(parent,'under',url);
    append(a,'span','',en,zh);
    a.insertAdjacentHTML('beforeend','<svg class="ic" aria-hidden="true"><use href="#ne"/></svg>');
  }
  // Each id has its own two-frequency drawing. Only redraw on interaction.
  function illustrate(a,item){
    const art=append(a,'canvas'),ctx=art.getContext('2d');
    art.width=960;art.height=600;art.setAttribute('aria-hidden','true');
    const seed=Array.from(item.id).reduce((v,k)=>Math.imul(31,v)+k.charCodeAt(0)>>>0,17);
    const palette=[['#132b40','#f3a176','#ffdfaa'],['#113332','#7cccb4','#ffcb9b'],
                   ['#2f243c','#de96a4','#ffe1ac'],['#142344','#92b6ed','#ffae69']][seed%4];
    const [bg,ink,foil]=palette;
    const TAU=Math.PI*2,loops=2+seed%5,wave=1+(seed>>>5)%3,phase=(seed>>>10)%360*TAU/360;
    let image=null,change=0,frame=0;
    function draw(){
      frame=0;ctx.globalAlpha=1;
      if(image){
        const fit=Math.max(art.width/image.width,art.height/image.height);
        const w=image.width*fit,h=image.height*fit;
        ctx.drawImage(image,(960-w)/2,(600-h)/2,w,h);
      }else{
        ctx.fillStyle=bg;ctx.fillRect(0,0,960,600);
        ctx.fillStyle=ink;ctx.globalAlpha=.29;
        for(let x=0;x<960;x+=30)for(let y=0;y<600;y+=30)ctx.fillRect(x,y,2,2);
        ctx.save();ctx.translate(480,300);ctx.rotate(-.37+change*.25);
        for(let j=0;j<38;j++){
          const t=j/37,u=t*2-1;
          ctx.beginPath();
          for(let k=0;k<=240;k++){
            const a=k*TAU/240;
            const r=186+48*Math.cos(loops*a+phase+t*3+change)+18*Math.sin(wave*a+change*2)+18*u;
            ctx.lineTo(r*1.36*Math.cos(a)+82*u,r*.83*Math.sin(a)+44*u);
          }
          ctx.globalAlpha=j%9===0?1:.27+.38*t;
          ctx.strokeStyle=j%9===0?foil:ink;ctx.lineWidth=j%9===0?2.3:1.3;ctx.stroke();
        }
        ctx.restore();ctx.globalAlpha=1;
        ctx.fillStyle=foil;ctx.beginPath();
        ctx.moveTo(480,276);ctx.lineTo(489,300);ctx.lineTo(480,324);ctx.lineTo(471,300);
        ctx.closePath();ctx.fill();
      }
      art.dispatchEvent(new Event('plate-ready'));
    }
    draw();
    if(/^assets\/[\w./-]+\.(webp|png|jpe?g|avif)$/i.test(item.cover)&&!item.cover.includes('..')){
      const source=new Image();
      source.onload=()=>{image=source;draw()};source.src=item.cover;
    }
    const still=matchMedia('(prefers-reduced-motion: reduce)');
    function adjust(x){
      if(image||still.matches||document.documentElement.classList.contains('frozen'))return;
      change=x;
      if(!frame)frame=requestAnimationFrame(draw);
    }
    a.addEventListener('pointermove',e=>{
      if(e.pointerType==='mouse')adjust((e.clientX-a.getBoundingClientRect().left)/a.clientWidth-.5);
    });
    a.addEventListener('pointerleave',()=>adjust(0));
  }
  let builds;
  for(const item of works){
    const selected=item.section==='selected';
    if(!selected&&item.section!=='build')continue;
    if(!selected&&!builds)builds=append(document.querySelector('#more-work'),'div','catalog-builds');
    const card=append(selected?document.querySelector('.works'):builds,'article',selected?'work':'publication');
    card.id='card-'+item.id;card.dataset.projectId=item.id;
    const poster=anchor(card,selected?'poster':'catalog-image',item.link);
    const heading=selected?append(card,'div','project-title'):card;
    const title=append(heading,selected?'h3':'h4');title.id='heading-'+item.id;
    poster.setAttribute('aria-labelledby',title.id);
    if(selected){
      append(anchor(title,'',item.link),'span','',item.name,item.zh);
      append(heading,'span','mono',String(item.year||''));
      append(poster,'span','corner').innerHTML='<svg class="ic" aria-hidden="true"><use href="#ne"/></svg>';
    }else append(title,'span','',item.name,item.zh);
    illustrate(poster,item);
    append(card,'p','',item.en,item.cn);
    const links=selected?card:append(card,'div','ed-links');
    link(links,item.link,'Open project','查看项目');
    if(!selected&&item.source!==item.link&&safeLink(item.source))link(links,item.source,'Source','源码');
  }
})();
