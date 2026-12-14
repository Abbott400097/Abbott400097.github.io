/* Explanatory artwork. Measurements are reported in the case studies. */
(() => {
  'use strict';
  const {cos,sin,PI}=Math, TAU=2*PI;
  const ramp=(g,colors)=>{colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
  const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
  function path(c,points,color,width=1,fill) {
    c.beginPath();
    for(const p of points)c.lineTo(p[0],p[1]);
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(color){c.lineWidth=width;c.strokeStyle=color;c.stroke()}
  }
  function dot(c,x,y,r,f){
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=f;c.fill();
  }
  function halo(c,x,y,r,color){
    dot(c,x,y,r,ramp(c.createRadialGradient(x,y,0,x,y,r),[color,color.slice(0,7)+'00']));
  }
  function back(c,dark){
    const ink=dark?'#91c8ff32':'#325b8118';
    c.fillStyle=ramp(c.createLinearGradient(0,0,557,517),dark?['#060e1b','#0a192d','#0a1221']:['#c1d9e8','#f4fafa','#c8dfe9']);
    c.fillRect(0,0,720,480);
    for(let i=0;i<31;i++)for(let j=0;j<21;j++){
      const x=i*24,y=j*24;
      if(!(i%5||j%5))path(c,[[x-4,y],[x+4,y],[x,y],[x,y-4],[x,y+4]],ink,.8);
      else{c.fillStyle=ink;c.fillRect(x,y,1.3,1.3)}
    }
  }

  // Sample the actual triangle surfaces of the articulated hand once. The
  // point cloud then moves with each tendon linkage without a second WebGL context.
  let scan;
  function scanner(){
    const T=window.THREE, rig=window.buildManipulator(T);
    let seed=0x1482;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const clouds=[];
    rig.model.traverse(part=>{
      if(!part.isMesh)return;
      const geo=part.geometry, a=geo.attributes.position.array;
      const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),N=new T.Vector3();
      const points=[];
      const tone=part.material.color;
      for(let k=0;k<a.length;k+=9){
        A.fromArray(a,k);B.fromArray(a,k+3).sub(A);C.fromArray(a,k+6).sub(A);
        if(A.y < -74)continue;
        N.crossVectors(B,C);
        const count=Math.floor(.18*N.length()+random());
        if(!count)continue;
        N.normalize();
        for(let j=0;j<count;j++){
          let s=random(),u=random();
          if(s+u>1){s=1-s;u=1-u}
          points.push(A.x+s*B.x+u*C.x,A.y+s*B.y+u*C.y,A.z+s*B.z+u*C.z,
            N.x,N.y,N.z,(.34+.66*random())*(tone.r>.22?1:.61));
        }
      }
      clouds.push([part,new Float32Array(points)]);
      geo.dispose();part.geometry=null;
    });
    const anchor=new T.Vector3();
    return (c,t,bias)=>{
      const flex=.39+.26*sin(t*1.05-.81);
      const model=rig.model;
      model.rotation.set(-.24,-.34+.21*bias+.11*sin(.57*t),.53+.05*cos(.65*t),'ZXY');
      rig.pose(t,flex,bias,.04,0,0);
      model.updateMatrixWorld(true);
      const project=(x,y,z)=>[457+2.36*x,408-2.36*y,z];
      const pixels=[[],[],[],[],[]];
      const sweep=445-(t*80)%478;
      for(const [object,arr] of clouds){
        const m=object.matrixWorld.elements;
        for(let j=0;j<arr.length;j+=7){
          const nx=arr[j+3],ny=arr[j+4],nz=arr[j+5];
          const light=m[2]*nx+m[6]*ny+m[10]*nz;
          if(light<-.21)continue;
          const x=arr[j],y=arr[j+1],z=arr[j+2];
          const px=457+2.36*(m[0]*x+m[4]*y+m[8]*z+m[12]);
          const py=408-2.36*(m[1]*x+m[5]*y+m[9]*z+m[13]);
          if(py>480)continue;
          const brightness=(.52+.62*(1-Math.abs(light)))*arr[j+6];
          pixels[Math.abs(py-sweep)<1.65?4:Math.min(3,Math.floor(brightness*4))].push(px,py);
        }
      }
      ['#5c97d052','#76b2df94','#9bd9ffcb','#efffff','#9eeaff'].forEach((color,i)=>{
        const values=pixels[i],d=1.08+i*.225;
        c.fillStyle=color;
        for(let j=0;j<values.length;j+=2)c.fillRect(values[j],values[j+1],d,d);
      });
      for(const finger of rig.fingers){
        const branch=[...finger.planes,finger.tip].map(o=>{
          anchor.setFromMatrixPosition(o.matrixWorld);
          return project(anchor.x,anchor.y,anchor.z);
        });
        path(c,branch,'#084876b0',4.5);path(c,branch,'#82daf3',1.35);
        for(const [x,y] of branch){
          halo(c,x,y,14,'#70d9ff9c');
          dot(c,x,y,4.4,'#092640');dot(c,x,y,3.1,'#c5f3ff');dot(c,x,y,1.8,'#137cb1');
        }
      }
      anchor.set(-4,105,76+12*(1-flex)).applyMatrix4(rig.wrist.matrixWorld);
      return project(anchor.x,anchor.y,anchor.z);
    };
  }

  function hand(c,bias,t){
    back(c,true);
    halo(c,349,252,298,'#21639490');
    if(!scan && window.THREE && window.buildManipulator)scan=scanner();
    const x0=347,y0=232;
    for(let i=0;i<160;i++){
      const theta=i*TAU/160+.053*t;
      const pt=r=>[x0+r*cos(theta),y0+r*sin(theta)];
      path(c,[pt(213),pt(i%10?209:202)],i%10?'#70adcd8f':'#bdeaff',.94);
    }
    for(let i=0;i<3;i++){
      const yy=92+i*16;
      for(let j=0;j<25;j++){
        c.fillStyle=j<10+9*sin(t*1.6+i)?'#82dcff':'#629bc668';
        c.fillRect(527+4*j,yy,2.1,8);
      }
    }
    const [X,Y]=scan?scan(c,t,bias):[305,218];
    halo(c,X,Y,135,'#ff772c96');
    const a=.72+t*.51+bias*.55,b=.39+.26*sin(.86*t);
    const point=(x,y,z)=>{
      const u=x*cos(a)+z*sin(a),v=z*cos(a)-x*sin(a);
      const w=y*cos(b)-v*sin(b),d=y*sin(b)+v*cos(b);
      const k=53/(1-.095*d);
      return [X+k*(.97*u-.244*w),Y+k*(.244*u+.97*w),d];
    };
    // Euler rings, drawn with the rear curves occluded by the crystal.
    const arc=(front)=>{
      for(let i=0;i<2;i++){
        const pts=[];
        for(let k=0;k<=70;k++){
          const angle=PI*(k/70+Number(front));
          const w=103*cos(angle),v=42*sin(angle),q=t*.19+1.86*i;
          pts.push([X+w*cos(q)-v*sin(q),Y+v*cos(q)+w*sin(q)]);
        }
        path(c,pts,front?'#ffeac2c2':'#ff9b57d0',.9);
        const [x,y]=pts[Math.floor(35+34*sin(t*1.7+i))];
        dot(c,x,y,2.65,'#ffdfb6');
      }
    };
    arc(false);
    const pts=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(p=>point(...p));
    const depth=face=>face.reduce((s,j)=>s+pts[j][2],0);
    const faces=[[0,1,2,3],[4,5,6,7],[0,1,5,4],[2,3,7,6],[0,3,7,4],[1,2,6,5]];
    for(const face of faces.sort((a,b)=>depth(a)-depth(b))){
      const p=face.map(j=>pts[j]),[u,v,w,z]=p;
      const fill=ramp(c.createLinearGradient(...u.slice(0,2),...w.slice(0,2)),
        depth(face)>0?['#ffe1aeed','#ff903ce8','#f650199e','#ffad54f2']:['#b63917dd','#ff69317f']);
      path(c,p,'#fff1c9',1.5,fill);
      for(const f of [.052,.5,.948]){
        path(c,[mix(u,v,f),mix(z,w,f)],'#ffe3b3ad',.83);
        path(c,[mix(u,z,f),mix(v,w,f)],'#ffe3b3ad',.83);
      }
    }
    for(const [x,y] of pts){halo(c,x,y,18,'#ff953d99');dot(c,x,y,2.3,'#fff8d8')}
    arc(true);
    const y=341;
    for(let i=0;i<3;i++){
      const pathPts=[];
      for(let j=0;j<125;j++)pathPts.push([49+j,y+17*i+(6+4*sin(.04*j))*sin(j*.11+t*2+i)*cos(.037*j)]);
      path(c,pathPts,['#8dd5ff','#ff965d','#8dd5ff'][i],1);
    }
  }

  function graph(c,bias,t){
    back(c,false);
    const phi=.54+.09*sin(t*.5)+.17*bias;
    const project=(u,v,z)=>{
      const w=(u-2.5)*102,h=(v-3)*30,d=(z-2)*35;
      const x=w*cos(phi)-d*sin(phi), a=w*sin(phi)+d*cos(phi), k=1570/(1570-a);
      return [341+x*k,248+(h-.285*a)*k,a,k];
    };
    const layers=Array.from({length:6},(_,i)=>Array.from({length:35},(_,j)=>project(i,Math.floor(j/5),j%5)));
    const hot=[22,9,14,23,18,13];
    const position=(t*1.38)%10, sweep=5-Math.abs(5-position);
    const pulse=position<5?'#f54d14':'#038eaa';
    const gradient=(p,q,col)=>ramp(c.createLinearGradient(p[0],p[1],q[0],q[1]),col);
    for(let i=0;i<6;i++){
      const plane=(dx)=>[[-.46,-.45],[-.46,4.45],[6.46,4.45],[6.46,-.45]].map(([v,z])=>project(i+dx,v,z));
      const face=plane(.05),side=plane(-.05);
      const st='#33638998';
      path(c,[side[0],side[1],face[1],face[0]],st,.7,'#ffffffcc');
      path(c,[side[1],side[2],face[2],face[1]],st,.7,'#5b89a990');
      path(c,face,st,.83,gradient(face[0],face[2],['#ffffff99','#cee4f063','#f4fdff72','#93bbd788']));
      for(let v=0;v<7;v++)path(c,[project(i,v,-.4),project(i,v,4.4)],'#315c722f',.75);
      for(let z=0;z<5;z++)path(c,[project(i,-.4,z),project(i,6.4,z)],'#315c722f',.75);
      if(i)for(let j=0;j<35;j++){
        const p=layers[i-1][j];
        for(const k of [j,(j*13+i*3)%35]){
          const q=layers[i][k],hotline=j===hot[i-1]||k===hot[i];
          path(c,[p,q],hotline?'#ea581977':'#0e365c40',hotline?1.1:.55);
          if(sweep>i-1 && sweep<=i && j%4===1){
            const [x,y]=mix(p,q,sweep+1-i);
            dot(c,x,y,1.8,pulse);
          }
        }
      }
      for(const [j,[x,y,z,k]] of layers[i].entries()){
        const d=(3.7+1.97*(.5+.5*sin(t*1.62+j*7.71+i*.85)))*k;
        const fill=ramp(c.createRadialGradient(x-.34*d,y-.38*d,0,x,y,d),['#faffff','#93bad2','#1d4267','#081b32','#4d7498']);
        dot(c,x,y,d,fill);
      }
    }
    const chain=layers.map((l,i)=>l[hot[i]]);
    path(c,chain,'#fff7dcde',6);path(c,chain,'#fa571d',3);
    for(const [i,[x,y,z,k]] of chain.entries()){
      const d=(10+3*Math.exp(-6*(i-sweep)**2))*k;
      halo(c,x,y,2.6*d,'#ff7220b5');
      dot(c,x,y,d,ramp(c.createRadialGradient(x-.38*d,y-.46*d,0,x,y,d),['#fff8c5','#ffc156','#ff7029','#be3909','#f87a31']));
    }
    const i=Math.min(4,Math.floor(sweep)),[x,y]=mix(chain[i],chain[i+1],sweep-i);
    halo(c,x,y,25,pulse+'fd');dot(c,x,y,4,'#fffcec');
    // Small lower-triangular attention matrix, with a moving row and weight cells.
    for(let a=0;a<10;a++)for(let b=0;b<=a;b++){
      c.fillStyle=a===Math.floor(sweep*1.97)?pulse:'rgba(18,51,76,'+(.43+.31*sin(a*2.93-b*.97+t))+')';
      c.fillRect(571+b*9,335+a*9,6.8,6.8);
    }
  }

  function plate(id,draw){
    const canvas=document.getElementById(id),c=canvas?.getContext('2d');
    if(!c)return;
    const still=matchMedia('(prefers-reduced-motion: reduce)');
    let active=false,visible=false,proof=false,frame=0,last=0,time=.41,bias=0,target=0;
    function paint(){
      c.setTransform(canvas.width/720,0,0,canvas.height/480,0,0);
      draw(c,bias,time);
    }
    function tick(now){
      frame=0;
      if(document.hidden||(!visible&&!proof)||(!active&&!proof)||still.matches)return;
      if(now-last>35){
        time+=Math.min(.065,(now-last)/1000);last=now;
        bias+=(target-bias)*.19;paint();
      }
      frame=requestAnimationFrame(tick);
    }
    const play=()=>{if(!frame&&!still.matches&&(proof||visible&&active)&&!document.hidden)frame=requestAnimationFrame(tick)};
    function size(){
      const w=Math.round(canvas.clientWidth*Math.min(2,Math.max(1.5,devicePixelRatio)));
      if(!w)return;
      canvas.width=w;canvas.height=Math.round(w/1.5);
      paint();canvas.dispatchEvent(new Event('plate-ready'));
    }
    canvas.addEventListener('plate-active',e=>{active=e.detail;play()});
  canvas.addEventListener('plate-preview',e=>{proof=e.detail;play()});
    canvas.parentElement.addEventListener('pointermove',e=>{
      if(still.matches||e.pointerType==='touch')return;
      const r=canvas.getBoundingClientRect();target=(e.clientX-r.left)/r.width*2-1;play();
    });
    canvas.parentElement.addEventListener('pointerleave',()=>{target=0});
    still.addEventListener('change',()=>{bias=target=0;paint();play()});
    document.addEventListener('visibilitychange',play);
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;play()},{threshold:.1}).observe(canvas);
    new ResizeObserver(size).observe(canvas);
    window.addEventListener('DOMContentLoaded',size);
  }
  plate('trace',hand);
  plate('net',graph);
})();
