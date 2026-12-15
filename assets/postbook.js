/* A navigable survey of the waters already flown and a printable keepsake. */
(()=>{
 'use strict';
 const {sin,cos,PI}=Math;
 function ink(c,w,h,night){
   const g=c.createLinearGradient(0,0,w,h);
   g.addColorStop(0,night?'#181b3f':'#062e41');g.addColorStop(1,night?'#34244a':'#10586a');
   c.fillStyle=g;c.fillRect(0,0,w,h);
   c.save();c.strokeStyle='#a7e1e427';c.lineWidth=1;
   for(let x=25;x<w;x+=50){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}
   for(let y=25;y<h;y+=50){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
   for(let i=0;i<35;i++){
     const x=i*587%w,y=i*127%h;
     c.strokeStyle='#b6d5d950';c.beginPath();
     for(let j=0;j<5;j++){
       const k=x+j*11;
       c.moveTo(k,y);c.quadraticCurveTo(k+5,y+6,k+11,y);
     }
     c.stroke();
   }
   c.restore();
 }
 window.paintFlightAtlas=function(canvas,world,night,choice,name){
   const g=canvas.getContext('2d');
   g.save();ink(g,1350,950,night);
   g.fillStyle='#76dbd83b';g.beginPath();
   for(const n of world.explored){
     const x=n%27*50,y=Math.floor(n/27)*50;
     g.moveTo(x+73,y+22);g.arc(x+25,y+25,47,0,2*PI);
   }
   g.fill();
   g.strokeStyle='#f8d6917d';g.lineWidth=2;g.strokeRect(14,14,1322,922);
   g.save();g.translate(76,84);g.fillStyle='#fceab2';g.font='600 21px Geist';g.textAlign='center';g.fillText('N',0,-37);
   for(let i=0;i<8;i++){
     g.fillStyle=i%2?'#8ebac2':'#e6dfaf';g.beginPath();
     g.moveTo(0,i%2?-20:-34);g.lineTo(-6,0);g.lineTo(6,0);g.fill();g.rotate(PI/4);
   }
   g.restore();
   for(const p of world.isles){
     if(p.id===8&&!p.found&&world.isles.some(i=>i.id<8&&!i.found))continue;
     const selected=choice===p.id;
     g.save();g.translate(p.x*.5,p.y*.5);
     if(selected){
       g.fillStyle='#ffdd8233';g.strokeStyle='#ffdf8e';g.lineWidth=3;g.setLineDash([13,8]);
       g.beginPath();g.ellipse(0,0,111,70,-.23,0,2*PI);g.fill();g.stroke();g.setLineDash([]);
     }
     if(p.found){
       g.save();g.scale(.85,.85);window.paintIsle(g,{id:p.id,t:0,night,still:true});g.restore();
     }else{
       for(let i=2;i>=0;i--){
         g.beginPath();
         for(let j=0;j<=64;j++){
           const a=PI*j/32,drift=1+.15*sin(a*4+p.id)+.11*cos(a*3-p.id),r=drift*(51+i*12);
           g.lineTo(cos(a)*r*1.06,sin(a)*r*.57+sin(a)*9);
         }
         g.strokeStyle='#82c6d363';g.stroke();if(!i){g.fillStyle='#6eb2c28c';g.fill()}
       }
       g.font='italic 56px Instrument, serif';g.fillStyle=selected?'#ffcf79':'#f7edcc';g.textAlign='center';g.fillText('?',0,17);
     }
     if(selected||p.found){
       g.font='550 28px Geist,sans-serif';g.textAlign='center';g.textBaseline='middle';
       const title=name(p.id),tw=g.measureText(title).width;
       g.fillStyle='#072c3ae8';g.beginPath();g.roundRect(-tw/2-11,51,tw+22,44,9);g.fill();
       g.fillStyle=selected?'#ffd98a':'#fdf3d5';g.fillText(title,0,73);
     }
     g.restore();
   }
   if(window.voyage?.rank>=2)window.cloudRun?.chart(g,night,world.stage,1350,950,true);
   g.translate(world.x/2,world.y/2);g.rotate(world.yaw);
   g.shadowColor='#092130';g.shadowBlur=16;
   g.fillStyle='#ff9864';g.strokeStyle='#fff3d9';g.lineWidth=3;
   g.beginPath();g.moveTo(30,0);g.lineTo(-20,-16);g.lineTo(-10,0);g.lineTo(-20,16);g.closePath();g.fill();g.stroke();
   g.restore();
 };
 window.savePostcard=function(world,night,name){
   if(!world.isles.every(p=>p.found))return;
   const canvas=document.createElement('canvas');canvas.width=1800;canvas.height=1200;
   const g=canvas.getContext('2d');ink(g,1800,1200,night);
   g.lineWidth=2;g.strokeStyle='#ead99d';g.strokeRect(32,32,1736,1136);
   g.fillStyle='#ffeac5';g.font='italic 188px Instrument, serif';g.fillText('Air Mail',92,308);
   g.font='34px Plex, monospace';g.fillText(night?'NIGHT FLIGHT':'DAY FLIGHT',101,375);
   g.font='24px Plex, monospace';g.fillText('09 / 09    •    BINGXI LI',104,1054);
   g.save();g.translate(380,754);g.scale(2.47,2.47);
   window.paintIsle(g,{id:8,t:0,night,still:true});g.restore();
   for(const p of world.isles){
     const x=913+(p.id%3)*304,y=91+Math.floor(p.id/3)*350;
     g.save();g.translate(x,y);g.scale(2.01,2.01);g.translate(-56,0);
     window.paintStamp(g,{id:p.id,night,found:true});g.restore();
     g.textAlign='center';g.fillStyle='#ffefcc';g.font='28px Geist, sans-serif';g.fillText(name(p.id),x,y+311);
   }
   canvas.toBlob(blob=>{
     if(!blob)return;
     const a=document.createElement('a');a.href=URL.createObjectURL(blob);
     a.download='Air-Mail-'+(night?'Night':'Day')+'.png';a.click();
     setTimeout(()=>URL.revokeObjectURL(a.href),30000);
   });
 };
})();
