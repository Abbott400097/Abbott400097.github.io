/* Each dot is a record. The surface consists only of contour strokes, so
   that every painted point and every visible label has a real destination. */
(()=>{
 'use strict';
 const section=document.querySelector('#connections'),root=document.documentElement;
 if(!section||!window.networkTools||!window.networkWorks)return;
 const $=s=>section.querySelector(s),cv=$('canvas'),c=cv.getContext('2d'),select=$('select');
 const N=networkWorks.length,records=[...networkWorks,...Object.entries(networkTools).map(([name,[en,cn]])=>({name,en,cn}))];
 const {sin,cos,PI,hypot,sqrt,atan2,exp,abs}=Math,tau=2*PI,cap=(x,l,h)=>Math.max(l,Math.min(h,x));
 const T=(en,cn)=>root.lang.startsWith('zh')?cn:en;
 const query=matchMedia('(prefers-reduced-motion: reduce)');
 const still=()=>query.matches||root.classList.contains('frozen');
 const audio=(name,node)=>document.dispatchEvent(new CustomEvent('studio-tone',{
   detail:{name,level:node?.id??0,pan:((node?.x??cx)-cx)/Math.max(r,1)*.6}
 }));
 const nodes=records.map((o,id)=>{
   const q=(id*13+21)%records.length,y=1-2*(q+.5)/records.length;
   const a=q*2.39996323+1.965,rr=sqrt(1-y*y);
   return {...o,id,work:id<N,lx:rr*cos(a),ly:y,lz:rr*sin(a),adj:[],q:0};
 });
 const edges=[];
 for(const n of nodes.slice(0,N))for(const item of n.tools){
   const other=nodes.find(o=>!o.work&&o.name===item);
   if(!other)continue;
   edges.push([n,other]);n.adj.push(other);other.adj.push(n);
 }
 let w=0,h=0,r=0,cx=0,cy=0,ratio=1,dark=true;
 let over=null,pin=null,reading=null,drag=null,move=null,awake=false,raf=0,last=0;
 let yaw=atan2(nodes[0].lx,nodes[0].lz)-.14,pitch=-.05,vx=0,vy=0,t=0,heat=0,enter=0,flare=null,hoverTimeout=0,candidate=null;
 const labels=[],painted=[];
 // Share the outermost sighting ring with the paper craft in CSS pixels.
 const orbit=cv.orbit={labels,painted,cx:0,cy:0,a:0,b:0,angle:0};
 const title=n=>T(n.name,n.zh||n.name);
 function read(n){
   if(reading===n)return;
   reading=n;select.value=String(n.id);
   $('.or-story').textContent=T(n.en,n.cn);
   const group=$('.or-links');group.replaceChildren();
   if(n.link){
     const a=document.createElement('a');a.href=n.link;
     const external=n.link.startsWith('https:');
     if(external){a.target='_blank';a.rel='noopener'}
     const label=external?(n.link.includes('github.com/')?T('Source','源码'):T('Visit','打开作品')):T('Explore','查看项目');
     a.textContent=label+(external?' ↗':' →');group.append(a);
   }
   for(const node of n.adj){
     const button=document.createElement('button');button.type='button';
     button.textContent=title(node);button.onclick=e=>{lock(node);if(!e.detail)select.focus({preventScroll:true})};
     group.append(button);
   }
 }
 function ui(){
   dark=root.dataset.theme==='dark';
   $('.ret span').textContent=T(N+' projects  /  '+(nodes.length-N)+' tools & ideas',N+' 个项目  /  '+(nodes.length-N)+' 种工具与方法');
   $('.or-guide').textContent=T('Drag to turn. Pick a point to trace its connections.','拖动旋转，点选任意节点查看关联。');
   select.setAttribute('aria-label',T('Choose a project, tool or concept','选择项目、工具或方法'));
   cv.setAttribute('aria-label',T('Project globe. Arrow keys move between points. Enter selects. Escape releases.','项目星球，方向键浏览，回车选中，Esc 取消。'));
   const release=$('.release');release.title=T('Free rotation','恢复自由旋转');release.setAttribute('aria-label',release.title);
   select.replaceChildren();
   for(const kind of [true,false]){
     const group=document.createElement('optgroup');group.label=kind?T('Projects','项目'):T('Tools & ideas','工具与方法');
     const list=nodes.filter(n=>n.work===kind);
     if(!kind)list.sort((a,b)=>a.name.localeCompare(b.name));
     for(const n of list)group.append(new Option(title(n),String(n.id)));
     select.append(group);
   }
   reading=null;read(over||pin||nodes[0]);wake();
 }
 function size(){
   if(!cv.clientWidth||!cv.clientHeight)return;
   w=cv.clientWidth;h=cv.clientHeight;
   ratio=Math.min(2.1,Math.max(1.5,devicePixelRatio));
   cv.width=Math.round(w*ratio);cv.height=Math.round(h*ratio);
   c.setTransform(ratio,0,0,ratio,0,0);cx=w*.5;cy=h*.49;r=Math.min(h*.403,w*.382);
   wake();
 }
 function preview(node){
   if(over===node||pin)return;
   over=node;read(over||pin||nodes[0]);if(node)audio('map-hover',node);wake();
 }
 function cancel(){clearTimeout(hoverTimeout);candidate=null}
 function lock(node,silent=false){
   cancel();pin=node;over=null;enter=t;vx=vy=0;
   flare=node?{node,at:t}:null;
   section.dataset.selected=node?node.name:'';
   read(node||nodes[0]);if(!silent)audio(node?'map-select':'map-release',node);wake();
 }
 const turns=Array.from({length:67},(_,i)=>Array.from({length:97},(_,j)=>{
   const a=j*tau/96,l=(i/66-.5)*PI;
   const wave=.047*sin(a*4+l*6)*cos(l)+.023*cos(a*8-l*4);
   const b=l+wave*cos(l),v=cos(b);
   return [v*cos(a),sin(b),v*sin(a),cos(3*a+2*l),sin(3*a+2*l)];
 }));
 // A small family of moving, tilted cross sections forms an engraved shell.
 function figure(U,V,S,C,focus){
   const rad=r*(1+heat*.053);
   c.save();c.translate(cx,cy);
   const colors=dark?['#719afd','#79d6ff','#ffd09d']:['#303cb1','#036484','#ae4524'];
   const amber=dark?'#ffb780':'#ad4617',cold=dark?'#85caff':'#18598a';
   const paper=c.createRadialGradient(-rad*.33,-rad*.33,0,0,0,rad*1.12);
   const ready=root.dataset.gold==='3';
   paper.addColorStop(0,dark?'#445dd13b':'#ffffff82');
   paper.addColorStop(.62,dark?'#17568c1c':'#abc5ec50');
   paper.addColorStop(.86,ready?'#efa63734':dark?'#7ad4ed2c':'#4289db4c');
   paper.addColorStop(1,'#61abff00');c.fillStyle=paper;c.fillRect(-rad*1.2,-rad*1.2,rad*2.4,rad*2.4);
   const line=c.createLinearGradient(-rad,rad*.67,rad,-rad*.75);
   line.addColorStop(0,colors[0]);line.addColorStop(.39,colors[1]);line.addColorStop(.83,ready?'#ffa83f':colors[2]);line.addColorStop(1,colors[0]);
   c.strokeStyle=line;c.lineWidth=.8;
   const f=sin(t*.43),b=cos(t*.43);
   const tilt=.34+sin(t*.14)*.13,ct=cos(tilt),st=sin(tilt);
   for(let i=1;i<66;i+=(w<480?2:1)){
     const band=turns[i];c.beginPath();
     for(let j=0;j<band.length;j++){
       const a=band[j],x=U*a[0]-V*a[2],z=V*a[0]+U*a[2];
       const y=a[1]*C-S*z,k=rad*(1+.022*(a[3]*b+a[4]*f)+.011*cos(i*.26+t*.79));
       const X=x*ct-y*st,Y=y*ct+x*st;
       if(!j)c.moveTo(X*k,Y*k);else c.lineTo(X*k,Y*k);
     }
     c.globalAlpha=(i%6===0?.31:.145)*(1-.46*heat);c.stroke();
   }
   // The outer sighting rings tilt independently of the labelled map.
   for(let i=0;i<3;i++){
     c.save();c.rotate([-.38,.63,-.94][i]+.14*sin(t*.32+i));
     const a=rad*(1.29-i*.108),b=rad*(.37+i*.33+.065*sin(t*.52+i));
     if(i===2)Object.assign(orbit,{a,b,cx,cy,angle:-.94+.14*sin(t*.32+i)});
     c.strokeStyle=i?cold:amber;c.globalAlpha=i===0?.62:.38;c.lineWidth=i===0?1.1:.85;
     if(i)c.setLineDash(i===1?[2,6]:[18,7,2,6]);
     c.lineDashOffset=-t*(i+1)*4;c.beginPath();c.ellipse(0,0,a,b,0,0,tau);c.stroke();
     c.restore();
   }
   c.restore();
 }
 function tip(n,m){
   c.beginPath();c.moveTo(n.x,n.y);
   const ax=(n.x+m.x)*.5,ay=(n.y+m.y)*.5;
   c.quadraticCurveTo(ax+(ay-cy)*.24,ay-(ax-cx)*.24,m.x,m.y);c.stroke();
 }
 // The satellite answers a selection with two short, curved pulses.
 // Paint below the pins and the label masks so the signal cannot hide a name.
 function acknowledge(target,u,color){
   const craft=orbit.craft;
   if(!craft||u<.12||u>.9)return;
   const x=craft.x,y=craft.y,dx=target.x-x,dy=target.y-y;
   const at=k=>[x+dx*k+dy*.51*k*(1-k),y+dy*k-dx*.51*k*(1-k)];
   c.save();c.lineCap='round';c.strokeStyle=c.fillStyle=color;
   for(let i=0;i<2;i++){
     const q=(u-.12-.14*i)/.64;
     if(q<0||q>1)continue;
     c.globalAlpha=sin(q*PI)*.84*craft.fold;
     const a=q*q*(3-2*q);
     for(let j=0;j<11;j++){
       c.lineWidth=2*(1-j/11);
       c.beginPath();c.moveTo(...at(Math.max(0,a-j*.014)));c.lineTo(...at(Math.max(0,a-(j+1)*.014)));c.stroke();
     }
     c.beginPath();c.arc(...at(a),2.7,0,tau);c.fill();
   }
   c.restore();
 }
 function draw(now){
   raf=0;
   if(!awake||document.hidden||document.querySelector('dialog[open]')||!r)return;
   const quiet=still(),dt=quiet?0:Math.min(.055,(now-(last||now))/1000);
   last=now;t+=dt;
   const focus=over||pin;
   if(pin&&!drag){
     const a=atan2(pin.lx,pin.lz),b=atan2(pin.ly,hypot(pin.lx,pin.lz));
     const ease=quiet?1:1-exp(-dt*5.35);
     yaw+=atan2(sin(a-yaw),cos(a-yaw))*ease;pitch+=(b-pitch)*ease;
   }else if(!drag&&!over){
     yaw+=dt*((move ? .016 : .086)+vx);pitch+=dt*vy;
     vx*=exp(-dt*3.3);vy*=exp(-dt*4.1);pitch+=(-.05-pitch)*(1-exp(-dt*.52));
   }
   pitch=cap(pitch,-1.52,1.52);
   heat+=(Number(!!focus)-heat)*(quiet?1:1-exp(-dt*6));
   const U=cos(yaw),V=sin(yaw),S=sin(pitch),C=cos(pitch);
   c.clearRect(0,0,w,h);figure(U,V,S,C,focus);
   const rad=r*(1+heat*.053);
   for(const n of nodes){
     const z=V*n.lx+U*n.lz,d=n.z=z*C+n.ly*S;
     n.x=cx+(U*n.lx-V*n.lz)*rad;n.y=cy+(n.ly*C-S*z)*rad;
     // Unfold the selected record’s neighbours into a readable rosette.
     // The rest of the sphere preserves its orientation for the next drag.
     const j=pin?pin.adj.indexOf(n):-1;
     const target=j<0?0:1;
     n.spread=((n.spread||0)+(target-(n.spread||0))*(quiet?1:1-exp(-dt*(target?4.6:7))));
     if(j>=0){
       const theta=(j+.24)*tau/pin.adj.length-PI/2;
       n.dx=rad*.87*cos(theta);n.dy=rad*.79*sin(theta);
     }
     if(n.spread>.001){n.x+=(cx+n.dx-n.x)*n.spread;n.y+=(cy+n.dy-n.y)*n.spread}
     const lit=focus&&(n===focus||focus.adj.includes(n));
     n.q+=((lit?1:0)-n.q)*(quiet?1:1-exp(-dt*8));
     n.radius=(n.work?5:3.35)*(w<480?.86:1.12)+d*1.25+n.q*1.9;
   }
   const accent=dark?'#ffad6e':'#a0300e',ink=dark?'#f3f8ff':'#07172a',blue=dark?'#91daff':'#065596';
   c.save();c.lineWidth=.8;
   for(const [n,m] of edges){
     const hot=n===focus||m===focus;
     c.globalAlpha=hot?.78:(1-.75*heat)*(.12+.11*((n.z+m.z)*.5+1));
     c.strokeStyle=hot?accent:blue;c.lineWidth=hot?1.47:.87;tip(n,m);
     if(hot){
       c.globalAlpha=.9;c.strokeStyle=ink;c.setLineDash([8,94]);c.lineDashOffset=-(t*55)%102;tip(n,m);c.setLineDash([]);
     }
   }
   c.restore();
   if(!quiet&&flare){
     const u=(t-flare.at)/1.3;
     acknowledge(flare.node,u,accent);
     if(u>=1)flare=null;
     else window.pigmentBloom?.(c,flare.node.x,flare.node.y,r*.43,u,1+flare.node.id%3,!dark);
   }
   painted.length=0;labels.length=0;
   const zOrder=nodes.slice().sort((a,b)=>(a.z+3*a.q+(a===focus?6:0))-(b.z+3*b.q+(b===focus?6:0)));
   for(const n of zOrder){
     const lit=n===focus||n===candidate&&pin,shade=lit?accent:n.work?accent:blue;
     c.save();c.translate(n.x,n.y);
     c.globalAlpha=cap((.62+.34*n.z)*(1-.64*heat)+n.q,.22,1);
     if(lit||n.work||n.q>.15){
       c.lineWidth=lit?1.35:.8;c.strokeStyle=shade;c.beginPath();
       c.arc(0,0,n.radius+(lit?6+sin(t*4)*1.6:3),0,tau);c.stroke();
     }
     c.fillStyle=shade;c.beginPath();c.arc(0,0,n.radius,0,tau);c.fill();
     if(n.work){c.fillStyle=dark?'#161029':'#fff6dd';c.beginPath();c.arc(0,0,1.75,0,tau);c.fill()}
     c.restore();painted.push(n);
   }
   const font=cap(w*.021,12.5,20);
   for(const n of zOrder.reverse()){
     const lit=n===focus||n===candidate&&pin,show=lit||n.q>.45;
     if(!show&&(focus||(!n.work&&n.z<.58)||n.z<-.31))continue;
     c.font=(lit?'650 ':n.work?'560 ':'470 ')+(font+(lit?1:0))+'px Geist,sans-serif';
     const name=title(n),length=c.measureText(name).width+12;
     const gap=n.radius+6;
     const sides=n.x>cx?[-1,1]:[1,-1];
     for(let j=0;j<4;j++){
       const x=cap(j<2?n.x+(sides[j]>0?gap:-length-gap):n.x-length/2,3,w-length-3);
       const y=n.y+(j===2?-gap-font*.75:j===3?gap+font*.75:0),a=y-font*.79,b=y+font*.79;
       if(a<0||b>h)continue;
       if(labels.some(q=>x<q.right+4&&x+length>q.x-4&&a<q.b+4&&b>q.a-4))continue;
       if(j<3&&nodes.some(q=>q!==n&&(q.q>.2||!focus&&q.z>.04)&&q.x>x-3&&q.x<x+length+3&&q.y>a-3&&q.y<b+3))continue;
       c.save();c.globalAlpha=show?1:cap(.7+n.z*.36,.51,1);
       c.fillStyle=lit?accent:dark?'#07101ed9':'#f4f8ffde';
       c.beginPath();c.roundRect(x,a,length,b-a,4);c.fill();
       c.textBaseline='middle';c.fillStyle=lit?(dark?'#22120a':'#fff'):ink;
       c.fillText(name,x+6,y+.4);c.restore();labels.push({n,x,right:x+length,a,b});break;
     }
   }
   if(!quiet)wake();
 }
 function wake(){if(awake&&!raf)raf=requestAnimationFrame(draw)}
 function point(e){const box=cv.getBoundingClientRect();return {x:e.clientX-box.left,y:e.clientY-box.top}}
 function pick(p,d=14){
   const dot=painted.slice().reverse().find(n=>hypot(n.x-p.x,n.y-p.y)<=n.radius+1);
   if(dot)return dot;
   const item=labels.find(a=>a.x<=p.x&&a.right>=p.x&&a.a<=p.y&&a.b>=p.y);
   if(item)return item.n;
   let near=null;
   for(const n of painted){const l=hypot(n.x-p.x,n.y-p.y);if(l<=d){near=n;d=l}}
   return near;
 }
 cv.onpointermove=e=>{
   const p=point(e);move=p;
   if(drag){
     const dx=p.x-drag.p.x,dy=p.y-drag.p.y;
     if(!drag.moved&&hypot(dx,dy)<5)return;
     if(!drag.moved){drag.moved=true;lock(null,true)}
     drag.travel+=hypot(dx,dy)/Math.max(1,r);
     if(drag.travel>=.27){
       audio('map-turn',{id:drag.step++,x:p.x});
       drag.travel%=.27;
     }
     const dt=Math.max(10,e.timeStamp-drag.time);
     vx=cap(-dx*2.8/r*1000/dt,-4,4);vy=cap(-dy*2.8/r*1000/dt,-3,3);
     yaw-=dx*1.65/r;pitch-=dy*1.65/r;drag.p=p;drag.time=e.timeStamp;wake();return;
   }
   if(e.pointerType!=='mouse')return;
   const target=pick(p);
   cv.style.cursor=target?'pointer':'grab';
   if(target===candidate)return;
   cancel();candidate=target;wake();
   hoverTimeout=setTimeout(()=>{
     if(pin){if(target)audio('map-hover',target)}
     else preview(target);
   },target?95:215);
 };
 cv.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   cancel();cv.setPointerCapture(e.pointerId);
   const p=point(e);
   drag={p,time:e.timeStamp,travel:.27,step:0,node:pick(p,e.pointerType==='touch'?24:15),moved:false};vx=vy=0;
 };
 cv.onpointerup=e=>{
   if(!drag)return;
   const d=drag;drag=null;
   if(!d.moved)lock(d.node);else if(e.timeStamp-d.time>80)vx=vy=0;
   if(e.pointerType!=='mouse')move=null;
   wake();
 };
 cv.onpointercancel=()=>{drag=null;move=null;cancel();preview(null)};
 cv.onpointerleave=()=>{if(!drag){cancel();move=null;preview(null);wake()}};
 cv.onkeydown=e=>{
   if(e.ctrlKey||e.metaKey||e.altKey)return;
   const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];
   if(d){e.preventDefault();lock(nodes[(reading.id+d+nodes.length)%nodes.length])}
   else if(e.key==='Escape')lock(null);
   else if(['Enter',' '].includes(e.key)){e.preventDefault();lock(reading)}
 };
 select.onchange=()=>lock(nodes[+select.value]);$('.release').onclick=()=>lock(null);
 new ResizeObserver(size).observe(cv);
 new IntersectionObserver(([entry])=>{awake=entry.isIntersecting;last=0;if(awake)wake()}).observe(cv);
 new MutationObserver(ui).observe(root,{attributes:true,attributeFilter:['lang','data-theme','class','data-gold']});
 new MutationObserver(wake).observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']});
 query.addEventListener('change',wake);document.addEventListener('visibilitychange',wake);
 ui();size();
})();
