/* A chronophotograph of a red-crowned crane crossing a tidal estuary.
   World coordinates in the plate run from (0,0) to (600,375). */
(()=>{
 'use strict';
 const {PI,sin,cos,abs,pow}=Math,TAU=2*PI;
 let g,coast,echoes;
 function linear(x,y,u,v,...colors){
   const f=g.createLinearGradient(x,y,u,v);
   colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f;
 }
 function haze(x,y,r,c){
   const b=g.createRadialGradient(x,y,0,x,y,r);b.addColorStop(0,c);b.addColorStop(1,c.slice(0,7)+'00');
   g.fillStyle=b;g.fillRect(x-r,y-r,2*r,2*r);
 }
 function disc(x,y,r,color){
   g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=color;g.fill();
 }
 function arc(x,y,r,start,end,color,width){
   g.beginPath();g.arc(x,y,r,start,end);g.lineWidth=width;g.strokeStyle=color;g.stroke();
 }
 function shape(color,...points){
   g.beginPath();g.moveTo(...points[0]);
   for(let i=1;i<points.length;i++){
     const p=points[i];
     if(p.length===2)g.lineTo(...p);
     else if(p.length===4)g.quadraticCurveTo(...p);
     else g.bezierCurveTo(...p);
   }
   if(color){g.fillStyle=color;g.fill()}
 }
 function line(color,width,...points){
   shape(null,...points);g.strokeStyle=color;g.lineWidth=width;g.stroke();
 }
 function print(w,h,draw){
   const prev=g,canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
   g=canvas.getContext('2d');draw();g=prev;return canvas;
 }
 function landscape(){
   let seed=3678;
   const dice=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   g.scale(2,2);
   g.fillStyle=linear(0,0,0,265,'#0b4659','#227e87','#78b7a5','#f0c07d','#ffab6c');g.fillRect(0,0,600,375);
   haze(155,56,211,'#2fad9f79');haze(431,200,263,'#ffb54fc9');haze(430,155,151,'#fff5a8be');
   haze(294,109,146,'#03425255');haze(47,230,205,'#00777d87');
   const sx=421,sy=161;
   for(const r of [83,88,125,185]){
     arc(sx,sy,r,0,TAU,r===88?'#fff7c894':'#fff4c559',r===88?.84:.57);
   }
   disc(sx,sy,76,linear(382,75,441,236,'#fff7b9','#ffdb87','#ff995c'));
   for(let i=0;i<38;i++){
     const a=-1.47+i*.033;
     line('#fff1bf88',.64,[sx+86*cos(a),sy+86*sin(a)],[sx+(i%5?90:94)*cos(a),sy+(i%5?90:94)*sin(a)]);
   }
   // Long off-register slivers of cloud; broken edges catch the sun.
   for(let i=0;i<42;i++){
     const x=dice()*690-80,y=51+155*dice(),s=16+dice()*83;
     if(x>120&&x<390)continue;
     const light=y>133?'#fff0ba7c':'#b3e4d382';
     shape(light,[x,y],[x+s*.39,y-1.4,x+s*.55,y-1.1],[x+s,y-4],[x+s*.69,y-.8],[x+s*.52,y-.4],[x+s*.39,y+1.2]);
   }
   for(let i=0;i<52;i++){
     const x=dice()*610,y=dice()*141;
     if((x-sx)**2+(y-sy)**2>7600)disc(x,y,.2+.65*dice(),'#ffedba94');
   }
   function ridge(points,base,lit,shadow,ink){
     const profile=[];
     for(let i=1;i<points.length;i++){
       const [x,y]=points[i-1],[u,v]=points[i];
       for(let j=0;j<14;j++){
         const q=j/14;
         profile.push([x+(u-x)*q,y+(v-y)*q+sin(q*PI)*(dice()-.6)*3]);
       }
     }
     profile.push(points.at(-1));
     shape(base,...profile,[625,313],[-12,313]);
     g.save();g.clip();
     for(let i=1;i<points.length;i++){
       const [x,y]=points[i-1],[u,v]=points[i],rise=v-y;
       const q=x<400?-1:1;
       const wash=q*rise<0?lit:shadow;
       shape(wash,[x,y-4],[u,v-2],[u-8*q,Math.max(y,v)+11],[u+19*q,v+28],[x+q*48,y+96],[x+q*20,y+42]);
       for(let j=0;j<11;j++){
         const t=dice(),a=x+(u-x)*t,b=y+rise*t+2+dice()*9,h=7+dice()*63;
         shape(j%3?ink:wash,[a,b],[a+q*h*.3,b+h*.24],[a+q*h*.22,b+h*.4],[a+q*h*.56,b+h],[a+q*h*.19-1,b+h*.45]);
       }
     }
     g.restore();
   }
   ridge([[-8,161],[25,175],[72,141],[139,190],[155,180],[216,213],[242,202],[291,222],[322,213],[352,194],[375,209],[395,202],[422,216],[467,177],[482,188],[518,146],[542,164],[580,119],[615,160]],'#bd8a73','#ffd289aa','#975f5b70','#ffdfa460');
   ridge([[-10,213],[20,193],[55,210],[87,189],[112,204],[155,182],[186,207],[220,224],[256,217],[289,236],[351,211],[373,224],[391,222],[406,226],[449,210],[464,216],[497,190],[522,197],[567,157],[612,179]],'#628a87','#edbf87a0','#33597191','#b5d4af5a');
   g.fillStyle=linear(0,185,0,257,'#ffba6000','#ffba60ac');g.fillRect(0,185,600,90);
   ridge([[-4,153],[45,196],[72,190],[91,211],[137,219],[156,212],[190,236],[219,230],[255,245],[275,240],[308,245],[338,240],[368,247],[400,239],[430,235],[472,213],[488,216],[523,195],[554,190],[610,132]],'#31646b','#d8ad77aa','#245266b3','#acd9c74a');
   // The tidal channel, and the broken column of reflected sunlight.
   g.fillStyle=linear(0,246,0,375,'#f5c087','#75a995','#18747e','#093b50');g.fillRect(0,246,600,131);
   g.save();g.beginPath();g.rect(0,246,600,129);g.clip();
   haze(sx,237,134,'#ff9b5ad8');
   for(let i=0;i<720;i++){
     const x=dice()*600,y=246+dice()*125,l=(6+38*dice())*(y-163)/176;
     shape(i%3?'#073b4a40':'#f7d8996e',[x,y],[x+l*.29,y-.8],[x+l,y-.35],[x+l*.52,y+.8]);
   }
   for(let i=0;i<113;i++){
     const z=dice(),x=sx+(dice()-.5)*(39+101*z),y=247+109*z;
     const l=2+dice()*(36-15*z);
     shape(z<.51?'#fff3adbd':'#ffbd6f9b',[x-l*.6,y],[x+l*.12,y-.85],[x+l*.52,y+.3],[x,y+1]);
   }
   g.restore();
   function pine(x,y,h,col){
     g.fillStyle=col;g.fillRect(x-.6,y-h,1.3,h);
     for(let i=1;i<=8;i++){
       const z=i*.105,w=h*z*(.21+dice()*.19),a=y-h+h*z;
       shape(col,[x,a-h*.25],[x+w*.6,a-h*.06],[x+w,a],[x+2,a-.4],[x,a+h*.07],[x-w*.95,a+1],[x-w*.59,a-h*.04]);
     }
   }
   function shore(points,col,scale,bank){
     shape(col,...points,...(bank||[[points.at(-1)[0],400],[points[0][0],400]]));
     for(let j=1;j<points.length;j++){
       const [x,y]=points[j-1],[u,v]=points[j],n=Math.floor(abs(u-x)*.49);
       for(let i=0;i<n;i++){
         const a=(i+dice())/n;
         pine(x+(u-x)*a,y+(v-y)*a,scale*(.19+dice()*.91)*(1-j/(points.length*1.12)),col);
       }
     }
   }
   shape('#215464',[615,176],[543,223],[510,224],[454,247],[615,247]);
   shape('#164957',[-6,187],[38,207],[93,216],[159,238],[234,249],[145,253],[-6,251]);
   shore([[-4,240],[29,256],[62,251],[93,269],[109,275],[144,277],[182,284],[216,293],[247,298]],'#153f4b',36,[[208,299],[221,301],[169,303],[173,306],[56,316],[-6,320]]);
   shore([[604,219],[576,239],[553,257],[531,264],[519,273],[487,275],[452,286]],'#133e48',48,[[484,287],[470,289],[505,291],[530,299],[606,306]]);
   for(let i=0;i<38;i++){
     const x=dice(),y=dice(),a=257-115*x,b=300+12*x*y;
     shape(i%3?'#12455083':'#8cbea06c',[a-4,b],[a-4-30*x,b+1],[a+12,b+.76]);
     shape(i%3?'#12455083':'#ffb67e79',[710-a,b-12],[706-a+32*x,b-11],[698-a,b-11.6]);
   }
   g.fillStyle=linear(0,289,0,375,'#143d4b00','#0b303fb5','#081f32de');g.fillRect(0,289,600,86);
   shore([[-2,253],[46,297],[62,297],[101,318],[143,322],[171,330],[204,333],[263,364]],'#092b39',71);
   shore([[605,257],[558,298],[528,313],[472,323],[430,338],[393,341],[330,380]],'#0a2c39',72);
   for(let i=0;i<3;i++){
     const x=519+17*i,y=85+6*i,r=8-i;
     line('#255766',1.3,[x-r,y-3],[x-1,y-3,x,y],[x+2,y-4,x+r,y-4]);
   }
 }
 // The shoulder, elbow and wrist flex at different phases. Outer remiges
 // sweep aft with the wrist; the axial feathers open around the elbow.
 function crane(phase,echo=false){
   const pitch=sin(phase),lag=sin(phase-.58),flutter=sin(phase-1.02);
   const ink='#10283a',ivory='#fffbdf',light='#fff3cd';
   function wing(upper){
     const sign=upper?-1:1;
     const stretch=upper?.874+.118*pitch:.653-.17*lag;
     function joint(x,h){
       const k=h/120;
       const leading=upper?7*lag+4*pitch:9-8*pitch;
       return [x+k*(leading+5*flutter*k)+(upper?0:11)*k,
         sign*(h*stretch+5*k*k*flutter)+(upper?-5:4)];
     }
     function coordinates(a){return a.flatMap((v,i)=>i%2?[]:joint(v,a[i+1]))}
     function fill(color,...pts){shape(color,...pts.map(coordinates))}
     function seam(color,w,...pts){line(color,w,...pts.map(coordinates))}
     const lightEdge=upper?ivory:'#ffda9a';
     const shell=echo?'#f6f9d9':linear(6,0,-39,sign*105,upper?'#c1d7c8':'#d5b288',upper?'#ffedcb':'#ffdfab',lightEdge);
     const dark=echo?'#eaf0cd':linear(8,0,-98,sign*102,'#284354','#172c42','#0a1e33');
     fill(dark,[37,0],[16,17,13,64,-4,94],[-37,111,-83,82,-101,55],[-87,38,-62,19,-42,0]);
     const tips=[[-22,140],[-41,144],[-63,142],[-85,135],[-104,123],[-116,109],[-123,95],[-120,82],[-111,71],[-105,61],[-97,51],[-90,42],[-83,34],[-76,26],[-68,18],[-58,11]];
     function feather(x,y,u,v,w,color,j){
       const dx=u-x,dy=v-y,le=Math.hypot(dx,dy);
       const a=-dy/le*w,b=dx/le*w;
       const arch=(j<7?.84:.22)*w;
       const endY=v+sin(phase-1-j*.18)*.037*le;
       fill(color,[x,y],
         [x+dx*.28-a*1.38,y+dy*.28-b*1.38+arch,u-dx*.25-a*.57,endY-dy*.25-b*.57+arch,u,endY],
         [u-dx*.09+a*.73,endY-dy*.09+b*.73+arch*.43,x+dx*.53+a*1.36,y+dy*.53+b*1.36+arch,x,y]);
       if(!echo){
         seam(j<16?'#86adba62':'#ac7c5772',.7,[x,y],[x+dx*.56,y+dy*.48+arch,u-dx*.08,endY-dy*.08]);
         if(j<9)seam('#f6d39b82',.65,[u,endY],[u-dx*.16-a*.17,endY-dy*.16-b*.17+arch*.6,u-dx*.34-a*.52,endY-dy*.34-b*.52+arch*.85]);
       }
     }
     for(let j=tips.length-1;j>=0;j--){
       const q=j/15,x=-8+q*9-21*sin(PI*q),z=85-70*q;
       const [u,v]=tips[j];
       feather(x,z,u,v,j<6?10.9:9.1,dark,j);
     }
     fill(shell,[35,0],[13,35,26,78,-18,109],[-48,114,-69,97,-80,76],[-54,33,-68,28,-26,-4]);
     if(!echo){
       for(let j=13;j>=0;j--){
         const q=j/13,x=-2-5*sin(q*PI),z=82-75*q;
         const u=-31-44*sin(q*PI*.95)-10*q,v=117-106*q;
         const pigment=upper?(j%3===0?'#fff5db':j%2?'#e8e5cd':'#f6ecd2'):(j%2?'#f3cca0':'#ebc48f');
         feather(x,z,u,v,9,pigment,j+16);
       }
       fill(shell,[35,0],[19,15,24,59,2,88],[-6,101,-18,108,-28,108],[-55,85,-40,49,-54,29],[-37,11,-22,3,-12,-4]);
       for(let j=0;j<11;j++){
         const a=j*.1;
         const x=10-9*a,y=75-72*a,u=-27-22*sin(PI*a),v=y+22-15*a;
         feather(x,y,u,v,5,upper?'#fff7df':'#ffe0b6',j+16);
       }
       seam(upper?'#fefdeb':'#fff4c7',2.4,[35,0],[18,21,21,68,-5,96],[-11,103,-20,109,-28,108]);
       seam('#9d6f524e',.8,[29,1],[9,40,22,63,-12,92]);
     }else seam('#3a7477',.9,[36,0],[13,39,19,80,-14,106],[-63,111,-68,49,-31,12]);
   }
   const lightBody=echo?'#fff9dc':linear(0,-18,0,21,'#fdfbe9','#fff5d8','#f7cea2','#b48678');
   wing(false);
   // Two straight trailing legs, the rear one foreshortened.
   for(let i=0;i<2;i++){
     const x=-147+18*i,y=17-7*i+sin(phase-.8)*3;
     const stroke=echo?light:ink;
     shape(stroke,[-33,6],[-87,y-4.5],[x,y-.95],[x,y+1.04],[-87,y-1.4],[-33,10]);
     disc(-86,y-3,1.99,stroke);
     for(const offset of [-3,0,3])line(stroke,1.13,[x,y],[x-6,y+offset*.76,x-13+abs(offset),y+offset]);
     if(!echo)line('#fbb56f',.58,[-73,y-4],[x,y-.6]);
   }
   shape(lightBody,[-27,-11],[-58,-14,-78,-6,-90,0],[-63,-2],[-81,8],[-50,10],[-57,15],[-11,16]);
   shape(lightBody,[-63,2],[-22,-21,3,-26,33,-16],[45,-13,54,-7,77,-16],[68,1,45,17,22,18],[-13,23,-24,8,-63,2]);
   if(!echo){
     for(let i=0;i<5;i++)line('#cc9d7280',.7,[-55+i*8,i-1],[-34,6,2,22-i,22,14-i]);
     line('#ffedc8',1.4,[4,18],[39,22,43,6,68,-3]);
   }
   wing(true);
   // Black gular stripe, ivory nape and red cap. The neck is fully extended.
   const dk=echo?light:ink;
   shape(dk,[47,-9],[67,-4,87,-32,112,-35],[119,-37,128,-34,130,-31],[126,-24,123,-20,111,-21],[86,-19,67,6,48,9],[52,4,55,-4,47,-9]);
   shape(echo?light:'#f9f5de',[28,-17],[52,-22,52,-10,67,-16],[90,-25,103,-40,120,-35],[109,-36,99,-24,92,-21],[74,-12,60,6,39,11],[51,2,52,-8,28,-17]);
   if(!echo){
     shape('#ff4c29',[103,-32],[108,-40,121,-40,126,-33],[118,-35,115,-32,103,-32]);
     line('#ffd989',.7,[105,-35],[115,-41,125,-35]);
     disc(120,-29.8,2.03,'#f7a143');disc(120.2,-29.8,1.21,'#132234');disc(120.7,-30.3,.42,ivory);
     line('#f1bc7b',.56,[64,4],[93,-12,97,-18,112,-19]);
   }
   shape(echo?light:'#9b4a27',[125,-32],[178,-37],[127,-25]);
   shape(echo?light:'#ffcf69',[125,-32],[178,-37],[129,-28]);
   if(!echo)line('#774037',.7,[127,-28],[177,-37]);
 }
 function trail(u,t){
   const y=196-56*u;
   for(let i=0;i<3;i++){
     const d=8*i;
     line(i===1?'#ffc475ba':'#fff5c980',i===1?.89:.66,[-35,197+d],[100,221+d,164,117+d,339,145+d],[465,y+3+d,529,86+d,634,50+d]);
   }
   g.save();g.setLineDash([1,5]);g.lineDashOffset=-8*t;
   line('#fff6cdbb',1,[-30,189],[100,217,155,105,332,138],[438,y-4,522,80,631,43]);
   g.restore();
 }
 window.paintFlightStudy=(ctx,u=.59,t=0,px=0,py=0)=>{
   g=ctx;g.save();g.translate(-300,-187.5);
   g.beginPath();g.rect(0,0,600,375);g.clip();
   if(!coast){
     coast=print(1200,750,landscape);
     echoes=print(560,470,()=>{});
   }
   g.drawImage(coast,-3+2*px,-2+py,606,379);
   for(let i=0;i<18;i++){
     const x=421+sin(i*28)*32+9*cos(t*.81+i),y=249+i*3.5;
     const r=6+5*cos(t*1.8+i*18);
     line('#fff3adbb',.8,[x-r,y],[x+r,y]);
   }
   trail(u,t);
   const phase=t*2.33+u*6.4-2.1;
   const x=177+221*u+4*px,y=186-26*u+3.5*sin(t*1.31+u*5)+3*py;
   for(let i=3;i>0;i--){
     const q=phase-i*1.04;
     const c=echoes.getContext('2d');
     c.clearRect(0,0,560,470);
     g=c;g.save();g.translate(265,237);g.scale(1.52,1.52);
     crane(q,true);g.restore();g=ctx;
     const s=.85-i*.145;
     g.save();g.translate(x-88*i-10,y+8*i+11*sin(q));g.scale(s,s);g.rotate(-.09*i);
     g.globalAlpha=.437-.083*i;
     g.drawImage(echoes,-265/1.52,-237/1.52,560/1.52,470/1.52);
     g.restore();
   }
   g.save();g.translate(x,y);g.rotate(-.035+.037*cos(phase));
   g.scale(.975,.975);crane(phase);g.restore();
   g.restore();
 };
})();
