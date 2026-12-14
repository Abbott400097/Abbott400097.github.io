'use strict';
/* The frame and its mask use exactly the same camera exposure. No frame queue. */
window.palmProjection=function(back,front){
 const a=back.getContext('2d'),b=front.getContext('2d');
 const W=back.width,H=back.height,X=.49*W,Y=.535*H;
 const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi));
 let factor=0;
 const clear=()=>{a.clearRect(0,0,W,H);b.clearRect(0,0,W,H);factor=0};
 function update(pts,shot,curl){
   const w=shot.width,h=shot.height;
   const p=pts.map(v=>[v.x*w,v.y*h]);
   const dist=(i,j)=>Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1]);
   const mid=k=>p[0][k]*.37+(p[5][k]+p[9][k]+p[13][k]+p[17][k])*.1575;
   const cx=mid(0),cy=mid(1);
   const span=Math.max(dist(0,9),dist(5,17)*1.04,dist(0,5)*.87);
   const zoom=clamp(161/Math.max(span,2),.35,3.8);
   factor=factor?factor+.33*(zoom-factor):zoom;
   const m=factor;
   const points=p.map(([u,v])=>[X+(cx-u)*m,Y+(v-cy)*m]);
   const size=clamp(span*m/161,.6,1.22);
   const vx=points[0][0]-X,vy=points[0][1]-Y;
   const far=[X+2*vx,Y+2*vy];
   const draw=(c,i,j,r)=>{
     c.beginPath();c.moveTo(...points[i]);c.lineTo(...(j===-1?far:points[j]));c.lineWidth=r*size;c.stroke();
   };
   function texture(c){
     c.globalCompositeOperation='source-in';
     c.save();c.translate(X,Y);c.scale(-m,m);c.drawImage(shot,-cx,-cy);c.restore();
     c.globalCompositeOperation='source-over';
   }
   const accent=getComputedStyle(document.documentElement).getPropertyValue('--shift').trim()||'#ff985b';
   a.clearRect(0,0,W,H);a.lineCap=a.lineJoin='round';a.fillStyle=a.strokeStyle='#fff';
   // Overlapping metacarpals form the palm. Each phalanx is a separate tapered stroke.
   a.beginPath();[0,1,5,9,13,17].forEach((k,i)=>i?a.lineTo(...points[k]):a.moveTo(...points[k]));a.closePath();a.fill();a.lineWidth=36*size;a.stroke();
   draw(a,0,-1,106);draw(a,0,17,59);draw(a,0,5,64);draw(a,0,9,105);draw(a,0,1,72);
   for(const i of [1,5,9,13,17]){
     const d=i===1?1.18:i===17?.79:1;
     draw(a,i,i+1,42*d);draw(a,i+1,i+2,36*d);draw(a,i+2,i+3,32*d);
   }
   texture(a);
   a.globalCompositeOperation='destination-in';
   // Fade into the stellar field before the forearm reaches any camera edge.
   const fades=[a.createLinearGradient(X+vx*.68,Y+vy*.68,far[0],far[1])];
   const edges=[X-(w-cx)*m,Y-cy*m,X+cx*m,Y+(h-cy)*m];
   for(let i=0;i<4;i++){
     const v=edges[i],d=i<2?1:-1;
     fades.push(i%2?a.createLinearGradient(0,v+55*d,0,v):a.createLinearGradient(v+55*d,0,v,0));
   }
   for(const fade of fades){fade.addColorStop(0,'white');fade.addColorStop(1,'#fff0');a.fillStyle=fade;a.fillRect(0,0,W,H)}
   a.globalCompositeOperation='source-atop';
   const beam=a.createRadialGradient(X,Y-68,6,X,Y-68,283);
   beam.addColorStop(0,'#ffc39555');beam.addColorStop(.57,'#171e321c');beam.addColorStop(1,'#121929a8');
   a.fillStyle=beam;a.fillRect(0,0,W,H);
   a.globalCompositeOperation='source-over';
   // Occlude part of the lower face only. The centre stays legible in a tight fist.
   b.clearRect(0,0,W,H);b.lineCap=b.lineJoin='round';b.strokeStyle='#fff';
   if(curl>.32){
     for(const i of [6,10,14,18]){draw(b,i,i+1,32);draw(b,i+1,i+2,29)}
     draw(b,2,3,41);draw(b,3,4,34);
     texture(b);
     b.globalCompositeOperation='destination-in';
     const grad=b.createLinearGradient(0,Y+13,0,Y+62);
     grad.addColorStop(0,'#fff0');grad.addColorStop(1,'#fff');
     b.fillStyle=grad;b.fillRect(0,0,W,H);
     b.globalCompositeOperation='source-over';b.canvas.style.opacity=String(clamp((curl-.32)*2.6,0,.9));
   }
   // A segmented collar gives the wrist a defined edge without a rectangular crop.
   a.save();a.translate(points[0][0],points[0][1]);a.rotate(Math.atan2(vy,vx)-Math.PI/2);
   a.strokeStyle=accent;
   for(let k=0;k<3;k++){
     a.globalAlpha=.8-k*.21;a.lineWidth=k?1:1.8;
     a.setLineDash(k===1?[2.5,5]:[]);a.beginPath();a.ellipse(0,11+k*13,77-k*4,16,0,-.21,Math.PI+.21);a.stroke();
   }
   a.restore();
   // Sparse tracking markers at actual finger positions, with a fine radiating tick.
   a.save();a.lineWidth=1.45;a.lineCap='round';
   for(const k of [4,8,12,16,20]){
     const [x,y]=points[k],theta=Math.atan2(y-Y,x-X);
     a.save();a.translate(x,y);a.rotate(theta);a.strokeStyle=accent;
     a.beginPath();a.arc(0,0,12,-.84,.84);a.moveTo(21,0);a.lineTo(34,0);a.stroke();
     a.beginPath();a.arc(0,0,3.2,0,Math.PI*2);a.fillStyle='#fff6dc';a.fill();a.restore();
   }
   a.restore();
 }
 // The camera game remains playable when the main WebGL context is unavailable.
 function flat(s){
   let k=s.grip*s.grip*(3-2*s.grip),cx=.49,cy=.33+.205*k;
   const t=s.spill;
   if(t>0&&t<.56){cx+=.59*(t/.56)**1.45;cy=.501+.49*(t/.56)**3}
   else if(t>=.56){const u=(t-.56)/.44;cy=-.12+.45*u*u*(3-2*u)}
   b.clearRect(0,0,W,H);front.style.opacity=1;b.save();b.translate(cx*W,cy*H);
   b.rotate(.11+Math.sin(s.spin)*.22+(t>0&&t<.56?t*7:0));b.scale(1-k*.2,1-k*.2);
   b.strokeStyle='#fff7d7';b.lineWidth=2;
   const hue=s.grade===1?166:s.grade===-1?355:s.grade===2?46:25;
   b.shadowColor='hsl('+hue+' 96% 64%)';b.shadowBlur=22;
   [[[-73,-57],[14,-78],[72,-36],[-9,-11]],[[-73,-57],[-9,-11],[-9,80],[-73,31]],[[-9,-11],[72,-36],[72,52],[-9,80]]].forEach((points,i)=>{
     b.beginPath();points.forEach(([x,y],n)=>n?b.lineTo(x,y):b.moveTo(x,y));b.closePath();
     b.fillStyle='hsl('+hue+' 87% '+[65,39,53][i]+'% / .92)';b.fill();b.stroke();
   });b.restore();
   return {cx,cy,joints:Array(20).fill(s.grip)};
 }
 return {clear,update,flat};
};
