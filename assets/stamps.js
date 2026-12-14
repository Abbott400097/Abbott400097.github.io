/* Air Mail · Nine original small prints. The 112 × 136 master is drawn in
   local units so the same die can serve the album and the arrival animation. */
(()=>{
 'use strict';
 const tau=Math.PI*2;
 const skies=[
   ['#075783','#38b9cd','#ffda8d'],['#294696','#69bcd8','#f6ebba'],['#454598','#f18d8c','#ffeaaa'],
   ['#39457c','#9c8bbc','#ffbea1'],['#962e49','#f27846','#ffd67e'],['#17518a','#77cdec','#ffdf95'],
   ['#43244a','#bb3c42','#ffae47'],['#302f86','#8562b4','#ffbb94'],['#0a414c','#12877c','#d9d783']
 ];
 // One repeatable paper tooth, shared by all editions.
 let texture;
 function grain(){
   if(texture)return texture;
   texture=document.createElement('canvas');texture.width=196;texture.height=212;
   const g=texture.getContext('2d');
   let seed=894;
   const next=()=>((seed=seed*16807%2147483647)/2147483647);
   for(let k=0;k<2170;k++){
     g.fillStyle=k%2?'#fff6d822':'#0614311e';
     g.fillRect(next()*196,next()*212,.6+next()*1.4,.58+next()*1.1);
   }
   return texture;
 }
 window.paintStamp=function(c,{id=0,found=true,night=false}={}){
   c.save();
   const [a,b,d]=skies[id],paper=found?(night?'#ffe0a0':'#fff0d0'):'#294c57';
   const ink=found?(night?'#271e45':'#1c3442'):'#83a5a8';
   let seed=529+173*id;
   const random=()=>((seed=seed*16807%2147483647)/2147483647);
   const path=(fill,p)=>{c.fillStyle=fill;c.fill(typeof p==='string'?new Path2D(p):p)};
   const line=(color,w,p)=>{c.strokeStyle=color;c.lineWidth=w;c.stroke(typeof p==='string'?new Path2D(p):p)};
   const box=(fill,x,y,w,h)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
   function dot(f,x,y,r,h=r){
     c.beginPath();c.ellipse(x,y,r,h,0,0,tau);c.fillStyle=f;c.fill();
   }
   function star(f,x,y,r){
     const s=new Path2D();s.moveTo(x,y-r);
     for(let j=1;j<8;j++){
       const v=j*tau/8,m=r*(j%2?.245:j%4?.76:1);
       s.lineTo(x+Math.sin(v)*m,y-Math.cos(v)*m);
     }
     path(f,s);
   }
   function wash(...colors){
     const g=c.createLinearGradient(0,0,0,80);
     colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
   }
   // Punch the four edges without clearing anything outside the paper.
   const die=new Path2D();
   die.moveTo(0,0);
   for(let x=4;x<112;x+=8)die.arc(x,0,2.35,Math.PI,0,true);
   die.lineTo(112,0);
   for(let y=4;y<136;y+=8)die.arc(112,y,2.35,-tau/4,tau/4,true);
   die.lineTo(112,136);
   for(let x=108;x>0;x-=8)die.arc(x,136,2.35,0,Math.PI,true);
   die.lineTo(0,136);
   for(let y=132;y>0;y-=8)die.arc(0,y,2.35,tau/4,-tau/4,true);
   die.closePath();path(paper,die);
   c.save();c.translate(7,7);c.scale(.98,1.06);c.beginPath();c.rect(0,0,100,100);c.clip();

   const black=night?'#140f32':'#142843',white=night?'#ffdda1':'#fff2ce';
   const hot=night?'#f58e40':'#eb4527',wood=night?'#492040':'#722239';
   const sea=night?'#322b75':'#137a9d',foam=night?'#9073c4':'#6ce4db';
   const rock=night?'#4a3c72':'#3c5869',leaf=night?'#245671':'#126361';
   const pine=night?'#20214e':'#09394a',summer=night?'#608b83':'#95b842';
   const sun=night?'#fff0b2':'#ffe476',gold=night?'#f1974b':'#ffb428';
   const moonX=[74,26,72,67,74,77,76,33,53][id],moonY=[34,37,35,40,31,32,34,35,45][id];
   box(night?wash('#150e36','#403684','#cf6786'):wash(a,b,d),0,0,100,100);
   if(night){
     for(let j=0;j<44;j++)dot('#fce6b2',random()*100,random()*51,.18+random()*.44);
     for(const [x,y] of [[29,23],[62,9],[87,21],[47,15]])star(sun,x,y,2+random()*1.6);
     c.save();c.translate(moonX,moonY);
     path(sun,'M3 -13 A13 13 0 1 0 13 3 A11 11 0 0 1 3 -13');c.restore();
   }else{
     dot(id===3?'#ff7456':sun,moonX,moonY,id===8?27:id===0?16:14);
     for(let j=0;j<12;j++){
       const x=random()*120-20,y=23+random()*30;
       dot('#fff4d552',x,y,5+random()*18,.25+random()*1.4);
     }
   }
   function water(top,color=sea){
     box(color,0,top,100,100-top);
     for(let i=0;i<73;i++){
       const y=top+random()*(100-top),x=random()*112-6;
       dot(Math.abs(x-moonX)<10&&i%4===1?sun:i%3?foam:black,x,y,1+random()*6,.22+random()*.52);
     }
   }
   function birds(x,y){
     c.save();c.translate(x,y);line(night?sun:black,1.25,'M-10 -2 Q-6 -2 -5 1 Q-4 -3 0 -4 M0 5 Q3 5 4 7 Q5 4 8 4 M2 -6 Q5 -6 6 -4 Q7 -7 9 -7');c.restore();
   }
   function tree(x,y,s){
     c.save();c.translate(x,y);c.scale(s,s);
     path(pine,'M0 0 L-8 0 -4 -6 -7 -6 -3 -12 -5 -12 0 -23 5 -12 3 -12 7 -6 4 -6 8 0Z');
     path(black,'M0 0V-23L5 -12 3 -12 7 -6 4 -6 8 0Z');c.restore();
   }
   function leaves(x,y,r,f,lit){
     dot(f,x,y,r,r*.81);
     for(let i=0;i<54;i++){
       const v=random()*tau,k=Math.sqrt(random())*r;
       const px=x+Math.cos(v)*k,py=y+Math.sin(v)*k*.79;
       dot(py<y+r*(random()-.58)?lit:f,px,py,r*(.08+.23*random()),r*(.08+.16*random()));
     }
   }
   if(id===0){
     water(57);
     path(rock,'M-1 66L12 60 30 63 40 55 75 72 86 88 59 90 36 101H0Z');
     path(black,'M0 78L15 70 29 76 34 64 51 63 67 91 47 86 40 94 68 101H0Z');
     path(wood,'M33 68L39 28H55L62 68Z');path(white,'M33 68L39 28H49L50 68Z');
     path(hot,'M37 41L38 34H49V41ZM35 56L36 48H50V56Z');
     box(black,43,59,4,9);box(black,37,18,20,12);box(sun,40,20,14,8);box(hot,45,19,2,10);
     path(hot,'M32 18L47 10 61 18Z');box(black,46,7,1.5,6);
     box(black,33,28,28,4);path('#fff3b066','M49 23L101 11 101 30Z');
     path(white,'M83 46V62H71Z');path(hot,'M85 51V62H91Z');path(black,'M68 63H93L88 67H73Z');
     birds(15,43);dot(foam,76,93,21,1.4);dot(white,85,86,14,1);
   }
   if(id===1){
     path(leaf,'M0 63 Q32 40 68 57 L104 48V100H0Z');
     path(summer,'M0 50Q57 70 100 54V100H0Z');
     path(gold,'M0 68L60 61 100 62V100H0Z');
     path(hot,'M0 83L68 61 0 92Z M19 100L72 61 40 100Z M84 100L75 61 100 94V100Z');
     for(let i=0;i<130;i++)dot(i%3?sun:wood,random()*100,72+random()*28,random()*1.2,.74);
     path(white,'M42 64L48 36H66L72 64Z');path(wood,'M57 64V39H66L72 64Z');
     path(hot,'M40 38L48 27 57 23 66 27 74 38Z');
     box(black,51,55,6,9);box(black,49,43,3,5);
     c.save();c.translate(57,35);c.rotate(-.63);
     for(let j=0;j<4;j++){
       c.rotate(tau/4);box(black,-1,-34,2,34);box(black,0,-34,7,26);
       for(let k=0;k<4;k++)box(white,1,-33+6*k,5,5);
     }
     dot(sun,0,0,3);c.restore();birds(15,30);
   }
   if(id===2){
     path(rock,'M0 61L21 35 36 58 68 60 90 35 100 48V100H0Z');
     path(white,'M0 82L27 45 33 46 51 12 59 32 66 33 82 58 99 73V100H0Z');
     path(sea,'M0 82L26 55 27 62 43 39 48 36 51 12 53 40 59 32 66 33 82 58 99 73V100H0Z');
     path(black,'M37 82L45 56 52 42 51 12 57 42 65 58 61 45 75 64 91 72 99 80Z');
     path(foam,'M7 76L47 43 38 58 34 60 22 73Z M59 32L71 56 64 34Z');
     water(77);path(pine,'M0 61L33 80 0 84ZM100 49L62 80 100 82Z');
     for(let k=0;k<6;k++){tree(k*5,82,1.7-k*.26);tree(100-k*5,84,1.4-k*.2)}
     tree(8,103,1.6);tree(95,106,1.9);birds(23,26);
   }
   if(id===3){
     path(rock,'M0 66L0 42 22 53 42 43 51 54 82 46 100 52V73Z');water(61);
     path(black,'M18 90L25 80 34 82 39 91ZM62 89L68 78 80 84 87 90Z');
     for(const x of [27,68]){
       box(hot,x,35,7,50);box(wood,x+5,35,2,50);box(black,x-1,72,9,13);
     }
     box(hot,14,44,73,5);box(hot,20,33,62,5);box(wood,48,34,6,14);
     path(black,'M7 24Q49 34 95 24L89 33 Q51 39 13 33Z');
     path(hot,'M10 30Q50 38 92 30L88 36Q53 41 14 36Z');
     line(wood,4,'M-4 1Q19 26 40 3M95 80L102 44');
     for(const [x,y,r] of [[33,1,9],[20,10,11],[2,15,15],[91,53,8],[101,47,10],[9,91,16],[25,103,13]])
       leaves(x,y,r,night?'#ba5287':'#eb719a','#ffd6d3');
     for(let i=0;i<42;i++)dot('#ffd6dc',random()*100,random()*100,.4+random(),.63);
   }
   if(id===4){
     const sand=night?'#c17c71':'#ee8d3a';
     path(wood,'M0 67L18 31 44 65 76 29 110 66V100H0Z');
     path(sand,'M4 60L18 31 26 60ZM59 52L76 29 86 59Z');
     path(gold,'M-3 70L43 15 94 70Z');
     path(wood,'M43 15L94 70 53 72Z');path(sun,'M43 15L47 30 33 27Z');
     for(let k=0;k<8;k++)box(sand,30-k*4,32+k*5,10+3*k,1.2);
     path(sand,'M0 56Q44 74 107 51V100H0Z');
     path(gold,'M0 55 Q47 55 85 74 L101 74V100H0Z');
     path(wood,'M-7 55Q73 76 107 62V100H0Z');
     path(sand,'M0 92Q58 79 100 91V106H0Z');
     path(sun,'M-2 92Q50 73 101 91 Q39 81 0 98Z');
     for(const [x,y,s] of [[15,90,.8],[78,96,1],[93,99,.63]]){
       c.save();c.translate(x,y);c.scale(s,s);line(black,3,'M0 0Q-7 -20 2 -38');
       for(let i=-2;i<=2;i++){
         c.save();c.translate(1,-36);c.rotate(i*1.2);path(pine,'M0 0Q2 -12 15 -11Q10 -7 0 0Z');c.restore();
       }c.restore();
     }
     birds(75,19);
   }
   if(id===5){
     box(pine,0,54,100,46);box(summer,0,75,100,25);
     path(rock,'M35 80H65L94 101H6Z');path(white,'M35 80H65L79 100H40Z');
     for(const [x,y,r] of [[14,50,24],[85,54,22],[5,69,17],[99,66,18]])leaves(x,y,r,pine,leaf);
     path(white,'M20 39Q24 18 50 18Q76 18 80 39Z');
     path(sea,'M26 39Q32 17 50 18Q77 19 80 39Z');
     line(foam,1,'M32 39Q38 19 50 19Q63 20 70 39M50 19V38');
     box(white,47,15,6,4);box(white,49,10,2,8);box(white,17,37,66,6);
     box(rock,19,41,62,4);box(white,22,43,56,2);box(pine,24,45,51,30);
     for(const x of [24,35,60,71]){
       box(white,x,45,5,30);box(rock,x+4,45,2,30);
       box(white,x-2,45,9,3);box(white,x-2,72,9,3);
     }
     box(rock,47,66,7,8);box(white,45,65,11,2);
     for(let j=0;j<3;j++){
       box(rock,20-j*4,75+j*3,60+j*8,3);
       box(white,20-j*4,75+j*3,60+j*8,1.45);
     }
     for(const [x,y,r] of [[89,9,15],[-1,21,20],[18,6,11],[103,33,16],[12,88,15],[88,93,18]])
       leaves(x,y,r,leaf,summer);
     for(let i=0;i<57;i++)dot(i%3?white:hot,i%2?random()*22:78+random()*22,82+random()*21,.6+random());
   }
   if(id===6){
     const fire=night?'#ff5f71':'#fb3b12';
     for(let i=0;i<10;i++){
       const x=46+Math.sin(i)*6+i*2.7,y=31-i*3.6;
       dot(i%2?wood:rock,x,y,7+i,6+i*.5);
     }
     for(let k=0;k<56;k++){
       const x=10+random()*75,y=6+random()*35;
       dot(k%2?sun:gold,x,y,.25+random(),random()*1.9);
     }
     path(fire,'M25 52L40 38 29 23 46 34 45 12 51 29 62 23 56 37 80 51Z');
     path(sun,'M37 40L45 36 44 24 51 36 63 41Z');
     path(rock,'M-4 83Q21 58 37 37H59Q82 69 105 71V100H0Z');
     path(black,'M-3 77L30 55 40 40 42 48 60 43 70 55 59 52 84 62 100 82V100H0Z');
     path(fire,'M37 37L58 37 77 63 57 43 64 64 51 45 53 59 39 70 73 67 88 79 47 94 70 100 25 101 68 79 56 75 16 79 39 59 44 45 17 65Z');
     line(sun,2.2,'M28 54L42 40H54L65 53M47 42L46 60 26 75 63 70 77 78 33 99');
     path(black,'M-1 79L34 87 5 102H0Z M62 93L103 75V105H86Z');
   }
   if(id===7){
     path(rock,'M0 66L13 39 25 50 40 28 63 53 84 34 102 46V90H0Z');
     path(pine,'M0 58L21 67 69 43 100 51V100H0Z');
     for(let j=0;j<6;j++)tree(96-j*3,78,1.5-j*.16);
     box(white,27,53,48,26);box(rock,53,53,22,26);
     path(white,'M24 53A27 27 0 0 1 78 53Z');
     path(sea,'M31 53Q33 26 53 26Q79 29 78 53Z');
     line(foam,1,'M44 53Q44 23 54 27M64 53Q64 29 54 27');
     line(black,10,'M53 42L69 27');line(white,6,'M55 40L76 20');
     line(black,12,'M73 23L82 14');line(gold,2,'M75 14L84 23');
     box(black,22,51,58,6);box(gold,24,53,54,1);
     for(let x=31;x<72;x+=8)box(x<54?black:sun,x,61,4,8);
     path(black,'M-3 85Q60 68 103 79V104H0Z');
     for(let i=0;i<42;i++)dot(i%2?sun:hot,random()*100,85+random()*15,.9,.6);
     tree(7,98,2.3);tree(17,92,1.34);tree(90,106,1.5);
     star(white,35,19,6);star(white,17,32,3.6);
   }
   if(id===8){
     water(73);dot(pine,52,81,44,8.5);
     path(wood,'M21 83Q61 78 40 49L18 39 41 44 35 29 50 51 67 24 60 44 84 36Q42 58 61 74L82 84Z');
     line(gold,2.3,'M37 81Q55 78 49 57L54 45 M47 82Q60 77 54 68');
     for(const [x,y,r] of [[23,51,13],[75,46,16],[36,39,14],[55,39,14],[66,28,13],[42,23,12],[18,37,10],[87,29,8],[53,16,10]])
       leaves(x,y,r,night?'#bd4a31':hot,night?'#ffc74a':gold);
     for(let i=0;i<112;i++)dot(i%2?sun:'#ffcb47',random()*100,random()*79,.38+random()*1.25);
     for(const [x,y] of [[66,13],[19,70],[86,62],[30,30],[62,49]])star(white,x,y,4.4);
   }
   if(!found){
     // Flatten the varied inks to a low-key cyan print while retaining the clue.
     box('#193b48a8',0,0,100,100);
     box('#0d313e64',0,0,100,100);
   }else if(night)box('#4b08521e',0,0,100,100);
   c.restore();
   const serial=found?'0'+(id+1):'··';
   c.fillStyle=ink;c.textAlign='left';c.textBaseline='alphabetic';
   c.font='bold 9px monospace';c.fillText(night?'N I G H T':'A I R',10,126);
   c.font='bold italic 14px Georgia,serif';c.fillText(serial,86,126);
   star(ink,74,121,5);line(ink,.68,'M61 121H67M81 121H84');
   if(found)c.drawImage(grain(),7,7,98,106);
   c.restore();
 };
})();
