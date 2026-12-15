/* The glider in flight, seen from above. Local origin is the breast;
   shoulder, wrist and tail are driven independently in the same space. */
(()=>{
'use strict';
const {sin,cos,PI,pow,abs,min,max}=Math;
const sat=x=>max(0,min(1,x));
const smooth=(a,b,x)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u)};
const blend=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
const gold=['#9e301f','#ff8c2b','#ffda75','#fff8d5'];
const flame=['#701c29','#ce361a','#ff7923','#ffcd5e'];
const ember=['#571829','#b7331b','#fb6d20','#ffab48'];
const pearl=['#c98039','#ffe899','#fffef0'];
const sapphire=['#101b46','#12539a','#46b0ee','#caf2fc'];
const blue=['#21163f','#21477c','#428fc6'];
const edge='#fff3c3',coral='#fd904a';
const flights=[
 // Radial endpoints of the primary and secondary feathers.
 [484,-277],[491,-212],[488,-148],[472,-86],[441,-29],[403,22],
 [353,65],[301,99],[247,127],[195,148],[147,158],[99,141]
];
window.drawAscentPhoenix=function(g,t,rank,bank){
 const spread=smooth(.23,.67,t);
 const wind=smooth(1.21,1.66,t);

 const heat=rank/3,phase=10*(t-.72);
 const flutter=i=>sin(phase-i*.9)*(.4+.6*spread);
 const line=(a,b,p,width=1,ink=edge)=>{
   g.beginPath();g.moveTo(...a);
   if(p)g.quadraticCurveTo(...p,...b);else g.lineTo(...b);
   g.strokeStyle=ink;g.lineWidth=width;g.stroke();
 };
 function polygon(pts,ink,outline){
   g.beginPath();g.moveTo(...pts[0]);
   for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);
   g.closePath();g.fillStyle=ink;g.fill();
   if(outline){g.lineWidth=.8;g.strokeStyle=outline;g.stroke()}
 }
 function ramp(a,b,colors){
   const r=g.createLinearGradient(...a,...b);
   colors.forEach((v,i)=>r.addColorStop(i/(colors.length-1),v));
   return r;
 }
 function glint(x,y,r,alpha){
   g.save();g.translate(x,y);g.globalAlpha*=alpha;
   const glow=g.createRadialGradient(0,0,0,0,0,3*r);
   glow.addColorStop(0,'#fffbbcd9');glow.addColorStop(.34,'#ffbe4e44');glow.addColorStop(1,'#ff8e1600');
   g.fillStyle=glow;g.fillRect(-3*r,-3*r,6*r,6*r);
   g.beginPath();g.moveTo(0,-r*1.4);
   for(let i=0;i<4;i++){g.quadraticCurveTo(0,0,r,0);g.rotate(PI/2)}
   g.fillStyle='#fffde2';g.fill();g.restore();
 }
 g.save();g.lineCap='round';g.lineJoin='round';
 // Ribbons carry the turn down the tail, with a delay at each knot.
 const train=smooth(.24,.73,t);
 for(let i=4;i>=0;i--){
   for(const side of i===0?[1]:[-1,1]){
     const n=i/4;
     function point(u,w=0){
       const arc=sin(PI*u),length=[698,601,549,417,347][i];
       const flow=sin(6.4*u-t*6+.34*i);
       const splay=side*(n*(85*u+127*arc)+i*8*flow*u);
       const sweep=u*(86*flow+bank*115*u-95*cos(3.1*u-t*2.7));
       const taper=pow(max(0,sin(PI*pow(u,.72))),1.22);
       return [(splay+sweep)*train+side*i*4+(w||0)*taper*(1-n*.41),
          36+u*(88+(length-88)*train)*(1+wind*.39)];
     }
     const left=[],right=[],ridge=[];
     for(let j=0;j<=30;j++){
       const u=j/30,wide=(i===0?37:i%2?23:11)*(1-.47*u);
       left.push(point(u,-wide));right.push(point(u,wide));ridge.push(point(u,wide*(.26+.38*sin(5*u))));
     }
     const paint=i===3&&rank<3?sapphire:i%2?gold:flame;
     polygon([...left,...right.reverse()],ramp(left[0],left.at(-1),paint));
     polygon([...ridge,...left.reverse()],i===3&&rank<3?'#0c3766a8':'#8c181c73');
     g.beginPath();ridge.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));
     g.lineWidth=i%2?1.6:1;g.strokeStyle=i===3?'#b5e6ffac':'#ffdc83cc';g.stroke();
     if(i%2===0)glint(...point(.38+.28*sin(t*5+i)),3+2*heat,.84);
   }
 }
 // Each fan is hinged twice. The wrist starts to lift before the tips
 // follow. Project its sweep, pitch and depth onto the camera plane.
 for(const side of [-1,1]){
   const near=side*bank,root=[side*22,-27];
   function wing(x,y,z=0){
     const u=sat((x-25)/455),outer=sat((x-176)/310);
     const lag=(y+200)*.00015;
     const load=smooth(.19+lag,.61+lag+.085*u,t);
     const up=1-load;
     const beat=flutter(u+.36*outer+side*.17);
     const alpha=up*1.24+wind*.32+beat*.105+near*.095;
     const wrist=outer*(beat*.25+.22*near+up*.42+wind*.23);
     const sweep=alpha+wrist*.76;
     const xx=x-22,yy=y+27;
     const depth=(.24+.24*outer)*beat+.26*near;
     const sx=(xx*cos(sweep)-yy*sin(sweep))*(1-.81*up);
     const sy=xx*sin(sweep)+yy*cos(sweep);
     const h=sx*sin(depth)+z;
     const k=1/(1-h/2450);
     return [root[0]+side*(sx*cos(depth)-z*sin(depth))*k,
       root[1]+(sy-.24*h-27*u*spread)*k];
   }
   // A folded vane has a bright rachis and two opposed paper faces.
   function vane(a,b,end,bow,colors,shade,light,filament=false){
     const d=blend(a,b,.48),k=blend(d,end,.62);
     const mid=[k[0]+side*bow,k[1]+bow*.51];
     const vx=end[0]-d[0],vy=end[1]-d[1],len=Math.hypot(vx,vy)||1;
     const depth=min(1,len/125)*(filament?40:23);
     const nx=side*vy/len*depth,ny=-side*vx/len*depth;
     const hi=[mid[0]+nx,mid[1]+ny],lo=[mid[0]-nx,mid[1]-ny];
     const spine=[mid[0]+side*4,mid[1]+1];
     const col=ramp(d,end,colors);
     g.beginPath();g.moveTo(...a);g.quadraticCurveTo(...hi,...end);
     g.quadraticCurveTo(...lo,...b);g.lineTo(...a);
     g.fillStyle=col;g.fill();
     g.beginPath();g.moveTo(...d);g.quadraticCurveTo(...spine,...end);
     g.quadraticCurveTo(...lo,...b);g.lineTo(...d);
     g.fillStyle=shade;g.fill();
     line(a,end,hi,light?1.75:1,light?'#fff3b3de':'#ffe19799');
     if(filament){
       line(d,end,spine,1.1,'#fff7bfbb');
       const f=blend(end,spine,.23),v=blend(end,lo,.23);
       line(f,v,null,.9,'#fffce4aa');
     }
   }
   const joint=wing(192,-109),elbow=wing(240,-123),heel=wing(30,63);
   const shoulder=wing(22,-57),fold1=wing(154,-26,23);
   // Backing plane keeps the primaries joined even on a steep downstroke.
   const bed=[shoulder,elbow,wing(282,-108),wing(278,-31),wing(220,32),wing(125,72),heel];
   polygon(bed,ramp(heel,elbow,['#5c1c23','#a33618','#f89527']));
   for(let j=flights.length-1;j>=0;j--){
     const [x,y]=flights[j],v=j/(flights.length-1);
     const anchor=q=>wing(235-220*q,-125+205*q,14*sin(PI*q));
     const a=anchor(max(-.07,v-.18)),b=anchor(min(1.07,v+.19));
     const tip=wing(x,y,5+sin(phase-j*.41)*14);
     // One cool line from the original glider survives under the fire.
     const cold=rank!==3&&(j===7||j===10);
     const paint=cold?sapphire:j%3===0||j<2||rank===3&&j%2===1?gold:j%2?flame:ember;
     vane(a,b,tip,20-v*11,paint,cold?'#1b376e75':'#8f271956',j<4||rank===3,true);
     if(j===0||j===4||j===8)glint(...tip,(j?4:10)+5*(1+sin(phase+j)),spread*.86);
   }
   // Shorter coverts slide over the fan. These ridges and the wrist keep
   // their common hinge at all angles, including edge on.
   for(let j=8;j>=0;j--){
     const u=j/8;
     const a=wing(170-171*u,-124+134*u,15);
     const b=wing(141-139*u,-26+96*u,7);
     const end=wing(344-230*u,-147+248*u+25*sin(u*PI),21);
     const cold=(j===3||j===4||j===5)&&rank<3;
     vane(a,b,end,12,cold?(j===4?sapphire:blue):j%2?gold:flame,cold?'#1024567b':'#82101d63',j%2===1);
   }
   const wrist=wing(262,-144,15),crest=wing(139,-87,26);
   polygon([shoulder,joint,wrist,fold1,heel],ramp(shoulder,wrist,rank===3?gold:flame));
   polygon([shoulder,crest,wrist,fold1],ramp(shoulder,wrist,gold),edge);
   polygon([crest,fold1,wrist],ramp(fold1,wrist,pearl));
   polygon([shoulder,fold1,heel],ramp(heel,fold1,ember));
   for(let j=0;j<4;j++){
     const a=wing(20,-39+j*12,22),b=wing(18,41+j*11,10);
     const end=wing(174-j*24,-41+j*30,24);
     vane(a,b,end,11,rank<3&&j===1?sapphire:j===3?flame:gold,'#79282254',true);
   }
   line(shoulder,wrist,crest,2.2,edge);
 }
 // A profile beak and swept crown, folded around the origami keel.
 const head=sin(4*t)*6;
 g.save();g.rotate(head*.003);
 const breast=[0,38],nape=[-24,-117],brow=[12,-163];
 for(const side of [-1,1]){
   const reach=side<0?1:.7;
   for(let j=2;j>=0;j--){
     const tail=[side*(82+21*j+head)*reach,-213+52*j+head*side];
     const foot=[7*side,-138+j*18];
     g.beginPath();g.moveTo(...foot);
     g.bezierCurveTo(side*60,-138,side*43,-177+49*j,...tail);
     g.quadraticCurveTo(side*36,-132+j*40,side*15,-108+j*18);
     g.fillStyle=ramp(foot,tail,j===1?flame:gold);g.fill();
   }
 }
 polygon([[0,-132],[-54,-45],[-37,51],[1,155],[43,35],[47,-58]],ramp([0,132],[0,-100],gold));
 polygon([[0,154],[-48,8],[-36,-52],[5,-26]],ramp([0,143],[0,-64],ember));
 polygon([[-38,-46],nape,[-17,-151],brow,[25,-146],[16,-109],[38,-46],breast],ramp(breast,brow,gold),edge);
 polygon([nape,[6,-97],breast,[-38,-46]],ramp(nape,breast,ember));
 polygon([[16,-108],[37,-47],breast,[6,-97]],ramp(breast,[0,-124],pearl));
 polygon([[-33,-131],[-10,-158],brow,[39,-143],[50,-127],[28,-133],[8,-122]],ramp(brow,[24,-121],pearl));
 polygon([[18,-135],[38,-143],[50,-127],[31,-132],[18,-117]],'#df5623');
 polygon([[-19,-145],[21,-139],[12,-131],[2,-131]],'#281729');
 glint(10,-136,3.3,1);
 for(const side of [-1,1]){
   const u=side*36;
   polygon([[0,-55],[u,-32],[0,103]],side===1?'#fff0ad':'#ffb445');
   polygon([[0,-39],[u*.74,-24],[0,76]],side===1?'#412238':'#141d42');
 }
 for(let i=0;i<3;i++){
   const y=-21+i*25,w=i===1?12:8;
   const color=i<rank?'#fff9ae':i===1?'#ccf5ff':'#64bfff';
   polygon([[-w,y],[0,y-w],[w,y],[0,y+1.35*w]],color);
   polygon([[-w,y],[0,y+w*1.35],[w,y]],i<rank?'#eb832e':'#207fd7');
 }
 glint(0,3,12+4*cos(phase),.54+.26*heat);
 g.restore();g.restore();
};
})();
