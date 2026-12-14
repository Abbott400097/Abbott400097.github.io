/* Project the front planes of three small solids directly onto the live studies.
   The temporary drawing surface, guides and observers retire after one pass. */
(()=>{
 'use strict';
 const root=document.documentElement,section=document.querySelector('#more-work');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),stack=matchMedia('(max-width:800px)');
 const forced=matchMedia('(forced-colors:active)');
 const paused=()=>root.classList.contains('frozen')||reduce.matches||forced.matches;
 if(!section||paused()||!window.IntersectionObserver)return;
 const row=section.querySelector('.ed-row');
 const items=Array.from(row.querySelectorAll('article'),(article,id)=>({
   id,article,scene:article.querySelector('.ed-scene'),art:article.querySelector('.ed-scene canvas'),copy:[...article.querySelectorAll('h4,p,.ed-links')]
 }));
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
     if(!canvas&&entry.intersectionRatio>.016)start();
   },{threshold:[0,.02]});
   function finish(){
     if(finished)return;
     finished=true;
     io.disconnect();cancelAnimationFrame(frame);
     canvas?.remove();
     for(const item of group){
       item.art.style.removeProperty('clip-path');
       item.scene.style.removeProperty('background-color');
       item.scene.style.removeProperty('opacity');
       for(const node of item.copy){
         node.style.removeProperty('opacity');
         node.style.removeProperty('translate');
       }
     }
     host.removeEventListener('focusin',finish);
     host.removeEventListener('pointerdown',finish,true);
     stack.removeEventListener('change',finish);
     window.removeEventListener('resize',finish);
   }
   function start(){
     if(finished||paused()||host.contains(document.activeElement))return finish();
     const bounds=host.getBoundingClientRect(),height=target.offsetHeight,width=bounds.width;
     if(height<10||bounds.top<-.15*height)return finish();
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
       const lag=mobile?0:[65,0,136][item.id];
       const unit=Math.min(25,w*.056);
       // The two outboard paths leave the point above the middle work.
       // A small lead in Z offsets the central cube before the split.
       function center(u){
         const v=smooth(0,.73,u);
         return [mix(width/2,cx,v)+(side||1)*w*.12*sin(PI*v),
           mix(unit*.86,cy,v)+height*(side===0?.12:-.13)*sin(PI*v)];
       }
       function line(points,col,alpha,size=1,fill=false){
         if(alpha<.002)return;
         g.globalAlpha=clamp(alpha);g.beginPath();g.moveTo(...points[0]);
         for(let i=1;i<points.length;i++)g.lineTo(...points[i]);
         if(fill){g.fillStyle=col;g.fill()}
         else{g.strokeStyle=col;g.lineWidth=size;g.stroke()}
       }
       function draw(t){
         const u=(t-lag)/1080;
         const appear=smooth(0,.148,u),open=smooth(.39,1.04,u),finish=smooth(1.04,1.32,u);
         const power=appear*(1-finish),[x,y]=center(u);
         const yaw=(1-open)*(.75+1.1*(1-smooth(0,.52,u)))*(side||-1);
         const pitch=(1-open)*(-.46-.64*(1-smooth(.1,.61,u)));
         const roll=(1-open)*(.28+1.05*(1-smooth(.04,.6,u)))*(side||1);
         const rx=mix(unit,w*.5,open)*appear,ry=mix(unit,height*.5,open)*appear,rz=unit*(1-open)*appear;
         const vector=(a,b,c)=>{
           const X=a*cos(yaw)+c*sin(yaw),Z=c*cos(yaw)-a*sin(yaw);
           const Y=b*cos(pitch)-Z*sin(pitch),D=Z*cos(pitch)+b*sin(pitch);
           const f=1/(1-D/(w*1.8));
           return [x+f*(X*cos(roll)-Y*sin(roll)),y+f*(Y*cos(roll)+X*sin(roll))];
         };
         const plane=z=>[vector(-rx,-ry,z),vector(rx,-ry,z),vector(rx,ry,z),vector(-rx,ry,z)];
         const front=plane(rz),back=plane(-rz);
         // Existing accessible range controls and artwork stay in place.
         item.art.style.clipPath=open>=1?'none':'polygon('+front.map(([a,b])=>(a-x0).toFixed(2)+'px '+b.toFixed(2)+'px').join(',')+')';
         item.scene.style.opacity=smooth(.48,.84,u);
         item.copy.forEach((el,i)=>{
           const p=smooth(.74+i*.095,1.13+i*.095,u);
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
       }
       return draw;
     });
     host.append(canvas);
     window.addEventListener('resize',finish);
     const startTime=performance.now(),speed=mobile?2.1:1;
     function tick(now){
       const t=(now-startTime)*speed;
       if(paused()||t>=1600||document.hidden||finished)return finish();
       g.clearRect(-12,-18,width+24,height+36);
       for(const draw of phases)draw(t);
       frame=requestAnimationFrame(tick);
     }
     tick(startTime);
   }
   stack.addEventListener('change',finish);
   host.addEventListener('focusin',finish);
   host.addEventListener('pointerdown',finish,true);
   io.observe(host);
 }
})();
