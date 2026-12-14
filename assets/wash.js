/* Watercolour transfers for the three catches. The irregular water line,
   pigment pools and dry fibres share one deterministic paper texture.
   No per-frame pixel reads, timers or animation loops. */
(()=>{
 'use strict';
 const {floor,cos,sin,abs,min,max,PI}=Math;
 const damp=x=>min(1,max(0,x));
 const smooth=x=>{x=damp(x);return x*x*(3-2*x)};
 const pal=[
   ['#ff7644','#ffbb72','#fff7cf','#ffd1a2'],
   ['#a54e9e','#ff7893','#ffdfb6','#ffaf9e'],
   ['#ff7719','#ffc224','#fff6ad','#ffd652'],
   ['#ac3211','#ea6d1c','#ba480a','#ec9d36'],
   ['#712461','#d83b63','#9a2658','#e26858'],
   ['#c6490b','#f09905','#a65800','#dd7e00']
 ];
 const select=(level,light)=>(light?3:0)+max(1,min(3,level|0))-1;
 let seed=273941;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const lattice=Float32Array.from({length:65536},()=>random()-.5);
 function noise(x,y){
   const i=floor(x),j=floor(y);
   let t=x-i,v=y-j;
   t=t*t*(3-2*t);v=v*v*(3-2*v);
   const a=(j&255)*256,b=((j+1)&255)*256,l=i&255,r=(i+1)&255;
   return (1-v)*((1-t)*lattice[a+l]+t*lattice[a+r])+v*((1-t)*lattice[b+l]+t*lattice[b+r]);
 }
 const fib=(x,y)=>noise(x,y)+.53*noise(2.3*x,2.3*y)+.29*noise(5.3*x,5.3*y)+.18*noise(13*x,13*y);
 const drops=Array.from({length:143},()=>[random(),random(),random(),random(),random(),random()]);
 const transfers=[];
 function sheet(w,h){
   const c=document.createElement('canvas');c.width=w;c.height=h;return c;
 }
 // The relief stays constant, even as the print spreads over the paper.
 // A sharp irregular seam deposits more pigment than the soft interior.
 function relief(round){
   const w=round?122:184,h=round?122:468;
   const shade=new Uint8ClampedArray(w*h),alpha=new Uint8ClampedArray(w*h);
   for(let j=0,k=0;j<h;j++){
     const line=fib(7,j*.012)*12+fib(25,j*.056)*3;
     for(let i=0;i<w;i++,k++){
       const dx=i-w*.5,dy=j-h*.5;
       const grain=lattice[(k*31)&65535];
       const field=fib(i*.034+line*.041,j*.034);
       const rough=noise(i*.32,j*.36)+grain;
       const d=round?45-Math.sqrt(dx*dx+dy*dy):i-47-line;
       const f=d+field*(round?13:17)+rough*2.4;
       const wet=smooth((f+2)*.26);
       const pool=1/(1+f*f*.54);
       const cloud=fib(i*.058,j*.041+field);
       const tide=1/(1+(cloud*17+1)**2);
       let amount=(.26+.25*field+.25*cloud+grain*.31+tide*.22)*wet+pool*.63;
       let tint=115+field*134+pool*154+rough*35+68*cloud;
       if(!round){
         const dry=noise(i*.079,j*.66)*noise(i*.02,j*.2);
         amount+=dry*1.32*wet+.11/(1+abs(f)*.065);
         amount*=smooth((w-i)/105)*(.55+.45*smooth((i-19)/28));
         tint+=dry*295;
       }else{
         amount*=.5+.5*smooth(1-f/32);
       }
       alpha[k]=255*amount;
       shade[k]=tint;
     }
   }
   return {w,h,shade,alpha};
 }
 function print(round,key){
   const d=transfers[+round]||(transfers[+round]=relief(round));
   if(d.key===key)return d.canvas;
   const {w,h,shade,alpha}=d;
   const c=d.canvas||(d.canvas=sheet(w,h)),g=c.getContext('2d');
   const inks=pal[key].map(col=>[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)));
   const pixels=g.createImageData(w,h),data=pixels.data;
   const table=new Uint8ClampedArray(768);
   for(let i=0;i<256;i++){
     const n=i<143?0:1,t=n?(i-143)/112:i/143;
     for(let j=0;j<3;j++)table[3*i+j]=inks[n][j]*(1-t)+inks[n+1][j]*t;
   }
   for(let i=0;i<shade.length;i++){
     const n=3*shade[i],p=4*i;
     data[p]=table[n];data[p+1]=table[n+1];data[p+2]=table[n+2];data[p+3]=alpha[i];
   }
   g.putImageData(pixels,0,0);d.key=key;
   return c;
 }
 function spread(ctx,c,x,y,r,angle,aspect,opacity){
   if(r<.55||opacity<.008)return;
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=opacity;
   ctx.drawImage(c,-r,-r*aspect,r*2,r*2*aspect);ctx.restore();
 }
 window.pigmentBloom=function(ctx,x,y,r,t,level=1,light=false){
   if(t<=0||t>=1||r<=0)return;
   const key=select(level,light),c=print(true,key);
   const f=1-(1-t)**3,opacity=ctx.globalAlpha*smooth(t*12)*smooth((1-t)*1.65);
   const rot=key*.95;
   ctx.save();
   spread(ctx,c,x,y,r*f*1.16,rot,.91,opacity*.94);
   spread(ctx,c,x+r*.17*f*cos(rot),y+r*.13*f*sin(rot),r*f*.8,rot+1.55,.86,opacity);
   spread(ctx,c,x-.25*r*f*cos(rot),y-.27*r*f*sin(rot),r*f*.48,rot+.3,.78,opacity*.76);
   for(let i=0;i<22;i++){
     const [a,b,m,j,h]=drops[i];
     const angle=a*PI*2+rot,distance=r*(.41+b*.94)*f;
     const px=x+cos(angle)*distance,py=y+sin(angle)*distance;
     const size=r*(.03+.2*m**3)*smooth((t-j*.13)*6);
     spread(ctx,c,px,py,size,angle,.57+.56*h,opacity*(.91-.4*b));
   }
   ctx.restore();
 };
 window.paintPigment=function(ctx,{x,a,h,w,u,level,light}){
   if(u<=0||u>=1||!w||!h)return;
   const key=select(level,light),[shadow,ink,cream,honey]=pal[key];
   const k=ctx.globalAlpha*smooth(u*7)*smooth((1-u)*5);
   const span=min(w*.34,max(90,min(w,h*1.35)*(.123+.018*level)));
   const paper=print(false,key),pool=print(true,key);
   ctx.save();
   ctx.transform(1,0,-a,1,x+a*h*.5,0);
   // A trailing wash, the travelling wet edge, and a finer second print.
   const drift=sin(u*6.28+level)*.045*span;
   ctx.globalAlpha=k*(light?.39:.54);
   ctx.drawImage(paper,-span*.45+drift,-h*(.08*level+.09*u),span*2.44,h*1.35);
   ctx.globalAlpha=k*(light?.6:.76);
   ctx.drawImage(paper,-span*.38,-h*(.09+.071*(level-1)-.084*u),span*1.43,h*1.25);
   ctx.globalAlpha=k*.4;
   ctx.drawImage(paper,-span*.206,-h*(.125*level+.31*u),span*.78,h*1.82);
   // Pigment left behind the brush grows into overlapping wet blooms.
   // Each is anchored in the wake, and fades before it reaches dry paper.
   for(let i=0;i<18+level*6;i++){
     const [p,v,z,b,j,c]=drops[i+level*29];
     const age=(p+u*(2.7+c*2.6))%1,inked=sin(age*PI);
     const px=span*(age*(.48+j*.67)-.24+.22*sin(7*b));
     const py=(v*1.08-.04)*h+span*z*.09*age;
     const r=span*(.11+z*z*.49)*(.43+inked*.49);
     spread(ctx,pool,px,py,r,b*PI,.57+j*.9,k*(.23+c*.38)*inked);
   }
   // Fine, interrupted bristles follow the pressure of the stroke.
   for(let i=0;i<105;i++){
     const [p,v,z,b,j,c]=drops[i];
     const angle=u*(1.6+b)*PI+c*6.28;
     const py=v*h,px=span*(p*p*.35-.13+.064*cos(angle)+.06*sin(v*31+u*10));
     const l=span*(.023+z*z*.4);
     ctx.globalAlpha=k*(.07+j*.29)*(.52+.48*sin(angle));
     ctx.strokeStyle=i%5?cream:honey;ctx.lineWidth=.4+c*1.05;
     ctx.beginPath();ctx.moveTo(px,py);
     ctx.quadraticCurveTo(px+.34*l,py+b*4-2,px+l,py+(b-.5)*l*.17);
     ctx.stroke();
   }
   // Droplets detach from the advancing lip. Modulo motion has a zero
   // envelope at the seam, including when the browser drops a frame.
   for(let i=0;i<drops.length;i++){
     const [p,v,z,b,j,c]=drops[i],age=(p+u*(1.63+c*1.3))%1;
     const alpha=k*min(1,age*7,(1-age)*3);
     const px=span*((1-(1-age)**2)*(.13+z*z*(i%3?-1:1.48))-.08);
     const py=h*v+span*.14*(age*age+(b-.7)*age*1.4);
     const r=(.48+4.9*j**5)*(.65+span/310)*(.78+.22*sin(b*11+u*14));
     if(r>2.1)spread(ctx,pool,px,py,r*2.45,b*PI,.68+c*.4,alpha*.86);
     ctx.globalAlpha=alpha*(.32+.53*b);ctx.fillStyle=i%4===0?shadow:i%3?cream:ink;
     ctx.beginPath();ctx.ellipse(px,py,r,r*(.67+z*.27),b*.76,0,PI*2);ctx.fill();
   }
   ctx.restore();
 };
 if('requestIdleCallback' in window)requestIdleCallback(()=>{if(!transfers[0])print(false,0);if(!transfers[1])print(true,0)});
})();
