/* Pointer escort and direct steering use the same paper glider. All coordinates
   are local to the continuous area from the top of About to the bottom of Contact. */
(()=>{
 'use strict';
 const host=document.querySelector('#flight'),footer=document.querySelector('#contact');
 const about=document.querySelector('#about');
 if(!host||!about||!footer||document.querySelector('#pilot'))return;
 const root=document.documentElement,canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 if(!ctx)return;
 const note=document.createElement('button');
 canvas.setAttribute('aria-hidden','true');
 note.className='flight-note';note.type='button';
 canvas.id='pilot';about.append(canvas);host.querySelector('#pilot-tip').append(note);
 const media=matchMedia('(prefers-reduced-motion: reduce)'),touch=matchMedia('(hover:none)');
 const still=()=>media.matches||root.classList.contains('frozen');
 const {sin,cos,abs,atan2,exp,hypot,PI}=Math,TAU=2*PI,clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
 const dist=(p,q)=>hypot(p.x-q.x,p.y-q.y),mix=(p,q,t)=>({x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t});
 const point=(x,y)=>({x,y}),unit=v=>clamp(v,0,1);
 // Remember the last real screen position separately from the current
 // flight. A wheel can bring About underneath a perfectly still mouse.
 let flying=false,near=0,departing=null,coast=0,side=1,landing=0;
 let outside=0,rest=null,eddy=null;
 const smooth=t=>t*t*(3-2*t);
 let w=0,h=0,neck=0,size=0,light,visible=false,frame=0,last=0,clock=0,bank=0,yaw=0,tilt=0;
 let plane,trail=[],drag=null,cursor=null,route=[],saved=[],hold=0,energy=0,leg=null,burst=null;
 let vx=0,vy=0,blue=0,ink=1,top=0,bar=0,labels=[],pointer=null,mark=null;
 const obscured=()=>document.hidden||root.classList.contains('ascending')||!!document.querySelector('dialog[open]');
 const cue=(name,level)=>document.dispatchEvent(new CustomEvent('studio-tone',{detail:{name,level}}));
 const game=window.airMail({still,cue,ready});
 const dock=document.querySelector('#connections'),globe=dock.querySelector('.orrery');
 const narrow=matchMedia('(max-width:760px)');
 let mapBox={x:0,y:0,width:0},survey=false,phase=0,probe=0,depth=0;
 const inspecting=el=>el?.closest?.('.orrery,.catalog');
 function setSurvey(on){
   on=!!(on&&mapBox.width&&globe.orbit?.a&&!game.active());
   if(survey===on){if(on&&departing)takeoff();return}
   rest=eddy=null;
   survey=on;dock.dataset.pilot=on?'satellite':'plane';
   if(on){
     const o=globe.orbit;
     if(!flying){
       // Materialise on the outer ellipse when the map is the first stop.
       plane=point(mapBox.x+o.cx+cos(o.angle)*o.a,mapBox.y+o.cy+sin(o.angle)*o.a);
       probe=1;
     }
     takeoff();
     phase=atan2(plane.y-mapBox.y-o.cy,plane.x-mapBox.x-o.cx)-o.angle;
     drag=leg=cursor=burst=null;route=[];hold=0;mark=null;
   }
   if(still()){
     probe=on?1:0;
     if(!on)park();
     else paint();
   }
 }
 function project(dt){
   // The craft coasts on the tilted outer ellipse even while the user
   // spins the underlying map. Its antenna, not the cursor, faces the planet.
   const o=globe.orbit,c=cos(o.angle),s=sin(o.angle);
   phase+=dt*(.41+.037*cos(phase*2));
   const a=o.a*cos(phase),b=o.b*sin(phase);
   depth=sin(phase+.5);
   const goal=point(mapBox.x+o.cx+c*a-s*b,mapBox.y+o.cy+s*a+c*b);
   const distLeft=dist(plane,goal);
   plane=mix(plane,goal,Math.min(1-exp(-dt*(6+probe*13)),dt*2400/(distLeft||1)));
 }
 function occulted(){
   if(!globe.orbit||!mapBox.width||plane.y<mapBox.y||plane.x<mapBox.x||plane.y>mapBox.y+mapBox.height)return false;
   const x=plane.x-mapBox.x,y=plane.y-mapBox.y;
   const {labels,painted,cx,cy,rim}=globe.orbit;
   if(rim&&abs(hypot(x-cx,y-cy)-rim)<21)return true;
   return labels.some(k=>x>k.x-23&&x<k.right+23&&y>k.a-17&&y<k.b+17)
     ||painted.some(n=>hypot(n.x-x,n.y-y)<n.radius+17);
 }
 const gold=()=>window.voyage?.rank||Number(root.dataset.gold)||0;
 function ready(p){
   setSurvey(false);probe=0;
   energy=.6;
   ink=1;park();
   if(p){plane=point(p.x,p.y-about.getBoundingClientRect().top);yaw=p.yaw}
   if(plane)sync();
 }
 function atlasPass(){
   if(!flying||departing||game.active()||survey||plane.y>mapBox.section)return;
   // A pass counts only when the visitor leads the plane, never on its
   // distant approach, during an idle wait or on its way out.
   if(leg?.arrival||(!leg&&!drag&&!route.length&&cursor&&(eddy||dist(plane,cursor)>size*2.3)))return;
   const id=window.flightAtlas?.sample(plane.x,plane.y+top,size,gold());
   if(!Number.isInteger(id))return;
   game.record(id);energy=1;if(!still())burst={...plane,t:clock};
 }
 function label(){
   game.ui();
   const zh=root.lang.startsWith('zh'),replay=saved.length>1;
   light=root.dataset.theme==='light';
   const text=replay?(zh?'再飞一次':'Fly it again'):touch.matches?(zh?'轻点领航':'Tap to steer'):(zh?'点击领航':'Click to steer');
   note.innerHTML=text+'<svg aria-hidden="true" viewBox="0 0 75 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5C19 4 27 22 39 14C51 5 32 -1 37 11C42 24 58 27 72 17M62 17Q69 16 73 16L69 26"/></svg>';
   note.setAttribute('aria-label',text+(zh?'。拖动画航线，方向键控制纸飞机，回车重飞。':'. Drag to draw a route. Use arrow keys to steer the plane, Enter to fly again.'));
 }
 function bounds(){
   const pad=size*(gold()===3?1.65:1.34);
   const low=clamp(bar-top+pad,pad,h-pad),high=clamp(innerHeight-top-pad,low,h-pad);
   return {pad,low,high};
 }
 function park(){
   clearTimeout(landing);
   if(globe.orbit)globe.orbit.craft=null;
   if(survey){survey=false;dock.dataset.pilot='plane'}
   flying=false;
   vx=vy=bank=near=coast=probe=hold=outside=0;
   departing=leg=drag=cursor=rest=eddy=burst=null;
   route=[];trail=[];mark=null;
   note.removeAttribute('data-hide');
   cancelAnimationFrame(frame);frame=last=0;
   ctx.clearRect(0,0,w,h);
 }
 function start(){
   park();
   const {low,high}=bounds();
   plane=point(w*.5,(low+high)*.5);yaw=-.24;tilt=-.13;
 }
 function takeoff(){
   clearTimeout(landing);
   flying=true;departing=null;coast=outside=0;
   if(still()){
     near=1;
     if(!survey)landing=setTimeout(park,1750);
   }else if(!frame&&visible&&!obscured()){
     last=0;frame=requestAnimationFrame(tick);
   }
 }
 function depart(){
   if(!flying||departing)return;
   if(still()||near<.04){park();return}
   cursor=rest=eddy=drag=leg=burst=null;route=[];mark=null;outside=0;
   const {low,high}=bounds();
   const length=clamp(.29*w,116,405),lift=clamp(.31*(high-low),56,225);
   const direction=plane.x<w*.25?1:plane.x>w*.75?-1:cos(yaw)<0?-1:1;
   const dy=plane.y<low+.25*(high-low)?lift:-lift;
   const carry=Math.min(length*.34,48+hypot(vx,vy)*.064);
   departing={from:plane,t:0,near,
     out:point(plane.x+carry*cos(yaw),plane.y+carry*sin(yaw)),
     to:point(plane.x+direction*length,plane.y+dy)};
 }
 function followPoint(p){
   const {pad,low,high}=bounds();
   const sx=p.x<pad+size?1:p.x>w-pad-size?-1:-side;
   return point(clamp(p.x+sx*size*1.03,pad,w-pad),clamp(p.y+size*.86,low,high));
 }
 // Choose a patch of white space only once at rest. Prefer a full orbit
 // around the pointer, then a smaller loop beside it at a margin or label.
 function chooseLoop(p,lead){
   const {pad,low,high}=bounds();
   const rx=Math.min(size*2.62,(w-2*pad)*.44),ry=Math.min(size*1.98,(high-low)*.46);
   const candidates=[{x:p.x,y:p.y,rx,ry}];
   const start=atan2(lead.y-p.y,lead.x-p.x);
   for(let j=0;j<12;j++){
     const a=start+Math.ceil(j/2)*(j%2?-1:1)*PI/6;
     candidates.push({x:p.x+cos(a)*size*3.15,y:p.y+sin(a)*size*3.15,
       rx:rx*.52,ry:ry*.52});
   }
   let best=Infinity,loop;
   for(const c of candidates){
     const x=clamp(c.x,pad+c.rx,w-pad-c.rx),y=clamp(c.y,low+c.ry,high-c.ry);
     // Reject an edge correction that would route the wing through the pointer.
     const gap=c===candidates[0]?Math.min(c.rx,c.ry)-hypot(x-c.x,y-c.y):
       hypot(x-p.x,y-p.y)-Math.max(c.rx,c.ry);
     let cost=dist(c,{x,y})+.32*dist(lead,{x,y})+16*Math.max(0,size*1.48-gap);
     for(const r of labels){
       const dx=Math.min(x+c.rx+size,r.right)-Math.max(x-c.rx-size,r.x);
       const dy=Math.min(y+c.ry+size*.8,r.bottom)-Math.max(y-c.ry-size*.8,r.y);
       if(dx>0&&dy>0)cost+=4*Math.min(dx,dy);
     }
     if(cost<best){
       best=cost;
       loop={x,y,rx:c.rx,ry:c.ry,t:clock,a:atan2((lead.y-y)/(c.ry||1),(lead.x-x)/c.rx)};
     }
   }
   // Sample once on settling. Vary the speed and shape of each orbit
   // without feeding frame-by-frame noise into the steering.
   loop.wind=Math.random()*PI*2;
   loop.rate=.95+Math.random()*.18;
   return loop;
 }
 function glide(){
   const lead=followPoint(cursor);
   if(!rest)rest={...cursor,t:clock};
   if(clock-rest.t<.18)return lead;
   eddy??=chooseLoop(cursor,lead);
   const {x,y,rx,ry,t,a,wind,rate}=eddy,u=clock-t;
   // Independent currents gently stretch the loop and vary its bank. Start
   // on its nearest arc so the transition never snaps across the pointer.
   const k=a+side*(u*rate+.32*(sin(.78*clock)-sin(.78*t))+.14*(cos(1.38*clock)-cos(1.38*t)));
   const bend=.13*sin(.57*clock+wind);
   const q=point(x+rx*(.92+.08*sin(.93*clock+wind))*cos(k+bend),
                 y+ry*(.91+.09*cos(1.31*clock-wind))*sin(k-bend));
   return mix(lead,q,smooth(unit(u/.96)));
 }
 // A distant launch banks across the visible area. If the pointer returns
 // mid-departure, continue along the current heading into a shorter turn.
 function arrive(p){
   const {low,high}=bounds(),span=high-low;
   side=p.x>w*.5?1:-1;
   const from=departing?plane:point(side>0?w*.055:w*.945,p.y<low+span*.47?high-.09*span:low+.09*span);
   const dest=followPoint(p),n=dist(from,dest),bend=clamp(n*.32,size*2,w*.24);
   const lift=Math.min(span*.48,bend)*(from.y>dest.y?-1:1);
   const out=departing?point(clamp(from.x+bend*.74*cos(yaw),0,w),clamp(from.y+bend*.74*sin(yaw),low,high)):
     point(from.x+side*w*.145,from.y+lift);
   const turn=point(dest.x-Math.sign(dest.x-from.x)*bend,clamp(dest.y+lift*.74,low,high));
   if(!departing){plane=from;orientTo(out);ink=1}
   energy=.55;
   leg={from,out,near:turn,to:dest,t:0,duration:clamp(.47+n*.00042,.55,.98),arrival:true};
 }
 function follow(p){
   if(departing&&near<.11)park();
   if(!flying||departing)arrive(p);
   if(rest&&dist(p,rest)>size*.44)rest=eddy=null;
   cursor=p;
   takeoff();
 }
 function orient(dt){
   const speed=hypot(vx,vy);
   const a=speed>1.5?atan2(vy,vx):yaw,turn=atan2(sin(a-yaw),cos(a-yaw));
   bank+=(clamp(turn*1.77,-.94,.94)-bank)*(1-exp(-dt*7.5));
   yaw+=turn*(1-exp(-dt*16));
   tilt+=(-.12+.11*cos(clock*3)-.12*unit(speed/1200)-tilt)*(1-exp(-dt*7));
 }

 function glider(){
   if(still()&&survey){if(globe.orbit)globe.orbit.craft=null;return}
   const o=globe.orbit,angle=probe?atan2(mapBox.y+o.cy-plane.y,mapBox.x+o.cx-plane.x):yaw;
   const fold=probe*probe*(3-2*probe);
   if(o)o.craft=survey?{x:plane.x-mapBox.x,y:plane.y-mapBox.y,fold}:null;
   const heading=yaw+atan2(sin(angle-yaw),cos(angle-yaw))*fold;
   const span=size;
   const scale=span+(clamp(mapBox.width*.033,13,19)*(1+.065*depth)-span)*fold;
   window.drawFlightWings(ctx,{plane,clock,size:scale*(.13+.87*smooth(near)),energy,bank,yaw:heading,tilt,ink:ink*near,day:light&&plane.y<neck-64,gold:gold(),still:still(),probe:fold,depth});
 }
 function halo(p,r,alpha){
   ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=alpha;
   ctx.strokeStyle=light&&p.y<neck-65?'#90500b':'#ffbf73';ctx.lineWidth=1;
   ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke();
   for(let i=0;i<4;i++){
     ctx.beginPath();ctx.moveTo(r+3,0);ctx.lineTo(r+7,0);ctx.stroke();ctx.rotate(PI/2);
   }
   ctx.restore();
 }
 function paint(){
   ctx.clearRect(0,0,w,h);
   if(game.active()||!flying)return;
   const gilded=gold()===3;
   ctx.save();ctx.lineJoin=ctx.lineCap='round';
   if(route.length){
     ctx.beginPath();ctx.moveTo(plane.x,plane.y);
     for(const p of route)ctx.lineTo(p.x,p.y);
     ctx.setLineDash([1,6]);ctx.lineWidth=1.3;ctx.strokeStyle='#f49b57';ctx.stroke();ctx.setLineDash([]);
   }
   // Sample by age and travelled distance so fast displays leave the same wake.
   for(let i=1;i<trail.length;i++){
     const p=trail[i-1],q=trail[i],t=unit(1-(clock-q.t)/1.66)*(1-.9*probe)*near*q.ink;
     const day=light&&p.y<neck-65;
     ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);
     ctx.strokeStyle=gilded?(day?'#c35909':'#ffba34'):day?'#4676c2':'#57aaff';
     ctx.globalAlpha=.069*t;ctx.lineWidth=5*t;ctx.stroke();
     ctx.globalAlpha=.72*t*t;
     ctx.strokeStyle=gilded?(day?'#a04800':'#ffe58a'):day?'#295fa1':t>.87&&blue<.5?'#ffc275':'#95ccff';
     ctx.lineWidth=.36+.86*t;ctx.stroke();
     if(gilded){
       const j=(1-t)*size*.72,angle=q.t*6+clock*2.3;
       for(const side of [-1,1]){
         ctx.globalAlpha=t*t*.54;ctx.lineWidth=.95;ctx.strokeStyle=side>0?'#fe8435':'#ffbf22';
         ctx.beginPath();ctx.moveTo(p.x+cos(angle-.14)*j*side,p.y+sin(angle-.14)*j*side);
         ctx.lineTo(q.x+cos(angle)*j*side,q.y+sin(angle)*j*side);ctx.stroke();
       }
     }
     if(i%5===0){
       const y=q.y+sin(q.t*9.4+clock*1.7)*(1-t)*18;
       ctx.fillStyle=ctx.strokeStyle;ctx.globalAlpha=.62*t;
       if(gilded){
         ctx.save();ctx.translate(q.x,y);ctx.rotate(clock+q.t*4);
         ctx.beginPath();for(let j=0;j<8;j++){ctx.lineTo((j%2?.8:3.9)*t,0);ctx.rotate(PI/4)}ctx.fill();ctx.restore();
       }else{ctx.beginPath();ctx.arc(q.x,y,.45+t*.8,0,TAU);ctx.fill()}
     }
   }
   ctx.restore();
   if(leg&&leg.target)halo(leg.to,6+12*(1-unit(leg.t/leg.duration)),.76);
   if(burst){
     const u=unit((clock-burst.t)/.61);
     if(u>=1)burst=null;
     else{
       const r=size*(.44+1.63*(1-(1-u)**2));
       halo(burst,r,.62*(1-u)**2);
       ctx.save();ctx.translate(burst.x,burst.y);
       for(let i=0;i<9;i++){
         ctx.rotate(TAU/9);ctx.fillStyle=i%2?'#81c8ff':'#ffc888';
         ctx.globalAlpha=.86*(1-u);ctx.fillRect(r*(.71+.15*(i%4)),0,3.8*(1-u),1.36);
       }
       ctx.restore();
     }
   }
   glider();
   const hide=!!(drag||route.length);
   if(hide!==note.hasAttribute('data-hide'))note.toggleAttribute('data-hide',hide);
 }
 function chime(){cue('release')}
 function reach(p,announce=true){
   plane=point(p.x,p.y);hold=.24;energy=1;
   // Touch and keyboard flights land here. A mouse escort resumes after
   // the landing cue, even when the visitor hasn't moved since the click.
   rest=eddy=null;
   if(announce){burst={...plane,t:clock};chime()}
 }
 // A click commits to a fixed destination. Its first tangent comes from
 // the current velocity, so steering mid-turn never resets the heading.
 function steer(p,target=true){
   setSurvey(false);
   if(!flying&&!still())arrive(p);
   takeoff();
   route=[];leg=rest=eddy=burst=null;energy=1;hold=0;
   if(still()){
     orientTo(p);plane=p;trail=[];atlasPass();paint();return;
   }
   const dx=p.x-plane.x,dy=p.y-plane.y,n=Math.max(1,hypot(dx,dy));
   const duration=clamp(.17+Math.sqrt(n)*.022,.22,1.03);
   const speed=hypot(vx,vy),carry=Math.min(duration*.29,n*.28/(speed||1));
   const bend=clamp(.116*n,0,98)*(dy*vx-dx*vy>0?1:-1);
   const out=point(plane.x+vx*carry,plane.y+vy*carry);
   const near=point(p.x-dx*.28+dy/n*bend,p.y-dy*.28-dx/n*bend);
   for(const v of [out,near]){v.x=clamp(v.x,0,w);v.y=clamp(v.y,0,h)}
   leg={from:plane,out,near,to:p,t:0,duration,target};
 }
 function orientTo(p){
   if(dist(plane,p)>1)yaw=atan2(p.y-plane.y,p.x-plane.x);
   vx=vy=bank=0;
 }
 function advance(dt){
   const prev=plane;
   clock+=dt;energy*=exp(-dt*2.65);
   if(outside&&clock>=outside){depart();if(!flying)return}
   probe=clamp(probe+dt*(survey?1.6:-2.4),0,1);
   if(!departing)near=Math.min(1,near+dt*(survey?2.4:1.49));
   if(departing){
     const l=departing,u=unit((l.t+=dt)/(survey?.33:.75)),s=u*(.37+.63*u);
     near=l.near*(1-smooth(u));
     if(u===1){park();return}
     if(survey)project(dt);
     else plane=mix(mix(l.from,l.out,s),mix(l.out,l.to,s),s);
   }else if(survey)project(dt);
   else if(leg){
     const l=leg,u=unit((l.t+=dt)/l.duration),s=l.arrival?1-(1-u)**1.55:u;
     if(l.arrival&&cursor){
       const to=mix(l.to,followPoint(cursor),1-exp(-dt*18));
       l.near=point(l.near.x+to.x-l.to.x,l.near.y+to.y-l.to.y);l.to=to;
     }
     const a=mix(l.from,l.out,s),b=mix(l.out,l.near,s),c=mix(l.near,l.to,s);
     plane=mix(mix(a,b,s),mix(b,c,s),s);
     if(s===1){leg=null;if(!l.arrival)reach(l.to,l.target)}
   }else if(route.length){
     let step=dt*clamp(w*.88,530,1480);
     while(route.length){
       const d=dist(plane,route[0]);
       if(d>step){plane=mix(plane,route[0],step/d);break}
       step-=d;plane=route.shift();
     }
     if(!route.length&&!drag)reach(plane);
   }else if(hold>0||drag)hold-=dt;
   else if(cursor){
     const goal=glide(),rate=eddy?8.8:12.8;
     const dx=plane.x-goal.x,dy=plane.y-goal.y,f=exp(-dt*rate);
     const x=goal.x+(dx+(vx+rate*dx)*dt)*f;
     const y=goal.y+(dy+(vy+rate*dy)*dt)*f;
     const cap=dt*clamp(w*.86,510,1390);
     plane=mix(plane,point(x,y),Math.min(1,cap/(hypot(x-plane.x,y-plane.y)||1)));
   }
   if(!cursor&&!departing&&!survey&&!drag&&!leg&&!route.length&&hold<=0){
     coast+=dt;
     if(coast>1.05)depart();
   }
   vx=(plane.x-prev.x)/dt;vy=(plane.y-prev.y)/dt;
   orient(dt);
   const overlap=labels.some(r=>plane.x>r.x-size&&plane.x<r.right+size&&plane.y>r.y-size*.65&&plane.y<r.bottom+size*.65);
   const alpha=occulted() ? .17 : overlap ? (leg?.arrival ? .5 : eddy ? .16 : .34) : 1;
   ink+=(alpha-ink)*(1-exp(-dt*22));
   blue+=((mark===0?1:0)-blue)*(1-exp(-dt*7));
   while(trail.length&&clock-trail[0].t>1.66)trail.shift();
   if(!trail.length||dist(plane,trail.at(-1))>.75&&clock-trail.at(-1).t>.012)
     trail.push({...plane,t:clock,ink});
 }
 function tick(now){
   frame=0;
   if(!visible||!flying||obscured()||still()||game.active())return;
   const dt=last?clamp((now-last)*.001,.001,.065):1/60;last=now;
   // Fixed upper bound keeps a background-tab delay from making a long chord.
   const steps=Math.ceil(dt*90);
   for(let i=0;i<steps&&flying;i++)advance(dt/steps);
   if(!flying)return;
   atlasPass();
   paint();frame=requestAnimationFrame(tick);
 }
 function sync(){
   if(!plane&&w)start();
   cancelAnimationFrame(frame);frame=last=0;
   if(!visible||obscured()||game.active()||still()){park();return}
   locate();
   if(flying&&!frame){paint();frame=requestAnimationFrame(tick)}
 }
 function inside(p){return p&&p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h}
 function locate(target){
   top=about.getBoundingClientRect().top;
   if(!visible||game.active()||obscured())return;
   if(survey&&(top+mapBox.y>innerHeight-35||top+mapBox.y+mapBox.height<bar+35))park();
   if(!pointer||still())return;
   const p=point(pointer.x,pointer.y-top);
   const within=inside(p)&&pointer.y>=bar&&pointer.y<innerHeight;
   const el=within&&(target||document.elementFromPoint(pointer.x,pointer.y));
   if(!drag&&(!el||el.closest('#airway,.mast,dialog'))){
     // Debounce only genuine exits. Cancel this on the first sample back
     // inside, including a scroll, without requiring a second mouse move.
     if(flying&&!departing&&!outside)outside=clock+.095;
     return;
   }
   outside=0;
   if(!drag&&inspecting(el)&&mapBox.width&&globe.orbit?.a){setSurvey(true);return}
   setSurvey(false);
   follow(p);
   const row=el&&el.closest('.mail-row');
   mark=row?Number(!!row.previousElementSibling?.matches('.mail-row')):null;
 }
 function resize(){
   const r=about.getBoundingClientRect(),nw=root.clientWidth,nh=Math.round(footer.getBoundingClientRect().bottom-r.top);
   if(!nw||!nh)return;
   bar=document.querySelector('.mast').offsetHeight;neck=footer.getBoundingClientRect().top-r.top;
   canvas.style.top='0px';canvas.style.left=-r.left+'px';canvas.style.width=nw+'px';
   const b=globe.getBoundingClientRect();
   mapBox={x:b.left,y:b.top-r.top,width:b.width,height:b.height,section:dock.getBoundingClientRect().top-r.top};
   const changed=nw!==w||nh!==h;
   top=r.top;w=nw;h=nh;
   size=clamp(10+w*.015,17.5,37);
   if(!mapBox.width)setSurvey(false);
   labels=[...document.querySelectorAll('#contact h2,#contact .address,#contact .mail-copy,#contact .mail-label,#contact .foot>*,#contact .fine>*,#about h2,#about .statement,#about .under,#education>:not(#old-well),#about .facts dl,#about .facts summary,#at-note,#connections .catalog>*,#flight .air-heading,#flight .air-readout,#airway')].filter(el=>el.getClientRects().length).map(el=>{
     const b=el.getBoundingClientRect();
     return {x:b.x,right:b.right,y:b.y-top,bottom:b.bottom-top};
   });
   if(changed){
     const dpr=Math.min(2,devicePixelRatio,Math.sqrt(4600000/(w*h)));
     canvas.style.height=h+'px';canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
     ctx.setTransform(dpr,0,0,dpr,0,0);
     rest=eddy=null;
     if(!game.active()&&!flying)start();
   }
   sync();
 }
 function local(e){
   top=about.getBoundingClientRect().top;
   return point(e.clientX,e.clientY-top);
 }
 function flyable(e){
   return e.isPrimary&&!obscured()&&e.clientY>=bar&&
     !e.target.closest('.mast,.catalog,.orrery,.view-choice,#old-well,.tool-jump,#run-switch,#airway,#route-switch,.flight-note,#air-log,#kite-cay,#postcard-link,.star-notes')&&
     (about.contains(e.target)||host.contains(e.target)||footer.contains(e.target)||e.target.matches('main,body,html'));
 }
 function store(p){
   const last=saved.at(-1);
   if(last&&hypot(last.x*w-p.x,last.y*h-p.y)<2)return;
   saved.push(point(p.x/w,p.y/h));
   if(saved.length>480)saved=saved.filter((_,i)=>i%2===0);
   if(still()){orientTo(p);plane=p;atlasPass();paint();return}
   route.push(p);if(route.length>480)route=route.filter((_,i)=>i%2===0);
 }
 function move(e){
   if(!e.isPrimary)return;
   if(e.isTrusted&&(e.pointerType==='mouse'||e.pointerType==='pen')){
     pointer=point(e.clientX,e.clientY);
     if(visible)locate(e.target);
   }
   if(game.active()||obscured())return;
   if(!drag||e.pointerId!==drag.id)return;
   const p=local(e);
   if(!inside(p)||!drag.draw)return;
   if(!drag.drawing){
     if(dist(p,drag.origin)<7)return;
     drag.drawing=true;
     saved=[point(drag.origin.x/w,drag.origin.y/h)];
     if(leg)leg.target=false;
   }
   store(p);
 }
 // Transfer the current glider to the viewport without starting a second
 // steering action, including when the button is invoked by keyboard.
 document.addEventListener('ascent-takeoff',e=>{
   if(game.active())game.pause(true);
   if(flying&&near>.18&&!survey&&plane){
     e.detail.origin={x:plane.x,y:plane.y+canvas.getBoundingClientRect().top,
       yaw,bank,tilt,clock,energy,ink:ink*near,size:size*(.13+.87*smooth(near))};
   }
   park();
 });
 function down(e){
   if(e.target.closest?.('.totop'))return;
   if(!e.isPrimary||e.button!==0||obscured())return;
   if(e.pointerType==='touch')pointer=cursor=null;
   if(inspecting(e.target)){
     game.pause(true);setSurvey(true);return;
   }
   setSurvey(false);
   if(e.button!==0||!flyable(e))return;
   const p=local(e);if(!inside(p))return;
   if(game.active())game.pause(true);
   const pin=e.target.closest('.at-node')?.querySelector('.at-pin');
   if(pin){
     const b=pin.getBoundingClientRect();
     p.x=b.x+.5*b.width;p.y=b.y+.5*b.height-top;
   }
   if(e.pointerType==='mouse'||e.pointerType==='pen'){pointer=point(e.clientX,e.clientY);cursor=p}
   drag={id:e.pointerId,draw:!e.target.closest('a,button,summary,select,.at-node,.orrery'),origin:p,drawing:false};
   steer(p,!pin);
 }
 function up(e){
   if(drag?.id!==e.pointerId)return;
   if(drag.drawing){
     const p=local(e);if(inside(p))store(p);
     if(!leg&&!route.length&&!still())reach(plane);
     label();
   }
   drag=null;
   if(pointer)locate();
   if(still()){atlasPass();paint()}
 }
 // A touchscreen reports pointerleave immediately after each tap. Let the
 // committed flight reach the tap, but discard any cancelled scroll gesture.
 function leave(e){if(e.pointerType!=='touch'){pointer=null;depart()}}
 // A tap on a tool or the globe can take the controls from a run without
 // changing the active ring or stealing keyboard focus.
 dock.addEventListener('focusin',e=>{
   if(inspecting(e.target)&&e.target.matches(':focus-visible')){
     game.pause(true);setSurvey(true);
   }
 });
 dock.addEventListener('focusout',e=>{
   if(!inspecting(e.relatedTarget)&&e.relatedTarget)setSurvey(false);
 });
 const choices=dock.querySelectorAll('[data-show]');
 function switchView(mode,reveal=false){
   const changed=dock.dataset.view!==mode;
   if(mode==='orbit'&&narrow.matches)game.pause(true);
   if(mode==='flight')setSurvey(false);
   dock.dataset.view=mode;
   choices.forEach(b=>b.setAttribute('aria-pressed',b.dataset.show===mode));
   resize();
   if(!reveal)return;
   if(mode==='orbit')requestAnimationFrame(()=>requestAnimationFrame(()=>{
     if(dock.dataset.view==='orbit'&&globe.getBoundingClientRect().top<innerHeight)setSurvey(true);
   }));
   if(changed&&narrow.matches&&!still()){
     const panels=mode==='flight'?[host]:[globe,...dock.querySelector('.catalog').children];
     for(const el of panels)el.animate([{opacity:.1},{opacity:1}],{duration:340,easing:'ease-out'});
   }
   const needsRoom=dock.offsetHeight>innerHeight-bar-20;
   const target=mode==='flight'&&!narrow.matches&&needsRoom?host:dock;
   const motion=still()?'instant':'smooth';
   target.scrollIntoView({block:target===host?'center':'start',behavior:motion});
 }
 choices.forEach(btn=>btn.addEventListener('click',()=>{
   const mode=btn.dataset.show;
   history.replaceState(history.state,'',mode==='flight'?'#flight':'#connections');
   switchView(mode,true);
 }));
 function deeplink(){
   if(!['#flight','#connections'].includes(location.hash))return;
   switchView(location.hash==='#flight'?'flight':'orbit',true);
 }
 window.addEventListener('hashchange',deeplink);
 narrow.addEventListener('change',()=>switchView(game.active()?'flight':dock.dataset.view));
 // Observe the underlying elements. No capture, preventDefault or synthetic
 // clicks: email, copy, selection and mobile scrolling keep their native roles.
 window.addEventListener('pointermove',move,{passive:true});
 window.addEventListener('pointerdown',down,{passive:true});
 window.addEventListener('pointerup',up,{passive:true});
 window.addEventListener('pointercancel',e=>{
   if(drag?.id===e.pointerId)park();
   if(e.pointerType!=='touch')leave(e);
 },{passive:true});
 document.addEventListener('click',e=>{
   if(e.detail||game.active()||obscured())return;
   const pin=e.target.closest?.('.at-node')?.querySelector('.at-pin');
   if(!pin)return;
   const r=pin.getBoundingClientRect();top=about.getBoundingClientRect().top;
   steer(point(r.left+r.width/2,r.top+r.height/2-top),false);
 });
 root.addEventListener('pointerleave',leave);
 window.addEventListener('blur',()=>{pointer=null;park()});
 function replay(e){
   const points=saved.map(p=>point(p.x*w,p.y*h));
   if(!e.detail)pointer=cursor=null;
   top=about.getBoundingClientRect().top;
   if(!points.length){
     const {low,high}=bounds();
     steer(point(w*(.24+.52*Math.random()),low+.6*(high-low)));
   }else if(still())steer(points.at(-1));
   else{steer(points.shift(),false);route=points}
 }
 note.addEventListener('click',replay);
 note.addEventListener('keydown',e=>{
   const key={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
   if(!key)return;
   e.preventDefault();pointer=cursor=null;
   top=about.getBoundingClientRect().top;
   const {low,high}=bounds(),step=clamp(w*.092,48,136);
   const p=leg?.to||(flying?plane:point(w*.5,(low+high)*.5));
   steer(point(clamp(p.x+key[0]*step,size,w-size),clamp(p.y+key[1]*step,low,high)));
 });
 // The first wheel event after load may precede any pointermove.
 window.addEventListener('wheel',e=>{
   if(e.isTrusted&&!e.ctrlKey)pointer=point(e.clientX,e.clientY);
 },{passive:true});
 window.addEventListener('scroll',()=>{if(visible)locate()},{passive:true});
 const observer=new ResizeObserver(resize);observer.observe(host);observer.observe(dock);observer.observe(globe);observer.observe(footer);observer.observe(about);
 window.addEventListener('resize',resize);
 new IntersectionObserver(([e])=>{
   visible=e.isIntersecting;
   sync();
 }).observe(canvas);
 new MutationObserver(()=>{label();resize()}).observe(root,{attributes:true,attributeFilter:['class','lang','data-theme','data-gold']});
 new MutationObserver(sync).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 media.addEventListener('change',sync);touch.addEventListener('change',label);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pointer=null;sync()});
 label();switchView(location.hash==='#flight'?'flight':'orbit');
 if(location.hash==='#flight')window.addEventListener('load',()=>requestAnimationFrame(deeplink),{once:true});
})();
