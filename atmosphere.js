/* Hand-drawn phase lines, dust and a projected orbital scale. */
window.starfield=function(canvas){
 'use strict';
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
 function draw(t,cx,cy,unit,scene){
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
   ctx.save();
   ctx.translate(cx,cy);
   const radius=unit*.211*(1-grip*.15);
   const accent=grade===1?(light?'#087562':'#5ff6de'):grade===-1?(light?'#ac2240':'#ff596e'):scan>.5?blue:gold;
   // A new pair of fine, independently rotating orbital scales for each gold.
   for(let j=0;j<3;j++){
     const power=Math.min(1,Math.max(0,level-j));if(!power)break;
     ctx.save();
     const r=radius*(1.11+j*.31);
     ctx.rotate(-.32+j*.73+t*(j%2?-.052:.044));
     ctx.scale(1,[.93,.63,.87][j]);
     ctx.strokeStyle=gold;ctx.lineWidth=.85;
     ctx.globalAlpha=power*(.22+.06*j)*weight;
     ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke();
     const ticks=96+48*j;
     ctx.beginPath();
     for(let m=0;m<ticks;m++){
       const angle=tau*m/ticks+t*.06*(j+1);
       const dx=Math.cos(angle),dy=Math.sin(angle);
       const end=r+(m%12===0?10:m%3===0?5:2);
       ctx.moveTo(dx*(r+1),dy*(r+1));ctx.lineTo(dx*end,dy*end);
     }
     ctx.stroke();
     for(let m=0;m<=j;m++){
       const angle=m*tau/(j+1)+t*(.23+j*.08)+j*1.4;
       const dx=Math.cos(angle)*r,dy=Math.sin(angle)*r;
       speck(dx,dy,12,gold,power*.11);speck(dx,dy,3.3,gold,power*.76);
       cross(dx,dy,8,white,power*.78);
     }
     ctx.restore();
   }
   // Gauged orbit rings are deliberately offset, to give parallax when the mouse moves.
   for(let i=0;i<4;i++){
     ctx.save();
     const r=radius*[.99,1.05,1.27,1.91][i];
     ctx.rotate([-0.35,.48,-.27,-.61][i]+x*.16+.13*Math.sin(t*.28+i));
     const sy=[.95,.35,.52,.47][i]+y*.07;
     ctx.scale(1,sy);
     ctx.rotate(t*[.042,-.13,.165,.078][i]+swirl*.6+i);
     ctx.strokeStyle=i===0||i===2?accent:blue;
     ctx.lineWidth=(i===1?1:.72)/Math.sqrt(sy);ctx.globalAlpha=(i===3?.19:i===0?.25:.35)*weight;
     ctx.beginPath();ctx.arc(0,0,r,-.94,tau-.98);ctx.stroke();
     if(i===0){
       ctx.beginPath();
       for(let j=0;j<120;j++){
         const a=j*tau/120,b=j%10===0?9:j%5===0?5:2.7;
         ctx.moveTo(Math.cos(a)*(r+5),Math.sin(a)*(r+5));
         ctx.lineTo(Math.cos(a)*(r+5+b),Math.sin(a)*(r+5+b));
       }
       ctx.globalAlpha=.42*weight;ctx.stroke();
     }
     ctx.globalAlpha=.73*weight;
     ctx.lineWidth=1.32/Math.sqrt(sy);
     ctx.beginPath();ctx.arc(0,0,r,.51,.51+.28*impulse+.086);ctx.stroke();
     ctx.restore();
   }
   ctx.globalCompositeOperation=light?'source-over':'lighter';
   arcs.forEach(([a,b,c,d],i)=>{
     const theta=t*(.11+.11*b)+a*tau+swirl*.46;
     const r=radius*(.68+c*.9)*(1+impulse*b*.33);
     const X=r*Math.cos(theta),Y=r*.58*Math.sin(theta)-.28*X;
     const lum=(.38+.35*Math.sin(t*.7+i))*weight;
     speck(X,Y,.42+1.12*d,accent,lum);
     if(i%11===0){speck(X,Y,6,accent,.095*lum);cross(X,Y,3.5,accent,lum)}
   });
   if(impulse>.01){
     ctx.globalAlpha=impulse*.54;ctx.lineWidth=1;
     ctx.strokeStyle=accent;ctx.beginPath();ctx.arc(0,0,radius*(1.68-impulse),0,tau);ctx.stroke();
   }
   ctx.restore();
   ctx.globalAlpha=light?.32:.52;ctx.fillStyle=texture;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1;
 }
 return {resize,draw};
};
