/* An oblique sea chart. The wash, reefs and cloud studies are laid down once.
   Everything above the print is sampled in world space from the flight clock. */
(()=>{
 'use strict';
 const {sin,cos,PI,min,max,abs,floor}=Math,TAU=PI*2;
 const width=2700,height=1900,pad=450,scale=.6;
 const cut=v=>min(1,max(0,v));
 const gen=n=>()=>((n=n*16807%2147483647)/2147483647);
 const sheet=(w,h)=>{
   const c=document.createElement('canvas');
   c.width=w;c.height=h;return c;
 };
 let chart;
 function veil(g,x,y,w,h,ink){
   g.save();g.translate(x,y);g.scale(w,h);
   const brush=g.createRadialGradient(0,0,0,0,0,1);
   brush.addColorStop(0,ink);brush.addColorStop(1,ink.slice(0,7)+'00');
   g.fillStyle=brush;g.fillRect(-1,-1,2,2);g.restore();
 }
 function oval(g,x,y,w,h,ink,a=0){
   g.fillStyle=ink;g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fill();
 }
 function marks(g,ink,r,n,w,h){
   g.fillStyle=ink;
   for(let j=0;j<n;j++){
     const x=r()*w,y=r()*h;
     g.fillRect(x,y,1+r()*5,.7+r());
   }
 }
 function surf(g,x,y,d,r,ink){
   g.fillStyle=ink;g.beginPath();g.moveTo(x,y);
   g.quadraticCurveTo(x+d*.45,y-r*1.2,x+d,y-.19*r);
   g.lineTo(x+.72*d,y+.09*r);
   g.quadraticCurveTo(x+d*.52,y-.45*r,x,y);
   g.fill();
 }
 function bank(night,seed){
   const r=gen(seed);
   const c=sheet(358,145),g=c.getContext('2d',{willReadFrequently:true});
   const ink=night?['#555592','#57599a','#7f7daf','#a599c6','#f8d2de']:['#5595bd','#92c4d8','#b8dde8','#faede3','#fffce7'];
   const shapes=[];
   for(let i=0;i<51;i++){
     const a=2*r()-1,k=1-a*a;
     const x=170+a*134,y=85+a*7+r()*12-k*.9*r()*25;
     const v=5+r()*7+k*(7+23*r());
     shapes.push({x,y,v});
   }
   for(const p of shapes){
     veil(g,p.x,p.y,p.v*1.6,p.v*1.17,ink[0]+'98');
   }
   for(const p of shapes){
     const {x,y,v}=p;
     oval(g,x,y,v*1.14,v*.76,ink[1]+'a4');
     oval(g,x-2,y-3,v,v*.72,ink[2]+'ce');
   }
   for(let j=0;j<3;j++){
     for(const {x,y,v} of shapes){
       const t=.81-j*.119,k=r()*.25+.53;
       const a=x-v*.33,b=y-v*(.32+.24*j);
       oval(g,a,b,v*t,v*t*k,ink[2+j]+['b4','b8','8c'][j]);
       for(let i=0;i<4;i++){
         const x0=a+v*(r()-.5)*1.8,y0=b-v*k*r();
         oval(g,x0,y0,2+r()*v*.38,2+r()*v*.21,ink[2+j]+'91');
       }
     }
   }
   for(let i=0;i<111;i++){
     const q=r(),x=20+r()*232,y=90+q*36,s=r()*75+4;
     surf(g,x,y,s,r()*6+1,ink[r()>.74?4:2]+'6a');
   }
   for(let i=0;i<170;i++)oval(g,7+r()*312,74+r()*50,1+r()*12,.8+r()*2.5,ink[r()>.65?3:2]+'4a');
   const shade=sheet(358,145),inked=shade.getContext('2d',{willReadFrequently:true});
   inked.drawImage(c,0,0);
   inked.globalCompositeOperation='source-in';
   inked.fillStyle='#092542';inked.fillRect(0,0,358,145);
   return {c,shade};
 }
 function print(night){
   const w=width+2*pad,h=height+2*pad;
   const canvas=sheet(w*scale,h*scale),g=canvas.getContext('2d',{willReadFrequently:true});
   g.scale(scale,scale);
   let r=gen(53165);
   // The first wash only contains broad bands of colour. Work on a
   // smaller sheet to avoid repeatedly blending full-screen gradients.
   const wash=sheet(w/6,h/6),brush=wash.getContext('2d',{willReadFrequently:true});
   brush.scale(1/6,1/6);
   const sky=brush.createLinearGradient(0,0,w*.24,h);
   const hues=night?['#0a1539','#281e50','#162559','#322559','#121941']:['#103657','#0e6078','#194567','#085666','#082943'];
   hues.forEach((v,i)=>sky.addColorStop(i*.25,v));
   brush.fillStyle=sky;brush.fillRect(0,0,w,h);
   // Wide sweeping eddies alternate between open water and shallows.
   for(let i=0;i<45;i++){
     const x=r()*w,y=r()*h;
     const color=night?['#81469892','#0f124a98','#344d9899','#051a3a6a']:['#0796a0a0','#153655da','#248ca487','#0e2f5c93'];
     veil(brush,x,y,340+r()*850,210+r()*440,color[i%4]);
   }
   g.drawImage(wash,0,0,w,h);
   const lines=night?['#88e0dd','#649ed8','#bd94ef','#0c1d45']:['#55bdc7','#499fa3','#8edada','#0c3253'];
   for(let i=-1;i<11;i++){
     const y0=(i+.5)*290,p=r()*TAU,q=r()*TAU;
     const line=(x,d)=>y0+112*sin(x*.004+p+d*.002)+29*cos(x*.012+q-d*.004)+d;
     const hue=lines[(i+1)%4];
     for(let j=0;j<23;j++){
       const d=(r()-.5)*177,k=r()**2*175+12,low=r()*w-600,high=low+550+760*r();
       g.beginPath();
       for(let x=low;x<=high;x+=23)g.lineTo(x,line(x,d)+r()*4);
       for(let x=high;x>=low;x-=25)g.lineTo(x,line(x,d+k*sin(PI*(x-low)/(high-low)))+r()*5);
       g.fillStyle=hue+(j%4?'08':'13');g.fill();
     }
     for(let j=0;j<8;j++){
       const start=r()*w-300,d=j*11-60;
       g.beginPath();
       for(let a=0;a<49;a++){
         const x=start+12*a;
         g.lineTo(x,line(x,d)+3*sin(a*.32));
       }
       g.lineWidth=1.55;g.strokeStyle=lines[i%2?1:2]+'2c';g.stroke();
     }
   }
   if(night){
     const rays=['#b078e2','#83fdde'].map(c=>{
       const ray=sheet(4,104),v=ray.getContext('2d',{willReadFrequently:true});
       const glow=v.createLinearGradient(0,0,0,104);
       glow.addColorStop(0,c+'00');glow.addColorStop(.87,c+'31');glow.addColorStop(1,c+'00');
       v.fillStyle=glow;v.fillRect(0,0,4,104);
       return ray;
     });
     for(let i=0;i<8;i++){
       const x0=r()*w,y0=r()*h;
       g.save();g.translate(x0,y0);g.rotate(-.38);
       for(let j=-90;j<=90;j++){
         const x=j*6,y=55*sin(j*.068)+22*cos(j*.126),a=89+62*sin(j*.1)+35*r();
         g.globalAlpha=cos(j*.017);g.drawImage(rays[i%2],x,y-a,6.2,a+16);
       }
       g.restore();
     }
   }
   // Fine copperplate chart. Transparent ticks stay behind every landform.
   g.save();g.translate(pad,pad);
   g.strokeStyle=night?'#d4d1ff17':'#b0f4ff1c';g.lineWidth=1.15;
   g.beginPath();
   for(let x=-300;x<width+pad;x+=168){g.moveTo(x,-pad);g.lineTo(x,height+pad)}
   for(let y=-300;y<height+pad;y+=144){g.moveTo(-pad,y);g.lineTo(width+pad,y)}
   g.stroke();g.strokeStyle=night?'#d4d1ff48':'#b0f4ff41';g.lineWidth=1.7;
   g.beginPath();
   for(let x=-300;x<width+pad;x+=168)for(let y=-300;y<height+pad;y+=144){
     g.moveTo(x-5,y);g.lineTo(x+5,y);g.moveTo(x,y-5);g.lineTo(x,y+5);
   }
   g.stroke();g.restore();
   marks(g,'#f1f8ff0a',r,9400,w,h);marks(g,'#05092512',r,7900,w,h);
   for(let i=0;i<2590;i++){
     const x=r()*w,y=r()*h,l=3+36*r()**3;
     const sun=night?'#b7e8ff':'#dcffff';
     if(night&&i%2)oval(g,x,y,1.1,1.1,sun+'84');
     else surf(g,x,y,l,1.4+r()*5,sun+(i%5?'33':'65'));
   }
   r=gen(1097);
   const points=Array.from({length:1830},()=>[r()*w-pad,r()*h-pad,TAU*r(),1+r()*3]);
   const clouds=Array.from({length:52},(_,i)=>[i%8*475+r()*315-430,floor(i/8)*407+r()*216-395,.45+r()*.57,r()*TAU]);
   clouds.push([889,1076,.64,.37],[1323,765,.52,1.3],[1204,1188,.86,.38],
      [1030,910,.38,4.35],[1519,625,.56,2.44],[1767,316,.62,3.14],[707,1150,.82,2.91]);
   const foam=sheet(528,330),sea=foam.getContext('2d',{willReadFrequently:true});
   sea.translate(264,165);
   veil(sea,0,0,257,164,night?'#399fbbbf':'#19d1bdcd');
   veil(sea,-40,-4,160,109,night?'#96ceffa0':'#6bf9e1a8');
   for(let i=0;i<19;i++){
     const a=r()*TAU;
     const k=102+73*r();
     sea.strokeStyle=night?'#9fd8ff42':'#91ffec53';sea.lineWidth=i%4===0?1.54:.9;
     sea.beginPath();
     for(let q=a;q<a+.8+i%3*.76;q+=.06){
       const s=k+13*sin(4*q)+5*cos(7*q);
       sea.lineTo(s*cos(q),s*.53*sin(q));
     }
     sea.stroke();
   }
   for(let i=0;i<450;i++){
     const a=r()*TAU,s=88+94*r();
     surf(sea,s*cos(a),.52*s*sin(a),3+8*r(),1.4+2*r(),night?'#acecff59':'#97ffe57b');
   }
   return {canvas,night,points,foam,clouds,banks:[bank(night,63),bank(night,57),bank(night,7)]};
 }
 function glints(g,time,data,inFrame){
   const {night,points}=data;
   g.fillStyle=night?'#a5f1ff':'#e1fffa';
   for(let i=0;i<points.length;i++){
     const p=points[i];
     if(!inFrame(p[0],p[1],16))continue;
     const phase=p[2]+time*.67;
     const f=sin(phase*2+p[3])*.5+.5;
     if(f<.18)continue;
     const a=p[0]+7*cos(phase),b=p[1]+3*sin(phase),s=p[3]*(.37+f*.84);
     g.globalAlpha=f*(night ? .93 : .69);
     if(i%7===0){
       g.beginPath();
       g.moveTo(a-s*1.9,b);g.lineTo(a-.75,b-.66);g.lineTo(a,b-s*1.06);g.lineTo(a+.75,b-.66);
       g.lineTo(a+s*1.9,b);g.lineTo(a+.75,b+.66);g.lineTo(a,b+s*1.06);g.lineTo(a-.75,b+.66);g.fill();
     }else if(night){
       g.fillRect(a,b,s*.55,s*.55);
     }else{
       g.fillRect(a-s,b,s*2.15,1.1);
       if(s>3.2)g.fillRect(a-s*2,b+2.3,s*.8,1);
     }
   }
   g.globalAlpha=1;
 }
 function yacht(g,time,night){
   const alpha=g.globalAlpha,roll=sin(time*1.92),luff=cos(time*2.6);
   g.lineCap='round';
   for(let i=0;i<8;i++){
     const u=(time*.35+i*.125)%1,a=u*48;
     g.strokeStyle=night?'#96e0ff':'#ebfceb';g.globalAlpha=alpha*.52*(1-u);
     g.lineWidth=1.2;
     g.beginPath();g.moveTo(-12-a,8+u*7);g.lineTo(8-a,3+u*5);g.moveTo(-12-a,-3-u*4);g.lineTo(6-a,u*2);g.stroke();
   }
   g.globalAlpha=alpha;
   oval(g,-5,3,23,4,'#1d2b4bbd');
   g.translate(0,roll*.97);g.rotate(luff*.031);
   // Reflection and folded sails of a little travelling sloop.
   const yachtHull=night?'#fbb987':'#f97956';
   surf(g,-6,10,13,3.2,'#fff0ce70');surf(g,-12,15,17,2,'#ffffff4a');
   surf(g,-8,18,7,2,'#fff0ce41');
   g.beginPath();g.moveTo(-17,-2);g.lineTo(19,-3);
   g.lineTo(13,3);g.lineTo(-11,3);g.closePath();g.fillStyle=yachtHull;g.fill();
   g.beginPath();g.moveTo(-16,-2);g.lineTo(19,-3);
   g.moveTo(-1,-3);g.lineTo(-3,-38);
   g.strokeStyle='#ffeed7';g.lineWidth=1.35;g.stroke();
   g.beginPath();g.moveTo(-3,-33);g.lineTo(-2,-6);
   g.lineTo(-18,-7);g.quadraticCurveTo(-7,-17,-3,-33);
   g.fillStyle=night?'#eee0e3':'#ffedc5';g.fill();
   g.beginPath();g.moveTo(-2,-33);g.lineTo(16,-6);
   g.lineTo(1,-5);g.quadraticCurveTo(5+luff,-16,-2,-33);
   g.fillStyle='#fffef2';g.fill();
   g.beginPath();g.moveTo(-3,-39);g.lineTo(-13,-37+luff);g.lineTo(-3,-35);
   g.fillStyle='#ff7250';g.fill();surf(g,6,5,17,3.8,'#effff1cc');
 }
 function cetacean(g,t,night){
   // Flexible flukes and fins give the submerged silhouette a slow, heavy stroke.
   const stroke=cos(t*1.27),tail=stroke*9;
   const tone=night?'#8cdaff':'#062445';
   g.fillStyle=tone;
   g.beginPath();g.moveTo(52,0);
   g.bezierCurveTo(46,17,5,19,-13,11);
   g.quadraticCurveTo(-46,tail*.23+4,-63,tail+1);
   g.quadraticCurveTo(-73,tail+16,-89,tail+18);
   g.lineTo(-80,tail+4);g.lineTo(-74,tail);
   g.lineTo(-80,tail-3);g.lineTo(-89,tail-17);
   g.quadraticCurveTo(-73,tail-16,-63,tail-1);
   g.quadraticCurveTo(-47,tail*.32-3,-16,-9);
   g.bezierCurveTo(6,-21,45,-19,52,0);g.fill();
   for(const dir of [-1,1]){
     g.beginPath();g.moveTo(12,dir*8);
     g.bezierCurveTo(-3,dir*(24+stroke*3),-21,dir*(37+stroke*2),-30,dir*(31+stroke*3));
     g.quadraticCurveTo(-16,dir*22,-9,dir*5);g.fill();
   }
   g.strokeStyle=night?'#dbffff':'#84c2d2';g.lineWidth=1.3;
   g.beginPath();g.moveTo(-29,-4);g.quadraticCurveTo(-4,-16,23,-11);g.stroke();
   for(let i=0;i<17;i++)oval(g,13+sin(i*3.33)*22,cos(i*1.51)*7,1.4+i%3*.3,.8,night?'#ebf2ff':'#619fba');
 }
 function openSea(isles,a,b,fade){
   let alpha=1;
   for(const p of isles){
     const d=abs(p.x-a),h=1.53*abs(p.y-b);
     if(d<fade+120&&h<fade+120)alpha=min(alpha,cut((Math.hypot(d,h)-120)/fade));
   }
   return alpha;
 }
 function life(g,time,night,inFrame,isles){

   for(let i=0;i<12;i++){
     const u=time*(.056+i%3*.008)+i*29.4;
     const dir=i%2?1:-1;
     const x=235+i%4*696+131*sin(u*.7),y=371+floor(i/4)*589+68*cos(u);
     if(!inFrame(x,y,174))continue;
     g.save();g.translate(x,y);g.scale(dir,1);g.rotate(sin(i*79+u)*.62);
     g.globalAlpha=openSea(isles,x,y,90)*(night ? .44 : .57);
     if(i===6||i===8||i===1||i===3){
       cetacean(g,time+i,night);
       g.translate(-48,61);g.scale(.45,.45);cetacean(g,time*1.24+i,night);
     }else{
       const tone=night?'#81ddff':'#afe3df';
       for(let j=0;j<15;j++){
         const x=sin(j*4.64)*34+cos(time*1.31+j)*4,y=cos(j*11.74)*16;
         oval(g,x,y,3.4,.95,tone);
         g.fillRect(x-4.4,y-1+sin(j+time*4)*.83,1.45,2);
       }
     }
     g.restore();
   }
   for(let i=0;i<11;i++){
     const k=time*.137+i*1.84,dir=i%2===0?1:-1,span=width+440;
     const base=i===0?1282:i===5?760:276+i%4*690;
     const x=((base+220+dir*time*(7+i%3*2))%span+span)%span-220;
     const y=i===0?891-cos(k)*22:127+floor(i/4)*675+cos(7*i+k)*117;
     if(!inFrame(x,y,94))continue;
     g.save();g.globalAlpha=openSea(isles,x,y,60);
     g.translate(x,y);g.scale(dir,1);g.rotate(.08*sin(k));
     if(i>0)g.scale(.71,.71);
     yacht(g,time+i*6,night);g.restore();
   }
 }
 function mist(g,time,x,y,layer,inFrame,zoom,data,isles){
   for(let i=0;i<data.clouds.length;i++){
     const p=data.clouds[i],q=p[2],phase=p[3],k=.03+q*q*.31;
     const a=p[0]+87*sin(time*(.05+.06*q)+phase)+(p[0]-x)*k,b=p[1]+18*cos(time*.09+phase)+(p[1]-y)*k;
     const cx=a+(layer?0:29*q),cy=b+(layer?0:55*q);
     if(!inFrame(cx,cy,200))continue;
     const safe=cut((Math.hypot((a-x)*zoom,(b-y)*zoom)-48)/105);
     const opacity=.27+.73*openSea(isles,a,b,95),bank=data.banks[i%3];
     g.globalAlpha=layer?(.12+.73*safe)*opacity:.24;
     g.drawImage(layer?bank.c:bank.shade,cx-179*q,cy-73*q,358*q,145*q);
   }
   g.globalAlpha=1;
 }
 function horizon(g,l,r,a,b,night){
   // Fade to nebula beyond the navigable part of the chart.
   const tint=night?'#61448a':'#91c4cc';
   function fog(x0,y0,x1,y1){
     const grad=g.createLinearGradient(x0,y0,x1,y1);
     grad.addColorStop(0,tint+'00');grad.addColorStop(.26,tint+'70');grad.addColorStop(.46,tint+'ae');
     grad.addColorStop(1,night?'#573d80':'#779eaf');
     g.fillStyle=grad;g.fillRect(l,a,r-l,b-a);
   }
   if(l<124)fog(124,0,-pad+12,0);
   if(a<95)fog(0,95,0,-pad+12);
   if(r>width-124)fog(width-124,0,width+pad-12,0);
   if(b>height-95)fog(0,height-95,0,height+pad-12);
 }
 window.paintSea=(g,{w,h,x,y,t,zoom,night=false,still=false,isles=[],front=false})=>{
   if(!w||!h||!zoom)return;
   if(!chart||chart.night!==night)chart=print(night);
   const time=still?0:t;
   const l=x-w/(2*zoom),r=2*x-l,a=y-h/(2*zoom),b=2*y-a;
   const inFrame=(u,v,d)=>u>=l-d&&u<=r+d&&v>=a-d&&v<=b+d;
   g.save();g.translate(w*.5,h*.5);g.scale(zoom,zoom);g.translate(-x,-y);
   if(front)mist(g,time,x,y,true,inFrame,zoom,chart,isles);
   else{
     // Clip to the visible cut of the chart before scaling to device pixels.
     const L=max(l,-pad),R=min(r,width+pad),A=max(a,-pad),B=min(b,height+pad);
     if(L>l||R<r||A>a||B<b){g.fillStyle=night?'#1b234b':'#164362';g.fillRect(l,a,r-l,b-a)}
     if(R>L&&B>A)g.drawImage(chart.canvas,(L+pad)*scale,(A+pad)*scale,(R-L)*scale,(B-A)*scale,L,A,R-L,B-A);
     for(const p of isles)if(inFrame(p.x,p.y,264))g.drawImage(chart.foam,p.x-264,p.y-165);
     life(g,time,night,inFrame,isles);
     glints(g,time,chart,inFrame);
     mist(g,time,x,y,false,inFrame,zoom,chart,isles);
     horizon(g,l,r,a,b,night);
   }
   g.restore();
 };
})();
