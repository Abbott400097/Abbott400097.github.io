/* SignalMap · UNC Chapel Hill. Simplified building footprints from
   github.com/Abbott400097/Signal-Map/blob/main/public/buildings.geojson
   © OpenStreetMap contributors, ODbL https://www.openstreetmap.org/copyright
   The footprint list below is available under ODbL 1.0. Relative heights,
   paths, facades, trees and event beacons are illustrative. */
(() => {
  const canvas = document.getElementById('map');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Source index, height, vertices in local campus coordinates.
  const buildings = [
    [455,18,[[-158,-228],[-158,-240],[-122,-240],[-122,-228]]], // New West Building
    [427,16,[[-87,-198],[-86,-242],[-73,-242],[-74,-198]]], // Old West
    [18,28,[[-148,-169],[-131,-169],[-120,-164],[-120,-157],[-117,-157],[-116,-125],[-124,-125],[-124,-118],[-131,-118],[-131,-107],[-146,-107],[-146,-118],[-154,-118],[-154,-132],[-161,-136],[-163,-157],[-159,-157],[-159,-164]]], // Memorial Hall
    [496,15,[[-94,-160],[-94,-174],[-74,-175],[-74,-160]]], // Gerrard Hall
    [443,8,[[-33,-204],[-34,-207],[-31,-209],[-30,-204]]], // Old Well
    [386,18,[[10,-242],[23,-242],[23,-198],[10,-198]]], // Old East
    [597,16,[[-201,-23],[-201,-70],[-142,-71],[-142,-57],[-139,-57],[-139,-39],[-143,-39],[-143,-25],[-156,-25],[-156,-33],[-160,-33],[-160,-27],[-177,-27],[-177,-23]]], // Carroll Hall
    [467,26,[[-13,-161],[-25,-161],[-25,-158],[-37,-158],[-37,-161],[-50,-161],[-50,-178],[-13,-177]]], // South Building
    [511,15,[[-66,-119],[-65,-134],[-71,-135],[-70,-148],[-52,-148],[-52,-134],[-57,-134],[-57,-119]]], // Campus Y
    [553,18,[[-122,-71],[-122,-87],[-87,-91],[-86,-87],[-73,-88],[-73,-72]]], // Hanes Hall
    [1043,26,[[-175,59],[-186,59],[-186,55],[-193,55],[-193,47],[-201,47],[-201,-10],[-178,-10],[-175,-6]]], // Murray Hall
    [445,13,[[10,-161],[10,-172],[48,-173],[48,-162]]], // Historic Playmakers Theater
    [1045,17,[[-175,19],[-175,-6],[-154,-6],[-154,11],[-141,11],[-141,61],[-156,61],[-156,57],[-160,57],[-160,19]]], // Venable Hall
    [9,18,[[10,-105],[10,-142],[23,-142],[23,-105]]], // Steele Building
    [6,21,[[-85,-4],[-109,-4],[-109,-8],[-122,-8],[-122,-27],[-72,-26],[-72,-8],[-85,-8]]], // Gardner Hall
    [638,17,[[-89,44],[-110,44],[-110,58],[-122,58],[-123,14],[-110,14],[-110,28],[-89,27],[-89,15],[-73,14],[-72,57],[-89,57]]], // Dey Hall
    [219,20,[[-137,110],[-133,125],[-144,122],[-144,125],[-151,125],[-151,128],[-158,128],[-158,122],[-169,120],[-169,114],[-175,114],[-175,120],[-189,117],[-189,95],[-193,95],[-193,87],[-190,87],[-190,69],[-187,73],[-172,73],[-172,94],[-179,94],[-179,102],[-161,102],[-161,110]]], // William Rand Kenan Junior Laboratory
    [15,18,[[96,-149],[95,-177],[114,-177],[113,-150]]], // Henry Owl Building
    [469,14,[[66,-105],[57,-105],[57,-127],[66,-127],[66,-131],[78,-131],[78,-127],[86,-127],[86,-105],[78,-105],[78,-98],[66,-98]]], // Bynum Hall
    [520,21,[[10,-72],[10,-89],[27,-90],[27,-93],[43,-93],[43,-90],[60,-90],[61,-72]]], // Carolina Hall
    [19,16,[[-157,99],[-157,96],[-164,96],[-163,70],[-140,68],[-140,87],[-126,87],[-126,80],[-83,81],[-83,96],[-86,96],[-86,139],[-98,139],[-98,145],[-123,145],[-123,99]]], // W. Lowry and Susan S. Caudill Labs
    [400,16,[[146,-111],[145,-131],[134,-131],[133,-150],[170,-150],[170,-131],[158,-131],[158,-111]]], // Caldwell Hall
    [8,19,[[11,-10],[11,-27],[60,-27],[60,-10],[43,-10],[43,1],[28,1],[28,-10]]], // Murphey Hall
    [14,19,[[119,-71],[119,-29],[102,-29],[102,-38],[95,-38],[95,-24],[83,-24],[83,-36],[78,-36],[78,-57],[82,-57],[82,-72],[97,-72],[97,-65],[103,-65],[103,-71]]], // Manning Hall
    [7,15,[[11,57],[11,12],[28,12],[28,27],[33,27],[33,42],[28,42],[28,57]]], // Bingam Hall
    [2,28,[[-49,135],[-61,136],[-62,81],[-43,81],[-43,75],[-23,75],[-23,81],[1,81],[2,96],[-1,96],[1,135],[-11,136],[-11,158],[-49,159]]], // Louis Round Wilson Library
    [459,34,[[127,-39],[126,-69],[142,-69],[144,-96],[175,-96],[176,-72],[152,-72],[150,-39]]], // Hamilton Hall
    [4,20,[[36,57],[36,19],[65,19],[65,57]]], // Greenlaw Hall
    [1,15,[[62,81],[62,133],[18,133],[17,81]]], // House Undergraduate Library
    [558,21,[[81,65],[80,5],[118,5],[119,64],[94,65],[94,69],[86,69],[86,65]]], // Lenoir Hall
    [245,45,[[-35,224],[-35,213],[-23,213],[-23,224]]], // Morehead-Patterson Bell Tower
    [5,20,[[78,152],[77,106],[116,105],[117,152]]], // UNC Student Stores
    [516,42,[[238,43],[238,50],[243,50],[243,62],[240,60],[243,70],[231,70],[234,60],[224,60],[228,70],[215,70],[219,60],[208,60],[212,70],[200,71],[203,60],[193,60],[196,70],[184,71],[187,60],[177,60],[181,70],[168,71],[171,61],[161,61],[165,70],[152,71],[156,61],[149,64],[149,71],[137,71],[137,64],[147,61],[146,29],[134,32],[134,2],[145,2],[145,-11],[233,-11],[233,1],[225,1],[225,29],[231,29],[231,17],[239,18],[239,27],[243,27],[243,43]]], // Walter Royal Davis Library
    [1162,16,[[128,132],[200,132],[201,147],[128,145]]], // Frank Porter Graham Student Union
  ];
  const ink = '#231c20', paper = '#fff7da';
  const events = new Map([[18, [-138,-139,44]], [2,[-30,107,47]], [516,[191,23,53]]]);
  let rotation = 0, time = .54;
  const project = ([x,y], z = 0) => {
    const a=x*Math.cos(rotation)-y*Math.sin(rotation),b=x*Math.sin(rotation)+y*Math.cos(rotation);
    return [232 + (a-b)*.494, 174 + (a+b)*.273 - z*.68];
  };

  function path(points, fill, line = .65, stroke = ink) {
    ctx.beginPath();
    for (const p of points) ctx.lineTo(...p);
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (line) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = line;
      ctx.stroke();
    }
  }
  function dot(x,y,r,color,flat = 1) {
    ctx.beginPath();
    ctx.ellipse(x,y,r,r*flat,0,0,Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function terrain(){
    const g=ctx.createLinearGradient(40,0,260,340);
    g.addColorStop(0,'#ffb76c');g.addColorStop(.54,'#ff8241');g.addColorStop(1,'#f75a30');
    ctx.fillStyle=g;ctx.fillRect(0,0,480,320);
    for(let i=-25;i<=25;i++){
      const w=i%5?.28:.58;
      path([project([i*25,-700]),project([i*25,700])],null,w,'#993c2246');
      path([project([-700,i*25]),project([700,i*25])],null,w,'#993c2246');
    }
    const plan=[[-214,-89],[-186,-190],[-101,-190],[-101,-255],[35,-255],[35,-195],
      [133,-195],[133,-156],[186,-156],[186,-64],[254,-27],[254,95],
      [219,99],[219,163],[141,163],[141,189],[0,196],[0,245],[-60,245],[-60,197],
      [-173,197],[-214,135]];
    const surface=plan.map(p=>project(p));
    for(let k=11;k>=0;k--){
      const shade=k>9?'#99371e77':k===1?'#fff1c8':k===4?'#ffb66e':ink;
      path(surface.map(([x,y])=>[x,y+k]),k?shade:'#ffb266',.53,ink);
    }
    ctx.save();ctx.clip();
    for(let i=-7;i<=7;i++){
      const y=i*24;
      for(let j=-6;j<6;j++){
        const x=j*24,[u,v]=project([x,y]);
        dot(u,v,.46,'#a54925a6');
      }
    }
  }
  function tree(x,y,n){
    const [u,v]=project([x,y]),r=1.4+.96*(.5+.5*Math.cos(39*n));
    dot(u+1.6,v,r*1.16,'#9d4726',.55);
    path([[u,v],[u,v-3]],null,.83,ink);
    dot(u,v-3.9,r,ink,1.33);dot(u-.49,v-4.52,r*.71,'#d35e31',1.22);
    dot(u-.9,v-5.29,r*.33,'#ffe2a9');
  }
  function landscape() {
    const roads = [
      [[-186,-182],[-15,-186],[112,-187]],
      [[-178,-97],[116,-98]], [[-130,-105],[-132,126]],
      [[-65,-116],[-65,167]], [[2,-186],[5,162]],
      [[-183,65],[177,68],[240,80]], [[-165,161],[144,163]],
      [[-75,184],[92,175],[169,174]],
      [[-230,-18],[-137,-18],[-126,-32],[-110,-47],[73,-47],[121,-14],[229,-22]],
      [[-140,3],[86,5],[130,-8],[131,123]],
      [[70,-90],[72,133]],
      [[-66,65],[2,5],[-65,-48],[2,-98],[-55,-147]],
      [[2,65],[-65,5],[2,-48],[-65,-98],[9,-145]],
      [[-31,80],[-32,-156]]
    ];
    for (const line of roads) {
      const points = line.map(p => project(p));
      path(points,null,3.1,'#a85332');
      path(points,null,2.51,'#fff0c3');
      if(line.length>3){
        const u=(time*.63+line.length*.82)%(line.length-1),i=Math.floor(u);
        const [x,y]=points[i].map((v,j)=>v+(points[i+1][j]-v)*(u-i));
        dot(x,y,1.45,ink);dot(x,y,.68,paper);
      }
    }
    for (let i = 0; i < 26; i++) {
      const y = -134 + 8 * i;
      for (const x of [-59,-4]) {
        if (Math.abs(y % 49) < 6) continue;
        tree(x,y,i+x);
      }
    }
    for (let i = 0; i < 25; i++) {
      tree(i*10-125,169,i);
      if(i<21)tree(i*10-109,-191,i+9);
      if(i<16)tree(-127,10*i-89,i+3);
    }
  }

  function building([id,h,plan]) {
    const hot = events.has(id);
    const top = hot ? paper : id%3?'#ff9753':'#ffac67';
    const roof = hot ? '#fffce6' : id%3?'#ffc07a':'#ffd08b';
    // Both visible elevations in one continuous parallel projection.
    const walls = [];
    plan.forEach((a,i) => {
      const b = plan[(i+1)%plan.length], dx = b[0]-a[0], dy = b[1]-a[1];
      if (dy <= dx) return;
      walls.push({a,b,dx,dy,depth:a[0]+a[1]+b[0]+b[1]});
    });
    for (const {a,b,dx,dy} of walls.sort((u,v) => u.depth-v.depth)) {
      const dark = dy > -dx;
      path([project(a),project(b),project(b,h),project(a,h)],dark ? ink : top);
      const cols = Math.floor(Math.hypot(dx,dy)/6.3);
      const floors = Math.max(1,Math.round(h/7));
      for (let i = 0; i < cols; i++) {
        const t = (i+.5)/cols, [x,y] = project([a[0]+t*dx,a[1]+t*dy]);
        for (let j = 0; j < floors; j++) {
          const s = y - (j+.5)*.68*h/floors;
          path([[x,s-1.15],[x,s+1.15]],null,.82,dark ? top : ink);
        }
      }
    }
    const outline=plan.map(p => project(p,h));
    path(outline.map(([x,y])=>[x,y+.84]),ink,.6);
    path(outline,roof,.6);
    const center=outline.reduce(([a,b],[x,y])=>[a+x/plan.length,b+y/plan.length],[0,0]);
    const inset=outline.map(([x,y])=>[.88*x+.12*center[0],.88*y+.12*center[1]]);
    if(id!==443 && id!==245){
      ctx.save();ctx.clip();
      path(inset,null,.4,hot?'#a87352':'#b85732');
      const [u,v]=center;
      for(let k=-6;k<=6;k++){
        path([[u+k*6-23,v+13],[u+k*6+23,v-13]],null,.35,'#ce6c3499');
      }
      if(id%2 || hot){
        const [x,y]=plan[0],a=plan[Math.floor(plan.length/2)];
        const cx=(a[0]+x)/2,cy=(a[1]+y)/2;
        const rect=[[cx-4,cy-3],[cx+4,cy-3],[cx+4,cy+3],[cx-4,cy+3]];
        path(rect.map(p=>project(p,h)),ink,.5);
        path(rect.map(p=>project(p,h+2)),paper,.48);
      }
      ctx.restore();
    }
    if (id === 245) {
      const apex = project([-29,218], h + 11);
      path([project(plan[0],h),project(plan[1],h),apex],paper);
      path([project(plan[3],h),project(plan[0],h),apex],ink);
    }
  }

  function size() {
    if (!canvas.clientWidth) return;
    const density = Math.max(2,Math.min(window.devicePixelRatio || 1,3));
    canvas.width = Math.round(canvas.clientWidth*density);
    canvas.height = Math.round(canvas.clientHeight*density);
    draw();
    canvas.dispatchEvent(new Event('plate-ready'));
  }
  function draw(){
    ctx.setTransform(canvas.width/480,0,0,canvas.height/320,0,0);
    ctx.lineJoin='round';
    terrain();landscape();
    const depth=([,,poly])=>poly.reduce((s,p)=>s+project(p)[1]/poly.length,0);
    const scene=[...buildings].sort((a,b)=>depth(a)-depth(b));
    const pins=[];
    for (const [,h,poly] of scene) {
      const shade=poly.map(([x,y])=>project([x+h*.62,y-h*.16]));
      path(shade,'#b84d28',0);
      poly.forEach((p,i)=>{
        const j=(i+1)%poly.length;
        path([project(p),project(poly[j]),shade[j],shade[i]],'#b84d28',0);
      });
    }
    ctx.restore();
    for (const b of scene)building(b);
    for(const [id,h] of scene){
      if(!events.has(id))continue;
      const [x,y,lift]=events.get(id);
      const [u,v]=project([x,y],h);
      const w=v-lift*.95+Math.sin(time*2+id)*1.64;
      dot(u,v,4.6,ink,.57);dot(u,v,3.4,paper,.57);
      path([[u,v],[u,w]],null,2.9,paper);
      path([[u,v],[u,w]],null,1.47,ink);
      pins.push([u,w]);
    }
    for(const [i,a] of pins.entries()){
      const b=pins[(i+1)%pins.length];
      const control=[(a[0]+b[0])/2,(a[1]+b[1])/2-30-i*12];
      const at=v=>a.map((x,j)=>x*(1-v)**2+control[j]*2*v*(1-v)+b[j]*v*v);
      const points=Array.from({length:50},(_,k)=>at(k/49));
      ctx.setLineDash([2.8,2.6]);ctx.lineDashOffset=-time*5;
      path(points,null,1.47,paper);
      path(points,null,.8,ink);
      ctx.setLineDash([]);
      const u=(time*.33+i*.28)%1;
      const [x,y]=at(u);
      dot(x,y,3.1,ink);dot(x,y,1.84,paper);
    }
    for(const [i,[x,y]] of pins.entries()){
      const f=(time*.59+i*.33)%1;
      ctx.globalAlpha=1-f;
      ctx.beginPath();ctx.arc(x,y,8+f*16,0,Math.PI*2);
      ctx.strokeStyle=paper;ctx.lineWidth=1.14;ctx.stroke();ctx.globalAlpha=1;
      dot(x,y,8.8,paper);dot(x,y,7.8,ink);
      dot(x,y,3.54,paper);dot(x,y,1.94,'#f96b34');
    }
  }
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  let target=0,frame=0,last=0,visible=false,proof=false,active=false;
  function tick(now){
    frame=0;
    if(document.hidden||(!visible&&!proof)||still.matches||(!active&&!proof))return;
    if(now-last>38){
      time+=Math.min(.07,(now-last)/1000);last=now;
      rotation+=(target+.047*Math.sin(time*.59)-rotation)*.17;
      draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function play(){if(!frame&&(proof||visible&&active)&&!still.matches&&!document.hidden)frame=requestAnimationFrame(tick)}
  canvas.addEventListener('plate-active',e=>{active=e.detail;play()});
  canvas.addEventListener('plate-preview',e=>{proof=e.detail;play()});
  canvas.parentElement.addEventListener('pointermove',e=>{
    if(still.matches||e.pointerType==='touch')return;
    const r=canvas.getBoundingClientRect();target=((e.clientX-r.left)/r.width-.5)*.29;play();
  });
  canvas.parentElement.addEventListener('pointerleave',()=>{target=0});
  still.addEventListener('change',()=>{target=rotation=0;draw();play()});
  document.addEventListener('visibilitychange',play);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;play()},{threshold:.1}).observe(canvas);
  size();
  new ResizeObserver(size).observe(canvas);
})();
