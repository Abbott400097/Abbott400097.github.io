/* The route print and its offline player share this renderer. */
(() => {
'use strict';
function airMail(host, data, onTone) {
  const zh = data.zh, tr = (en, cn) => zh ? cn : en;
  const get = id => host.querySelector('[data-flight="'+id+'"]');
  const canvas = get('print'), replay = get('replay'), strip = get('strip'), legend = get('legend');
  const W=1200,H=750, PI=Math.PI, TAU=PI*2, stops=data.order.length;
  const cream='#fff2cc', orange='#ff7636', navy='#0d2540', blue='#1877af', gold='#ffce64';
  const limit=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>limit(x)**2*(3-2*limit(x));
  const number=n=>String(n).padStart(2,'0');
  const seed=data.order.reduce((s,v)=>Math.imul(s^v,16777619),2166136261)>>>0;
  function random(initial){
    let s=initial;
    return ()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296);
  }
  // The skyline fixes the path's shape. Sample that path in visit order
  // so adding projects never introduces sharp reversals near the edges.
  const rng=random(seed),span=928,segments=Math.round(span/100);
  const bends=Array.from({length:segments+1},(_,i)=>{
    const k=i/segments;
    return [104+span*k,Math.max(k>.8?278:224,309-10*k+52*Math.cos(k*PI*3.25+.32))+rng()*43];
  });
  const points=[[-78,488],...bends,[1181,227],[1320,147]];
  const end=bends.length+.44;
  const atStop=i=>1+segments*(stops===1 ? .5 : i/(stops-1));
  const flight=6.36+Math.min(7,Math.max(0,stops-bends.length)*.22),total=flight+.49;
  // The short braking interval starts after the final stop.
  function position(sec){
    const f=limit(sec/flight),brake=.4/end,v=limit((f-1+brake)/brake);
    return end*(f+brake*v*v*(1-v));
  }
  const units=Math.max(1000,stops*5),noteStride=Math.ceil(stops/64);
  strip.max=String(units);
  const names=data.names;
  const starsLabel=tr('Flight path','航线')+' · '+names.join(' → ');
  canvas.setAttribute('aria-label',starsLabel);
  // Catmull-Rom passes through every selected project with a continuous heading.
  function track(u) {
    const i=Math.floor(u), t=u-i;
    const [a,b,c,d]=[i-1,i,i+1,i+2].map(k=>points[Math.max(0,Math.min(points.length-1,k))]);
    return [0,1].map(k=>b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(3*b[k]-a[k]-3*c[k]+d[k]))));
  }
  // A crowded print shows numbered landmarks, with smaller marks in
  // between. Every visit remains playable and named on the timeline.
  const starCount=Math.min(stops,1+Math.floor(span/9));
  const minWidth=27+5*number(stops).length;
  const interval=Math.max(1,Math.ceil((starCount-1)*minWidth/span));
  const labelCount=1+Math.floor((starCount-1)/interval);
  const starScale=Math.max(.66,Math.min(1,span/Math.max(1,starCount-1)/39));
  const uniform=(i,count,last)=>count===1?0:Math.round(i*last/(count-1));
  const labelled=new Set(Array.from({length:labelCount},(_,i)=>uniform(i,labelCount,starCount-1)));
  const stars=Array.from({length:starCount},(_,i)=>{
    const visit=uniform(i,starCount,stops-1),u=atStop(visit);
    return {xy:track(u),visit,u,label:labelled.has(i)};
  });
  function setUp(target,scale){
    target.width=W*scale; target.height=H*scale;
    const c=target.getContext('2d',{alpha:false});
    c.scale(scale,scale);
    c.lineJoin=c.lineCap='round';
    return c;
  }
  function renderer(paper, scale) {
    const background=document.createElement('canvas');
    let c=setUp(background,scale);
    function color(g,colors){
      colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
      return g;
    }
    const fade=(y,h,...colors)=>color(c.createLinearGradient(0,y,0,y+h),colors);
    const glow=(x,y,r,...colors)=>color(c.createRadialGradient(x,y,0,x,y,r),colors);
    function rect(x,y,w,h,col){ c.fillStyle=col;c.fillRect(x,y,w,h) }
    function circle(x,y,r,col){
      c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill();
    }
    function ring(x,y,r,col,w=1){
      c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle=col;c.lineWidth=w;c.stroke();
    }
    function path(ps,col,w=0){
      c.beginPath();ps.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
      if(w){ c.strokeStyle=col;c.lineWidth=w;c.stroke() }
      else { c.closePath();c.fillStyle=col;c.fill() }
    }
    function sunstar(x,y,r,col) {
      path([[x,y-r],[x+r*.17,y-r*.18],[x+r*.75,y],[x+r*.17,y+r*.18],[x,y+r],[x-r*.17,y+r*.18],[x-r*.75,y],[x-r*.17,y-r*.18]],col);
    }
    function text(str,x,y,font,col,anchor='left',spacing=0){
      c.fillStyle=col;c.font=font;c.textAlign=anchor;
      if('letterSpacing' in c)c.letterSpacing=spacing+'px';
      c.fillText(str,x,y);
    }
    function moved(x,y,rotation,size,paint){
      c.save();c.translate(x,y);c.rotate(rotation);c.scale(size,size);
      paint();c.restore();
    }
    function clip(){
      c.save(); c.beginPath(); c.rect(29,29,W-58,622);c.clip();
    }
    function island(x,y,size,land,rnd){
      moved(x,y,0,size,()=>{
        const rock=[[-126,1],[-115,-9],[-71,-12],[-42,-19],[57,-14],[103,-9],[120,1],[83,17],[61,50],[17,64],[-8,95],[-53,57],[-80,50],[-99,23]];
        path(rock,land);
        path([[-104,1],[-54,19],[-25,61],[-47,21],[-19,38],[-11,77],[-7,17],[49,4]],'#1077a150');
        path([[31,8],[82,0],[104,-7],[114,1],[90,14],[79,12],[58,36],[49,23],[16,49],[53,12]],'#ff98655c');
        for(let i=0;i<23;i++){
          const x=rnd()*218-109,h=18+rnd()*(72-Math.abs(x)*.55);
          path([[x-6,0],[x,h],[x+2,h*.42],[x+6,4]],rnd()>.5?'#3591ba44':'#07193077');
        }
        for(let i=0;i<20;i++){
          const x=rnd()*216-108;
          path([[x,16],[x+2,24],[x,128-Math.abs(x)*.7+rnd()*34]],'#ffeabb77');
        }
        for(let i=0;i<35;i++){
          const x=rnd()*228-114;
          circle(x,-7-Math.cos(x/74)*11,rnd()*9+2,land);
        }
        path([[-119,-7],[-70,-16],[12,-19],[108,-9],[52,-6],[-72,-9]],'#ffbb59');
      });
    }
    function pine(x,y,h,col){
      rect(x-h*.021,y-h*.89,h*.042,h*.89,col);
      for(let i=0;i<5;i++){
        const w=(i+3)*h*.026,b=y-(.63-i*.136)*h;
        path([[x-w,b],[x,b-h*.39],[x+w,b],[x,b-h*.04]],col);
      }
    }
    function well(){
      moved(239,489,0,1,()=>{
        rect(-51,0,103,5,cream);rect(-56,5,113,5,'#efad70');
        for(const x of [-39,-24,18,33]){
          rect(x,-55,6,56,x===-24||x===18?'#d49a6c':cream);
          rect(x-2,-54,10,4,cream);rect(x-1,-6,8,6,cream);
          rect(x,-51,2,44,'#b07965');
        }
        rect(-45,-58,90,6,'#edbd82');
        c.beginPath();c.arc(0,-56,41,PI,TAU);c.fillStyle='#2c6690';c.fill();
        c.beginPath();c.arc(0,-56,41,PI,TAU);c.strokeStyle=cream;c.lineWidth=3;c.stroke();
        for(const w of [-29,-12,7,26]){
          c.beginPath();c.moveTo(0,-97);c.quadraticCurveTo(w,-89,w,-57);
          c.strokeStyle='#fff3c999';c.lineWidth=1.5;c.stroke();
        }
        rect(-48,-60,96,4,cream);rect(-1,-109,2,14,cream);circle(0,-106,3,cream);
        rect(-5,-17,10,17,navy);rect(-9,-21,18,5,navy);
      });
    }
    function stamp(){
      moved(1050,127,.15,.96,()=>{
        const shell=new Path2D();
        shell.rect(-76,-86,152,172);
        for(const n of [-1,1]){
          for(let i=-7;i<=7;i++) {shell.moveTo(76*n+3,-.5+i*11);shell.arc(76*n,-.5+i*11,3,0,TAU)}
          for(let i=-6;i<=6;i++) {shell.moveTo(i*11+3,86*n);shell.arc(i*11,86*n,3,0,TAU)}
        }
        c.save();c.clip(shell,'evenodd');rect(-76,-86,152,172,cream);c.restore();
        rect(-64,-74,128,148,navy);
        rect(-60,-70,120,119,fade(-70,111,'#ff7637','#f9ce84','#c6d9bc'));
        for(let i=0;i<27;i++)rect(-60,-69+i*4.35,120,.8,'#fff5bd77');
        // Articulated hand, gold joints and the suspended three-face grasp target.
        const key=data.rank===3?gold:data.rank===2?'#ff98a1':data.rank===1?'#ff8858':'#fff2d5';
        moved(0,-37,.16,1,()=>{
          path([[-19,-10],[1,-20],[20,-10],[20,10],[1,21],[-19,10]],navy);
          path([[-16,-10],[1,-18],[17,-10],[1,-2]],cream);
          path([[-16,-8],[0,0],[0,18],[-16,9]],key);
          path([[2,0],[17,-8],[17,9],[2,18]],data.rank===3?'#ce7c28':'#507ba0');
        });
        const finger=(x,y,a,h)=>moved(x,y,a,1,()=>{
          rect(-6,-h,12,h,navy);rect(-4,-h,7,h-4,cream);rect(-4,-h+5,7,2,blue);
          circle(0,0,7,navy);circle(0,0,3,key);circle(0,-h,6,navy);
        });
        path([[-17,44],[-36,12],[-30,-5],[15,-1],[31,22],[20,49]],navy);
        path([[-17,42],[-31,12],[-26,1],[13,3],[26,20],[15,45]],cream);
        path([[-11,38],[-22,11],[4,9],[12,24],[6,40]],blue);
        finger(-29,4,-.57,21);finger(-40,-14,.04,12);finger(-16,3,-.62,26);finger(-31,-18,.05,19);
        finger(1,6,.75,20);finger(14,-9,.37,13);finger(28,23,.57,28);finger(43,-1,-.07,23);
        rect(-24,42,48,8,navy);
        text('B. LI',-53,68,'bold 15px monospace',cream,'left',1);
        text(number(stops),52,68,'bold '+Math.min(17,63/number(stops).length)+'px monospace',gold,'right');
        sunstar(4,61,6,orange);
      });
    }
    function scenery(){
      const rnd=random(72540);
      rect(0,0,W,H,'#f9ecd1');
      for(let n=-1;n<23;n++){
        for(const y of [5,H-19]){
          const x=n*57;
          path([[x,y+14],[x+11,y],[x+40,y],[x+29,y+14]],n%2?'#db572a':'#155784');
        }
      }
      for(let i=0;i<14;i++){
        for(const x of [5,W-19]){
          const y=22+i*51;
          path([[x,y],[x+14,y+10],[x+14,y+36],[x,y+26]],i%2?'#db572a':'#155784');
        }
      }
      clip();
      rect(0,29,W,630,color(c.createLinearGradient(0,30,0,644),['#071a36','#103b62','#197a9a','#f4a46b','#ffcc87','#976d7d']));
      circle(826,461,400,glow(826,461,400,'#ffd26dca','#ff773138','#fa713000'));
      for(let i=0;i<410;i++){
        const x=rnd()*W,y=rnd()*411;
        if(x<455&&y<186)continue;
        circle(x,y,rnd()*1.12+.22,'#fffacc88');
      }
      for(let i=0;i<24;i++){
        const x=rnd()*W,y=rnd()*374;
        if(x>462||y>195) sunstar(x,y,rnd()*4+1,'#fff4c6af');
      }
      // Very faint celestial chart, concentric arcs and calibrated rim.
      for(let r=105;r<800;r+=110) ring(825,459,r,'#fff9c729');
      for(let i=0;i<144;i++){
        const a=i*TAU/144;
        path([[825+322*Math.cos(a),459+322*Math.sin(a)],[825+(i%6?318:310)*Math.cos(a),459+(i%6?318:310)*Math.sin(a)]],'#fff9c74d',1);
      }
      circle(825,459,78,fade(381,148,'#fffbd0','#ffd987'));
      for(let j=0;j<35;j++){
        const x=rnd()*1240-120,y=rnd()*177+317,w=rnd()*156+40;
        const col=y>410?'#fff1aa8c':'#ffd09750';
        path([[x,y],[x+w*.42,y-3],[x+w*.49,y-2],[x+w*.57,y-6],[x+w*.68,y-4],[x+w*.79,y-1],[x+w,y],[x+w*.44,y+2]],col);
        rect(x+w*.5,y+5,w*.7,1.3,col);
      }
      for(let n=0;n<4;n++){
        const p=[];
        for(let x=0;x<1240;x+=14){
          const valley=(Math.abs(x-825)/740)**.7;
          const top=532+n*22-valley*(126+41*Math.cos(x/60+n)+10*Math.sin(x/45))-rnd()*7;
          p.push([x,top]);
        }
        path([...p,[1240,666],[0,666]],['#c77663','#975e68','#534d67','#25435d'][n]);
      }
      rect(0,547,W,130,fade(547,117,'#e48960','#257692','#0d3555'));
      for(let i=0;i<410;i++){
        const y=rnd()*112+547,x=825+(rnd()-.5)*(215+1.5*(y-547));
        rect(x,y,rnd()*26+2,rnd()*1.7+.3,Math.abs(x-825)<(70+.45*(y-547))?'#ffdf8eb6':'#ffcd8091');
      }
      island(527,419,.41,'#33516a',rnd);
      for(let i=0;i<6;i++)pine(491+i*13,414,12+rnd()*34,'#33516a');
      island(241,521,1.18,navy,rnd);
      for(const x of [135,147,157,172,183,298,313,326,334,345])pine(x,503,rnd()*68+27,navy);
      well();
      island(1059,477,.86,'#143853',rnd);
      for(let i=0;i<14;i++)pine(975+i*12,467,13+rnd()*50,'#143853');
      // Harbor beacon, lens room and light.
      moved(1048,460,0,1,()=>{
        path([[-16,0],[-9,-61],[8,-61],[16,0]],'#fff0bc');
        path([[-8,0],[-4,-61],[-9,-61],[-16,0]],'#864e51');
        path([[-14,-21],[11,-37],[10,-47],[-12,-32]],'#e95d29');
        rect(-13,-64,26,5,navy);rect(-8,-77,16,13,cream);
        path([[-13,-76],[0,-88],[13,-76]],navy);rect(-1,-95,2,13,navy);
        circle(0,-70,33,glow(0,-70,33,'#fff5ae','#ffd27600'));
      });
      for(let j=0;j<3;j++){
        for(const right of [false,true]){
          moved(right?W:0,0,0,1,()=>{
            if(right)c.scale(-1,1);
            const p=[[0,660]];
            for(let x=0;x<750-j*132;x+=10){
              const y=640+j*10-128*(1-x/(750-j*132))**2+Math.sin(x/34+j)*12+j*31;
              if(y>650) break;
              p.push([x,y-rnd()*4]);
              if(rnd()>.32) pine(x,y+6,4+rnd()*Math.max(10,(485-x)*.085),['#184e69','#103153','#091d36'][j]);
            }
            path([...p,[p[p.length-1][0],660]],['#184e69','#103153','#091d36'][j]);
          });
        }
      }
      // Title and original postage.
      text('CHAPEL HILL    /    N.C.',73,89,'bold 16px monospace','#ffcc78','left',2.8);
      text('Air Mail',66,180,'italic 116px Georgia, "Times New Roman", serif',cream,'left',-5);
      sunstar(474,104,17,gold);
      stamp();
      c.restore();
      text(zh?'谢谢你来，愿我们在下一站重逢。':'Until our paths cross again.',57,704,
        zh?'26px serif':'italic 35px Georgia, "Times New Roman", serif',navy);
      text(zh?'李秉羲':'Bingxi Li',1138,705,zh?'bold 26px serif':'italic bold 35px Georgia, "Times New Roman", serif',navy,'right');
      // Long itineraries get a fixed-width fingerprint of the full order.
      const code=stops<=12?data.order.map(i=>(i+1).toString(36).toUpperCase()).join(''):
        seed.toString(36).toUpperCase().padStart(7,'0');
      text('BL / '+code,726,697,'bold 17px monospace','#204c68','center',2);
      for(let i=0;i<3;i++)sunstar(868+i*23,692,10,i<data.rank?'#da740f':'#32577570');
      // Printed grain is baked into the static plate once per export.
      const film=document.createElement('canvas');
      film.width=film.height=192;
      const f=film.getContext('2d'), image=f.createImageData(192,192);
      for(let i=0;i<image.data.length;i+=4){
        const r=rnd();
        image.data[i]=image.data[i+1]=image.data[i+2]=r>.5?255:0;
        image.data[i+3]=Math.abs(.5-r)*34;
      }
      f.putImageData(image,0,0);
      rect(0,0,W,H,c.createPattern(film,'repeat'));
    }
    function postmark(){
      const ink='#fff0bc';
      ring(920,149,66,ink,2.6);ring(920,149,61,ink,1.3);
      for(const y of [-12,0,12]){
        const pts=[];
        for(let i=0;i<=148;i+=3)pts.push([854-i,149+y+Math.sin(i*.071)*6]);
        path(pts,ink,2);
      }
      for(const y of [-14,14])rect(863,149+y,114,1.7,ink);
      text(data.date,920,154,'bold 15px monospace',ink,'center');
      text('B. LI',920,121,'bold 17px monospace',ink,'center',2);
      text(data.route?'EXPRESS':'BY AIR',920,189,'bold 15px monospace',ink,'center',1.7);
      for(const x of [-1,1]) sunstar(920+x*39,120,5,ink);
    }
    function plane(){
      const a=data.rank===3?'#ed8326':'#117dcc',b=data.rank===3?'#ffda62':'#87ccfe';
      path([[-53,-29],[71,0],[-52,27],[-28,0]],'#0b2644');
      path([[-49,-27],[67,0],[-28,2]],'#ffefc9');
      path([[-49,-27],[-21,-7],[66,0]],b);
      path([[-49,-27],[-24,-21],[-6,-6],[-19,-6]],orange);
      path([[-29,0],[64,0],[-17,14]],navy);
      path([[-23,4],[65,0],[-49,25]],a);
      path([[-23,4],[65,0],[2,5],[-49,25]],cream);
      path([[-27,12],[-18,9],[-10,16],[-21,19]],orange);
    }
    scenery();
    c=setUp(paper,scale);
    const curve=Array.from({length:Math.ceil(end*26)},(_,i)=>track(i/26));
    const flicker=random(seed);
    const lights=Array.from({length:42},()=>[flicker()*W,flicker()*200+84,flicker()*8]);
    return function draw(time){
      c.drawImage(background,0,0,W,H);
      clip();
      // Keep the scenery in frame on a longer voyage.
      const sec=6.36*limit(time/flight)+Math.max(0,time-flight);
      const u=position(time);
      for(let i=0;i<5;i++){
        const x=579+sec*25+i*20,y=411+Math.sin(i*1.7)*10-sec*3-i*2;
        const flap=Math.sin(sec*4+i*.65)*3.3;
        path([[x-6,y-2+flap],[x,y],[x+5,y-3+flap]],navy,1.6);
      }
      for(let i=0;i<21;i++){
        const x=831+Math.sin(i*73.4)*71+Math.sin(i*.69+sec*1.2)*6,y=552+i*2.2;
        const t=.5+.5*Math.sin(sec*3+i*69);
        rect(x,y,2+t*19,1.5,'#fffcdc85');
        if(t>.83)sunstar(x,y,(t-.83)*23,cream);
      }
      const beacon=.52+.48*Math.cos(sec*1.9);
      const edge=367+beacon*34;
      path([[1048,390],[758,edge-12],[750,edge+13]],color(c.createLinearGradient(758,390,1048,390),['#fffaab00','#fff4bb6b']));
      circle(1048,390,15+15*beacon,glow(1048,390,15+15*beacon,'#fffde4','#fed57200'));
      if(data.route){
        for(let n=0;n<3;n++){
          const t=limit((sec-.56-n*1.92)/1.38);
          const dx=753+n*90-t*302,dy=38+t*149;
          if(t===0||t===1)continue;
          c.save();c.globalAlpha=Math.sin(PI*t);
          path([[dx,dy],[dx+117,dy-58]],color(c.createLinearGradient(dx,dy,dx+117,dy-58),[cream,'#fff9cb00']),1.6);
          sunstar(dx,dy,6,cream);c.restore();
        }
      }
      for(const [x,y,z] of lights){
        if(x<468&&y<216||x>750&&y<240)continue;
        sunstar(x,y,2+2*Math.sin(sec*3+z),'#fff9bca8');
      }
      const [x,y]=track(u);
      const trail=curve.slice(0,Math.ceil(u*26));trail.push([x,y]);
      c.setLineDash([3,8]);path(curve,'#ffe5a788',1.6);c.setLineDash([]);
      path(trail,'#10395080',4);path(trail,cream,1.8);
      for(let j=0;j<2;j++){
        const tail=[];
        const length=1+data.rank*.09;
        for(let i=0;i<30;i++){
          const k=i/29*length;
          const [a,b]=track(Math.max(0,u-k));
          tail.push([a,b+(j?1:-1)*(5+6*k)+Math.sin(k*3+sec*6)*k*4]);
        }
        path(tail,j?orange:'#a2deed',2.5);
      }
      stars.forEach(({xy:[a,b],visit,u:stop,label})=>{
        const visited=u>=stop;
        if(!label){
          circle(a,b,3.2,navy);
          circle(a,b,1.9,visited?gold:cream);
          return;
        }
        const r=starScale;
        if(visited){
          const power=Math.cos(limit((time/flight*end-stop)*1.26)*PI/2);
          circle(a,b,23*r,glow(a,b,23*r,'#ffef8570','#ffd16200'));
          if(power>0){
            c.save();c.globalAlpha=power;
            ring(a,b,r*(9+33*(1-power)),'#fff6ca',1.9);
            c.restore();
          }
          circle(a,b,10*r,navy);sunstar(a,b,r*(14+7*power),gold);
        }else {
          circle(a,b,5*r,navy);ring(a,b,6*r,cream,1.6);
        }
        // The plane rests just above the final star.
        const t=(visit===stops-1||visit%2===1||b<288)&&b<362?26:-29;
        c.save();c.shadowColor=navy;c.shadowBlur=scale*5;
        text(number(data.order[visit]+1),a,b+t+5,'bold 15px monospace',visited?'#fff9d4':'#fff9d4b8','center',1);
        c.restore();
      });
      const [dx,dy]=track(u+.012);
      moved(x,y,Math.atan2(dy-y,dx-x),.82+.23*smooth(u-bends.length+1),plane);
      if(sec>6.35){
        const t=limit((sec-6.35)/.39);
        c.globalAlpha=.9*smooth(t*1.3);
        c.translate(920,149);c.rotate(-.17+.28*(1-t));c.scale(1+.55*(1-t)**3,1+.55*(1-t)**3);c.translate(-920,-149);
        postmark();
      }
      c.restore();
    };
  }
  const draw=renderer(canvas,Math.min(2,Math.max(1,Math.round(canvas.clientWidth*devicePixelRatio/W*2)/2)));
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let timer, active=-1, playing=false, start, lastTime=-1;
  function display(s,sound){
    draw(s);
    const progress=s/total;
    strip.value=Math.round(progress*units);
    const u=position(s);
    const passed=u<atStop(0)?0:1+Math.floor((u-1)*(stops-1)/segments);
    const n=s>flight+.19?stops+1:Math.min(passed,stops);
    if(n!==active){
      active=n;
      legend.textContent=n===stops+1?tr('Delivered','已送达')+'  ·  '+data.date:
        n?number(n)+' / '+number(stops)+'   '+names[n-1]:tr('Departing Chapel Hill','从教堂山起飞');
      legend.title=legend.textContent;
      if(onTone&&n>0&&sound&&(n===stops+1||n===stops||(n-1)%noteStride===0))onTone(n===stops+1?'map-coda':'map-note',data.order[n-1]||0);
    }
    strip.setAttribute('aria-valuetext',legend.textContent);
    strip.style.setProperty('--flown',progress*100+'%');
  }
  function stop(){
    cancelAnimationFrame(timer);playing=false;
    replay.textContent=tr('Replay','重播');
  }
  function finished(){
    stop();display(total,false);
  }
  function play(){
    start=performance.now();lastTime=-1;playing=true;
    replay.textContent=tr('Pause','暂停');
    function step(now){
      const s=Math.max(0,Math.min(total,(now-start)/1000));
      if(s>=total||s-lastTime>=.018){display(s,true);lastTime=s}
      if(s<total)timer=requestAnimationFrame(step);else stop();
    }
    timer=requestAnimationFrame(step);
  }
  replay.onclick=()=>{
    if(playing){
      stop();replay.textContent=tr('Resume','继续');
    }else{
      const current=Number(strip.value);
      play();
      if(current<units)start-=total*current*1000/units;
    }
  };
  strip.oninput=()=>{
    stop();display(strip.value/units*total,false);
    if(strip.value<units)replay.textContent=tr('Resume','继续');
  };
  if(motion.matches||document.documentElement.classList.contains('frozen'))finished();
  else play();
  motion.addEventListener('change',finished);
  return {
    save(callback){
      const target=document.createElement('canvas');
      renderer(target,2)(total);
      target.toBlob(callback,'image/png');
    },
    destroy(){stop();motion.removeEventListener('change',finished)}
  };
}

function download(blob,name){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download=name;
  document.body.appendChild(a);
  a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
window.openKeepsake=function(previous=false){
  if(document.querySelector('#airprint[open]'))return;
  const history=window.voyage, projects=window.networkWorks;
  if(!history||!Array.isArray(projects)||!Array.isArray(history.visits))return;
  const route=previous===true?history.edition:history.visits;
  const order=Array.from(new Set(route.filter(i=>Number.isInteger(i)&&projects[i])));
  if(!order.length||(previous!==true&&order.length!==projects.length))return;
  const zh=document.documentElement.lang.startsWith('zh');
  const tr=(en,cn)=>zh?cn:en;
  const data={order, zh, names:order.map(i=>zh?projects[i].zh||projects[i].name:projects[i].name),
    rank:Math.max(0,Math.min(3,Number(history.rank)||0)),route:!!history.route,
    date:/^\d{4}-\d{2}-\d{2}$/.test(history.date)?history.date:new Date().toISOString().slice(0,10)};
  const name='Bingxi-Air-Mail-'+data.date;
  const player='<canvas data-flight="print" width="1200" height="750" role="img"></canvas>'+
    '<div class="flightline"><button type="button" data-flight="replay">'+tr('Replay','重播')+'</button>'+
    '<input type="range" min="0" max="1000" step="1" value="0" aria-label="'+tr('Scrub flight','调整飞行进度')+'" data-flight="strip">'+
    '<span data-flight="legend"></span></div>';
  const panel=document.createElement('dialog');
  panel.id='airprint';
  panel.setAttribute('aria-labelledby','airprint-title');
  const arrow='<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M10 2v11M5 8l5 5 5-5M3 13v4h14v-4"/></svg>';
  panel.innerHTML='<div class="airprint-top"><h2 id="airprint-title">'+tr('Your flight, by post','你的航线明信片')+'</h2>'+
    '<button type="button" class="airprint-close" aria-label="'+tr('Close','关闭')+'" autofocus><svg width="22" height="22" viewBox="0 0 20 20" stroke="currentColor" stroke-width="1.5"><path d="M4 4l12 12M4 16 16 4"/></svg></button></div>'+
    player+
    '<div class="airprint-actions"><button type="button" data-save="png">'+arrow+tr('Image · PNG','静态图片 · PNG')+'</button>'+
    '<button type="button" data-save="html">'+arrow+tr('Animation · HTML','离线动画 · HTML')+'</button></div>';
  document.body.appendChild(panel);panel.showModal();
  const controller=airMail(panel,data,(name,level)=>{
    document.dispatchEvent(new CustomEvent('studio-tone',{detail:{name,level}}));
  });
  panel.querySelector('.airprint-close').onclick=()=>panel.close();
  panel.addEventListener('close',()=>{controller.destroy();panel.remove()},{once:true});
  panel.addEventListener('click',event=>{
    if(event.target!==panel)return;
    const rect=panel.getBoundingClientRect();
    if(event.clientX<rect.left||event.clientY<rect.top||event.clientX>rect.right||event.clientY>rect.bottom)panel.close();
  });
  panel.querySelector('[data-save="png"]').onclick=event=>{
    const button=event.currentTarget;
    button.disabled=true;
    controller.save(blob=>{if(blob)download(blob,name+'.png');button.disabled=false});
  };
  panel.querySelector('[data-save="html"]').onclick=()=>{
    const model=JSON.stringify(data).replace(/</g,'\\u003c');
    const html='<!doctype html><html lang="'+(zh?'zh-CN':'en')+'"><meta charset="utf-8">'+
      '<meta name="viewport" content="width=device-width,initial-scale=1">'+
      '<title>'+name+'</title><style>'+
      'body{margin:0;display:grid;place-items:center;min-height:100vh;background:#08162a;color:#fff2cc;font:14px system-ui,sans-serif}'+
      'main{width:min(96vw,max(200px,calc((100dvh - 80px) * 1.6)),1200px)}canvas{width:100%;height:auto;display:block}'+
      '.flightline{display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin:16px 0}'+
      'button{padding:10px;min-width:84px;background:#fff2cc;color:#08162a;border:0;border-radius:40px;font:inherit;cursor:pointer}'+
      'input{flex:1;min-width:90px;accent-color:#ff9359;cursor:pointer}span{width:min(48%,360px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center}'+
      '@media(max-width:540px){main{width:min(96vw,max(200px,calc((100dvh - 118px) * 1.6)))}span{width:100%}}</style><main>'+player+'</main><script>('+
      airMail.toString()+')(document.querySelector("main"),'+model+');</scr'+'ipt></html>';
    download(new Blob([html],{type:'text/html;charset=utf-8'}),name+'.html');
  };
};
})();
