/* One sheet, chased edges, split vanes, then an articulated phoenix.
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
 window.drawFlightWings=function(ctx,{plane,clock=0,size,energy=0,bank=0,yaw=0,tilt=-.13,ink=1,day=false,gold=0,still=false,probe=0,depth=0}){
   const rank=max(0,min(3,Math.floor(gold))),bird=rank===3;
   const t=still?0:clock,boost=still?0:energy;
   const fold=ease(0,.62,probe),lock=ease(.105,.55,probe);
   const hinge=fold*1.47,flat=cos(hinge),lift=sin(hinge);
   const scale=size*(1+(.036*cos(t*2)+.076*boost)*(1-fold));
   const turn=bird?1.04+bank*.24+.044*sin(t*3.4):.81+bank*.45+sin(t*3.4)*.095;
   const roll=turn*(1-fold)+fold*(1.37+.045*sin(t*2.2)+.088*depth);
   tilt=tilt*(1-fold)+fold*(-.32+.11*depth+.03*cos(t*2.9));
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
       const paper=far?silver:pearl;
       face([tip,wing,fold],rank===2?(far?enamel:['#8dfaff','#56afff','#164391']):paper,paperEdge,([a,b,c])=>{
         const at=(u,v)=>mix(mix(b,c,v),a,u);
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
   function phoenix(){
     // A shoulder hinge drives the fan. Outer vanes lag the inner crease.
     const wingTip=[];
     for(const side of [-1,1]){
       const near=side>0;
       const fold=(x,z,j=0,lift=0)=>{
         const flap=beat+(.06+.08*boost)*sin(5.6*t-.6*j);
         return project([x,lift+(z-.14)*flap,side*z*(1-.23*flap*flap)]);
       };
       const collar=fold(.53,.12),joint=fold(.49,.81,0,-.11),heel=fold(-.5,.16);
       const feathers=[
         [.44,1.62,.04,1.01],[-.08,1.54,-.25,.9],
         [-.54,1.32,-.45,.68],[-.87,.99,-.56,.37]
       ];
       facet([joint,fold(.04,1.01),fold(-.28,.89),fold(-.53,.63),heel],bronze);
       for(let j=3;j>=0;j--){
         const [x,z,sx,sz]=feathers[j];
         const end=fold(x,z,j,-.06),notch=fold(sx,sz,j,.02);
         const base=mix(joint,heel,j*.217);
         const ridge=mix(mix(base,notch,.54),end,.22);
         facet([base,end,notch],near?sun:bronze,goldEdge);
         facet([ridge,end,notch],j%2?'#a83414':'#ce4913');
         facet([base,end,ridge],foil);
         line([base,end],near?'#ffffd7':'#ffde75',stroke);
         if(!j)wingTip.push(end);
       }
       facet([collar,joint,heel],foil,goldEdge);
       facet([collar,heel,mix(joint,heel,.48)],bronze);
       line([heel,collar,joint],'#fff6c6',stroke*1.2);
     }
     // Swept tail plumes and the central fold of the head.
     const root=project([-.24,0,0]),tail=project([-1.53,.06*sin(5*t),0]);
     for(const side of [-1,1]){
       const outer=project([-1.31,beat*.55,side*.46]),bone=project([-.73,.02,side*.22]);
       facet([root,outer,bone],foil,goldEdge);
       facet([root,tail,bone],side<0?bronze:sun,goldEdge);
     }
     const nose=project([1.36,.04,.06]),head=project([1.06,-.035,-.136]),throat=project([.95,.06,.138]);
     const crown=project([.52,-.13,-.39]),aft=project([-.82,0,0]);
     facet([nose,head,throat],sun,goldEdge);
     facet([head,crown,aft,throat],foil,goldEdge);
     facet([head,throat,aft],bronze);
     facet([project([.77,0,-.2]),project([1.13,0,-.063]),project([1.01,0,.014])],'#3b1c21');
     line([crown,head,nose],'#ffefaa',stroke*1.5);
     for(let i=0;i<2;i++)star(wingTip[i],size*(1-fold)*(.05+.09*(i?glint:1-glint)),day?'#bf6310':'#fff9bd');
   }
   // Sapphire insets are laid along the ridge in screen space so their count
   // remains readable even when a wing turns almost edge-on.
   function inlay(){
     const p=(x,y)=>({x:scale*(1-.87*fold)*(x*cy-y*sy),y:scale*(1-.87*fold)*(x*sy+y*cy)});
     const a=p(bird?.93:.86,0),b=p(-.75,0),c=p(-.14,-.157),d=p(-.14,.157);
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
     for(let i=0;i<(bird?12:4);i++){
       const age=(i*.618034+t*.82)%1,side=i%2?1:-1;
       const z=side*((bird?1.19:.75)+.27*sin(i*5)+age*.25);
       const p=project([-.46-1.75*age,.1*sin(7*age+i),z]);
       const r=(.027+.045*(i%3===0)+boost*.025)*scale*sin(age*PI)*(1-fold);
       star(p,r,day?'#b55314':i%3?'#ffc34c':'#fff8ab');
     }
   }
   function satellite(){
     const paper=bird?'#fff2b6':'#f7fcff',edge=day?'#163260':'#e5f5ff';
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
             facet([point(.09,0),tip,b],bird?'#ffae34':'#ffcf51',goldEdge);
             facet([b,tip,spine],bird?'#c43e18':'#fc771c');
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
         const swatch=i<5?(i%2?cel:cellLight):i%2?paper:bird?'#ffcb65':'#afdcff';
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
   aura.addColorStop(0,bird?(day?'#ff8b2457':'#ff8c1f84'):(day?'#2863be28':'#589bff4a'));
   aura.addColorStop(1,bird?'#ef530000':'#5da5ff00');
   ctx.fillStyle=aura;ctx.fillRect(-2*scale,-2*scale,4*scale,4*scale);
   if(fold<1){
     if(rank>=2)sparks();
     if(bird)phoenix();else if(rank)sheet();else paper();
     if(rank)inlay();
   }
   if(lock>0)satellite();
   ctx.restore();
 };
})();
