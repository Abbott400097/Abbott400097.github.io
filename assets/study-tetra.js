/* Cutaway of a tetrahedral solid. Each pair of radial fans encloses
   triangular prisms. Their internal spines move, the skin stays fixed. */
(() => {
 'use strict';
 const {cos,sin,max,min,abs,hypot,PI,pow}=Math, tau=2*PI;
 const count=42,sides=14,stations=[],skin=[];
 const vadd=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s];
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const unit=a=>{const d=hypot(...a);return a.map(x=>x/d)};
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const clamp=x=>max(0,min(1,x));
 const mix=(a,b,k)=>a+(b-a)*k;
 const peak=(a,h,w)=>Math.exp(-w*(1-cos(a-h)));
 let seed=0x9354b;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function spine(a){
   return [(237+5*cos(3*a))*cos(a),168*sin(a),43*sin(a*2+.95)+10*cos(3*a-.95)];
 }
 function ring(a,b){
   const center=spine(a);
   const T=unit(vadd(spine(a+.001),spine(a-.001),-1));
   const X=unit(cross(T,[0,0,1])),Y=cross(X,T);
   const r=(90-16*peak(a,0,12)+9*cos(3*a+1)-10*sin(a-.15)+3*cos(a*4+1))*(1+.12*cos(3*b-4*a));
   return vadd(vadd(center,X,r*cos(b)),Y,r*sin(b));
 }
 for(let i=0;i<count;i++){
   const a=i*tau/count,edge=[];
   for(let j=0;j<sides;j++){
     const p=ring(a+(random()-.5)*.014,(j+(i%2)*.4+random()*.19)*tau/sides+.18*sin(2*a));
     edge.push({p});
   }
   const split=i%2?1:-1,side=peak(a,2.05,7)-peak(a,-.38,9);
   const error=side>0?[11,68*split,124]:[55*split,42,126];
   stations.push({edge,center:spine(a),error:error.map(v=>v*abs(side)),a});
 }
 for(let i=0;i<count;i++){
   const left=stations[i],right=stations[(i+1)%count];
   for(let j=0;j<sides;j++){
     const k=(j+1)%sides;
     const a=left.edge[j],b=left.edge[k],d=right.edge[j],e=right.edge[k];
     for(const [p,q,r] of [[a,d,e],[a,e,b]]){
       const n=unit(cross(vadd(q.p,p.p,-1),vadd(r.p,p.p,-1)));
       const base=dot(n,vadd(p.p,left.center,-1));
       skin.push({p,q,r,n,left,base,noise:random(),star:random()});
     }
   }
 }
 const flecks=Array.from({length:350},()=>{
   const a=random()*tau,b=random()*tau;
   const origin=spine(a),p=ring(a,b);
   return {p:vadd(origin,vadd(p,origin,-1),1.03+pow(random(),2)*.81),size:random()};
 });
 const tone=(r,g,b)=>'rgb('+Math.round(r)+','+Math.round(g)+','+Math.round(b)+')';
 const light=unit([-.63,-.73,.61]),rim=unit([.85,.35,.1]),sun=unit([-.43,-.32,.83]);
 const palette=[];
 for(let i=0;i<=128;i++){
   const u=i/128;
   const colors=[[10,7,31],[34,14,108],[78,31,229],[146,81,255],[185,180,255],[232,254,255]];
   const ix=min(4,Math.floor(u*5));
   palette.push(colors[ix].map((v,j)=>mix(v,colors[ix+1][j],u*5-ix)));
 }
 window.studies=window.studies||{};
 window.studies.tetra=function(c,u,t,px=0,py=0){
   const alpha=c.globalAlpha;
   const ax=.47+.13*sin(t*.51)+py*.15,ay=.12*sin(.33*t)-.18*px,az=-.28+.085*sin(.42*t)+px*.1;
   const sx=sin(ax),cx=cos(ax),sy=sin(ay),cy=cos(ay),sz=sin(az),cz=cos(az);
   const turn=([x,y,z])=>{
     const v=y*cx-z*sx,h=y*sx+z*cx,l=x*cy+h*sy;
     return [l*cz-v*sz,l*sz+v*cz,h*cy-x*sy];
   };
   const Y=317+4*sin(.81*t);
   const project=p=>{const [x,y,z]=turn(p),m=1/(1-z/2100);return [476+x*m*1.06,Y+y*m*.958,z]};
   const line=(a,b)=>{c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])};
   const disk=(a,r)=>{c.moveTo(a[0]+r,a[1]);c.arc(a[0],a[1],r,0,tau)};
   const glow=(x,y,r,h)=>{
     const g=c.createRadialGradient(x,y,0,x,y,r);
     g.addColorStop(0,h);g.addColorStop(1,'rgba(65,38,200,0)');
     c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
   };
   c.save();c.lineJoin='round';c.lineCap='round';
   glow(474,Y,388,'rgba(82,40,226,.19)');
   for(let i=0;i<count;i+=3){
     const [x,y]=project(stations[i].center);
     glow(x,y,183,'rgba(92,65,255,.13)');
   }
   c.beginPath();
   for(const f of flecks){
     const v=project(f.p);disk(v,.26+.93*f.size*f.size);
   }
   c.fillStyle='#ac9afd9c';c.fill();
   for(const s of stations){
     // Ease the neighbouring problem areas back to their rest shapes in sequence.
     s.bias=1-pow(u,1.4+.86*peak(s.a,2.05,3));
     s.core=project(vadd(s.center,s.error,s.bias));
     for(const v of s.edge){v.xy=project(v.p);v.pView=turn(v.p)}
   }
   for(const f of skin){
     const n=turn(f.n);
     f.z=(f.p.xy[2]+f.q.xy[2]+f.r.xy[2])/3;
     f.nz=n[2]-dot(n,f.p.pView)/2100;
     const diffuse=max(0,dot(n,light)),reflect=max(0,dot(n,sun)),grazing=max(0,dot(n,rim));
     const fade=clamp(.84+f.z*.0015);
     const spec=pow(reflect,24);
     const intensity=clamp((.006+.63*diffuse+.31*grazing+.67*spec+.135*f.noise+.016*sin(f.z*.024)+.46*pow(1-abs(n[2]),3))*fade);
     f.intensity=intensity;
     const depth=dot(f.n,f.left.error)*f.left.bias/f.base;
     f.fault=clamp((depth-.63)*2.9);
     f.focus=pow(clamp(.5+.5*cos(f.left.a-t*.62)),22);
     f.crack=depth>1;
   }
   skin.sort((a,b)=>a.z-b.z);
   const tri=f=>{
     const a=f.p.xy,b=f.q.xy,d=f.r.xy;
     c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.closePath();
   };
   for(const f of skin){
     if(f.nz>=0)continue;
     tri(f);c.fillStyle='#15104a';c.fill();c.strokeStyle='#5439a4';c.lineWidth=.7;c.stroke();
   }
   const internal=hot=>{
     c.beginPath();
     for(const f of skin){
       if(f.nz<0||((f.fault>.15)!==hot))continue;
       line(f.p.xy,f.left.core);
       line(f.q.xy,f.left.core);
     }
     c.strokeStyle=hot?'#ff447cb3':'#afa5ff6e';c.lineWidth=hot?1.6:.78;c.stroke();
   };
   internal(false);internal(true);
   for(const f of skin){
     if(f.nz<0)continue;
     const light=f.intensity,k=f.fault;
     const [r,g,b]=palette[Math.round(128*light)];
     const color=tone(mix(r,255,k),mix(g,light*100,k),mix(b,79+light*53,k));
     tri(f);
     c.globalAlpha=alpha*clamp(.97-.40*pow(f.nz,4)-k*.08);
     c.fillStyle=color;c.fill();
     c.globalAlpha=alpha*clamp(.12+light*.41+f.noise*.17+k*.4+.19*f.focus);
     c.strokeStyle=k>.2?'#ffba98':'#cec8ff';c.lineWidth=.91;c.stroke();
     if(f.star>.62&&f.noise<.55){
       c.beginPath();
       const a=f.p.xy,b=f.q.xy,d=f.r.xy;
       const lim=9;
       for(let k=1;k<lim;k++){
         c.moveTo(mix(a[0],b[0],k/lim),mix(a[1],b[1],k/lim));
         c.lineTo(mix(a[0],d[0],k/lim),mix(a[1],d[1],k/lim));
       }
       c.lineWidth=.6;c.strokeStyle='#ccc3ff';c.globalAlpha=alpha*.25;c.stroke();
     }
     if(f.noise>.68){
       c.globalAlpha=alpha*clamp(.18+light*.5+.25*f.focus);
       c.beginPath();line(f.p.xy,f.r.xy);c.lineWidth=1.1;c.strokeStyle='#e1f7ff';c.stroke();
     }
   }
   c.globalAlpha=alpha;
   c.beginPath();
   for(const f of skin)if(f.nz>=0)disk(f.p.xy,.54+1.14*f.star);
   c.fillStyle='#efebffdc';c.fill();
   for(const f of skin)if(f.nz>0&&f.star>.84&&f.noise>.72){
     const [x,y]=f.p.xy;
     c.globalAlpha=alpha*clamp(f.nz*6);
     glow(x,y,7+f.intensity*6+f.focus*20,f.crack?'#fff9deae':'#afc9ffbc');
     if(f.star>.96||f.focus>.4){
       const w=3+6*f.intensity+5*f.focus;
       c.globalAlpha*=max(clamp((f.star-.96)*32),clamp((f.focus-.4)*4));
       c.fillStyle='#fffdee';c.beginPath();
       c.moveTo(x-w*.8,y);c.lineTo(x-.99,y-.96);c.lineTo(x,y-w);c.lineTo(x+.99,y-.96);
       c.lineTo(x+w*.8,y);c.lineTo(x+.99,y+.96);c.lineTo(x,y+w);c.lineTo(x-.99,y+.96);
       c.closePath();c.fill();
     }
   }
   for(const s of stations){
     const flare=clamp((abs(s.error[2])*s.bias-26)/45);
     if(!flare)continue;
     c.globalAlpha=alpha*flare;
     const [x,y]=s.core;glow(x,y,65,'#fa115787');glow(x,y,16,'#ff802dd6');
     c.beginPath();disk(s.core,3);c.fillStyle='#ffe9ab';c.fill();
   }
   c.restore();
 };
})();
