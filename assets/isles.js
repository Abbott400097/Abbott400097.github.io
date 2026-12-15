/* Each landfall is a tiny oblique landscape. Cache the gouache layers
   separately from the living details so a camera pan only moves paper. */
(()=>{
 'use strict';
 const cache=new Map(),tau=Math.PI*2,{sin,cos}=Math;
 const ink='#172941',cream='#ffe5a9',sun='#fff6d4',ruby='#cc4027';
 // Stamp a shared half-pixel brush texture instead of rasterizing thousands
 // of translucent ellipses each time a new island enters the camera.
 let texture;
 function pigment(){
   if(texture)return texture;
   texture=document.createElement('canvas');
   texture.width=448;texture.height=352;
   const brush=texture.getContext('2d');
   let seed=111;
   const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
   for(const tint of ['#f4dfbd31','#111c3a32']){
     brush.fillStyle=tint;
     for(let i=0;i<2900;i++)brush.fillRect(rnd()*448,rnd()*352,.6+rnd()*2,.4+.9*rnd());
   }
   return texture;
 }
 function scenery(id,night){
   const tile=document.createElement('canvas');
   tile.width=448;tile.height=352;
   const g=tile.getContext('2d');
   g.scale(2,2);g.translate(112,108);
   g.lineCap=g.lineJoin='round';
   let seed=111+id*161;
   const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
   function path(pt){
     g.beginPath();g.moveTo(pt[0],pt[1]);
     for(let i=2;i<pt.length;i+=2)g.lineTo(pt[i],pt[i+1]);
   }
   function poly(col,...pt){path(pt);g.closePath();g.fillStyle=col;g.fill()}
   function line(col,w,...pt){path(pt);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
   function box(col,x,y,w,h){g.fillStyle=col;g.fillRect(x,y,w,h)}
   function dot(col,x,y,r,h=r,a=0){g.beginPath();g.ellipse(x,y,r,h,a,0,tau);g.fillStyle=col;g.fill()}
   function grad(x,y,X,Y,...cols){
     const q=g.createLinearGradient(x,y,X,Y);
     cols.forEach((c,i)=>q.addColorStop(i/(cols.length-1),c));return q;
   }
   function local(x,y,s,fn){
     g.save();g.translate(x,y);g.scale(s,s);fn();g.restore();
   }
   const palette=[
     ['#ddc77b','#89aa52','#477955','#22555a'],
     ['#ffe189','#c99647','#988544','#456643'],
     ['#e1f8fa','#90c6d5','#40709b','#294f70'],
     ['#dfc681','#82aa6a','#377765','#294957'],
     ['#ffe2a0','#f7bd67','#d77737','#9e5241'],
     ['#d2d777','#89aa49','#468354','#205448'],
     ['#cb6c32','#844135','#58313e','#2b2539'],
     ['#b9c360','#597657','#3b5563','#283552'],
     ['#ffd872','#bea141','#6e8346','#225450'],
     ['#ffda95','#a9be5a','#317f69','#1b4456']
   ][id];
   const [sand,turf,grass,dusk]=palette;
   const cliff=id===4?['#ef9850','#bd6940','#8e4739','#773938']:id===2?['#caf4ff','#65b4cc','#4686a6','#36507a']:['#a38e74','#73605a','#4b4750','#28344a'];
   const coast=[],N=62;
   for(let i=0;i<N;i++){
     const a=tau*i/N;
     const k=.91+.059*sin(6*a+id)+.035*sin(11*a+id*.8)+.08*rnd();
     const x=cos(a)*85*k,y=sin(a)*36*k;
     coast.push([x,y,7+8*rnd()+3*cos(a*2+id)]);
   }
   // Shallows, foam shelf, broken tidal pools and the dark lee of the cliff.
   dot('#091d3e35',9,14,92,43,.04);
   dot('#041e383e',5,10,91,42,.04);
   function contour(k,dy){return coast.flatMap(([x,y,h])=>[x*k,(y+h*.33)*k+dy])}
   poly(night?'#33669a60':'#53f1c34f',...contour(1.17,9));
   poly('#7fffe047',...contour(1.104,10));
   poly('#dcfff7a4',...contour(1.042,10));
   for(let i=0;i<90;i++){
     const [x,y]=coast[i%N],b=1.06+rnd()*.12;
     dot(i%4===0?'#fbffebaa':'#85f1ea66',x*b,y*b+12,1+rnd()*4,.3+rnd()*.47);
   }
   function rock(x,y,r){
     dot('#b5f8f0b5',x,y,r*1.32,r*.43);
     poly(cliff[3],x-r,y,x-r*.5,y-r*.87,x+r*.52,y-r,x+r,y,x,y+.2*r);
     poly(cliff[0],x-r,y,x-r*.5,y-r*.87,x+r*.52,y-r,x,y-r*.46);
     poly(cliff[2],x,y-r*.46,x+r*.52,y-r,x+.46*r,y);
   }
   for(let i=0;i<8;i++){
     const a=rnd()*tau;
     rock(97*cos(a),47*sin(a)+10,1.1+rnd()*5);
   }
   poly(cliff[3],...coast.flatMap(([x,y,h])=>[x*.99,y+h]));
   for(let i=0;i<N/2;i++){
     const [x,y,h]=coast[i],[u,v,H]=coast[i+1],light=x<0?0:1;
     poly(cliff[light+1],x,y,u,v,u*1.018,v+H,x*1.02,y+h);
     poly(cliff[light],x,y,(x+u)/2,v-3,u*1.02,v+H);
     poly(cliff[2+light],u,v,u*1.02,v+H,x*1.02,y+h);
     dot('#fafff291',x*1.02,y+h,2.1,.45);
   }
   poly(grad(-25,-39,36,58,sand,turf,grass,dusk),...coast.flatMap(([x,y])=>[x,y]));
   g.save();g.clip();
   line(sand,2,...coast.flatMap(([x,y])=>[x,y]));
   for(let i=0;i<470;i++){
     const x=rnd()*177-89,y=rnd()*82-41;
     dot(i%3?'#fff5a72b':'#22294526',x,y,1+2.4*rnd(),.15+.63*rnd(),-.16);
   }
   if(id===1){
     // Parallel ribbons of sunlit crops, laid out across the wind.
     for(let i=0;i<14;i++){
       const x=-142+i*17;
       const col=['#ffb439','#ab542b','#e48626','#889e37','#d64522'][i%5];
       poly(col,x,-45,x+16,-45,x+72,41,x+56,41);
       for(let j=0;j<5;j++)line('#ffe57581',.68,x+j*3,-45,x+56+j*3,41);
     }
   }
   if(id===2||id===3||id===5||id===8){
     const bank=[-6,-38,19,-9,13,1,-21,10,-18,18,14,27,20,44];
     line('#d6cd907f',17,...bank);line('#19576f',12,...bank);
     line('#47bbb1',8,...bank);line('#c7f4d2',1.3,...bank);
     if(id===2)dot('#58c1cf',5,14,44,9);
   }
   g.restore();

   // Shared miniature flora and harbour architecture.
   const leaf=['#16434b','#17635e','#33895f','#78b851','#c4da6d'];
   const pink=['#692e54','#ab3e5a','#e76276','#ff99a8','#ffe3c3'];
   const gold=['#89312b','#cc5120','#fa8e19','#ffcc34','#ffef9e'];
   function bush(x,y,s,p=leaf){
     dot(p[0],x,y,s,s*.67);
     dot(p[1],x-s*.12,y-s*.23,s*.94,s*.68);
     dot(p[2],x-s*.2,y-s*.51,s*.8,s*.57);
     dot(p[3],x-s*.41,y-s*.69,s*.58,s*.42);
     for(let i=0;i<28;i++){
       const a=rnd()*tau,r=Math.sqrt(rnd()),u=cos(a)*r,v=sin(a)*r;
       const k=Math.max(0,Math.min(4,Math.round(2.36-u*.9-v*1.46+rnd()*1.6-.8)));
       dot(p[k],x+u*s,y+v*s*.89-s*.39,(.05+rnd()*.161)*s,s*.086,a*.54);
     }
   }
   function pine(x,y,s,ice=false){
     dot('#1b34445c',x+s*.18,y,s*.45,s*.084);
     line('#54342d',s*.066,x,y,x,y-s*.48);
     for(let i=0;i<3;i++){
       const a=x-s*(.29-i*.05),top=y-s*(.68+i*.175),b=y-s*(.16+i*.195);
       poly('#133647',a,b,x,top,2*x-a,b,x,b+s*.052);
       poly(ice?'#6eacc1':'#368170',a,b,x,top,x+s*.02,b-s*.16);
       poly(ice?'#f0fcff':'#96b656',a,b,x,top,x-s*.078,b-s*.24);
     }
   }
   function grove(x,y,s,p=leaf){
     dot('#18283b48',x+2,y,s*1.3,s*.29);
     line('#573936',s*.24,x,y,x,y-s);
     line('#ffd183',s*.049,x-s*.06,y,x-s*.06,y-s);
     bush(x,y-s,s,p);
   }
   function cottage(x,y,s,red=ruby){
     local(x,y,s,()=>{
       dot('#25243d60',4,0,20,4);
       poly('#fff1c4',-11,0,-11,-14,-5,-20,2,-13,2,1);
       poly('#c99c70',2,1,2,-13,15,-13,15,-2);
       box('#8c4b3f',8,-22,3,9);
       poly(red,-15,-12,-6,-23,9,-23,18,-12,1,-12,-6,-19,-12,-12);
       line('#ffe0ae',1.55,-14,-13,-6,-23,9,-23);
       box('#4b3340',-7,-8,4,8);
       for(const u of [4,10])box(night?cream:ink,u,-9,3,4);
     });
   }
   function bridge(x,y){
     local(x,y,1,()=>{
       dot('#1926426b',0,2,12,3);
       for(const v of [-3,3]){
         line('#752637',3,-3,v,0,v-2,14,v-2,19,v);
         for(let i=0;i<5;i++)line('#c23822',1,-3+i*5,v,-3+i*5,v-5);
         line('#f95931',1.5,-3,v-5,5,v-7,12,v-7,18,v-5);
       }
     });
   }
   function trail(...pt){line('#5a371740',6,...pt);line(sand,4,...pt);line('#fff1b9',1,...pt)}
   const windows=night?'#ffcc68':'#153040';
   if(id===0){
     for(let i=0;i<10;i++)pine(21+i*5,-6+rnd()*8,16+rnd()*20);
     trail(-7,5,14,15,49,17,57,25);
     cottage(-39,9,.92);cottage(32,7,.76);
     dot('#1c384e54',5,5,36,7);
     dot('#533e43',-6,4,20,5);
     // Tapered tower. Each stripe follows the curve of the masonry.
     local(-6,4,1,()=>{
       for(let j=0;j<5;j++){
         const y=-j*13,r=16-j*1.5;
         const red=j%2;
         const p=red?['#ffac5a','#fb492b','#9b2222','#632233']:['#fffbe2','#fff1c6','#afaba0','#686876'];
         const fill=grad(-r,0,r,0,...p);
         g.beginPath();g.moveTo(-r,y);g.quadraticCurveTo(0,y+6,r,y);
         g.lineTo(r-1.5,y-13.6);g.quadraticCurveTo(0,y-8,-r+1.5,y-13.6);
         g.fillStyle=fill;g.fill();
         box(windows,-2,y-9,4,j===0?11:5);
       }
       dot(ink,0,-64,15,3.9);
       for(let i=-14;i<=14;i+=4)box(ink,i,-71,.8,8);
       line(ink,1.5,-14,-70,0,-68,14,-70);
       box(ink,-9,-82,18,17);
       box('#ffbf41',-7,-81,14,14);box('#fffddd',-6,-81,7,13);
       box('#7f3924',2,-81,1.3,15);
       poly('#852532',-13,-82,0,-94,13,-82,0,-80);
       poly('#ff5e32',-13,-82,0,-94,3,-81);
       line(ink,1,0,-93,0,-101);dot(cream,0,-100,1.8);
     });
     for(let i=0;i<8;i++)bush(-67+i*4,14+rnd()*2,4+rnd()*3);
     for(let i=0;i<6;i++)rock(38+i*4,24-i,3+rnd()*3);
   }
   if(id===1){
     for(let i=0;i<10;i++)grove(13+6*i,-6+rnd()*3,4+rnd()*4);
     trail(-62,-20,-28,3,11,18,65,13);
     cottage(36,6,1,'#9a3130');cottage(56,9,.69);
     local(-17,5,1,()=>{
       dot('#392b366e',9,0,27,6);
       poly(grad(-20,0,18,0,'#fffddd','#ffca7c','#a75736','#502f33'),-21,1,-11,-54,12,-54,21,1,0,4);
       for(let i=0;i<7;i++)line('#a54a3246',.9,-19+1.4*i,-4-i*7,17-i,-4-i*7);
       box(ink,-4,-12,8,15);
       box(windows,-2,-26,5,6);
       poly('#682837',-17,-50,-12,-63,1,-73,16,-60,19,-50);
       poly('#ee5030',-17,-50,-12,-63,1,-73,6,-50);
       line(ink,2,-20,-50,21,-50);
       for(let i=0;i<8;i++)box(ink,-21+i*6,-21,1,7);
       line(ink,2,-24,-15,24,-15);
       line('#542833',1,-22,-22,22,-22);
     });
     for(let i=0;i<8;i++)bush(-59+i*3.7,14+rnd()*4,3+rnd()*3.5);
     for(let i=0;i<6;i++)dot(cream,5+i*5,6-i*.58,1.8,1.1);
   }
   if(id===2){
     function crag(x,y,s){
       local(x,y,s,()=>{
         poly('#426999',-62,2,-39,-28,-20,-59,-8,-67,3,-98,13,-83,21,-57,41,-42,54,-20,61,0);
         poly('#f9fdf8',-61,1,-39,-28,-20,-59,-8,-67,3,-98,-3,-50,-31,-21,-22,-44);
         poly('#a0cee2',3,-98,-3,-49,7,-56,20,-15,11,-69,47,-19,21,-57,13,-83);
         poly('#f8fffc',3,-98,14,-70,18,-71,26,-47,13,-62);
         poly('#1d3f73',5,-89,15,-56,9,-60,13,-37);
         poly('#b9dfec',-4,-70,-35,-11,-22,-41);
         poly('#233a6c',-7,-45,10,-4,-5,-22,-17,-28);
         poly('#effffe',-59,0,-30,-16,-21,-31,-22,-15,0,-39,-10,-17,15,-27,35,-10,31,-17,58,0);
       });
     }
     crag(39,-2,.61);crag(-42,1,.55);crag(-3,0,1);
     for(let i=0;i<23;i++){
       const x=rnd()*140-70;
       pine(x,5+rnd()*9,7+Math.abs(x)*rnd()*.36,true);
     }
     dot('#b5faff',0,14,38,5);
     for(let i=0;i<13;i++)dot('#e4ffff',rnd()*66-33,12+rnd()*7,1+rnd()*6,.4);
     cottage(38,19,.63);
     for(let i=0;i<6;i++)pine(-55+i*6,19+rnd()*7,10+rnd()*13,true);
   }
   if(id===3){
     for(let i=0;i<8;i++)pine(-41+12*i,-12,29+18*rnd());
     for(let i=0;i<6;i++)grove(i*18-44,-3,10+rnd()*9,pink);
     grove(53,-2,21,pink);grove(-59,2,15,pink);
     trail(2,8,10,11,2,16,-14,25,-12,35);
     bridge(5,6);
     local(-7,7,1,()=>{
       for(const u of [-1,1]){
         line('#661e2c',8,u*24,0,u*20,-62);
         line('#f0391c',5,u*24-1,0,u*20-1,-62);
         box(ink,u*24-5,-6,10,7);box(cream,u*24-5,-8,10,2);
       }
       box('#7c1c26',-33,-47,66,7);box('#ff4321',-33,-47,66,4);
       poly('#d5311b',-39,-62,0,-58,39,-62,35,-53,0,-51,-36,-53);
       poly(ink,-46,-73,-34,-69,0,-66,34,-69,46,-73,39,-63,0,-60,-39,-63);
       line('#ffce60',1,-40,-63,0,-60,40,-63);
       box('#d23718',-6,-55,12,13);box(cream,-4,-54,8,10);box(ink,-3,-53,6,8);
       dot('#ffbc26',0,-49,1.4);
     });
     for(const x of [-45,29]){
       line(ink,2,x,12,x,-5);box('#ffdf71',x-3,-8,6,6);
       poly(ink,x-5,-8,x,-13,x+5,-8);
     }
     for(let i=0;i<5;i++)bush(36+i*5,16,4+rnd()*5,pink);
   }
   if(id===4){
     function pyramid(x,y,s){
       local(x,y,s,()=>{
         poly('#86393260',-51,0,58,-19,79,-2,14,11);
         poly(grad(-45,0,4,-68,'#dc7934','#ffcc6a','#fff6bc'),-55,0,3,-71,16,10);
         poly(grad(32,-2,30,-67,'#ad4129','#c76726','#f4b951'),16,10,3,-71,54,-3);
         for(let i=0;i<11;i++){
           const q=i/11,a=3-58*q,b=3+13*q,c=3+51*q;
           line('#ffea9a97',1,a,-71+71*q,b,-71+81*q);
           line('#97352d77',1.1,b,-71+81*q,c,-71+68*q);
         }
         poly('#fff5bf',-6,-60,3,-72,6,-54);
       });
     }
     pyramid(29,-7,.77);pyramid(-40,-7,.49);pyramid(-14,5,1.03);
     dot('#f9db86',32,15,27,9);dot('#56bfb2',32,15,24,6);
     for(const [i,x] of [47,59,-55].entries()){
       const y=i?12:23,k=i%2?-5:5;
       line('#964326',2.7,x,y,x-k,y-17,x-k*1.3,y-24);
       for(let j=0;j<7;j++){
         const a=tau*j/7,r=cos(a)*13,t=sin(a)*9,c=x-k*1.3;
         poly(j%2?'#235657':'#7e9a2d',c,y-24,c+r*.65+1,y-31+t*.7,c+r,y-23+t,c+r*.46-2,y-25+t*.7);
       }
     }
     for(let i=0;i<3;i++){
       const x=-32+11*i,y=18+1.8*i;
       box('#a54a27',x,y-13,6,14);box('#ffe093',x,y-13,4,14);
       box('#ffeea1',x-1,y-15,8,3);
     }
   }
   if(id===5){
     for(let i=0;i<13;i++)grove(-60+10*i,-12,rnd()*9+11);
     for(const u of [-1,1]){
       const x=u*40;
       box('#af4732',x-19,-30,38,28);
       poly('#4a3851',x-23,-30,x-14,-41,x+14,-41,x+23,-30);
       line(cream,1,x-20,-30,x+20,-30);
       for(let i=0;i<4;i++)for(let j=0;j<2;j++){
         box(cream,x-15+i*8,-26+j*11,4,7);
         box(windows,x-14+i*8,-25+j*11,2,5);
       }
       grove(u*57,11,20);
     }
     trail(-64,-3,-12,3,-2,13,9,21,11,32);
     for(let i=0;i<3;i++)dot(['#9a634d','#d3a278','#ffe1ab'][i],-3,13-3*i,32-3*i,6);
     for(const x of [-22,-15,-4,6,17,23]){
       box('#988476',x-6,-32,5,40);box('#fff9d8',x-6,-32,3.6,40);
       box('#fff3cc',x-7.5,-33,8,4);box('#fff4dc',x-7,4,7,4);
     }
     dot('#304c58',-3,1,4,5);
     dot('#b39776',-3,-33,30,4);
     box(sun,-32,-42,58,8);box('#dcb790',-32,-39,58,1);
     g.beginPath();g.ellipse(-3,-41,28,24,0,Math.PI,tau);
     g.fillStyle=grad(-30,0,25,0,'#76cdc9','#3d8196','#254460');g.fill();
     for(let i=-2;i<3;i++){
       g.beginPath();g.moveTo(-3,-65);g.quadraticCurveTo(-3+12*i,-60,-3+10*i,-41);
       g.strokeStyle='#d2fff29e';g.lineWidth=.87;g.stroke();
     }
     line('#fffad8',3,-33,-42,27,-42);dot(cream,-3,-65,2);
     for(let i=0;i<6;i++)bush(-44+i*4,18,3+rnd()*4,i%2?gold:leaf);
   }
   if(id===6){
     poly('#39283e',-75,7,-41,-30,-23,-68,11,-71,19,-59,39,-25,76,6,49,15,0,20);
     poly('#8a4538',-73,7,-41,-30,-23,-68,-8,-62,-45,-6,-26,-20,-40,3);
     poly('#ce4f2b',-73,7,-38,-31,-23,-68,-42,-19);
     poly('#64303b',-25,10,2,-54,19,-12,9,-17,16,10);
     poly('#241f30',13,-62,23,-30,37,-12,49,14,23,6);
     for(const pt of [
       [-19,-68,-26,-46,-33,-42,-34,-33,-46,-16,-49,1,-71,8],
       [7,-69,12,-53,9,-43,25,-22,22,-11,49,11,55,27],
       [-5,-69,-2,-54,-11,-41,-10,-24,1,-17,-4,-3,-20,7,-8,21,6,27,-6,40]
     ]){
       line('#ff331f77',8,...pt);line('#ff5923',3.7,...pt);line('#ffda50',1.3,...pt);
     }
     dot('#ae3929',-5,-68,19,6);dot('#ff8b11',-5,-67,17,4);dot('#fff198',-5,-67,13,2);
     for(let i=0;i<8;i++)rock(-55+i*3,20-rnd()*6,4+rnd()*4);
   }
   if(id===7){
     for(let i=0;i<13;i++)pine(-65+i*10,-3,18+rnd()*25);
     trail(-23,11,-5,23,29,21,38,27);
     local(-12,4,1,()=>{
       dot(ink,0,1,37,9);dot('#fbc47e',0,-2,33,6);
       box(grad(-30,0,30,0,'#ffe8b9','#c5955a','#884236'),-30,-36,60,34);
       for(let x=-23;x<25;x+=8)box(windows,x,-22,4,11);
       box(ink,-34,-39,68,8);
       g.beginPath();g.ellipse(0,-38,33,33,0,Math.PI,tau);
       g.fillStyle=grad(-29,-63,27,-28,'#fffbd4','#a9dce8','#4f77a8','#1c354f');g.fill();
       for(let i=-2;i<3;i++){
         g.beginPath();g.moveTo(0,-71);g.quadraticCurveTo(15*i,-65,12*i,-38);g.strokeStyle='#31445c';g.lineWidth=.8;g.stroke();
       }
       poly('#17304b',-4,-71,10,-70,28,-38,14,-38);
       box('#ffc363',-35,-39,70,2);
       g.save();g.translate(14,-53);g.rotate(-.65);
       box('#17304b',-4,-7,48,14);box('#e69b3c',2,-5,40,10);box('#ffdd89',2,-5,40,4);
       box(ink,39,-10,8,20);box(cream,39,-10,2,20);
       dot('#69dadd',47,0,4,10);dot(ink,47,0,2.8,7);g.restore();
     });
     for(let i=0;i<6;i++)pine(35+5*i,17-rnd()*3,18+rnd()*22);
   }
   if(id===8){
     for(let i=0;i<9;i++)grove(-56+i*14,-10,8+5*rnd());
     trail(6,5,-11,21,-28,24,-37,27);
     poly('#5e3336',-35,12,-11,4,-8,-24,-23,-46,-5,-38,0,-62,9,-38,35,-47,9,-21,11,4,32,12,4,8,-6,14,-13,8);
     line('#ffb545',3,-19,8,-7,3,-6,-23,-17,-39);
     line('#bc6a31',2.4,7,4,1,-16,11,-36);
     for(let i=0;i<15;i++){
       const x=(rnd()-.5)*94,y=-74+Math.abs(x)*.8+12*rnd();
       line('#663734',3,2,-25,x,-40,x,y);
       bush(x,y,11+9*rnd(),gold);
     }
     bush(1,-70,24,gold);bush(-22,-54,18,gold);bush(28,-54,20,gold);
     for(let i=0;i<10;i++)bush(i%2?-36-rnd()*22:36+rnd()*22,19-rnd()*10,3+rnd()*6,i%3?leaf:gold);
   }
   if(id===9){
     // Kite Cay's launch gantry, winding path and canvas-roofed workshop.
     for(let i=0;i<12;i++)pine(-57+9*i,-9-rnd()*6,13+rnd()*23);
     trail(31,7,22,16,-3,17,-13,24,-8,32);
     cottage(44,4,1.12,'#cb4625');
     cottage(-52,10,.87,'#2977aa');
     dot('#1025446f',-8,6,31,6);
     for(const side of [-1,1]){
       const x=-15+side*17;
       line(ink,5,x,5,x-side*8,-43);
       line('#ffb450',2.5,x-1,4,x-1-side*8,-43);
       for(let i=0;i<3;i++){
         const y=3-i*14;
         line('#753b32',2,x-side*(i*2.3),y,-15-side*(13-i*2.4),y-14);
         line(cream,.75,x-side*(i*2.3),y-1,-15-side*(13-i*2.4),y-15);
       }
     }
     box(ink,-34,-43,38,5);box('#ff9834',-34,-43,38,2);
     box('#f8d698',-28,-58,26,15);box('#144e68',-26,-56,22,9);
     for(let i=0;i<3;i++)box(windows,-25+7*i,-55,5,6);
     poly('#ae351e',-36,-57,-17,-74,6,-57);
     poly('#ff783e',-36,-57,-17,-74,-23,-57,-16,-57,-17,-74,-7,-57);
     line(sun,1.5,-36,-57,-17,-74,6,-57);line(cream,2,-35,-57,5,-57);
     line(ink,1.3,-17,-72,-17,-87);
     poly('#ff6a25',-17,-87,-3,-83,-17,-79);
     line(ink,1,0,-40,22,-28,38,-25,56,-29);
     for(let i=0;i<6;i++){
       const x=i*8+4,y=i<3?-38+i*4.3:-27+(i%3);
       poly(i%2?sun:'#ff6c38',x,y,x+7,y+1,x+3,y+9);
     }
     for(let i=0;i<6;i++)bush(31+i*5,16,4+rnd()*6,i%3?leaf:gold);
     for(let i=0;i<5;i++)bush(-51+i*6,17,4+rnd()*5,i%2?gold:leaf);
   }
   // Low-contrast dry pigment. Painting source-atop keeps the shelf translucent.
   g.globalCompositeOperation='source-atop';
   g.drawImage(pigment(),-112,-108,224,176);
   if(night){
     box(grad(-62,-95,62,42,'#3740a63b','#18236265','#0b1645a1'),-112,-108,224,176);
     g.globalCompositeOperation='lighter';
     const light=(x,y,r)=>{
       const q=g.createRadialGradient(x,y,0,x,y,r);
       q.addColorStop(0,'#ffb127b3');q.addColorStop(.46,'#ff7a102e');q.addColorStop(1,'#fb501400');
       dot(q,x,y,r);dot('#fff3c3',x,y,1.2);
     };
     const lights=[[[-6,-70],[-39,4],[37,1]],[[-17,-18],[42,1]],[[37,14]],[[29,2],[-45,2]],[[-5,-58]],[[-3,-33],[-42,-18],[38,-19]],[[-5,-67],[-1,-23],[-10,12]],[[0,-12],[-31,-12],[35,-79]],[[0,-43],[-29,-47],[0,-2]],[[-15,-51],[-45,4],[50,-4],[16,-26]]];
     for(const [x,y] of lights[id])light(x,y,id===8||id===6?26:13);
   }
   return tile;
 }
 window.paintIsle=function(g,{id,t=0,night=false,still=false}){
   if(!Number.isInteger(id)||id<0||id>9)return;
   const key=Number(!!night)*10+id;
   if(!cache.has(key))cache.set(key,scenery(id,night));
   if(still)t=0;
   g.save();g.drawImage(cache.get(key),-112,-108,224,176);
   function mote(x,y,r,c){
     g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill();
   }
   if(id===0){
     g.translate(-6,-70);
     const a=1.37*t+.43;
     const x=cos(a)*87,y=sin(a)*23;
     const q=g.createLinearGradient(0,0,x,y);
     q.addColorStop(0,night?'#fffaacc9':'#fff3a89e');q.addColorStop(1,'#ffe68e00');
     g.beginPath();g.moveTo(0,0);g.lineTo(x-4*sin(a),y-10);g.lineTo(x+4*sin(a),y+10);
     g.fillStyle=q;g.fill();mote(0,0,3.6,'#fffecd');
   }else if(id===1){
     g.translate(-17,-49);g.rotate(.59+t*.77);
     for(let i=0;i<4;i++){
       g.rotate(tau/4);
       g.fillStyle='#4d3434';g.fillRect(-1,-48,2,49);
       g.fillStyle=night?'#98a5c5':'#ffeac6';g.fillRect(1,-46,8,33);
       g.fillStyle='#744a31';
       for(let j=0;j<6;j++)g.fillRect(1,-46+j*6.4,9,.8);
       g.fillRect(8,-46,1,33);
     }
     mote(0,0,5,ink);mote(0,0,3.5,cream);
   }else if(id===6){
     for(let i=0;i<11;i++){
       const a=(t*.77+i*.37)%1;
       const x=-5+sin(i*4)*a*21,y=-67-a*35;
       mote(x,y,1.2*(1-a)+.4,i%2?'#ffb42a':'#ff7330');
     }
   }else if(id===9){
     const x=52+11*sin(.98*t),y=-88+9*cos(1.36*t);
     g.strokeStyle='#ffedb8';g.lineWidth=1.25;g.beginPath();g.moveTo(-12,-43);g.quadraticCurveTo(28,-45,x,y);g.stroke();
     g.translate(x,y);g.rotate(.43+.14*sin(1.74*t));
     for(let i=0;i<4;i++){
       g.fillStyle=['#ffa533','#fffbd1','#3495ce','#ff6636'][i];
       g.beginPath();g.moveTo(0,0);g.lineTo(i<2?18:-18,0);g.lineTo(0,i===0||i===3?-16:27);g.closePath();g.fill();g.stroke();
     }
     g.strokeStyle=cream;g.beginPath();g.moveTo(0,27);
     for(let i=1;i<=9;i++){
       const a=sin(2*t-i*.7)*i,b=27+i*3.6;
       g.lineTo(a,b);
       if(i%3===1){g.fillStyle=i===4?sun:'#ff632b';g.fillRect(a-3,b,6,2.5)}
     }
     g.stroke();
   }else if(id===2||id===3||id===8||night){
     for(let i=0;i<13;i++){
       const a=(t*.16+i*.22)%1;
       const x=sin(i*12.23)*59+9*sin(a*7+i),y=-69+92*a;
       mote(x,y,.14+sin(Math.PI*a)*1.26,id===3?'#ffcfda':id===2?'#ffffffbd':'#fff4a5');
     }
   }else{
     g.strokeStyle='#fff8d4';g.lineWidth=1.2;
     for(let i=0;i<3;i++){
       const x=(id===7?-50:56)-12*i+15*sin(.45*t),y=-58-8*i+3*cos(.69*t+i);
       const b=1+2*cos(6*t+i);
       g.beginPath();g.moveTo(x-4,y-b);g.quadraticCurveTo(x-1,y-b-1,x,y);g.quadraticCurveTo(x+1,y-b-1,x+4,y-b);g.stroke();
     }
   }
   g.restore();
 };
})();
