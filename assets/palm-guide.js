/* An illustrated pose, projected from the same joints that drive the rig.
   The example never requests a video stream. */
window.paintPalmGuide=function(canvas,p,curl,zh){
   'use strict';
   const c=canvas.getContext('2d',{alpha:false});
   c.setTransform(canvas.width/640,0,0,canvas.height/480,0,0);
   const w=640,h=480;
   const g=c.createRadialGradient(356,193,10,316,203,420);g.addColorStop(0,'#23384e');g.addColorStop(.64,'#16273b');g.addColorStop(1,'#0c1826');
   c.fillStyle=g;c.fillRect(0,0,w,h);
   c.strokeStyle='#8cbcdf1c';c.lineWidth=.65;
   c.beginPath();for(let x=0;x<w;x+=32){c.moveTo(x,0);c.lineTo(x,h)}for(let y=0;y<h;y+=32){c.moveTo(0,y);c.lineTo(w,y)}c.stroke();
   c.fillStyle='#c7e9ff3d';for(let x=0;x<w;x+=32)for(let y=0;y<h;y+=32)c.fillRect(x-.9,y-.9,1.8,1.8);
   c.lineWidth=1.4;c.strokeStyle='#aed6ec80';
   for(const x of [18,w-18])for(const y of [18,h-18]){
     c.beginPath();c.moveTo(x+Math.sign(w/2-x)*19,y);c.lineTo(x,y);c.lineTo(x,y+Math.sign(h/2-y)*19);c.stroke();
   }
   const xy=p.map(v=>[v.x*w,v.y*h,-v.z*w]);
   const [u,v]=xy[0],angle=Math.atan2(xy[9][0]-u,v-xy[9][1]);
   const glow=c.createRadialGradient(u,v-90,10,u,v-90,225);glow.addColorStop(0,'#67c6eb44');glow.addColorStop(1,'#25567800');c.fillStyle=glow;c.fillRect(0,0,w,h);
   c.save();c.translate(u,v);c.rotate(angle);
   function palm(){
    c.beginPath();c.moveTo(-55,-125);c.bezierCurveTo(-75,-119,-78,-82,-71,-50);c.quadraticCurveTo(-66,-34,-49,-8);c.quadraticCurveTo(-34,16,-36,51);c.lineTo(-54,345);
    c.lineTo(63,345);c.lineTo(38,49);c.bezierCurveTo(37,20,40,11,52,-15);c.bezierCurveTo(72,-49,81,-64,72,-90);c.quadraticCurveTo(72,-112,66,-140);
    c.quadraticCurveTo(50,-155,8,-156);c.quadraticCurveTo(-27,-154,-55,-125);c.closePath();
   }
   const skin=c.createLinearGradient(-79,-125,102,27);
   skin.addColorStop(0,'#a4c7da');skin.addColorStop(.34,'#537891');skin.addColorStop(.67,'#37566f');skin.addColorStop(1,'#739cb5');
   palm();c.fillStyle=skin;c.fill();c.lineWidth=1;c.strokeStyle='#d1efffb5';c.stroke();c.clip();
   const shadow=c.createLinearGradient(0,-70,0,160);shadow.addColorStop(0,'#0f263a00');shadow.addColorStop(1,'#14243ade');c.fillStyle=shadow;c.fillRect(-100,-90,210,320);
   c.strokeStyle='#cdecf93b';c.lineWidth=1;for(let k=0;k<9;k++){c.beginPath();c.moveTo(-88,-13+k*22);c.quadraticCurveTo(0,-1+k*22,89,-26+k*22);c.stroke()}
   c.restore();
   function bone(a,b,r,s,fingertip){
     const [x,y]=xy[a],[X,Y]=xy[b];const len=Math.hypot(x-X,y-Y);
     c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x));
     const grd=c.createLinearGradient(0,-r,0,r);grd.addColorStop(0,'#99bbcf');grd.addColorStop(.3,'#739ab4');grd.addColorStop(.8,'#4e7189');grd.addColorStop(1,'#a6cade');
     c.beginPath();c.moveTo(0,-r);c.lineTo(len,-s);c.arc(len,0,s,-Math.PI/2,Math.PI/2);c.lineTo(0,r);c.arc(0,0,r,Math.PI/2,Math.PI*1.5);c.closePath();c.fillStyle=grd;c.fill();
     c.strokeStyle='#d1f0ff99';c.lineWidth=1;
     c.beginPath();c.moveTo(0,-r);c.lineTo(len,-s);if(fingertip)c.arc(len,0,s,-Math.PI/2,Math.PI/2);else c.moveTo(len,s);c.lineTo(0,r);c.stroke();c.restore();
   }
   for(const first of [17,13,9,5,1]){
     let r=first===1?22:first===17?14:16;
     for(let k=0;k<3;k++){const s=r*(k===2?.85:.91);bone(first+k,first+k+1,r,s,k===2);r=s}
   }
   // Draw anchor captions in mirrored display coordinates.
   c.save();c.translate(w,0);c.scale(-1,1);
   c.font=zh?'500 20px sans-serif':'500 17px Plex,monospace';
   const annotation=(text,index,right,top)=>{
     const x=right?w-38:38,y=top?102:366;
     const j=w-xy[index][0],k=xy[index][1];
     const end=x+(right?-1:1)*Math.min(131,c.measureText(text).width+4);
     c.beginPath();c.moveTo(x,y);c.lineTo(end,y);c.lineTo(j,k);
     c.lineWidth=1.6;c.strokeStyle='#a4e8e5ad';c.stroke();
     c.textAlign=right?'right':'left';c.fillStyle='#e9faff';c.fillText(text,x,y-12);
   };
   c.globalAlpha=1-curl;
   annotation(zh?'指尖朝上':'Fingers up',12,true,true);
   annotation(zh?'手腕入镜':'Wrist in view',0,false,false);
   if(curl>.01){
     c.globalAlpha=curl;
     annotation(zh?'收拢手指':'Curl fingers',16,true,true);
   }
   c.restore();
};
