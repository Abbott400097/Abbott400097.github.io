/* A cutaway of the distance field. Each layer stands for a dispatch,
   not a physical slice of the mesh. The shell uses 24 cells per side. */
(()=>{
 'use strict';
 const atlas=window.studies=window.studies||{};
 const {sin,cos,PI,abs,floor,max,min}=Math,tau=2*PI;
 const hash=i=>((Math.imul(i*3313+47,1999999993)^(i*593377))>>>0)/4294967296;
 const sat=v=>max(0,min(1,v)),smooth=v=>{v=sat(v);return v*v*(3-2*v)};
 atlas.field=function(c,u,t,px,py){
   c.save();c.lineJoin='round';c.lineCap='round';
   const opacity=c.globalAlpha;
   const angle=.655+sin(t*.31)*.084+px*.19,ca=cos(angle),sa=sin(angle);
   const el=.385+py*.066+.016*sin(t*.44),ey=sin(el),ez=cos(el);
   const X=480,Y=326+3*sin(t*1.02);
   const P=(x,y,z)=>[X+ca*x-sa*y,Y+ey*(sa*x+ca*y)-ez*z];
   const lime='#e1ff69',foam='#baffef',ice='#6ff7e6';
   function path(pts){
     c.beginPath();for(const p of pts)c.lineTo(p[0],p[1]);
   }
   function edge(pts,color,w=1){
     path(pts);c.strokeStyle=color;c.lineWidth=w;c.stroke();
   }
   function face(pts,color){
     path(pts);c.closePath();c.fillStyle=color;c.fill();
   }
   function linear(a,b,list){
     const g=c.createLinearGradient(a[0],a[1],b[0],b[1]);
     for(let i=0;i<list.length;i++)g.addColorStop(i/(list.length-1),list[i]);return g;
   }
   function halo(p,w,h,ink){
     c.save();c.translate(...p);c.scale(w,h);
     const g=c.createRadialGradient(0,0,0,0,0,1);
     g.addColorStop(0,ink);g.addColorStop(1,ink.slice(0,7)+'00');
     c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
   }
   function ring(r,z,d=0){
     const pts=[];
     for(let j=0;j<4;j++){
       const a=(j+.5)*PI*.5,x=cos(a)*Math.SQRT2*(r-d),y=sin(a)*Math.SQRT2*(r-d);
       if(!d){pts.push(P(x,y,z));continue}
       for(let k=0;k<=6;k++){
         const v=(j+k/6)*PI*.5;pts.push(P(x+d*cos(v),y+d*sin(v),z));
       }
     }
     pts.push(pts[0]);return pts;
   }
   function spark(p,r,color){
     c.fillStyle=color;c.beginPath();c.arc(...p,r,0,tau);c.fill();
   }
   const r=155,step=r/12,level=u*5;
   const gap=k=>smooth((level-k+.55)/1.10);
   const top=k=>-150+k*62+52+(.5-gap(k))*35;
   const q=max(0,min(4,level-.5)),k0=floor(q),f=q-k0;
   const scan=top(k0)+(top(k0+1)-top(k0))*smooth(f)+5+1.7*sin(t*1.7);
   function strength(k){
     return smooth((.82-abs(q-k))/.64);
   }
   function screen(z){
     const v=P(0,0,z),a=254;
     halo(v,384,147,'#aaff6030');
     const g=linear(P(-a,-a,z),P(a,a,z),['#8dfe7300','#b7ff7130','#76ffb305']);
     face(ring(a,z,36),g);
     // Outside a box, a constant-distance contour has round corners.
     for(let j=1;j<=10;j++){
       const d=8+j*11;
       edge(ring(r+d,z,d),j===1?'#f0ff98e5':j%5?'#c8ff7244':'#d8ff939f',j===1?1.6:.94);
     }
     for(let a=0;a<4;a++){
       const dx=a%2,dy=1-dx,s=a<2?-1:1;
       const q=n=>P(dx*n*s,dy*n*s,z);
       edge([q(r+2),q(290)],'#d1ff85a4');
       for(let i=0;i<22;i++){
         const l=i%5===0?4:1.6,v=s*(r+i*5);
         edge([P(dx*v+dy*l,dy*v+dx*l,z),P(dx*v-dy*l,dy*v-dx*l,z)],'#e7ffaa9e');
       }
       spark(q(267),3,lime);
     }
     for(let j=0;j<96;j++){
       const a=hash(j+19)*tau,d=170+hash(j*5+125)*92,x=cos(a),y=sin(a),s=d/max(abs(x),abs(y));
       const p=P(s*x,s*y,z+sin(t*1.1+j)*4);spark(p,j%5?1:1.9,'#ecff9ea0');
     }
   }
   function plane(z,k,strong){
     const near=P(r,r,z),far=P(-r,-r,z),pts=ring(r,z),heat=strength(k),hot=heat>.5;
     face(pts,linear(far,near,strong?
       ['#074a50','#127c78','#4bb7a6']:['#15606bdc','#274f60d0','#1b7981de']));
     if(heat>0){
       c.globalAlpha=opacity*heat;face(pts,linear(far,near,['#337765','#77be65','#d2f875']));c.globalAlpha=opacity;
     }
     const h=hot?'#fbffbc':foam;
     if(strong||hot){
       // Inset contours converge on the field minimum.
       for(let i=1;i<=13;i++){
         const d=r-i*10,p=ring(d,z);
         if(i===4)face(p,hot?'#09241640':'#001f303d');
         edge(p,h+(i%4?'4e':'be'),i%4?.8:1.5);
       }
       const pulse=76+52*sin(t*.76);
       edge(ring(pulse,z),h+'a5',1.8);
     }
     c.beginPath();
     for(let i=1;i<24;i++){
       const a=i*step-r;
       c.moveTo(...P(a,-r,z));c.lineTo(...P(a,r,z));
       c.moveTo(...P(-r,a,z));c.lineTo(...P(r,a,z));
     }
     for(let i=0;i<24;i++){
       const d=i*step;
       c.moveTo(...P(-r,-r+d,z));c.lineTo(...P(r-d,r,z));
       if(i){c.moveTo(...P(-r+d,-r,z));c.lineTo(...P(r,r-d,z))}
     }
     c.strokeStyle=hot?'#0a4c5540':'#96ffef34';c.lineWidth=.75;c.stroke();
     for(let j=0;j<88;j++){
       const x=(floor(hash(j*31)*24)-12)*step,y=(floor(hash(j*19+11)*24)-12)*step;
       face([P(x,y,z),P(x+step,y+step,z),P(x+step,y,z)],j%3?h+'28':'#003b432b');
     }
     edge(ring(r-5,z),h+'ac',1.1);
     edge(pts,h+'ed',1.5);
     spark(P(0,0,z),3.6,h);halo(P(0,0,z),56,30,h+'88');
   }
   function block(k){
     const z=top(k),d=z-52,heat=strength(k),hot=heat>.5,lit=level>=k;
     // Dark recess, then the clear cap and two beveled walls.
     face(ring(r,d),'#062433ca');
     for(let j=0;j<2;j++){
       const Q=(a,h)=>j?P(a,r,h):P(r,a,h);
       const hues=j?['#0b4953','#087276','#0e615e','#129287','#40baa3']:
        ['#06283d','#073a4c','#0e4a5a','#074c58','#227075'];
       const wall=[Q(-r,z),Q(r,z),Q(r,d),Q(-r,d)];
       face(wall,linear(Q(-r,z),Q(r,z),hues));
       if(heat>0){
         c.globalAlpha=opacity*heat;
         face(wall,linear(Q(-r,z),Q(r,z),['#757f2a','#659451','#9cd980','#7a9354','#d3fa68']));
         c.globalAlpha=opacity;
       }
       const shadow=linear(Q(0,z),Q(0,d),['#dcfff626','#1d586a00','#00142b3a','#051e2a8f','#97ffde3d']);
       face([Q(-r,z),Q(r,z),Q(r,d),Q(-r,d)],shadow);
       const pin=hot?'#ffffa8':lit?ice:'#63d7e6';
       const l=k===4?4:5;
       c.beginPath();
       for(let a=0;a<=24;a++){
         const x=a*step-r;
         c.moveTo(...Q(x,d));c.lineTo(...Q(x,z));
         if(a<24)for(let i=0;i<l;i++){
           c.moveTo(...Q(x,d+52*i/l));c.lineTo(...Q(x+step,d+52*(i+1)/l));
         }
       }
       for(let a=1;a<l;a++){c.moveTo(...Q(-r,d+52*a/l));c.lineTo(...Q(r,d+52*a/l))}
       c.strokeStyle=pin+'40';c.lineWidth=.8;c.stroke();
       // Columnar samples, clearer on the processed side of the cut.
       for(let n=0;n<24;n++){
         const m=n+j*93+k*33,x=n*step-r;
         if(hash(m)>.64){
           const ext=1+floor(hash(m+224)*3);
           face([Q(x,z-3),Q(x+.86*step,z-3),Q(x+.86*step,z-ext*9),Q(x,z-ext*9)],'#c6fff62c');
         }
         if(hash(m+777)>.49){
           const y=d+(floor(hash(m+33)*4)+1)*9;
           c.fillStyle=hot?'#fdffc3bb':lit?'#a6fffbd5':'#88d1f882';
           const pt=Q(x,y);
           c.fillRect(pt[0],pt[1],1.9,1.9);
         }
       }
       for(let a=0;a<32;a++){
         const m=a+132*j+519*k;
         const x=floor(hash(m*13+106)*24)*step-r,v=d+52*floor(hash(m*17)*l)/l;
         face([Q(x,v),Q(x+step,v),Q(x+step,v+52/l)],a%4?pin+'29':pin+'5a');
       }
       edge([Q(-r,z),Q(-r,d),Q(r,d),Q(r,z)],pin+'de',1.4);
       edge([Q(-r,d+3),Q(r,d+3)],pin+'75',2);
       if(heat>0){
         c.globalAlpha=opacity*heat;
         edge([Q(-r,z-2),Q(r,z-2)],'#fffeb0',3);
         for(let i=0;i<5;i++)halo(Q(-r+r*i/2,z),80,22,'#edff686b');
         c.globalAlpha=opacity;
       }
     }
     plane(z,k,k===4);
     if(heat>0){
       c.globalAlpha=opacity*heat;screen(scan);c.globalAlpha=opacity;
     }
   }
   function fragments(side){
     for(let i=0;i<58;i++){
       const n=i*173+122;
       const sideSign=(i%2?1:-1)*(i%8===0?-1:1);
       const a=sideSign*(r+24+hash(n)*92);
       const b=-sideSign*(r+hash(n+57)*110);
       const x=i%3?a:a*.62,y=i%3?b*.54:b;
       const z=(hash(n+9)-.5)*302+sin(n+t*.74)*8;
       const d=sin(n*.74+t*.42)*6;
       if((x*sa+y*ca>0)!==side)continue;
       const p=P(x+d,y,z);
       if(i%4){
         spark(p,.75+hash(n+21)*1.25,abs(z-scan)<36?lime:ice+'ac');
         if(i%3===0)edge([p,P(x+d,y,z-14)],'#8efff648');
         continue;
       }
       const size=3+hash(n+7777)*7;
       const point=(a,b,c)=>P(x+d+a*size,y+b*size,z+c*size);
       const top=point(0,0,1),left=point(0,1,1),corner=point(1,1,1),right=point(1,0,1),low=point(1,1,0);
       const gold=abs(z-scan)<50;
       face([corner,right,point(1,0,0),low],gold?'#839d21':'#13807b');
       face([corner,left,point(0,1,0),low],gold?'#bce857':'#50bdae');
       face([top,right,corner,left],gold?lime:foam);
     }
   }
   fragments(false);
   halo(P(0,0,-177),285,84,'#00cec330');
   c.setLineDash([3,6]);edge(ring(188,-178,16),'#5bd0d678');
   for(const a of [-1,1])for(const b of [-1,1])edge([P(r*a,r*b,-189),P(r*a,r*b,182)],'#85d9e888');
   c.setLineDash([]);
   for(let k=0;k<5;k++)block(k);
   fragments(true);
   c.restore();
 };
})();
