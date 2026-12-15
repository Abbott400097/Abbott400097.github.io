// The three small plates share the live drawings' joints and curves. Work
// at the size of the pixel grid, never read back the main canvas or a photo.
(()=>{
'use strict';
const W=160,H=100,order=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const ramp=s=>s.split(' ').map(p=>'#'+p);
const sets=[
  ['272542 47325b 744065 a34f62 d5635a ef8259 f3a761 ffc571','fff2bc ffdf8b ffc270 fa9560','251e38 49304c 7c3d56 bd575a','1c1e38 34324f 53537a 908499 dc9165 ffd187 fff3d0'],
  ['101f39 193555 1a4c65 20667a 258689 48aaa0 79c3ac 9dd6b3','84d8bf 6fbfa9 4ea799 2a837e','14213c 1d3751 255969 37877c','102039 184459 29727a 7cc5ae d1e3b6 fff5d5 ff8b5f'],
  ['282451 423671 69477f 91558a bc668d e78084 f8a184 ffd592','fff5ce ffd5a4 ffa599 f78489','23213e 422e60 68437a a75787','181e40 3c3766 646295 a36286 f49983 ffd392 fff2ce']
].map(p=>p.map(ramp));
const surface=read=>{
  const canvas=document.createElement('canvas');
  canvas.width=W;canvas.height=H;
  return canvas.getContext('2d',{willReadFrequently:read});
};
const skies=[];
function tint(g,sky){
  // Screen-printed sky. The five-row overlaps break up each colour band.
  for(let y=0;y<H;y++){
    const level=Math.min(7,(y+1)*.086),n=Math.floor(level),f=level-n;
    g.fillStyle=sky[n];g.fillRect(0,y,W,1);
    if(n<7&&f>.45){
      g.fillStyle=sky[n+1];
      for(let x=0;x<W;x++)if(order[(y%4)*4+x%4]/16<(f-.45)*1.8)g.fillRect(x,y,1,1);
    }
  }
}
function field(g,id,u,t,px,py){
  const [sky,sun,hills]=sets[id];
  const {sin,cos,round,abs,sqrt}=Math;
  const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(round(x),round(y),w,h)};
  const star=(x,y,r,color)=>{
    x=round(x);y=round(y);
    rect(x-r,y,2*r+1,1,color);rect(x,y-r,1,2*r+1,color);
    if(r>2)rect(x-1,y-1,3,3,color);
    if(r>1)rect(x,y,1,1,'#fffde2');
  };
  if(!skies[id]){
    const canvas=surface(false);
    tint(canvas,sky);
    skies[id]=canvas.canvas;
  }
  g.drawImage(skies[id],0,0);
  const cx=round([81,80,88][id]+4*px+6*(u-.5)),cy=round(48+2*py),r=[35,38,33][id];
  for(let k=0;k<49;k++){
    const x=(83*k+21*id)%W,y=(k*31+k*k*7)%59;
    const light=sin(t*2.4+k*1.618);
    if(light>-.72)rect(x,y,1,1,light>.53?sun[0]:sky[5]);
  }
  for(let y=-r;y<=r;y++){
    const w=round(sqrt(r*r-y*y)),n=(y+r)/(2*r);
    if(n>.64&&y%6===1)continue;
    if(n>.79&&y%3===0)continue;
    rect(cx-w,cy+y,2*w+1,1,sun[n<.45?0:n<.66?1:n<.83?2:3]);
  }
  if(!id){
    for(let k=0;k<240;k++){
      const a=k*.02618+.18*t+2*u;
      const x=cx+cos(a)*63,y=cy+sin(a)*23-21*cos(a);
      if(k%80===0)star(x,y,2,sun[1]);
      else if(k%2===0)rect(x,y,1,1,sun[1]);
    }
  }
  // Fine bands drift under the sun. More distant ridges move less.
  for(let k=0;k<12;k++){
    const x=((k*63+Math.floor(t*(1+k%3))+id*7)%218)-39,y=27+(k*23+id*7)%47;
    const w=12+(k*13)%34;
    rect(x,y,w,1,k%3?sky[5]:sun[1]);
    if(k%2)rect(x+5,y-1,Math.floor(.62*w),1,sky[6]);
  }
  for(let z=3;z>=0;z--){
    const dx=round((3-z)*(px*1.1+3*u)+id*33);
    const edge=x=>{
      const v=x+dx+z*26;
      return round(104-z*8-Math.pow(abs((x-80)/80),1.6)*17+
        5*sin(v*.115)+2*sin(v*.36)+sin(v*1.52)+2*cos(v*.086));
    };
    for(let x=0;x<W;x++){
      const y=edge(x);
      rect(x,y,1,H-y,hills[z]);
      if(z<3&&edge(x+1)>y)rect(x,y,1,1,hills[z+1]);
    }
  }
  for(let k=0;k<4;k++){
    const pos=[[17,48],[127,14],[139,27],[38,12]][k];
    const r=1+round(1.25*(1+sin(t*2.65+k*4.3)));
    star(pos[0]+px*2,pos[1]+py,r,sun[0]);
  }
  if(id===2)for(let j=0;j<3;j++){
    const x=round(6+j*14+u*15),y=round(58-j*4+sin(t*2+j)*2);
    rect(x,y,6,1,hills[0]);rect(x-1,y-1,3,1,hills[0]);rect(x+4,y-1,3,1,hills[0]);
  }
}
// Use a tiny indexed palette with a separate ramp for the copper signal.
// We paint the foreground from vector paths, so it also works from file://.
function sprite(g,source,id){
  const inks=sets[id][3],comp=source.getImageData(0,0,W,H),d=comp.data;
  for(let p=0;p<d.length;p+=4){
    const a=d[p+3];
    if(a<108){d[p+3]=0;continue}
    const r=d[p],b=d[p+2],v=(r*3+d[p+1]*5+b)/9;
    const level=v+(order[((p>>2)&3)+((Math.floor(p/(W*4))&3)<<2)]-7.5)*1.3;
    const index=id===1?(r>b+49&&r<228?6:level<51?0:level<80?1:level<137?2:level<176?3:level<212?4:5)
       :level<52?0:level<87?1:level<120?2:level<151?3:level<176?4:level<212?5:6;
    const rgb=inks[index];
    d[p]=rgb[0];d[p+1]=rgb[1];d[p+2]=rgb[2];d[p+3]=255;
  }
  source.putImageData(comp,0,0);g.drawImage(source.canvas,0,0);
}
for(const set of sets)set[3]=set[3].map(c=>c.slice(1).match(/../g).map(v=>parseInt(v,16)));
// The dithered edge stays registered to the pixel lattice. Each card has a
// different cutting direction, with no per-frame random noise.
window.createPixelPrint=(id,paint)=>{
  const back=surface(false),front=surface(true),out=surface(false);
  const tiles=[];
  for(let y=0;y<H;y+=4)for(let x=0;x<W;x+=4){
    const dx=x/W,dy=y/H,d=Math.hypot(dx-.5,(dy-.5)*.68);
    const jitter=((x*97+y*157+x*y*13)%317)/317;
    const edge=[dx*.75+dy*.25,Math.abs(dx-.5)*1.56+dy*.22,1-dx*.7-dy*.3][id];
    tiles.push({x,y,a:(d+.14*jitter)/.75,b:(.22*jitter+edge)/1.22});
  }
  return (g,u,t,px,py,grow=1,erase=0)=>{
    if(grow<=0||erase>=1)return;
    field(back,id,u,t,px,py);
    front.clearRect(0,0,W,H);front.save();front.scale(W/600,H/375);
    paint(front,u,t,px,py);front.restore();
    sprite(back,front,id);
    let frame=back.canvas;
    if(grow<1||erase>0){
      out.clearRect(0,0,W,H);out.drawImage(frame,0,0);
      out.fillStyle=sets[id][1][0];
      for(const {x,y,a,b} of tiles){
        if(grow<a||erase>b)out.clearRect(x,y,4,4);
        else if((grow<1&&grow-a<.043)||(erase>0&&b-erase<.04))out.fillRect(x,y,4,4);
      }
      frame=out.canvas;
    }
    g.save();g.imageSmoothingEnabled=false;g.drawImage(frame,0,0,600,375);g.restore();
  };
};
})();
