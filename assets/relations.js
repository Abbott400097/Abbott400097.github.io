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
 // A permutation avoids stacking points when the catalog grows by 13.
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 let stride=13;
 while(gcd(stride,records.length)!==1)stride+=2;
 const nodes=records.map((o,id)=>{
   const q=(id*stride+21)%records.length,y=1-2*(q+.5)/records.length;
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
     if(n.work)a.dataset.projectId=networkWorks[n.id].id;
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
   if(root.classList.contains('ascending'))return;
   dark=root.dataset.theme==='dark';
   $('.ret span').textContent=T(N+' projects  /  '+(nodes.length-N)+' tools & ideas',N+' 个项目  /  '+(nodes.length-N)+' 种工具与方法');
   $('.or-guide').textContent=T('Drag to turn. Pick a point. Trace the rim to play.','拖动旋转，点选节点。沿外圈滑动，奏出旋律。');
   select.setAttribute('aria-label',T('Choose a project, tool or concept','选择项目、工具或方法'));
   cv.setAttribute('aria-label',T('Project globe. Arrow keys move between points. Enter selects. Escape releases. Bracket keys play the rim.','项目星球，方向键浏览，回车选中，Esc 取消，左右方括号键演奏外圈。'));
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
   orbit.rim=r*1.125;
   keyPoints=Array.from({length:keys},(_,i)=>[cx+orbit.rim*cos(angle(i)),cy+orbit.rim*sin(angle(i))]);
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
   read(node||nodes[0]);
   const earned=!silent&&node?.work&&window.voyage?.visit(node.id);
   if(!silent&&!earned)audio(node?'map-select':'map-release',node);wake();
 }
 const turns=Array.from({length:67},(_,i)=>Array.from({length:97},(_,j)=>{
   const a=j*tau/96,l=(i/66-.5)*PI;
   const wave=.047*sin(a*4+l*6)*cos(l)+.023*cos(a*8-l*4);
   const b=l+wave*cos(l),v=cos(b);
   return [v*cos(a),sin(b),v*sin(a),cos(3*a+2*l),sin(3*a+2*l)];
 }));
 // Sixteen tuned marks on a fixed radius. The line sits just beyond
 // the rotating globe, so expanding a selection never moves the keys.
 const keys=16,span=tau/keys,angle=i=>i*span-PI/2,wrap=i=>(i+keys)%keys;
 const strokes=new Float64Array(keys).fill(-10);
 let keyPoints=[],hot=-1,played=-1,trail=0,playedAt=-10,resolveAt=-10,wasArmed=false;
 function rimKey(p,room=0){
   if(!orbit.rim)return -1;
   const dx=p.x-cx,dy=p.y-cy;
   if(abs(hypot(dx,dy)-orbit.rim)>Math.max(12,.088*r)+room)return -1;
   const position=(atan2(dy,dx)+PI/2)/span;
   // A little hysteresis keeps the hand steady at a note boundary.
   if(hot>=0&&abs(position-hot-keys*Math.round((position-hot)/keys))<.57)return hot;
   return wrap(Math.round(position));
 }
 function soundKey(i,now){
   const dir=played<0?0:wrap(i-played);
   if(dir===1||dir===keys-1)trail+=dir===1?1:-1;
   else trail=0;
   played=i;playedAt=now;strokes[i]=now;
   wasArmed=!!navigator.userActivation?.hasBeenActive;
   audio('map-note',{id:i,x:cx+r*cos(angle(i))});
   // Count net motion so repeatedly scrubbing a short arc never wins.
   if(abs(trail)===keys-1){
     resolveAt=now;trail=0;audio('map-coda');
   }
 }
 function playRim(i,tap=false){
   const now=performance.now()/1000;
   if(i===hot&&!tap)return;
   const crossing=hot>=0;
   hot=i;wake();
   if(i<0)return;
   if(now-playedAt>2.4){trail=0;played=-1}
   // A silent pre-activation hover must not swallow the first click.
   if(i===played&&now-playedAt<.16&&(!tap||wasArmed))return;
   // Interpolate across the seam on sparse mouse events, never across
   // the interior. Separate taps sound only the key that was touched.
   let distance=wrap(i-played);
   if(distance>keys/2)distance-=keys;
   if(crossing&&!tap&&played>=0&&now-playedAt<.48&&abs(distance)<=4){
     for(let j=1;j<abs(distance);j++)soundKey(wrap(played+Math.sign(distance)),now);
   }
   soundKey(i,now);
 }
 function drawRim(quiet){
   const now=performance.now()/1000,R=orbit.rim;
   const life=quiet?0:cap(1-(now-playedAt)/2.4,0,1);
   const finish=quiet?0:cap(1-(now-resolveAt)/1.48,0,1);
   const ink=dark?'#a2daff':'#305da7',lit=dark?'#ffd597':'#a7470a';
   const shine=dark?'#fff3c7':'#863c0b';
   const point=(a,d)=>[cx+cos(a)*d,cy+sin(a)*d];
   c.save();c.lineCap='round';
   // Engraved minute marks, grouped in fours. The hand moves the
   // amber needle, then a lap sends a pair of ripples across the shell.
   for(let i=0;i<keys;i++){
     const a=angle(i),strong=i%4===0;
     const pulse=quiet?0:cap(1-(now-strokes[i])/.84,0,1);
     const on=hot===i,glow=Math.max(Number(on),pulse,finish);
     const caught=quiet?0:cap(1-(now-strokes[i])/2.5,0,1);
     const color=glow>0||caught>0?lit:ink;
     const lift=r*.025*sin(PI*pulse)+r*.045*finish*(.5+.5*cos(tau*2*finish+a*3));
     const resonant=sin(PI*pulse);
     for(let j=0;j<4;j++){
       const b=a+span*j/4;
       const d=j?r*(.012+resonant*(j===2?.041:.022)):r*(strong?.041:.026)+lift;
       c.strokeStyle=j?ink:color;
       c.globalAlpha=j?.15+.21*life+.5*resonant:cap((strong?.55:.35)+glow+life*.2,0,1);
       c.lineWidth=j?.85:strong||on?1.8:1.3;
       c.beginPath();c.moveTo(...point(b,R+2));c.lineTo(...point(b,R+2+d));c.stroke();
     }
     c.strokeStyle=color;c.lineWidth=1+(on?1.4:pulse);
     c.globalAlpha=cap(.2+life*.17+.72*glow+.3*caught,0,1);
     c.beginPath();c.arc(cx,cy,R,a-span*.45,a+span*.45);c.stroke();
     if(finish>.01){
       const drift=1-finish,dir=i%2?-1:1;
       c.fillStyle=shine;c.globalAlpha=sin(PI*finish);
       for(let k=1;k<=3;k++){
         const [x,y]=point(a+drift*dir*(.12+k*.084),R*(1-drift*(.13+k*.056)));
         const radius=1.9-k*.31;
         c.beginPath();c.arc(x,y,radius,0,tau);c.fill();
       }
     }
     if(glow>.01){
       const [x,y]=point(a,R),radius=Math.max(13,r*.09);
       const g=c.createRadialGradient(x,y,0,x,y,radius);
       g.addColorStop(0,lit);g.addColorStop(1,lit+'00');
       c.globalAlpha=.44*glow;c.fillStyle=g;c.fillRect(x-radius,y-radius,2*radius,2*radius);
       c.globalAlpha=glow;c.fillStyle=shine;
       const size=(on?4.2:3.2)*glow;
       c.beginPath();c.moveTo(x-size,y);c.lineTo(x,y-1.55*size);c.lineTo(x+size,y);c.lineTo(x,y+1.55*size);c.closePath();c.fill();
     }
   }
   if(finish>0){
     for(const q of [1-finish,.83-finish]){
       if(q<=0)continue;
       c.strokeStyle=lit;c.globalAlpha=.72*(1-q)*Math.min(1,finish*5);c.lineWidth=1.35;
       c.beginPath();c.arc(cx,cy,R*(1-.78*q),0,tau);c.stroke();
     }
   }
   c.restore();
 }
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
   if(!awake||document.hidden||root.classList.contains('ascending')||document.querySelector('dialog[open]')||!r)return;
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
   drawRim(quiet);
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
     if(n.work){
       c.fillStyle=dark?'#161029':'#fff6dd';c.beginPath();c.arc(0,0,1.75,0,tau);c.fill();
       if(window.voyage?.seen(n.id)){
         const d=n.radius+2;
         c.fillStyle=dark?'#ffedaa':'#712e13';c.strokeStyle=dark?'#392855':'#ffe997';c.lineWidth=.85;
         c.beginPath();c.moveTo(0,-d);c.quadraticCurveTo(.19*d,-.18*d,d,0);
         c.quadraticCurveTo(.23*d,.2*d,0,d);c.quadraticCurveTo(-.19*d,.19*d,-d,0);
         c.quadraticCurveTo(-.22*d,-.19*d,0,-d);c.closePath();c.fill();c.stroke();
       }
     }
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
       // A caption must never cover a playable mark, even on narrow screens.
       if(keyPoints.some(([u,v])=>u>x-6&&u<x+length+6&&v>a-6&&v<b+6))continue;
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
     if(drag.rim){
       const i=rimKey(p,6);
       if(i>=0)playRim(i);
       return;
     }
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
   if(e.pointerType!=='mouse'&&e.pointerType!=='pen')return;
   const key=rimKey(p,hot<0?0:5);
   // While tracing, an overlapping label must not add an unrelated note.
   // Taps still hit-test all nodes and captions independently.
   const target=key>=0&&hot>=0?null:pick(p,key<0?14:4);
   playRim(target?-1:key);
   cv.style.cursor=target?'pointer':key>=0?'crosshair':'grab';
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
   const p=point(e),key=rimKey(p),node=pick(p,key>=0?7:e.pointerType==='touch'?24:15);
   const rim=key>=0&&!node;
   playRim(rim?key:-1,true);
   drag={p,time:e.timeStamp,travel:.27,step:0,node,moved:false,rim};vx=vy=0;
 };
 cv.onpointerup=e=>{
   if(!drag)return;
   const d=drag;drag=null;
   if(d.rim){if(e.pointerType!=='mouse')playRim(-1);move=null;wake();return}
   if(!d.moved)lock(d.node);else if(e.timeStamp-d.time>80)vx=vy=0;
   if(e.pointerType!=='mouse')move=null;
   wake();
 };
 cv.onpointercancel=()=>{playRim(-1);drag=null;move=null;cancel();preview(null)};
 cv.onpointerleave=()=>{if(!drag){playRim(-1);cancel();move=null;preview(null);wake()}};
 cv.onblur=()=>playRim(-1);
 cv.onkeydown=e=>{
   if(e.ctrlKey||e.metaKey||e.altKey)return;
   if(e.key==='['||e.key===']'){
     e.preventDefault();
     playRim(played<0?0:wrap(played+(e.key===']'?1:-1)),true);return;
   }
   const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];
   if(d){e.preventDefault();lock(nodes[(reading.id+d+nodes.length)%nodes.length])}
   else if(e.key==='Escape')lock(null);
   else if(['Enter',' '].includes(e.key)){e.preventDefault();lock(reading)}
 };
 select.onchange=()=>lock(nodes[+select.value]);$('.release').onclick=()=>lock(null);
 document.addEventListener('voyage-change',wake);
 new ResizeObserver(size).observe(cv);
 new IntersectionObserver(([entry])=>{awake=entry.isIntersecting;last=0;if(awake)wake()}).observe(cv);
 new MutationObserver(ui).observe(root,{attributes:true,attributeFilter:['lang','data-theme','class','data-gold']});
 new MutationObserver(wake).observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']});
 query.addEventListener('change',wake);document.addEventListener('visibilitychange',wake);
 ui();size();
})();
