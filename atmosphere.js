/* Hand-drawn phase lines, dust and a projected orbital scale. */
window.starfield=function(canvas,front){
 'use strict';
 const near=front.getContext('2d');
 // Radius, coupling, node, precession, inclination, nutation, phase, motion, intensity.
 const planes=[
   [.187,.85,-.58,.036,.48,.38,.41,.47,1],
   [.287,.48,.37,-.104,1.06,.51,2.72,-.62,.94],
   [.236,.29,-.71,.16,.91,.72,4.1,.83,.95],
   [.375,.09,-.64,-.043,1.09,.37,5.07,-.24,.61],
   [.321,.58,.86,.089,.87,.66,3.03,.39,.77]
 ];
 const ctx=canvas.getContext('2d'),tau=Math.PI*2;
 const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
 const lanes=planes.map(()=>({
   hover:0,pin:0,phase:0,major:0,locked:false,pulse:1,
   yaw:0,pitch:0,turn:0,lift:0,surge:0,mark:0,drift:0,
   glow:0,pullX:0,pullY:0,sign:1
 }));
 let visible=4,blocked=false,lastTime,cursor=null;
 // Minimum Euclidean distance in CSS pixels. The signed parameter on
 // the curve is also the coordinate for the brush of light under the hand.
 function nearest(lane,x,y,max=Infinity){
   const {dx,dy,c,sn,major:a,minor:b}=lane;
   if(!a)return null;
   const U=(x-dx)*c+(y-dy)*sn,V=(y-dy)*c-(x-dx)*sn;
   const u=Math.abs(U),v=Math.abs(V);
   if(Math.abs(Math.hypot(u/a,v/b)-1)*b>max)return null;
   let lo=0,hi=Math.PI/2;
   for(let j=0;j<18;j++){
     const angle=(lo+hi)/2,ca=Math.cos(angle),sa=Math.sin(angle);
     if((b*b-a*a)*sa*ca+a*u*sa-b*v*ca<0)lo=angle;
     else hi=angle;
   }
   const angle=(lo+hi)/2;
   const theta=(V<0?-1:1)*(U<0?Math.PI-angle:angle);
   const px=U-a*Math.cos(theta),py=V-b*Math.sin(theta);
   return {theta,d:Math.hypot(px,py),x:c*px-sn*py,y:sn*px+c*py};
 }
 function pick(x,y,current=-1,hover=false){
   if(blocked||x<0||y<0||x>w||y>h)return -1;
   let best=hover?16:w<761?14:10,index=-1,held=Infinity;
   for(let i=0;i<visible;i++){
     const hit=nearest(lanes[i],x,y,i===current?33:best);
     if(!hit)continue;
     if(i===current)held=hit.d;
     if(hit.d<best){best=hit.d;index=i}
   }
   // Hold the same plane at a crossing until a neighbouring plane wins
   // by several pixels. A plain pick for tapping stays exact.
   if(held<32&&(index<0||held<best+10))return current;
   return index;
 }
 function leave(){cursor=null}
 function steer(index,x,y,time,still,touch=false){
   if(index<0||blocked){leave();return}
   const lane=lanes[index],hit=nearest(lane,x,y);
   if(!hit)return;
   const last=cursor;
   cursor={index,x,y,time,touch};
   if(!last||last.index!==index){
     lane.mark=hit.theta;lane.sign=Math.sign(planes[index][7]);
     if(!still){
       // Even a stationary arrival gives the bearing a little momentum.
       lane.turn=clamp(lane.turn+.12*lane.sign,-1.05,1.05);
       lane.lift=clamp(lane.lift+(lane.minor/lane.major>.58?.155:-.155),-.48,.48);
       lane.surge=clamp(lane.surge+.49*lane.sign,-3,3);
     }
     return;
   }
   if(still)return;
   // Project only *physical* movement onto the instantaneous tangent.
   // Reprojection of a moving ellipse can never drive itself faster.
   const dx=x-last.x,dy=y-last.y,dt=clamp((time-last.time)/1000,.008,.09);
   const u=-lane.major*Math.sin(hit.theta),v=lane.minor*Math.cos(hit.theta);
   const norm=Math.hypot(u,v);
   const tangent=(dx*(u*lane.c-v*lane.sn)+dy*(u*lane.sn+v*lane.c))/norm;
   const gain=1/lane.major;
   const da=clamp(tangent/Math.max(norm,.58*lane.major),-.38,.38);
   // A thumb sweep also works across the poles of a foreshortened ring,
   // where a strictly tangent input would have almost no leverage.
   const spin=touch?clamp(1.38*dx*gain+.28*da,-.56,.56):da;
   lane.turn=clamp(lane.turn+clamp(.42*dx*gain+.85*spin,-.44,.44),-1.1,1.1);
   lane.lift=clamp(lane.lift+clamp((.97*dy-.12*dx)*gain-.23*spin,-.2,.2),-.54,.54);
   lane.surge=clamp(lane.surge+spin*2.25,-3.25,3.25);
   if(Math.abs(spin)*lane.major>.36){
     lane.sign=Math.sign(spin);
     lane.drift=clamp(.54*lane.drift+.46*spin/dt,-5.4,5.4);
   }
 }
 let seed=972;
 const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 const dust=Array.from({length:470},()=>[rand(),rand(),rand()**4,rand(),rand()]);
 const arcs=Array.from({length:100},()=>[rand(),rand(),rand(),rand()]);
 const grain=document.createElement('canvas');grain.width=grain.height=180;
 const gc=grain.getContext('2d');
 const tile=gc.createImageData(180,180);
 for(let i=0;i<tile.data.length;i+=4){
   const g=255*rand();tile.data[i]=tile.data[i+1]=tile.data[i+2]=g;tile.data[i+3]=14*rand();
 }
 gc.putImageData(tile,0,0);
 const texture=ctx.createPattern(grain,'repeat');
 let w,h,R,grad,bronze;
 function resize(W,H){
   w=W;h=H;R=Math.min(1.75,devicePixelRatio,Math.sqrt(3200000/(W*H)));
   lanes.forEach(lane=>lane.major=0);leave();
   canvas.width=Math.floor(W*R);canvas.height=Math.floor(H*R);ctx.setTransform(R,0,0,R,0,0);
   bronze=ctx.createLinearGradient(0,0,w,0);
   bronze.addColorStop(0,'rgba(248,173,74,.18)');bronze.addColorStop(.47,'#bb8235');bronze.addColorStop(.8,'#ffd97f');bronze.addColorStop(1,'#9f6a21');
   front.width=canvas.width;front.height=canvas.height;near.setTransform(R,0,0,R,0,0);
   grad=ctx.createLinearGradient(0,0,w,0);
   grad.addColorStop(0,'rgba(63,118,201,.12)');grad.addColorStop(.28,'rgba(72,131,224,.3)');grad.addColorStop(.55,'rgba(147,198,245,.79)');
   grad.addColorStop(.75,'rgba(128,166,230,.94)');grad.addColorStop(1,'rgba(84,144,201,.44)');
 }
 function speck(x,y,size,color,alpha){
   ctx.globalAlpha=Math.min(1,alpha);
   ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,size,0,tau);ctx.fill();
 }
 function cross(x,y,r,color,alpha){
   ctx.strokeStyle=color;ctx.globalAlpha=alpha;ctx.lineWidth=.84;
   ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(x+r,y);ctx.moveTo(x,y-r);ctx.lineTo(x,y+r);ctx.stroke();
 }
 function path(t,u,m,baseline,s){
   return baseline+s*(.054*Math.sin(t*.41+u*9.2+m*1.6)+.063*Math.sin(u*6.11-m*1.1-t*.24)+m*.114+.019*Math.sin(u*12.6+m*2-t*.42)-.265*u);
 }
 function draw(t,cx,cy,unit,scene,ox,oy){
   near.clearRect(0,0,w,h);
   const {x,y,grip,scan,light,impulse,swirl,gold:level=0,grade=0}=scene;
   blocked=!!scene.inGame;
   if(blocked)leave();
   visible=level>1?5:4;
   const dt=lastTime===undefined?0:Math.min(.1,Math.max(0,t-lastTime));
   lastTime=t;
   const fade=(value,on,rate)=>{
     const target=on?1:0;
     if(scene.still||blocked||Math.abs(target-value)<.001)return target;
     return target+(value-target)*Math.exp(-dt*rate);
   };
   ctx.clearRect(0,0,w,h);
   const mobile=w<761, weight=mobile?.66:1,blue=level>=1.5?(light?'#8c6225':'#ffe4ae'):light?'#446789':'#b4d6ff',white=light?'#394d6b':'#f6f5e8',gold=level>.48?(light?'#8e5c0e':'#ffce58'):light?'#993814':'#ffad70';
   const base=mobile?h*.981:h*.89;
   const size=mobile?w*.95:h;
   ctx.save();
   ctx.globalCompositeOperation=light?'source-over':'lighter';
   // A surface made of individually phased lines and points.
   ctx.strokeStyle=level>=1.5?bronze:grad;
   for(let j=0;j<44;j++){
     const m=(j-21.5)/22;
     ctx.globalAlpha=(.046+.12*Math.pow(Math.cos(j*.13),6))*(light?.77:1);
     ctx.lineWidth=j%8===0?.94:.57;ctx.beginPath();
     for(let i=0;i<=100;i++){
       const u=i*.01;
       const a=path(t,u,m,base,size)+y*18*(.1+u)+Math.sin(u*9+t)*x*5;
       if(!i)ctx.moveTo(0,a);else ctx.lineTo(w*u,a);
     }
     ctx.stroke();
   }
   for(let i=0;i<dust.length;i++){
     const [u,v,d,j,k]=dust[i];
     const lum=.46+.35*Math.cos(t*(.3+k)+u*30);
     const X=u*w+(x*18+Math.sin(t*.17+v*42)*8)*j, Y=v*h+(y*19+Math.sin(u*36+t*.39)*8)*k;
     const atten=mobile&&Y<h*.49?.17:!mobile&&X<.45*w?.25:1;
     const color=i%4===0?gold:blue;
     speck(X,Y,.33+d*1.2,color,lum*atten*(.36+.54*j));
     if(i%59===0){cross(X,Y,3+3*k,white,.5*atten);speck(X,Y,9,blue,.044*atten)}
     if(i%2===0){
       const a=(u+t*.006*(.5+d))%1;
       const b=path(t,a,k*1.7-.85,base,size)+y*18*(.1+a);
       speck(a*w,b,.39+d*1.1,blue,.42*lum*atten);
     }
   }
   ctx.restore();
   // Each ellipse is a projected orbit. Depth splits the front and back
   // halves across two canvases on either side of the WebGL scene.
   const accent=grade===1?(light?'#087562':'#5ff6de'):grade===-1?(light?'#ac2240':'#ff596e'):scan>.5?blue:gold;
   const lev=n=>Math.min(1,Math.max(0,level-n+1));
   const pearl=light?'#af600b':'#ffdf99',rose=light?'#ad4651':'#ffad93',ice=light?'#477787':'#a6e7fa';
   const focus=scene.inGame?.72:1;
   const tint=level>2.5?pearl:level>1.5?rose:ice;
   const blink=(p,X,Y,r,color,alpha,angle=0)=>{
     if(alpha<.022||r<.5)return;
     p.save();p.translate(X,Y);p.rotate(angle);p.globalAlpha=Math.min(1,alpha);
     p.fillStyle=color;p.beginPath();
     p.moveTo(0,-r);p.quadraticCurveTo(r*.08,-r*.08,r*.71,0);p.quadraticCurveTo(r*.08,r*.08,0,r);
     p.quadraticCurveTo(-r*.08,r*.08,-r*.71,0);p.quadraticCurveTo(-r*.08,-r*.08,0,-r);p.fill();
     p.globalAlpha*=.082;p.beginPath();p.arc(0,0,r*.88,0,tau);p.fill();p.restore();
   };
   for(let i=0;i<visible;i++){
     const [R0,follow,az,precession,elev,rate,theta,speed,weight0]=planes[i];
     // Integrate a little extra orbital velocity instead of jumping to a
     // different phase when the selection changes or the hand is released.
     const lane=lanes[i],locked=!blocked&&scene.pinnedOrbit===i;
     lane.hover=fade(lane.hover,!blocked&&scene.hoverOrbit===i,16);
     lane.pin=fade(lane.pin,locked,11);
     lane.pulse=scene.still||!locked?1:lane.locked?Math.min(1,lane.pulse+dt/.89):0;
     lane.locked=locked;
     const pin=lane.pin,lit=Math.max(lane.hover,pin);
     if(!scene.still)lane.phase+=Math.sign(speed)*dt*(lit*.19+pin*.26);
     const contact=cursor?.index===i&&scene.hoverOrbit===i;
     if(blocked){
       lane.surge=lane.turn=lane.lift=lane.pitch=lane.yaw=lane.glow=lane.pullX=lane.pullY=0;
     }else if(!scene.still){
       // Integrate the impulse, then let each bearing and its satellite
       // coast independently. Relaxing the target leaves a visible afterturn.
       const drag=Math.exp(-dt*(contact?.8:1.8));
       const lag=1-Math.exp(-dt*12.6),travel=1-Math.exp(-dt*3.75);
       lane.phase+=lane.surge*travel;lane.surge*=1-travel;
       lane.yaw+=(lane.turn-lane.yaw)*lag;
       lane.pitch+=(lane.lift-lane.pitch)*lag;
       lane.turn*=drag;lane.lift*=drag;
     }
     lane.glow=fade(lane.glow,contact,contact?28:4.2);
     // A single lift as the fingers open. All arcs are already visible
     // and pickable on frame one. Their heads arrive at different times.
     const u=scene.arrival?clamp((t-.095*i)/(1.03+.085*i),0,1):1;
     const unfold=(1-u)*(1-u)*(1+2*u),shine=4*u*(1-u);
     const beat=t*rate+theta;
     const glow=i===4?lev(2):1;
     const bright=glow*weight*focus*weight0*(1+.36*shine);
     const color=[accent,tint,level>=.5?pearl:blue,level>1.5?rose:blue,level>2.5?pearl:rose][i];
     const A=lane.yaw+az-unfold*.19*Math.sign(speed)+t*precession+Math.sin(beat*.61)*.27+x*(.08+.03*i)+swirl*precession*.45;
     const tilt=clamp(elev+Math.sin(beat)*(.15+.023*i)+y*.12+lane.pitch+unfold*(.81-elev)*.5,.18,1.45);
     const s=Math.cos(tilt),c=Math.cos(A),sn=Math.sin(A);
     const scale=unit*R0*(1-.097*unfold-.075*follow*grip+.036*Math.sin(beat+.9*i)+.07*impulse)+weight*(lit+pin);
     let dx=ox+(cx-ox)*follow+unit*(.012+.006*i)*Math.sin(beat*.86+.7)+x*unit*.009*i;
     let dy=oy+(cy-oy)*follow+unit*(.015+.007*i)*Math.cos(beat*.72+theta)+unit*.01*i;
     Object.assign(lane,{dx,dy,c,sn,major:scale,minor:scale*s});
     // A small compliant translation keeps the rim under the cursor as
     // its normal rotates. The plane always remains a rigid projection.
     const touch=contact?nearest(lane,cursor.x,cursor.y):null;
     if(!scene.still){
       const k=1-Math.exp(-dt*(touch?17:6));
       const reach=touch?Math.min(.9,Math.min(28,scale*.17)/Math.max(1,touch.d)):0;
       lane.pullX+=((touch?touch.x*reach:0)-lane.pullX)*k;
       lane.pullY+=((touch?touch.y*reach:0)-lane.pullY)*k;
     }
     dx+=lane.pullX;dy+=lane.pullY;
     lane.dx=dx;lane.dy=dy;
     if(touch){
       const target=nearest(lane,cursor.x,cursor.y).theta;
       const angle=target-lane.mark;
       lane.mark+=Math.atan2(Math.sin(angle),Math.cos(angle))*(scene.still?1:1-Math.exp(-dt*34));
       if(!scene.still)lane.drift*=Math.exp(-dt*3.4);
     }else if(!scene.still){
       lane.mark+=(lane.drift+speed)*dt;lane.drift*=Math.exp(-dt*4);
     }
     const phi=t*speed+theta+swirl*speed*.29+lane.phase-unfold*Math.sign(speed)*(.84+.14*i);
     const pen=(front)=>front?near:ctx;
     const half=(g,before)=>{
       g.save();g.translate(dx,dy);g.rotate(A);
       const start=before?0:Math.PI;
       if(lit>.001){
         // Draw a constant-width penumbra around the same projected path.
         g.strokeStyle=color;g.globalAlpha=glow*lit*(light?.08:.11);
         g.lineWidth=4+pin*3;g.beginPath();g.ellipse(0,0,scale,scale*s,0,start,start+Math.PI);g.stroke();
         g.globalAlpha=glow*lit*(before?.48:.68);
         g.lineWidth=1+.34*pin;g.stroke();
       }
       g.scale(1,s);
       g.strokeStyle=color;g.lineWidth=(before?.72:.88)/Math.max(.55,Math.sqrt(s));
       g.globalAlpha=bright*(before?.33:.41);
       if(i===2)g.setLineDash([1.6,5.5]);
       if(i===4)g.setLineDash([scale*.23,scale*.06,2,scale*.08]);
       g.beginPath();g.arc(0,0,scale,start+.017,start+Math.PI-.017);g.stroke();
       g.restore();
     };
     half(ctx,false);half(near,true);
     // A graduated ecliptic is anchored above the wrist. It lags the block.
     if(i===0){
       ctx.save();ctx.translate(dx,dy);ctx.rotate(A);ctx.scale(1,s);
       ctx.rotate(t*.061+swirl*.14+lane.phase*.24);ctx.strokeStyle=color;ctx.lineWidth=.84;
       ctx.globalAlpha=bright*(.49+.34*lit);ctx.beginPath();
       for(let k=0;k<120;k++){
          if(k%30>23)continue;
          const a=k*tau/120,r=scale+5,l=(k%10===0?9:k%5===0?5:2.6)*weight;
          ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);ctx.lineTo(Math.cos(a)*(r+l),Math.sin(a)*(r+l));
       }
       ctx.stroke();ctx.restore();
     }
     const point=a=>{
       const z=Math.sin(a),u=scale*Math.cos(a),v=scale*s*z;
       return [dx+u*c-v*sn,dy+u*sn+v*c,z];
     };
     if(lane.glow>.012){
       const strength=lane.glow*glow,angle=lane.mark;
       const length=.56+.25*Math.abs(lane.surge)+.066*Math.abs(lane.drift);
       // A short bow of light leads the touch. Its tail is drawn in
       // the same three-dimensional orbit as the moving satellite.
       for(let n=-6;n<22;n++){
         const a=angle-lane.sign*n*length/22;
         const [u,v,z]=point(a),[u2,v2]=point(a-lane.sign*length/22);
         const p=pen(z>0),k=strength*(n<0?1+n/7:(1-n/22)**1.68);
         p.lineCap='round';
         p.beginPath();p.moveTo(u,v);p.lineTo(u2,v2);
         p.strokeStyle=color;p.globalAlpha=k*.14;p.lineWidth=10*weight;p.stroke();
         p.globalAlpha=k*.88;p.lineWidth=(1.3+2.15*k)*weight;p.stroke();
         p.strokeStyle=white;p.globalAlpha=k*.92;p.lineWidth=.92*weight;p.stroke();
         p.lineCap='butt';
       }
       const [u,v,z]=point(angle),p=pen(z>0),r=weight*(8.4+1.3*z);
       p.save();p.translate(u,v);p.globalAlpha=strength;
       const aura=p.createRadialGradient(0,0,0,0,0,r*3.72);
       aura.addColorStop(0,color+'df');aura.addColorStop(.32,color+'43');aura.addColorStop(1,color+'00');
       p.fillStyle=aura;p.fillRect(-r*4,-r*4,r*8,r*8);
       p.strokeStyle=white;p.lineWidth=1;
       p.beginPath();p.arc(0,0,r,0,tau);p.stroke();
       p.rotate(A+Math.atan2(s*Math.cos(angle),-Math.sin(angle)));
       p.fillStyle=white;
       p.beginPath();p.moveTo(-6,0);p.lineTo(0,-3.8);p.lineTo(6,0);p.lineTo(0,3.8);p.closePath();p.fill();
       p.restore();near.globalAlpha=ctx.globalAlpha=1;
     }
     // A bright head and tapered tail for each moving satellite.
     const velocity=speed+lane.surge*3.75;
     const extent=(i===4?1.31:.41+.14*i)+.24*lit+.48*shine+Math.abs(lane.surge)*.21;
     // Fold the comet's tail into its head before the orbit reverses.
     const trail=extent*clamp(Math.abs(velocity/speed),0,1);
     const direction=Math.sign(velocity)||lane.sign;
     for(let j=0;j<12;j++){
       const a=phi-direction*trail*j/12,b=a-direction*trail/12;
       const [X,Y,z]=point(a),[X2,Y2]=point(b);
       const g=pen(z>0),d=1-j/12;
       g.strokeStyle=color;g.globalAlpha=Math.min(1,bright*(.28+.49*d)+.62*lit*glow)*d;
       g.lineWidth=(.65+d*(1.48+.84*lit))*(1+.19*z);
       g.beginPath();g.moveTo(X,Y);g.lineTo(X2,Y2);g.stroke();
     }
     const [X,Y,z]=point(phi),g=pen(z>0);
     const glowR=(i===0?8:5.8)*(1+z*.31)*weight*(1+.39*lit+.3*shine);
     if(lit>.001){
       // A pair of arcs brackets the moving head. On selection a smaller
       // light travels to the opposite side of this lane.
       const r=glowR+5+pin*2;
       g.save();g.translate(X,Y);g.rotate(phi*.75);g.strokeStyle=white;
       g.globalAlpha=lit*glow*.85;g.lineWidth=1.08;
       for(let j=0;j<2;j++){
          g.beginPath();g.arc(0,0,r,j*Math.PI-.59-pin*.58,j*Math.PI+.59+pin*.58);g.stroke();
       }
       g.restore();
       if(pin>.001){
         const q=lane.pulse;
         const a=phi+Math.sign(speed)*Math.PI*q*q*(3-2*q);
         const [bx,by,bz]=point(a);
         blink(pen(bz>0),bx,by,(7.5+bz*2+4*Math.sin(q*Math.PI))*weight,color,pin*glow,a*.36);
       }
     }
     blink(g,X,Y,glowR*1.4,color,glow*.92,phi*.34);
     g.globalAlpha=.96*glow;g.fillStyle=white;
     g.beginPath();g.arc(X,Y,Math.max(.92,glowR*.26),0,tau);g.fill();g.globalAlpha=1;
   }
   near.globalAlpha=ctx.globalAlpha=1;
   // Distinct persistent particle systems. Each one is added to the last.
   const mx=ox+.49*(cx-ox),my=oy+.6*(cy-oy),r=unit*.22;
   for(let i=0;i<arcs.length;i++){
     const [a,b,c,d]=arcs[i],th=t*(.09+.25*b)*(i%2?-1:1)+a*tau+swirl*(.25-.4*c);
     const radius=r*(.69+c*.95)*(1+impulse*b*.32);
     const X=mx+Math.cos(th)*radius,Y=my+Math.sin(th)*radius*(.46+d*.45)-.24*(X-mx);
     const scint=.5+.5*Math.sin(t*(.9+2*c)+i),power=lev(1);
     speck(X,Y,.37+1.07*d,accent,(.25+.44*scint)*weight);
     if(i%5===0&&power)blink(i%10?ctx:near,X,Y,(3+d*8)*weight,pearl,power*(.12+.84*scint**4),.3*th);
   }
   if(lev(2)){
     // Two counter-rotating streams of rose-gold swarf, with ribbon tails.
     for(let i=0;i<32;i++){
       const [a,b,c,d]=arcs[i];
       const side=i%2?-1:1,A=t*side*(.31+.24*b)+a*tau,turn=t*.12*side+.49*side;
       const l=r*(1.05+.64*c+.11*Math.sin(t*.75+i));
       const u=Math.cos(A)*l,v=Math.sin(A)*l*.54;
       const X=mx+u*Math.cos(turn)-v*Math.sin(turn),Y=my+u*Math.sin(turn)+v*Math.cos(turn);
       const g=Math.sin(A)>0?near:ctx;
       const alpha=.5+.5*Math.cos(t*1.83+d*19);
       g.save();g.translate(X,Y);g.rotate(turn+Math.atan2(.54*Math.cos(A),-Math.sin(A)));
       g.scale((.63+.61*d)*weight,Math.cos(2*t+i)*.78);
       g.fillStyle=i%3?rose:pearl;g.globalAlpha=lev(2)*(.28+.55*alpha)*focus;
       g.beginPath();g.moveTo(-11,0);g.quadraticCurveTo(3,-4,7,0);g.quadraticCurveTo(-1,1.5,-11,0);g.fill();g.restore();
     }
   }
   if(lev(3)){
     // Fine fluted rays and spinning facets surround the completed crest.
     ctx.save();ctx.translate(mx,my);ctx.rotate(.067*t);
     ctx.strokeStyle=pearl;ctx.globalAlpha=lev(3)*.24;ctx.lineWidth=.76;ctx.beginPath();
     for(let i=0;i<192;i++){
        const a=i*tau/192,n=.97+.05*Math.cos(a*12+t*.23),l=.025+.26*(.5+.5*Math.cos(a*24))**6;
        ctx.moveTo(Math.cos(a)*r*n,Math.sin(a)*r*n);ctx.lineTo(Math.cos(a)*r*(n+l),Math.sin(a)*r*(n+l));
     }
     ctx.stroke();ctx.restore();
     for(let i=0;i<54;i++){
       const [a,b,c,d]=arcs[99-i],f=(d+.045*t*(1+b))%1;
       const X=ox+unit*((a-.5)*.88+.034*Math.sin(t*.76+i)),Y=oy+unit*(.53-f*.85);
       const g=i%3?ctx:near;
       const op=lev(3)*Math.sin(Math.PI*f),sz=(2.2+5.4*c)*weight;
       g.save();g.translate(X,Y);g.rotate(Math.cos(t*.8+i)*.69);g.scale(.57*Math.sin(i+t*1.5),1);
       g.fillStyle=i%4?pearl:rose;g.globalAlpha=op*.85;
       g.beginPath();g.moveTo(0,-sz);g.lineTo(sz*.77,0);g.lineTo(0,sz);g.lineTo(-sz*.77,0);g.fill();
       g.fillStyle=white;g.globalAlpha=op*.73;g.beginPath();g.moveTo(0,-sz);g.lineTo(sz*.77,0);g.lineTo(0,sz);g.fill();g.restore();
     }
   }
   if(impulse>.01){
     ctx.globalAlpha=impulse*.46;ctx.lineWidth=1;ctx.strokeStyle=accent;
     ctx.beginPath();ctx.arc(cx,cy,r*(1.68-impulse),0,tau);ctx.stroke();
   }
   near.globalAlpha=1;

   ctx.globalAlpha=light?.32:.52;ctx.fillStyle=texture;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1;
 }
 return {resize,draw,pick,steer,leave,count:()=>visible};
};
