/* Illustrations only. The measured results live in each case study. */
(() => {
  const TAU = Math.PI*2, {cos,sin}=Math;
  function line(c,pts,color,w=1,fill){
    c.beginPath();
    for (const p of pts) c.lineTo(p[0],p[1]);
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(color){c.lineWidth=w;c.strokeStyle=color;c.stroke()}
  }
  function dot(c,x,y,r,fill){
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill();
  }
  function gradient(g,colors){
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function bloom(c,x,y,r,...colors){
    dot(c,x,y,r,gradient(c.createRadialGradient(x,y,0,x,y,r),colors));
  }
  const box=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
  const edges=[[0,1,2,3,0,4,5,6,7,4],[1,5],[2,6],[3,7]];
  function cube(c,bias,phase){
    c.fillStyle='#080e1a';c.fillRect(0,0,720,480);
    bloom(c,292,200,404,'#203350','#101e35','#080e1a00');
    bloom(c,449,240,255,'#ff6c274d','#ff6c2700');
    for(let i=0;i<370;i++) {
      const n=sin(8.1*i+12)*23949, m=sin(.66*i+2)*35678;
      dot(c,(n-Math.floor(n))*720,(m-Math.floor(m))*480,i%3===0?.78:.45,'#afceec70');
    }
    c.save();c.translate(360,240);c.rotate(.15+phase*.17+bias*.16);
    for(let i=0;i<160;i++) {
      c.rotate(TAU/160);
      line(c,[[0,-211],[0,i%10===0?-201:-207]],i%10===0?'#b2cee3':'#afcdea7a',.9);
    }
    c.restore();
    const proj=(t,[x,y,z])=>{
      const size=69+t*17;
      const a=1.81*t+.31+.54*bias+.32*phase;
      const b=.2+.23*t+.19*phase;
      const k=x*cos(a)-z*sin(a), d=x*sin(a)+z*cos(a);
      const j=y*cos(b)+d*sin(b), h=d*cos(b)-y*sin(b);
      const spin=.14*t-.29;
      const m=size*1100/(1100-h*size);
      return [212+284*t+(k*cos(spin)-j*sin(spin))*m,272-69*t+(k*sin(spin)+j*cos(spin))*m,h];
    };
    c.globalCompositeOperation='lighter';
    for(let i=0;i<=32;i++) {
      const t=i/32, points=box.map(p=>proj(t,p));
      const color=i===0?'#9fc2dfbd':i===32?'#fd7640':'rgba(135,189,240,'+(.16-.09*t)+')';
      for (const e of edges) line(c,e.map(j=>points[j]),color,i%32===0?1.4:.63);
    }
    for(const p of box){
      const pts=Array.from({length:83},(_,i)=>proj(i/82,p));
      const g=gradient(c.createLinearGradient(142,292,510,211),['#b9dfff20','#b8dfffa8','#ff8c49']);
      line(c,pts,g,1.08);
      const j=8+Math.round(phase*73);
      dot(c,pts[j][0],pts[j][1],1.85,'#ffe4c2');
    }
    c.globalCompositeOperation='source-over';
    const p=box.map(v=>proj(1,v));
    const faces=[[0,1,2,3],[4,5,6,7],[0,1,5,4],[2,3,7,6],[0,3,7,4],[1,2,6,5]];
    const depth=f=>f.reduce((d,i)=>d+p[i][2],0);
    for(const f of faces.sort((a,b)=>depth(a)-depth(b))) {
      const pts=f.map(i=>p[i]), [a,,b]=pts, front=depth(f)>0;
      const colors=front ? ['#ffc677be','#ff703fac','#ff53144d','#ff8134dc'] : ['#ffca95cf','#da310994'];
      line(c,pts,front?'#ffe7c6':'#ff893a',front?1.8:1,gradient(c.createLinearGradient(a[0],a[1],b[0],b[1]),colors));
    }
    c.globalCompositeOperation='lighter';
    for(const [x,y,z] of p) {
      bloom(c,x,y,23,'#ff87487f','#ff774000');dot(c,x,y,z>0?2.5:1.6,'#ffbb76');
    }
    c.globalCompositeOperation='source-over';
  }
  function graph(c,bias,phase) {
    c.fillStyle=gradient(c.createLinearGradient(0,0,600,470),['#c7dbe8','#f2f8fa','#bacfdd']);
    c.fillRect(0,0,720,480);
    const nodes=[], layers=6;
    const angle=.44+bias*.12+phase*.08;
    const pt=(u,v,w)=>{
      const a=(u-2.5)*96, b=(v-2)*48, d=(w-1)*52;
      const x=a*cos(angle)-d*sin(angle),z=a*sin(angle)+d*cos(angle);
      const k=1320/(1320-z);
      return [338+x*k,238+(b-z*.385)*k,z,k];
    };
    const seq=[8,4,9,12,7,5];
    for(let u=0;u<layers;u++){
      const layer=Array.from({length:15},(_,i)=>pt(u,Math.floor(i/3),i%3));nodes.push(layer);
      if(u)for(const [i,a] of nodes[u-1].entries())for(const [j,b] of layer.entries()){
        if((i+j+u*5)%5!==0)continue;
        line(c,[a,b],'#163b5e4a',.7);
      }
    }
    const active=nodes.map((l,u)=>l[seq[u]]);
    line(c,active,'#fb561c',3);
    for(let u=0;u<5;u++) {
      const a=active[u],b=active[u+1];
      const t=(phase*3+u*.23)%1;
      const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
      bloom(c,x,y,14,'#ff6528','#ff723500');dot(c,x,y,3,'#fff6da');
    }
    for (const p of nodes.flat().sort((a,b)=>a[2]-b[2])){
      const [x,y,z,k]=p, hot=active.includes(p),r=(hot?15:9)*k;
      const colors=hot?['#fffbdc','#ffad4e','#ff6b2b','#f24114','#92250b','#ff985a']:['#fff','#8cb2ce','#28415e','#0e2039','#102438','#84a2bc'];
      if(hot)bloom(c,x,y,r*2.3,'#ff7235bf','#ff723500');
      dot(c,x,y,r,gradient(c.createRadialGradient(x-r*.33,y-r*.45,0,x,y,r),colors));
    }
  }
  function plate(id,draw) {
    const canvas=document.getElementById(id),c=canvas?.getContext('2d');
    if(!c)return;
    const still=matchMedia('(prefers-reduced-motion: reduce)');
    let target=0,bias=0,frame=0,visible=false,active=true,start=0;
    function paint(phase){
      c.setTransform(canvas.width/720,0,0,canvas.height/480,0,0);
      draw(c,bias,phase);
    }
    function tick(now){
      frame=0;
      if (document.hidden || !visible || !active || still.matches) return;
      const t=Math.min(1,Math.max(0,(now-start)/3900));
      bias+=(target-bias)*.1;
      paint(.5-.5*cos(t*Math.PI));
      if(t<1 || Math.abs(target-bias)>.002)frame=requestAnimationFrame(tick);
    }
    function play(restart=false) {
      if(restart)start=performance.now();
      if(!frame && !still.matches && visible && active)frame=requestAnimationFrame(tick);
    }
    function size(){
      const w=Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio));
      if(!w)return;
      canvas.width=w;canvas.height=Math.round(w/1.5);
      paint(1);
      canvas.dispatchEvent(new Event('plate-ready'));
    }
    canvas.addEventListener('plate-active',e=>{active=e.detail;play(true)});
    canvas.parentElement.addEventListener('pointermove',e=>{
      if(still.matches||e.pointerType==='touch')return;
      const r=canvas.getBoundingClientRect();target=(e.clientX-r.left)/r.width*2-1;play();
    });
    canvas.parentElement.addEventListener('pointerleave',()=>{target=0;play()});
    still.addEventListener('change',()=>{if(still.matches){target=0;bias=0;paint(1)}});
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;play(true)},{threshold:.16}).observe(canvas);
    new ResizeObserver(size).observe(canvas);
    size();
  }
  plate('trace',cube);
  plate('net',graph);
})();
