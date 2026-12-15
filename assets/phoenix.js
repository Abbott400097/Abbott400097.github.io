// An ink painting, drawn on by the flight of the folded glider. Coordinates
// below refer to the 1254 px painting. The breast is the registration point.
(()=>{
'use strict';
const {sin,cos,PI,min,max,abs}=Math,TAU=2*PI;
const sat=x=>max(0,min(1,x));
const smooth=(a,b,x)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u)};
const painting=new Image();
let gilt,dry,layer;
function load(){
  if(painting.src)return;
  painting.decoding='async';
  painting.src='assets/fenghuang.webp?v=orbit-24';
  painting.decode?.().catch(()=>{});
  if(!dry)makeWash();
}
function leaf(){
  if(gilt)return gilt;
  const c=document.createElement('canvas');
  c.width=c.height=1254;
  const k=c.getContext('2d');
  if('filter' in k){
    k.filter='sepia(.96) saturate(2.45) hue-rotate(-9deg) brightness(.995)';
    k.drawImage(painting,0,0);
  }else{
    k.drawImage(painting,0,0);
    k.globalCompositeOperation='source-atop';k.fillStyle='#ffbd38a1';k.fillRect(0,0,1254,1254);
  }
  gilt=c;
  return gilt;
}
const foot=document.getElementById('contact');
if(foot&&window.IntersectionObserver){
  const near=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)){load();near.disconnect()}
  },{rootMargin:'1800px 0px'});
  near.observe(foot);
}else load();
document.addEventListener('ascent-takeoff',load);
const xy=(x,y)=>[x-644,y-420];
// A bristle's travelled distance follows a cubic. Each set finishes along
// a different feather, so the illuminated tips arrive in succession.
const paths=[
  [[622,429],[820,322],[547,220],[737,145]],
  [[688,176],[403,210],[481,8],[348,120]],
  [[652,404],[396,464],[83,230],[118,10]],
  [[635,428],[431,550],[58,328],[40,158]],
  [[647,450],[817,518],[1197,327],[1224,164]],
  [[720,468],[982,456],[1155,554],[1234,415]],
  [[612,491],[247,423],[306,790],[-4,642]],
  [[618,457],[412,660],[-85,842],[165,1136]],
  [[392,644],[44,1233],[742,1258],[870,1011]],
  [[610,427],[387,220],[40,199],[279,-46]],
  [[650,446],[913,573],[841,745],[1325,555]]
].map(path=>path.map(v=>xy(...v)));
const ranges=[[.299,.59],[.45,.81],[.34,.75],[.39,.84],[.356,.825],[.42,.91],[.39,.96],[.44,1.13],[.76,1.46],[.62,1.15],[.71,1.29]];
function trace(g,t,rank){
  const radiant=rank===3;
  const cubic=(a,b,c,d,u)=>a*(1-u)**3+3*b*u*(1-u)**2+3*c*u*u*(1-u)+d*u**3;
  g.save();g.lineCap='round';g.globalCompositeOperation='lighter';
  for(let n=0;n<paths.length;n++){
    const [start,finish]=ranges[n],p=(t-start)/(finish-start);
    if(p<=0||p>=1.59)continue;
    const [a,b,c,d]=paths[n],tip=smooth(0,1,p),end=smooth(.43,1.59,p);
    const wave=sin(sat(p/1.59)*PI),alpha=g.globalAlpha;
    const s=n%2?1:-1;
    for(let h=0;h<3;h++){
      const point=v=>{
        const dx=s*v*v*(h*19+36*sin(p*2+n));
        return [cubic(a[0],b[0],c[0],d[0],v)+dx,
          cubic(a[1],b[1],c[1],d[1],v)+v*(h*13+16*cos(v*8+n+t*4))];
      };
      g.beginPath();
      for(let k=0;k<=22;k++){
        const u=end+(tip-end)*k/22,[x,y]=point(u);
        if(!k)g.moveTo(x,y);else g.lineTo(x,y);
      }
      g.strokeStyle=radiant?'#ffd580':h===2?'#e86d24':'#ffb44c';
      g.lineWidth=[1.8,1,.75][h];g.globalAlpha=alpha*wave*[.88,.48,.35][h];
      g.stroke();g.globalAlpha=alpha;
      if(!h){
        const [x,y]=point(tip),r=wave*(radiant?9:6);
        g.save();g.translate(x,y);g.rotate(n+p);
        g.beginPath();g.moveTo(0,-r*2);
        for(let j=0;j<4;j++){g.quadraticCurveTo(0,0,r*2,0);g.rotate(PI/2)}
        g.fillStyle='#ffe2a2';g.fill();g.restore();
      }
    }
  }
  g.restore();
}
// The translucent boundary is a reusable ink wash. Angular noise and
// short fibres vary the rate of absorption, with a longer stroke above
// the breast than below it. No resampling or bending of individual feathers.
function makeWash(){
  dry=document.createElement('canvas');
  const n=384;
  dry.width=dry.height=n;
  const c=dry.getContext('2d'),im=c.createImageData(n,n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const dx=x/n-.5,dy=y/n-.5,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
    const grain=sin(18*a+35*r)+.42*sin(53*a-9*r)+.32*cos(103*a);
    const w=.338+.018*grain+.012*sin(x*.71+y*.227)+.019*sin(7*a)-dy*.166;
    im.data[4*(y*n+x)+3]=255*(1-smooth(w-.115,w+.04,r));
  }
  c.putImageData(im,0,0);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1000;
  layer=canvas.getContext('2d');
}
function paint(g,t,art){
  if(t>1.085){g.drawImage(art,-644,-420,1254,1254);return}
  if(!dry)makeWash();
  const span=480+5340*smooth(.295,1.18,t);
  layer.setTransform(1000/1254,0,0,1000/1254,0,0);
  layer.globalCompositeOperation='source-over';
  layer.clearRect(0,0,1254,1254);
  layer.drawImage(dry,644-span*.5,420-span*.5,span,span);
  layer.globalCompositeOperation='source-in';
  layer.drawImage(art,0,0);
  g.drawImage(layer.canvas,-644,-420,1254,1254);
}
// A broken arc, gold dust and wisps of ink live on a slower, deeper plane.
function wash(g,t,gold){
  const ink=smooth(.29,.71,t)*(1-smooth(1.04,1.56,t));
  if(ink<=0)return;
  g.save();g.globalAlpha*=ink;
  g.translate(-35,64);g.rotate(-.36*t);
  const alpha=g.globalAlpha;
  for(let i=0;i<19;i++){
    const s=i%2===0?1:-1,r=483+3.7*i+sin(i*3)*6;
    const start=-1.21+.8*sin(i*74.3);
    const length=(3.85+.88*sin(i*2.34))*smooth(.32,.93+i*.008,t);
    g.beginPath();g.arc(0,0,r,start,start+s*length,s===-1);
    g.globalAlpha=alpha*(i===0?.57:i%4?.096:.195);
    g.strokeStyle=gold?'#ffda7b':i%3?'#ffc276':'#f1783a';
    g.lineWidth=i%6?1.4:4.6;g.stroke();
  }
  g.globalAlpha=alpha;
  for(let i=0;i<213;i++){
    const a=TAU*((i*.618)%1),r=507+63*sin(i*3.12)+59*sin(i*5)*sin(3*a+t);
    const len=.6+2.2*(1+sin(3*i+4*t));
    g.fillStyle=i%3?'#ffc174a0':'#fff1cbd9';
    g.fillRect(cos(a)*r,sin(a)*r,len,len*.64);
  }
  g.restore();
}
window.drawAscentPhoenix=function(g,t,rank,bank){
  const ready=painting.complete&&painting.naturalWidth>0;
  const fade=smooth(.31,.485,t);
  g.save();
  g.scale(.758,.758);
  wash(g,t,rank===3);
  if(ready){
    g.save();
    g.globalAlpha*=fade;
    paint(g,t,rank===3?leaf():painting);
    g.restore();
  }
  trace(g,t,rank);
  // Light motes from the trailing tips continue on ballistic paths after
  // the brush has cleared the painting.
  const q=smooth(.54,.92,t);
  g.globalCompositeOperation='lighter';
  const alpha=g.globalAlpha;
  for(let j=0;j<84;j++){
    const u=(j*.35891+1.1*t)%1,s=j%2?1:-1;
    const drift=sin(j*18.27),x=s*(375+220*drift+98*u)+bank*u*130;
    const y=42+drift*101+(j%7)*21+490*u*u;
    const d=2+2*sin(j*8.1);
    g.globalAlpha=alpha*q*(1-u)*.81;
    g.fillStyle=j%4||rank===3?'#ffb951':'#b4e4ff';
    g.fillRect(x,y,d,d*(1+3*u));
  }
  g.restore();
  return ready;
};
})();
