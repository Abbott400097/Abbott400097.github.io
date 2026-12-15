/* One folded sheet, blue and orange or gold after three catches.
   The survey satellite folds out of the same keel. X runs along the
   spine, Z out to the near wing. One unit is the glider's radius. */
(()=>{
 'use strict';
 const {sin,cos,max,min,PI}=Math;
 const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
 const silver=['#edf8ff','#bcd8ff','#407ece'],pearl=['#d2ecff','#faffff','#8dbafe'];
 const enamel=['#77ceff','#19579f','#0e194a'],keel=['#94c9ff','#3561a4','#122e59'];
 const bronze=['#672516','#d85c1d','#ffb633'],sun=['#fff6bf','#ffb528','#e26419'];
 const foil=['#bf4f10','#ffbb39','#fff9cb','#ffc14a','#ff8736'];
 const sky=['#d6f9ff','#6abbff','#1d5adc'],tangerine=['#ffdd8b','#ff8e39','#e64a1c'];
 const underside=['#f6fcff','#c2ebff','#7cbdfc'],ivory=['#fff9e4','#fffcf5','#badbfa'];
 const valleyInk=['#669cf2','#153d84','#0c265c'],apricot=['#ffa13b','#ffdb86','#ee7939'];
 const blueTab=['#3163ac','#66b9eb','#cbf2ff'],whiteTab=['#94bafb','#f4fbff','#fff8e7'];
 function ease(a,b,x){
   const f=max(0,min(1,(x-a)/(b-a)));
   return f*f*(3-2*f);
 }
  // The travelling sheet uses the same perspective as the pointer glider.
 // A single projection supplies both the paper folds and the two wake origins.
 function glider({size,roll,yaw,tilt,clock,gold}){
   const sr=sin(roll),cr=cos(roll),st=sin(tilt),ct=cos(tilt),sy=sin(yaw),cy=cos(yaw);
   const project=(x,y,z)=>{
     const b=z*sr+y*cr,d=z*cr-y*sr,c=x*st+d*ct;
     const a=x*ct-d*st,f=size/(1-c*.19);
     return {x:(a*cy-b*sy)*f,y:(a*sy+b*cy)*f,z:c};
   };
   const tip=side=>project(-1.03,-.14+.034*sin(16*clock+side),1.13*side);
   return {project,tip,light:sr,bank:cr,prize:gold===3};
 }
 window.flightTips=options=>{
   const {tip}=glider(options);
   return [tip(-1),tip(1)];
 };
 function drawSheet(ctx,o){
   const {project:p,tip,light,bank,prize}=glider(o);
   const {size,plane,ink=1,gold=0}=o;
   const nose=p(1.2,0,0),spine=p(-.60,.14,0),fin=p(-.72,.40,0);
   const faces=[],top=light>=0;
   const paper=prize?['#fffbe4','#fff0b7','#efd275']:top?['#fffdfa','#f4f5ed','#bad8f8']:['#effbff','#c6e1ff','#75a6e1'];
   const cold=gold===1?['#85edff','#24bdf4','#1463cd']:gold===2?['#65bbff','#2358b3','#112762']:prize?['#ffec8e','#ffba36','#e67720']:['#94eaff','#499eff','#2357c6'];
   const warm=gold===2?['#a6eaff','#348ede','#1a44b0']:prize?['#fff8b1','#ffc234','#e58312']:['#ffdc9a','#ff9542','#fa5526'];
   const deep=prize?'#a14a09':'#132e6c',edge=prize?'#fff1b2':'#eefaff';
   const fine=max(.47,min(size*.005,1.15));
   function line(points,color,width=fine){
     ctx.beginPath();
     for(const a of points)ctx.lineTo(a.x,a.y);
     ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
   }
   function fill(q,color){
     ctx.beginPath();for(const a of q)ctx.lineTo(a.x,a.y);
     ctx.closePath();
     if(Array.isArray(color)){
       const [a,b]=q,g=ctx.createLinearGradient(a.x,a.y,b.x,b.y);
       color.forEach((x,i)=>g.addColorStop(i/(color.length-1),x));
       ctx.fillStyle=g;
     }else ctx.fillStyle=color;
     ctx.fill();
   }
   function face(q,color,work){
     faces.push({q,color,work,z:q.reduce((s,a)=>s+a.z,0)/q.length});
   }
   face([nose,fin,spine],prize?['#ffeb91','#ca580d','#86350d']:['#71b9ed','#163c7c','#092451']);
   for(const s of [-1,1]){
     const outer=tip(s),inner=p(-.66,-.085,.155*s),tint=s<0?cold:warm;
     face([nose,inner,spine],s<0?[tint[0],deep,'#131f39']:warm,()=>{
       line([nose,inner],edge);
     });
     // Coordinates on the triangular wing, from the nose towards its hem.
     const at=(u,v)=>mix(nose,mix(inner,outer,v),u);
     face([nose,outer,inner],paper,()=>{
       fill([nose,outer,at(1,.40)],tint);
       fill([nose,at(1,.37),at(1,.32)],s<0?deep:tint[2]);
       fill([at(1,0),at(.92,.044),at(.82,.40),at(1,.40)],s<0?(prize?'#e89d2e':'#dae9f5'):'#ffd39d');
       fill([at(1,.40),at(.82,.40),at(.98,.66),outer],s<0?tint[2]:tint[1]);
       fill([at(.97,.17),at(.86,.40),at(.89,.40),at(1,.17)],tint[2]);
       line([at(.96,.019),at(.19,.027)],prize?'#ca811d':'#6896c3');
       line([at(.051,.99),at(.987,.99)],edge,fine*1.4);
       if(size>22){
         // A tiny three-faced cube printed on the port wing.
         if(s<0){
           const A=at(.68,.62),B=at(.68,.82),C=at(.78,.62),D=at(.78,.82);
           const uv=(x,y)=>mix(mix(A,C,x),mix(B,D,x),y);
           const face=(...pairs)=>pairs.map(([x,y])=>uv(x,y));
           fill(face([.01,.5],[.235,.09],[.47,.5],[.235,.91]),'#fffdf5');
           fill(face([.28,.04],[.77,.04],[1,.46],[.52,.46]),'#fffdf5');
           fill(face([.28,.96],[.77,.96],[1,.54],[.52,.54]),prize?'#fffdd9':'#c8edff');
         }else{
           for(let i=0;i<3;i++){
             const a=.75+i*.045;
             fill([at(a,.45),at(a+.018,.45),at(a-.036,.93),at(a-.054,.93)],i<gold?'#fff087':edge);
           }
         }
       }
       // A shifting wash of blue in the shadow of the outer fold.
       const shadow=.13*(1-light)+.085*(1-bank*s);
       ctx.save();ctx.globalAlpha*=shadow;fill([nose,outer,inner],prize?'#b55512':'#102d64');ctx.restore();
     });
   }
   ctx.save();ctx.translate(plane.x,plane.y);ctx.globalAlpha*=ink;ctx.lineJoin='round';
   faces.sort((a,b)=>a.z-b.z);
   for(const {q,color,work} of faces){
     fill(q,color);if(work)work();line([...q,q[0]],'#ffffef96',fine*.85);
   }
   ctx.restore();
 }
 window.drawFlightWings=function(ctx,o){
   if(o.roll!=null)return drawSheet(ctx,o);
   const {plane,clock=0,size,energy=0,bank=0,yaw=0,tilt:pitch=-.13,ink=1,day=false,gold=0,still=false,probe=0,depth=0}=o;
   const rank=max(0,min(3,Math.floor(gold))),gilded=rank===3;
   const t=still?0:clock,boost=still?0:energy;
   const fold=ease(0,.62,probe),lock=ease(.105,.55,probe);
   const hinge=fold*1.47,flat=cos(hinge),lift=sin(hinge);
   const scale=size*(1+(.036*cos(t*2)+.076*boost)*(1-fold));
   const turn=gilded?1.04+bank*.24+.044*sin(t*3.4):.81+bank*.45+sin(t*3.4)*.095;
   const roll=turn*(1-fold)+fold*(1.37+.045*sin(t*2.2)+.088*depth);
   const tilt=pitch*(1-fold)+fold*(-.32+.11*depth+.03*cos(t*2.9));
   const cr=cos(roll),sr=sin(roll),ct=cos(tilt),st=sin(tilt),cy=cos(yaw),sy=sin(yaw);
   const beat=sin(t*5.6)*(.12+.16*boost),glint=.5+.5*sin(t*3.1+bank*2.5);
   const stroke=max(.46,min(.9,size*.021));
   const goldEdge=day?'#985016ba':'#fff3ada6';
   const paperEdge=day?'#3456968f':'#f2faffaf';
   // The same perspective projection is used for the sheet and all its folds.
   function view(x,y,z){
     const b=z*sr+y*cr,d=z*cr-y*sr;
     const a=x*ct-d*st,c=x*st+d*ct,k=scale/(1-c*.19);
     return {x:(a*cy-b*sy)*k,y:(a*sy+b*cy)*k,z:c};
   }
   function project([x,y,z]){
     if(!fold)return view(x,y,z);
     // Tuck the broad vanes away from the viewer while the nose and
     // tail turn under the fold. At closure the keel hides every tip.
     const radius=Math.abs(z);
     return view(x*(1-.87*fold),y*flat+.56*lift*(radius+Math.abs(x)*.24)*(1-.8*fold),z*flat);
   }
   function path(v){
     ctx.beginPath();ctx.moveTo(v[0].x,v[0].y);
     for(let i=1;i<v.length;i++)ctx.lineTo(v[i].x,v[i].y);
   }
   function facet(v,paint,edge){
     path(v);ctx.closePath();
     if(Array.isArray(paint)){
       const a=v[0],b=v[1],g=ctx.createLinearGradient(a.x,a.y,b.x,b.y);
       for(let i=0;i<paint.length;i++){
         const u=i/(paint.length-1);
         g.addColorStop(paint===foil?u+.15*(glint-.5)*sin(PI*u):u,paint[i]);
       }
       ctx.fillStyle=g;
     }else ctx.fillStyle=paint;
     ctx.fill();
     if(edge){ctx.lineWidth=stroke;ctx.strokeStyle=edge;ctx.stroke()}
   }
   function line(v,color,width=stroke){
     path(v);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
   }
   function star(p,r,color){
     ctx.beginPath();
     for(let i=0;i<8;i++){
       const a=i*PI/4,s=r*(i%2?.21:1);
       ctx.lineTo(p.x+cos(a)*s,p.y+sin(a)*s*1.25);
     }
     ctx.closePath();ctx.fillStyle=color;ctx.fill();
   }
   function paper(){
     // Both colours reach the nose. The orange return stays visible even
     // when the inner crease disappears behind the near wing during a turn.
     const nose=project([1.2,0,0]),valley=project([-.60,.09,0]),fin=project([-.72,.37,0]);
     const far=project([-1.03,-.14,-1.13]),near=project([-1.03,-.14,1.13]);
     const port=project([-.66,-.11,-.18]),starboard=project([-.66,-.075,.18]);
     const rib=project([-.78,-.14,-.48]),hem=project([-.81,-.08,.56]);
     facet([nose,far,rib],sky);
     facet([nose,rib,port],underside);
     facet([port,rib,mix(rib,nose,.22)],blueTab);
     facet([nose,port,valley],valleyInk);
     line([nose,far,rib,port],paperEdge);
     facet([nose,fin,valley],keel);
     facet([nose,starboard,valley],apricot);
     facet([nose,near,hem],tangerine);
     facet([nose,hem,starboard],ivory);
     facet([starboard,hem,mix(hem,nose,.22)],whiteTab);
     line([nose,near,hem,starboard],paperEdge);
   }
   function sheet(){
     const tip=[1.2,0,0],spine=[-.6,.09,0],faces=[];
     function face(points,paint,edge,detail){
       const v=points.map(project);
       faces.push({v,paint,edge,detail,depth:v.reduce((z,p)=>z+p.z,0)/v.length});
     }
     for(const side of [-1,1]){
       const far=side<0,fold=[-.66,-.075,.122*side],wing=[-1.03,-.14,1.13*side];
       if(rank===2){
         // Fold a pair of split wingtips behind the original sheet.
         const root=project([.46,0,.22*side]),ridge=project([-.58,-.06,.97*side]);
         const end=project([-.75,-.1+beat*.4,1.43*side]);
         const notch=project([-1.22,-.08+beat*.2,.53*side]);
         facet([root,end,ridge],foil,goldEdge);
         facet([ridge,end,project([-.77,-.1,.88*side])],enamel);
         facet([root,notch,project([-.83,-.07,.34*side])],far?bronze:sun,goldEdge);
       }
       const paper=gilded?(far?sun:['#fff9d1','#ffdf6f','#ffaf26']):rank===1?(far?sky:ivory):far?silver:pearl;
       face([tip,wing,fold],rank===2?(far?enamel:['#8dfaff','#56afff','#164391']):paper,paperEdge,([a,b,c])=>{
         const at=(u,v)=>mix(mix(b,c,v),a,u);
         if(rank===1){
           // Wrap the blue and orange print around the crease of each wing.
           facet([a,b,at(.05,.47)],far?tangerine:sky,paperEdge);
           facet([b,c,at(.33,.64),at(.12,.05)],far?keel:tangerine);
           facet([at(.07,.1),at(.11,.12),at(.25,.98),at(.19,.98)],'#ffefb8');
           line([a,c],far?'#ef933c':'#2483d1',stroke);
           return;
         }
         // Gilded leading edge, bevel and a small exposed paper return.
         facet([a,b,at(.02,.23)],foil,goldEdge);
         facet([at(.08,.22),at(.15,.2),at(.56,.94)],rank===1?'#c76822':'#fff8d6');
         facet([b,c,at(.1,.7)],rank===1?sun:foil);
         line([a,c],rank===1?'#f38526':'#ffe690',stroke*1.4);
       });
       face([tip,fold,spine],far?['#6a9bdb','#224c9d','#123068']:sun,paperEdge);
       if(far)face([tip,spine,[-.79,.37,0]],keel,paperEdge);
     }
     faces.sort((a,b)=>a.depth-b.depth);
     for(const {v,paint,edge,detail} of faces){facet(v,paint,edge);if(detail)detail(v)}
   }
   // Sapphire insets are laid along the ridge in screen space so their count
   // remains readable even when a wing turns almost edge-on.
   function inlay(){
     const p=(x,y)=>({x:scale*(1-.87*fold)*(x*cy-y*sy),y:scale*(1-.87*fold)*(x*sy+y*cy)});
     const a=p(gilded?.93:.86,0),b=p(-.75,0),c=p(-.14,-.157),d=p(-.14,.157);
     facet([a,b,c],foil,goldEdge);facet([a,b,d],bronze,goldEdge);
     facet([p(.71,0),p(-.12,-.114),p(-.65,0),p(-.12,.114)],'#122c50');
     for(let i=0;i<rank;i++){
       const x=(i-(rank-1)/2)*.307;
       const left=p(x-.13,0),upper=p(x,-.097),right=p(x+.13,0),lower=p(x,.097);
       facet([left,right,upper],'#faffea');
       facet([left,right,lower],rank===1?'#ff9a29':'#22c9fd');
       facet([right,upper,p(x+.015,0)],'#7ce2ff');
     }
     const spot=mix(c,a,.2+.66*glint);
     star(spot,size*(1-fold)*(.035+.078*glint),day?'#fca426':'#fffdea');
   }
   function sparks(){
     for(let i=0;i<(gilded?12:4);i++){
       const age=(i*.618034+t*.82)%1,side=i%2?1:-1;
       const z=side*((gilded?1.19:.75)+.27*sin(i*5)+age*.25);
       const p=project([-.46-1.75*age,.1*sin(7*age+i),z]);
       const r=(.027+.045*(i%3===0)+boost*.025)*scale*sin(age*PI)*(1-fold);
       star(p,r,day?'#b55314':i%3?'#ffc34c':'#fff8ab');
     }
   }
   function satellite(){
     const paper=gilded?'#fff2b6':'#f7fcff',edge=day?'#163260':'#e5f5ff';
     const seam=rank?'#ffc54b':'#ff8e30';
     const cel=rank===3?'#854024':rank===2?'#1566a9':'#23549b';
     const cellLight=rank===3?'#d37029':'#3485d3';
     const cellEdge=rank===3?'#ffdd85':'#bbe3ff';
     const p=(x,y,z)=>view(x*lock,y*lock,z*lock);
     const lw=max(.45,size*.041)*lock;
     // Each pair of leaves turns on its own hinge. The far leaf folds
     // back against the first, so they stow beneath the central body.
     for(const side of [-1,1]){
       const open=ease(.27,.63,probe);
       if(!open)continue;
       let z=.15+.35*open,y=.14*(1-open);
       const start=p(0,0,side*.15),axle=p(0,y,side*z);
       line([start,axle],day?'#183355':'#fff5dc',max(1,scale*.112)*lock);
       line([start,axle],seam,lw);
       for(let i=0;i<2;i++){
         const f=ease(.35+.10*i,.83+.13*i,probe);
         const correction=still?0:.035*sin(t*1.68+i*.7+side);
         const angle=(1-f)*(i?-1:1)*PI*.5+f*(.076*side+correction);
         const dy=.415*sin(angle),dz=.415*cos(angle);
         const point=(u,v)=>p((v-.5)*.55,y+u*dy,side*(z+u*dz));
         const a=point(0,0),b=point(1,0),c=point(1,1),d=point(0,1);
         facet([a,b,c,d],cel);
         facet([d,c,a],cellLight);
         line([a,b,c,d,a],edge,lw*1.36);
         line([point(.5,0),point(.5,1)],cellEdge,.82*lw);
         line([point(0,.5),point(1,.5)],cellEdge,.82*lw);
         if(!i)line([a,d],seam,lw*1.7);
         if(i){
           facet([b,c,point(.75,.92)],rank>=2?'#ffc04c':paper);
           line([b,c],rank?seam:paper,lw);
           if(rank>=2){
             // The split tips re-open as a pair of canted stabilisers.
             const rise=ease(.68,1,probe);
             const tip=p(-.275-.26*rise,y+dy-.1*rise,side*(z+dz+.02*rise));
             const spine=point(.87,.1);
             facet([point(.09,0),tip,b],gilded?'#ffae34':'#ffcf51',goldEdge);
             facet([b,tip,spine],gilded?'#c43e18':'#fc771c');
           }
         }
         z+=dz;y+=dy;
       }
     }
     const mast=ease(.39,1,probe);
     const stern=p(-.37,0,0);
     for(const side of [-1,1]){
       const corner=p(-.45,.015,side*.24);
       const fin=p(-.45-.16*mast,-.06,side*(.19+.1*mast));
       facet([stern,corner,fin],side===1?seam:paper,paperEdge);
     }
     // Dish is a triangulated, concave half shell. Its feed folds
     // forward only after the two panels have cleared the hinges.
     if(mast){
       const axis=.2+.42*mast;
       const dish=(x,y,z)=>p(axis+x*mast,y*mast,z*mast);
       const root=dish(-.08,0,0),feed=dish(.42,-.06,0);
       line([p(.18,0,0),root],edge,lw*2.1);
       const lip=Array.from({length:11},(_,i)=>{
         const a=i*PI/5;
         return dish(.12,.35*sin(a),.35*cos(a));
       });
       for(let i=0;i<10;i++){
         if(i===5)line([root,feed],edge,lw*1.2);
         const swatch=i<5?(i%2?cel:cellLight):i%2?paper:gilded?'#ffcb65':'#afdcff';
         facet([lip[i],root,lip[i+1]],swatch);
       }
       line(lip,day?'#435784':paper,lw);
       const blink=.5+.5*cos(t*4.1);
       ctx.fillStyle=seam;
       ctx.beginPath();ctx.arc(feed.x,feed.y,lw*2.3*mast,0,2*PI);ctx.fill();
       star(feed,(.05+.08*blink**5)*scale*mast,day?'#a8320b':'#fff9c8');
     }
     const hull=(y)=>[[.4,-.18],[.25,-.35],[-.23,-.35],[-.4,-.18],
       [-.4,.18],[-.23,.35],[.25,.35],[.4,.18]].map(([x,z])=>p(x,y,z));
     const base=hull(.22),rim=hull(-.22);
     facet(base,cel,paperEdge);
     for(const i of [0,1,7,6]){
       const j=(i+1)%8;
       facet([base[i],base[j],rim[j],rim[i]],i===1?cel:seam,day?'#213868':'#ffdc9a');
     }
     const hub=p(0,-.28,0);
     for(let i=0;i<8;i++){
       const fill=i%2===0?(rank?'#ffc04a':'#b3d8ff'):paper;
       facet([rim[i],rim[(i+1)%8],hub],fill);
     }
     line([...rim,rim[0]],day?'#213868':paper,lw);
     // The survey lens occupies the visible face even at icon scale.
     const lens=Array.from({length:12},(_,i)=>{
       const a=i*PI/6;return p(.23*cos(a),-.28,.23*sin(a));
     });
     facet(lens,'#0c2544',rank?seam:edge);
     const beam=p(.02,-.28,0);
     star(beam,lock*scale*(.118+.018*glint),rank===2?'#7ffff5':rank?'#ffde72':'#8de4ff');
   }
   ctx.save();ctx.globalAlpha*=ink;ctx.translate(plane.x,plane.y);
   ctx.lineJoin='round';ctx.lineCap='round';
   const aura=ctx.createRadialGradient(0,0,0,0,0,scale*1.58);
   aura.addColorStop(0,gilded?(day?'#ff8b2457':'#ff8c1f84'):(day?'#2863be28':'#589bff4a'));
   aura.addColorStop(1,gilded?'#ef530000':'#5da5ff00');
   ctx.fillStyle=aura;ctx.fillRect(-2*scale,-2*scale,4*scale,4*scale);
   if(fold<1){
     if(rank>=2)sparks();
     if(rank)sheet();else paper();
     if(rank)inlay();
   }
   if(lock>0)satellite();
   ctx.restore();
 };
})();
