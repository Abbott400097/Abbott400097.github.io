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
   for(let i=0;i<5;i++){
     const [R0,follow,az,precession,elev,rate,theta,speed,weight0]=planes[i];
     const beat=t*rate+theta;
     const glow=i===4?lev(2):1;
     if(!glow)continue;
     const bright=glow*weight*focus*weight0;
     const color=[accent,tint,level>=.5?pearl:blue,level>1.5?rose:blue,level>2.5?pearl:rose][i];
     const A=az+t*precession+Math.sin(beat*.61)*.27+x*(.08+.03*i)+swirl*precession*.45;
     const tilt=elev+Math.sin(beat)*(.15+.023*i)+y*.12;
     const s=Math.cos(tilt),c=Math.cos(A),sn=Math.sin(A);
     const scale=unit*R0*(1-.075*follow*grip+.036*Math.sin(beat+.9*i)+.07*impulse);
     const dx=ox+(cx-ox)*follow+unit*(.012+.006*i)*Math.sin(beat*.86+.7)+x*unit*.009*i;
     const dy=oy+(cy-oy)*follow+unit*(.015+.007*i)*Math.cos(beat*.72+theta)+unit*.01*i;
     const phi=t*speed+theta+swirl*speed*.29;
     const pen=(front)=>front?near:ctx;
     const half=(g,before)=>{
       g.save();g.translate(dx,dy);g.rotate(A);g.scale(1,s);
       g.strokeStyle=color;g.lineWidth=(before?.72:.88)/Math.max(.55,Math.sqrt(s));
       g.globalAlpha=bright*(before?.28:.37);
       if(i===2)g.setLineDash([1.6,5.5]);
       if(i===4)g.setLineDash([scale*.23,scale*.06,2,scale*.08]);
       const start=before?0:Math.PI;
       g.beginPath();g.arc(0,0,scale,start+.017,start+Math.PI-.017);g.stroke();
       g.restore();
     };
     half(ctx,false);half(near,true);
     // A graduated ecliptic is anchored above the wrist. It lags the block.
     if(i===0){
       ctx.save();ctx.translate(dx,dy);ctx.rotate(A);ctx.scale(1,s);
       ctx.rotate(t*.061+swirl*.14);ctx.strokeStyle=color;ctx.lineWidth=.84;
       ctx.globalAlpha=bright*.49;ctx.beginPath();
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
     // A bright head and tapered tail for each moving satellite.
     const trail=i===4?1.31:.41+.14*i;
     for(let j=0;j<12;j++){
       const a=phi-Math.sign(speed)*trail*j/12,b=a-Math.sign(speed)*trail/12;
       const [X,Y,z]=point(a),[X2,Y2]=point(b);
       const g=pen(z>0),d=1-j/12;
       g.strokeStyle=color;g.globalAlpha=bright*(.28+.49*d)*d;
       g.lineWidth=(.65+d*1.48)*(1+.19*z);
       g.beginPath();g.moveTo(X,Y);g.lineTo(X2,Y2);g.stroke();
     }
     const [X,Y,z]=point(phi),g=pen(z>0);
     const glowR=(i===0?8:5.8)*(1+z*.31)*weight;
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
 return {resize,draw};
};
