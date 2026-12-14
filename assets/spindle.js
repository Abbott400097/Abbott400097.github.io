/* Project the front planes of three small solids directly onto the live studies.
   The temporary drawing surface, guides and observers retire after one pass. */
(()=>{
 'use strict';
 const root=document.documentElement,section=document.querySelector('#more-work');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),stack=matchMedia('(max-width:800px)');
 const forced=matchMedia('(forced-colors:active)');
 const paused=()=>root.classList.contains('frozen')||reduce.matches||forced.matches;
 if(!section||!window.IntersectionObserver)return;
 const row=section.querySelector('.ed-row');
 const items=Array.from(row.querySelectorAll('article'),(article,id)=>({
   id,article,scene:article.querySelector('.ed-scene'),art:article.querySelector('.ed-scene canvas'),copy:[...article.querySelectorAll('h4,p,.ed-links')]
 }));
 const replay=document.createElement('button');
 replay.type='button';replay.className='spindle-repeat';
 replay.innerHTML='<svg class="ic" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/></svg><span></span>';
 row.id=row.id||'assembly';replay.setAttribute('aria-controls',row.id);
 section.querySelector('.ed-head').append(replay);
 const zh=()=>root.lang.startsWith('zh');
 const l=(en,cn)=>zh()?cn:en;
 function label(){
   replay.title=l('Replay the assembly','重播组装动画');
   replay.setAttribute('aria-label',replay.title);
   replay.lastChild.textContent=l('Replay','重播');
   replay.hidden=paused();
 }
 label();
 const sound=name=>document.dispatchEvent(new CustomEvent('studio-tone',{detail:{name}}));
 const runs=new Set();
 const stop=()=>{for(const finish of runs)finish()};
 function configure(manual=false){
   stop();label();if(paused())return;
   const mobile=stack.matches;
 const clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t;
 const smooth=(a,b,x)=>{const f=clamp((x-a)/(b-a));return f*f*(3-2*f)};
 const {sin,cos,PI}=Math;
 const light=['#ffc675','#ff8ba5','#74fbe1'],ink=['#ab5c08','#c93855','#00796e'];
 const groups=mobile?items.map(i=>[i]):[items];
 for(const group of groups){
   const host=mobile?group[0].article:row;
   const target=group[0].scene;
   let canvas,frame=0,finished=false;
   const io=new IntersectionObserver(([entry])=>{
     if(!entry.isIntersecting){if(canvas)finish();return}
     if(!canvas&&entry.intersectionRatio>=.19)start();
   },{threshold:[0,.19]});
   runs.add(finish);
   let span=0;
   const resized=()=>{if(canvas&&Math.abs(host.clientWidth-span)>1)finish()};
   function finish(){
     if(finished)return;
     finished=true;
     io.disconnect();runs.delete(finish);cancelAnimationFrame(frame);
     canvas?.remove();
     for(const item of group){
       item.art.style.removeProperty('clip-path');
       item.art.style.removeProperty('transform');
       item.scene.style.removeProperty('background-color');
       item.scene.style.removeProperty('opacity');
       for(const node of item.copy){
         node.style.removeProperty('opacity');
         node.style.removeProperty('translate');
       }
     }
     host.removeEventListener('focusin',finish);
     host.removeEventListener('pointerdown',finish,true);
     window.removeEventListener('resize',resized);
   }
   function start(){
     if(finished||paused()||host.contains(document.activeElement))return finish();
     const bounds=host.getBoundingClientRect(),height=target.offsetHeight,width=bounds.width;
     if(height<10||bounds.top<-.35*height||document.hidden)return finish();
     span=host.clientWidth;
     canvas=document.createElement('canvas');canvas.className='spindle-pass';
     canvas.setAttribute('aria-hidden','true');
     const g=canvas.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1);
     if(!g)return finish();
     canvas.width=Math.round((width+24)*dpr);canvas.height=Math.round((height+36)*dpr);
     canvas.style.height=height+36+'px';
     g.setTransform(dpr,0,0,dpr,12*dpr,18*dpr);
     g.lineJoin='round';g.lineCap='round';
     const dark=root.dataset.theme==='dark';
     const phases=group.map(item=>{
       item.scene.style.backgroundColor='transparent';
       const r=item.scene.getBoundingClientRect();
       const side=mobile?0:item.id-1,x0=r.left-bounds.left,w=r.width;
       const cx=x0+w/2,cy=height/2;
       const color=(dark?light:ink)[item.id],rim=light[item.id];
       const lag=mobile?0:[0,95,164][item.id];
       const unit=Math.min(25,w*.056);
       // The two outboard paths leave the point above the middle work.
       // A small lead in Z offsets the central cube before the split.
       function center(u){
         const v=smooth(0,.70,u);
         return [mix(width/2+side*unit*2,cx,v)+(side||1)*w*.11*sin(PI*v),
           mix(unit*1.05,cy,v)+height*(side===0?.12:-.13)*sin(PI*v)];
       }
       function line(points,col,alpha,size=1,fill=false){
         if(alpha<.002)return;
         g.globalAlpha=clamp(alpha);g.beginPath();g.moveTo(...points[0]);
         for(let i=1;i<points.length;i++)g.lineTo(...points[i]);
         if(fill){g.fillStyle=col;g.fill()}
         else{g.strokeStyle=col;g.lineWidth=size;g.stroke()}
       }
       const flipX=item.id===0?1:-1,flipY=item.id===1?-1:1;
       const corner=[0,2,1][item.id];
       function tag(text,tx,ty,fill,fg,alpha){
         g.save();g.globalAlpha=clamp(alpha);
         g.font='500 '+(w<252?10:11)+'px Plex,monospace';
         g.textBaseline='middle';g.textAlign='center';
         const ww=Math.ceil(g.measureText(text).width)+16,hh=w<252?19:21;
         g.fillStyle=fill;
         g.beginPath();
         if(g.roundRect)g.roundRect(tx-ww/2,ty-hh/2,ww,hh,5);
         else g.rect(tx-ww/2,ty-hh/2,ww,hh);
         g.fill();g.fillStyle=fg;g.fillText(text,tx,ty+.5);g.restore();
       }
       function cursor(u,front,alpha){
         const [a,b]=front[corner];
         const reach=smooth(.13,.53,u),depart=smooth(1.73,1.97,u);
         const tx=mix(x0+w*(flipX>0?.1:.90),a,reach)+flipX*(w*.12*sin(PI*reach)+w*.21*depart);
         const ty=mix(height*(flipY>0?.53:.72),b,reach)-flipY*.15*height*sin(PI*reach)+flipY*.12*height*depart;
         const grab=smooth(.51,.57,u)*(1-smooth(.57,.68,u));
         const click=smooth(1.54,1.62,u)*(1-smooth(1.62,1.7,u));
         const k=(1-.24*(grab+click))*(w<255?.84:1);
         const dx=flipX,dy=flipY;
         // One pointer pulls each face. Tags sit on the inside of the
         // selected handles and never cross the neighbouring column.
         const name=[l('Atlas','名人堂'),l('Twin','分身'),l('Frames','插帧')][item.id];
         const tagWidth=zh()?31:33;
         const cx=Math.max(x0+tagWidth+6,Math.min(x0+w-tagWidth-6,tx+dx*(tagWidth+14)));
         const cy=Math.max(15,Math.min(height-15,ty+dy*31));
         const pass=alpha*smooth(.1,.3,u)*(1-smooth(1.8,1.97,u));
         const fill=dark||u>.68?rim:color,fg=dark||u>.68?'#0a1222':'#ffffff';
         g.save();
         g.shadowColor='#03061266';g.shadowBlur=6;g.shadowOffsetY=2;
         tag(name,cx,cy,fill,fg,pass);
         g.translate(tx,ty);g.scale(k*dx,k*dy);g.rotate(.14*sin(PI*reach));
         const tip=[[0,0],[19.5,8.2],[11.6,10.6],[8.2,19.7],[0,0]];
         line(tip,fg,pass,3);line(tip,fill,pass,1,true);
         g.restore();
         const snap=smooth(1.59,1.88,u);
         if(snap>0&&snap<1){
           g.globalAlpha=alpha*(1-snap);
           g.strokeStyle=color;g.lineWidth=1.5;
           g.beginPath();g.arc(tx,ty,5+snap*24,0,2*PI);g.stroke();
         }
       }
       function measure(u,front,alpha){
         const v=smooth(.89,1.04,u)*(1-smooth(1.68,1.83,u))*alpha;
         if(v<.003)return;
         const [[left,top],,[right,bottom]]=front;
         const axis=flipY>0?bottom-23:top+23;
         const begin=left+10,end=right-10;
         const ww=Math.round(right-left),hh=Math.round(bottom-top);
         const length=ww+' × '+hh;
         const center=(begin+end)*.5;
         // A true measurement of this moving frame, in CSS pixels.
         line([[begin,axis],[end,axis]],rim,v*.94,1.2);
         for(let n=0;n<=24;n++){
           const x=mix(begin,end,n/24),h=n%6===0?5.6:2.5;
           line([[x,axis-h],[x,axis+h]],rim,v*.82);
         }
         const hnd=flipX>0?left:right;
         g.save();g.setLineDash([3,4]);
         line([[hnd,-9],[hnd,height+9]],color,v*.83,1);
         line([[x0-6,top],[x0+w+6,top]],color,v*.7,1);
         line([[x0-6,bottom],[x0+w+6,bottom]],color,v*.7,1);
         g.restore();
         for(const [tx,ty] of front){
           g.fillStyle='#0b1223';g.strokeStyle=rim;g.lineWidth=1.2;g.globalAlpha=v;
           g.fillRect(tx-3,ty-3,6,6);g.strokeRect(tx-3,ty-3,6,6);
         }
         tag(length,center,axis,'#0b1322',rim,v);
       }
       function draw(t){
         const u=(t-lag)/1300;
         const appear=smooth(0,.135,u),open=smooth(.42,1.03,u),finish=smooth(1.71,1.99,u);
         const power=appear*(1-finish),[mx,my]=center(u);
         // The first pull stops just inside the slot. Measure the live width,
         // align the baseline, then close the remaining gap in two strokes.
         const fit=.84*smooth(1.18,1.43,u)+.16*smooth(1.50,1.63,u);
         const inset=smooth(.59,.97,u)*(1-fit),scale=1-.133*inset;
         const nudge=side||1;
         const px=w*.031*inset*nudge,py=height*.037*inset*(side===0?-1:1);
         const x=mx+px,y=my+py;
         const yaw=(1-open)*(.75+1.1*(1-smooth(0,.52,u)))*(side||-1);
         const pitch=(1-open)*(-.46-.64*(1-smooth(.1,.61,u)));
         const roll=(1-open)*(.28+1.05*(1-smooth(.04,.6,u)))*(side||1);
         const rx=mix(unit,w*.5*scale,open)*appear,ry=mix(unit,height*.5*scale,open)*appear,rz=unit*(1-open)*appear;
         const vector=(a,b,c)=>{
           const X=a*cos(yaw)+c*sin(yaw),Z=c*cos(yaw)-a*sin(yaw);
           const Y=b*cos(pitch)-Z*sin(pitch),D=Z*cos(pitch)+b*sin(pitch);
           const f=1/(1-D/(w*1.8));
           return [x+f*(X*cos(roll)-Y*sin(roll)),y+f*(Y*cos(roll)+X*sin(roll))];
         };
         const plane=z=>[vector(-rx,-ry,z),vector(rx,-ry,z),vector(rx,ry,z),vector(-rx,ry,z)];
         const front=plane(rz),back=plane(-rz);
         // Existing accessible range controls and artwork stay in place.
         item.art.style.transform='translate('+px.toFixed(2)+'px,'+py.toFixed(2)+'px) scale('+scale.toFixed(5)+')';
         item.art.style.clipPath=open>=1?'none':'polygon('+front.map(([a,b])=>(w/2+(a-cx-px)/scale).toFixed(2)+'px '+(cy+(b-cy-py)/scale).toFixed(2)+'px').join(',')+')';
         item.scene.style.opacity=smooth(.48,.84,u);
         item.copy.forEach((el,i)=>{
           const p=manual?1:smooth(.55+i*.075,.94+i*.075,u);
           el.style.opacity=p;el.style.translate='0 '+(12*(1-p)).toFixed(2)+'px';
         });
         if(power<=0)return;
         const stroke=power*(1-smooth(.54,.98,u));
         if(stroke>0){
           const trail=[];
           for(let i=0;i<=28;i++)trail.push(center(mix(Math.max(0,u-.46),u,i/28)));
           line(trail,color,.67*stroke,1.05);
           for(let j=4;j<28;j+=5){
             const [tx,ty]=trail[j],s=j/17;
             line([[tx-s,ty],[tx,ty-s],[tx+s,ty],[tx,ty+s]],color,stroke*.83,1,true);
           }
           line([...back,back[0]],color,.86*stroke);
           for(let k=0;k<4;k++){
             const m=(k+1)%4;
             line([front[k],back[k],back[m],front[m]],color,stroke*[.35,.2,.13,.53][k],1,true);
             line([front[k],back[k]],color,.88*stroke);
           }
           const face=g.createLinearGradient(...front[0],...front[2]);
           face.addColorStop(0,'#fff');face.addColorStop(.43,rim);face.addColorStop(1,color);
           line(front,face,stroke*.88,1,true);
           const inset=front.map(([a,b])=>[mix(a,x,.38),mix(b,y,.38)]);
           line([...inset,inset[0]],dark?'#fff':color,.77*stroke);
         }
         const glint=smooth(.54,.89,u)*(1-smooth(.93,1.19,u));
         if(glint>0){
           g.save();
           g.beginPath();front.forEach(([a,b])=>g.lineTo(a,b));g.closePath();g.clip();
           const pos=x0+w*(smooth(.54,1.18,u)*1.6-.3);
           const shine=g.createLinearGradient(pos-w*.2,cy,pos+w*.2,cy+w*.095);
           shine.addColorStop(0,rim+'00');shine.addColorStop(.58,rim+'62');shine.addColorStop(.61,'#ffffff9a');shine.addColorStop(1,rim+'00');
           g.fillStyle=shine;g.globalAlpha=glint*.65;
           g.fillRect(x0,-18,w,height+36);g.restore();
         }
         line([...front,front[0]],open>.32?rim:color,power,1.1);
         for(let k=0;k<4;k++){
           const [a,b]=front[k],s=mix(1.6,3,open)*power;
           line([[a-s,b],[a,b-s],[a+s,b],[a,b+s]],dark?'#fff':color,power,1,true);
           if(open>.35){
             const dx=k===0||k===3?-1:1,dy=k<2?-1:1;
             const v=power*smooth(.35,.9,open),r=5*v;
             line([[a+dx*r,b-dy*14*v],[a+dx*r,b+dy*r],[a-dx*14*v,b+dy*r]],color,v,1.35);
           }
         }
         measure(u,front,power);
         cursor(u,front,power);
       }
       return draw;
     });
     host.append(canvas);
     window.addEventListener('resize',resized);
     const startTime=performance.now();
     let sounded=false;
     function tick(now){
       const t=now-startTime;
       if(paused()||t>=2760||document.hidden||finished)return finish();
       if(t>2100&&!sounded){sound('tick');sounded=true}
       g.clearRect(-12,-18,width+24,height+36);
       for(const draw of phases)draw(t);
       frame=requestAnimationFrame(tick);
     }
     tick(startTime);
   }
   host.addEventListener('focusin',finish);
   host.addEventListener('pointerdown',finish,true);
   io.observe(target);
   if(manual){
     const box=target.getBoundingClientRect();
     if(box.top<innerHeight*.97&&box.bottom>0)start();
   }
  }
 }
 replay.onclick=()=>{if(!paused()){sound('view');configure(true)}};
 new MutationObserver(()=>{
   label();
   if(paused())stop();
 }).observe(root,{attributes:true,attributeFilter:['class','lang','data-theme']});
 row.addEventListener('focusin',stop,true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 stack.addEventListener('change',()=>configure());
 for(const q of [reduce,forced])q.addEventListener('change',()=>configure());
 configure();
})();
