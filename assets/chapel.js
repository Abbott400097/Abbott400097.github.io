/* Old Well, Chapel Hill. Three separately inked planes on a 900 × 256 grid.
   Cache the print at output scale. Only wind, birds and parallax move each frame. */
(() => {
  'use strict';
  const {cos, sin, abs, PI, max, min, sqrt, exp} = Math;
  const W = 900, H = 256, tau = PI * 2;
  let cache;
  function sheet(w, h) {
    const s = document.createElement('canvas');
    s.width = w;
    s.height = h;
    return s;
  }
  function leaf(g, x, y, a, len, color, wide = .24, vein = false) {
    const u = cos(a)*len, v = sin(a)*len, m = wide*1.65, n = wide*.96;
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(x,y);
    g.bezierCurveTo(x+.3*u-m*v,y+.3*v+m*u,x+.73*u-n*v,y+.73*v+n*u,x+u,y+v);
    g.bezierCurveTo(x+.76*u+n*v,y+.76*v-n*u,x+.19*u+.67*n*v,y+.19*v-.67*n*u,x,y);
    g.fill();
    if (!vein) return;
    g.fillStyle = '#f6e7b844';
    g.beginPath(); g.moveTo(x,y);
    g.quadraticCurveTo(x+.44*u+.04*v,y+.44*v-.04*u,x+.82*u,y+.82*v);
    g.quadraticCurveTo(x+.42*u-.055*v,y+.42*v+.055*u,x,y); g.fill();
  }
  function print(day, scale) {
    let seed = 1795, g;
    const rand = () => (seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296;
    const pick = list => list[Math.floor(rand()*list.length)];
    const sky = sheet(W*scale,H*scale), plaza = sheet(W*scale,H*scale), oak = sheet(W*scale,H*scale);
    const layer = c => {
      g = c.getContext('2d');
      g.scale(scale,scale);
      g.lineCap = 'round';
      g.lineJoin = 'round';
    };
    function fill(color, path) { g.fillStyle=color; g.fill(new Path2D(path)); }
    function line(color, width, path) { g.strokeStyle=color; g.lineWidth=width; g.stroke(new Path2D(path)); }
    function box(color,x,y,w,h) { g.fillStyle=color; g.fillRect(x,y,w,h); }
    function oval(color,x,y,w,h=w,angle=0) {
      g.beginPath(); g.ellipse(x,y,w,h,angle,0,tau); g.fillStyle=color; g.fill();
    }
    function grad(y0,y1,...inks) {
      const c=g.createLinearGradient(0,y0,0,y1);
      inks.forEach((ink,i)=>c.addColorStop(i/(inks.length-1),ink));
      return c;
    }
    const deep=day?'#183858':'#101f39', bark=day?'#26516b':'#172c49';
    const garden=day?['#2c636c','#377f7a','#5caa87','#a4cd8c']:['#1e435b','#27626d','#348586','#76ae99'];
    const light=day?'#fff9d9':'#ffe1a8', coral=day?'#e46a4d':'#fe8e69';
    // Rounded masses broken by small pointed cuts along the edge.
    function crown(x,y,w,h,base,shine,roughness=3) {
      g.fillStyle=base;
      g.beginPath();
      const parts=Math.ceil((w+h)*.88);
      for(let i=0;i<=parts;i++) {
        const a=tau*i/parts, r=(rand()-.5)*roughness, swell=1+.08*cos(a*5+x)+.05*sin(a*8+y);
        g.lineTo(x+cos(a)*(swell*w+r),y+sin(a)*(swell*h+r));
      }
      g.closePath(); g.fill();
      for(let i=0;i<w*1.3;i++) {
        const a=rand()*tau, u=cos(a), v=sin(a);
        const r=rand()>.32 ? .99 : .57+.37*rand();
        leaf(g,x+w*r*u,y+h*r*v,a+rand()*1.9-.95,roughness*(.7+rand()),v<-.3&&rand()>.5?shine:base,.33);
      }
    }
    layer(sky);
    box(day?grad(0,180,'#4895c6','#87c9e1','#cbe4e1','#fff1bc'):
      grad(3,175,'#17385e','#4074a0','#f5ac8d','#ffc890'),0,0,W,215);
    const halo=g.createRadialGradient(319,89,18,319,89,128);
    halo.addColorStop(0,day?'#fff5b8b0':'#ffbd86aa'); halo.addColorStop(1,'#ffd58a00');
    box(halo,180,0,280,210);
    oval(day?'#fffbd9':'#ffde9b',319,89,25);
    for(let i=0;i<75;i++) {
      const u=158+rand()*565, v=rand()*74, r=.23+rand()*.65;
      if(!day) oval('#fff5cdad',u,v,r);
    }
    function cloud(x,y,s,ink) {
      g.save(); g.translate(x,y); g.scale(s,s);
      fill(ink,'M-114 1Q-93 0 -58 -2C-52 -8 -48 -9 -37 -9C-28 -22 -11 -20 -6 -15Q4 -17 8 -11C20 -14 35 -11 38 -5Q53 -6 62 -2L107 0Q46 3 5 1L-52 4L-27 1Z');
      oval(ink,36,6,32,.68); oval(ink,-84,5,17,.71); g.restore();
    }
    const milk=day?'#fffbeaaf':'#ffd4b39e';
    cloud(236,95,1.1,milk); cloud(617,76,.9,milk); cloud(390,65,.48,milk);
    cloud(557,115,1.2,milk); cloud(326,123,.78,milk);
    for(let i=0;i<60;i++){
      const x=95+rand()*711;
      crown(x,163+rand()*20,19+rand()*35,20+rand()*21,day?'#76aaa2':'#637e98',day?'#acc987':'#f9b083',4);
    }
    // A wing of the brick university buildings in the distance.
    function hall(x,y,k,lit) {
      g.save(); g.translate(x,y); g.scale(k,k);
      const stone=day?'#fff0c7':'#f4b98f', tile=day?'#af6353':'#9d5b5c', shade=day?'#4f5368':'#343858';
      box(tile,0,0,182,112);
      box(shade,182,0,48,112);
      fill(shade,'M-8 0L17 -22H161L188 0Z');
      fill(deep,'M161 -22H209L236 0H188Z');
      for(let x=7;x<180;x+=9) line('#f6dcc344',.75,'M'+x+' -2l'+((92-x)*.12)+' -18');
      for(let x of [24,149]) {
        box(tile,x,-32,9,21); box(shade,x+6,-32,3,21); box(stone,x-1,-32,11,1.8);
      }
      box(stone,-4,0,188,3.3); box(shade,-2,3,182,2);
      for(let i=0;i<190;i++) box('#ffcfa532',rand()*179,rand()*93,rand()*5+2,1);
      for(let i=0;i<8;i++) for(let j=0;j<3;j++) {
        const u=10+22*i,v=12+27*j;
        box(stone,u-1,v-1,11,17); box(shade,u,v,9,15);
        if(rand()>.38) { const ink=pick(['#ffb170','#ffcd82','#ffdeae']); if(!day) box(ink,u+1,v+1,7,13); }
        box(stone,u+4,v,1,15); box(stone,u,v+7,9,1); box(stone,u-2,v+15,13,1.4);
      }
      if(!lit) box('#47577d66',0,5,181,100);
      fill('#29335455','M1 60L136 5H182V87H0Z');
      g.restore();
    }
    hall(67,151,.69,false); hall(531,115,.88,true);
    for(let i=0;i<24;i++){
      const x=78+rand()*752,y=136+rand()*33+22*max(0,1-abs(x-319)/76);
      if(x>566&&x<647) continue;
      box(bark,x-1.3,y,3.3,82);
      crown(x,y,17+rand()*22,17+rand()*23,day?'#4b9285':'#365978',day?'#b5d87c':'#d69b83',5);
    }
    for(let i=0;i<39;i++) {
      crown(80+rand()*730,187+rand()*14,13+rand()*22,15+rand()*18,garden[1],garden[3],3);
    }

    for(let i=0;i<9;i++){
      const u=367+rand()*155;
      crown(u,167+rand()*14,14+rand()*22,13+rand()*17,pick([garden[0],garden[1]]), garden[3],3);
    }
    layer(plaza);
    box(day?grad(187,253,'#e5ac76','#f7cf8a','#cf8165'):grad(187,253,'#e1916f','#b06d6a','#493a60'),0,187,W,69);
    // Brick paving seen in perspective, lit through gaps in the canopy.
    for(let i=0;i<9;i++){
      const y=191+i*i;
      box('#5c526e5c',72,y,756,.7);
      for(let x=110+rand()*20;x<809;x+=14+i*5) {
        box(rand()>.5?'#ffebad42':'#63295426',x,y+.7,12+i*5,2*i+.48);
      }
    }
    fill(day?'#4c557991':'#232f55a6','M64 185L334 193L229 202L326 205L275 216L385 221L156 256H63ZM603 191L862 187V249L491 255L628 243L521 226L636 218L584 202Z');
    for(let i=0;i<112;i++) {
      const x=75+rand()*760, y=194+rand()*58;
      if(abs(x-450)>60) oval(pick(['#ffd999aa','#faad7477','#231f465c']),x,y,4+rand()*22,.6+rand()*2.1,-.024);
    }
    function hedge(x,y,w,h) {
      oval(garden[0],x,y,w,h);
      for(let i=0;i<w*.29;i++) {
        const v=rand()*2-1;
        crown(x+w*v,y-h*sqrt(1-v*v)*rand(),8+rand()*11,6+rand()*9,pick([garden[0],garden[1],garden[1]]),garden[3],3);
      }
      for(let i=0;i<w*1.1;i++) {
        const v=rand()*2-1;
        const u=x+w*v,z=y-h*sqrt(1-v*v)*(rand()+.1);
        leaf(g,u,z,rand()*2.7-3,2+rand()*6,pick(garden),.3);
        if(rand()>.65) {
          const ink=pick([coral,'#f69787','#ffca95']);
          oval(ink,u,z,1.28); oval(ink,u+1.5,z-1,1.13); oval(light,u+.4,z-.6,.5);
        }
      }
    }
    hedge(235,181,117,18); hedge(686,179,124,21);
    hedge(336,194,36,12); hedge(569,194,40,12);
    function lamp(x,y) {
      box(deep,x-1.3,y-51,2.6,51);
      box(deep,x-2.6,y-9,5.2,9);
      oval(deep,x,y-56,6.3,7); oval(light,x,y-57,5.8,6.5);
      if(!day) {
        const haze=g.createRadialGradient(x,y-57,4,x,y-57,23);
        haze.addColorStop(0,'#ffc475bb'); haze.addColorStop(1,'#ffb26600');
        oval(haze,x,y-57,23);
      }
    }
    lamp(284,186); lamp(680,187);

    // The rotunda: shallow ribbed copper roof, deep frieze, tapered columns.
    g.save(); g.translate(450,0);
    const ivory=day?'#fffdf1':'#ffefd1', gold=day?'#ffd89f':'#ffbc81', blue=day?'#6c92b5':'#6682a7';
    const limestone=day?'#bcd3da':'#9eb4c9';
    oval('#1a2d4a88',17,219,133,6);
    for(let i=0;i<4;i++) {
      const r=92-i*7,y=217-i*6;
      box(blue,-r,y,2*r,5); oval(blue,0,y+5,r,3);
      box(limestone,-r,y,1.64*r,4.8); oval(limestone,-.18*r,y+4.8,.82*r,2.9);
      oval(ivory,0,y,r,4.5); oval(blue,6,y,r*.92,3.2);
      if(i>0) {
        box('#4265858a',-r*.56,y+3,1,5);
        box('#4265858a',r*.36,y+4.5,1,4.7);
      }
    }
    function column(u,y,k,front) {
      g.save(); g.translate(u,y); g.scale(k,k);
      const base=front?ivory:limestone, shadow=front?limestone:blue;
      fill(base,'M-5 2H5L6 92H-6Z');
      fill(shadow,'M1 2H5L6 92H1Z');
      fill(blue,'M4 2H5L6 92H4.9Z');
      fill(gold,'M-5 14L-4 30L-4.7 90H-6Z');
      fill('#40639044','M-5 0H5V17L-5 10Z');
      box(shadow,-7.7,90,15.4,5);
      box(base,-7.7,90,10.7,5);
      oval(base,0,90,7.3,1.6);
      box(blue,-8,95,16,1);
      box(base,-7.1,87.8,14.2,1.6);
      box(shadow,-7.5,-2,15,5);
      oval(base,0,3,6.8,2); oval(shadow,0,3,5.8,.73);
      box(base,-5.9,6,11.8,1.5);
      box(base,-8.6,-3.6,17.2,2.2);
      box(blue,-8.6,-1.8,17.2,1.15);
      g.restore();
    }
    column(-44,104,.94,false); column(44,104,.94,false);
    column(-16,105,.93,false); column(16,105,.93,false);
    // Drinking fountain.
    box('#345777',-8.7,166,17.4,32); box('#7591ac',-8.7,166,7.2,32);
    box(limestone,-8.7,166,2.2,32);
    box('#223956',-11,161,22,6); oval(limestone,0,161,11,1.6);
    box(ivory,-7,157,3.5,4); oval(gold,-5,157,2,1.2);
    box('#365774',-10.8,196,21.6,3);
    column(-60,104,.99,true); column(60,104,.99,true);
    column(-27,102,1.05,true); column(27,102,1.05,true);
    oval('#426384',0,99,72,5.5);
    fill(blue,'M-72 82Q0 75 72 82V99Q0 94 -72 99Z');
    fill(ivory,'M-72 82Q-20 77 34 80V97Q-11 94 -72 99Z');
    fill(limestone,'M24 80L53 81V98L35 97Z');
    fill(gold,'M-72 83L-65 83L-65 98L-72 99Z');
    line(ivory,2.8,'M-74 98Q0 92 74 98');
    line('#456287',1.2,'M-73 86Q0 80 73 86');
    line(limestone,2,'M-76 84Q0 78 76 84');
    line(blue,2.5,'M-79 81Q0 74 79 81');
    for(let i=-17;i<=17;i++){
      const x=i*4.15;
      box(i<8?limestone:blue,x-1.15,80+x*x*.00062,2.3,2.6);
    }
    const copper=day?'#469fa9':'#498fb3';
    fill('#224a70','M-78 79C-67 32 58 27 78 79Q0 73 -78 79Z');
    fill(copper,'M-78 79C-71 51 -28 42 -3 45Q37 47 52 77Q0 73 -78 79Z');
    fill(day?'#87cacf':'#85c0d5','M-78 79C-68 52 -26 43 -4 45Q-34 51 -43 76Z');
    fill('#ffeac4','M-78 79Q-61 47 -7 45Q-56 49 -74 79Z');
    for(const x of [-60,-41,-15,13,39,61]){
      line('#1b516fba',1.4,'M0 45Q'+x*.85+' 48 '+x+' '+(76+x*x*.0006));
      line('#c6f3edaa',.64,'M0 45Q'+x*.8+' 48 '+(x-1.2)+' '+(76+x*x*.0006));
    }
    line(ivory,3.2,'M-80 80Q0 73 80 80');
    oval('#264d70',0,45,7,1.8); oval(copper,0,43,4.4,1.6);
    box(deep,-.72,36,1.44,7); oval(gold,0,36,1.9);
    g.restore();

    layer(oak);
    seed = 236;
    const twigs=day?['#244a62','#286376','#327e78','#579c83','#8abd87']:['#142943','#183952','#21526c','#3b7684','#68aca3'];
    // Slender outer branches carry individual pairs of bay-shaped leaves.
    function spray(x,y,a,len,steps,tip) {
      const bend=(rand()-.5)*.95;
      g.strokeStyle=tip?garden[1]:bark;
      for(let i=0;i<steps;i++) {
        const last=i===steps-1, edge=i/(steps-1);
        a+=bend/steps;
        const l=len/steps;
        const u=x+cos(a)*l, v=y+sin(a)*l;
        g.lineWidth=(1.8-edge*1.33)*(tip?.67:1);
        g.beginPath(); g.moveTo(x,y); g.lineTo(u,v); g.stroke();
        const size=(.6+rand()*.4)*(tip?13:17)*(1.35-.62*edge);
        for(let side of [-1,1]){
          const color=rand()<.09?pick([coral,'#ffbe71']):twigs[Math.floor(rand()*3)+(tip?2:1)];
          leaf(g,u,v,a+side*(.45+rand()*.8),size,color,.24,true);
        }
        if(last) leaf(g,u,v,a,size,twigs[tip?4:3],.21,true);
        x=u;y=v;
      }
    }
    function bough(right) {
      g.save();
      if(right) {g.translate(W,3); g.scale(-1,1); g.translate(-16,-7);}
      g.translate(-59,0);
      for(let i=0;i<32;i++){
        const x=50+rand()*260,h=43+rand()*25;
        const y=(right?43:34)+(260-x)*.12+rand()*64-49;
        crown(x,y,21+rand()*38,h*.62,pick(twigs.slice(0,3)),twigs[3],8);
      }
      for(let i=0;i<15;i++) crown(55+rand()*151,65+rand()*88,27+rand()*21,32,twigs[1],twigs[3],6);
      fill(deep,'M88 216C143 191 180 142 149 91L93 16L127 5Q148 48 173 56C164 37 170 27 168 11L177 1C179 34 193 56 190 66Q215 63 243 41Q269 18 298 22Q272 21 251 48C217 86 183 68 189 119C194 155 163 184 207 216Z');
      fill(bark,'M158 197C156 145 209 111 155 70Q241 89 259 38Q249 60 217 72C167 92 211 139 172 176L182 198Z');
      fill(bark,'M145 172C172 139 134 117 66 99Q136 110 161 133Z');
      line(twigs[3],1.35,'M150 184C192 133 145 78 205 80C245 79 252 17 310 25');
      fill(deep,'M171 158C202 118 209 92 259 95Q299 98 335 69L348 67Q306 103 262 99C206 94 218 123 169 168Z');
      fill(deep,'M247 98Q301 63 302 22C312 44 294 63 289 70L265 96Z');
      for(let i=0;i<24;i++) {
        const x=204+rand()*119, y=17+rand()*50;
        spray(x,y,rand()*1.5-.04,22+rand()*42,5,rand()>.52);
      }
      spray(263,96,.37,49,5,false); spray(235,96,1.17,43,5,true);
      spray(297,49,-.1,right?62:80,7,true); spray(306,93,.03,42,5,true);
      spray(332,73,-.58,65,6,false); spray(315,26,.18,right?80:52,7,false);
      for(let i=0;i<16;i++) spray(88+rand()*126,66+rand()*73,rand()*1.64,38+rand()*27,5,false);
      for(let i=0;i<14;i++) {
        const x=104+rand()*166;
        crown(x,177+rand()*55,38,18+rand()*14,pick([deep,bark,garden[0]]),garden[2],5);
      }
      fill(deep,'M35 205Q214 170 323 231L390 263H59Z');
      for(let i=0;i<31;i++) {
        const x=137+rand()*196, y=215+rand()*34;
        spray(x,y,-.15-rand()*1.8,15+rand()*40,4,rand()>.59);
      }
      g.restore();
    }
    bough(false); bough(true);

    // A tiled ink tooth. The edges fade into the page on separate irregular
    // contours so the changing parallax never exposes a rectangular crop.
    const tile=sheet(147,127), pen=tile.getContext('2d'), grain=pen.createImageData(tile.width,tile.height);
    for(let i=0;i<grain.data.length;i+=4) {
      const v=rand();
      grain.data[i]=grain.data[i+1]=grain.data[i+2]=v<.5?0:255;
      grain.data[i+3]=abs(v-.5)*44;
    }
    pen.putImageData(grain,0,0);
    for(const [i,c] of [sky,plaza,oak].entries()) {
      const d=c.getContext('2d');
      d.save();
      d.setTransform(1,0,0,1,0,0); d.globalCompositeOperation='source-atop';
      d.fillStyle=d.createPattern(tile,'repeat'); d.fillRect(0,0,c.width,c.height); d.restore();
      d.globalCompositeOperation='destination-in';
      if(i===0) {
        const horizon=d.createLinearGradient(0,191,0,205);
        horizon.addColorStop(0,'#000'); horizon.addColorStop(1,'#0000');
        d.fillStyle=horizon; d.fillRect(0,0,W,H);
      }
      const shade=d.createLinearGradient(0,0,0,H);
      const margin=i===2?.03:.012;
      for(let [p,a] of [[0,0],[margin,0],[.155,1],[.825,1],[1-margin,0],[1,0]]) shade.addColorStop(p,'rgba(0,0,0,'+a+')');
      d.fillStyle=shade; d.fillRect(0,0,W,H);
      const feather=d.createLinearGradient(0,0,W,0);
      for(let [p,a] of [[0,0],[.046,0],[.11,.25],[.24,1],[.76,1],[.89,.25],[.954,0],[1,0]]) feather.addColorStop(p,'rgba(0,0,0,'+a+')');
      d.fillStyle=feather; d.fillRect(0,0,W,H);
      d.save(); d.translate(450,137); d.scale(437-i*6,151);
      const edge=d.createRadialGradient(0,0,.59,0,0,1);
      edge.addColorStop(0,'#000'); edge.addColorStop(.65,'#000c'); edge.addColorStop(1,'#0000');
      d.fillStyle=edge; d.fillRect(-2,-2,4,4); d.restore();
    }
    return {day,scale,sky,plaza,oak};
  }
  window.paintChapel = function(g,{w,h,t=0,x=0,y=0,day=false,still=false}) {
    if(!(w>0&&h>0)) return;
    const scale=max(1,min(2,Math.round(w*g.getTransform().a/W)));
    if(!cache || cache.day!==day || cache.scale!==scale) cache=print(day,scale);
    if(still) { t=3; x=y=0; }
    const a=sin(t*.75), b=cos(t*.53);
    g.save();
    g.scale(w/W,h/H);
    g.drawImage(cache.sky,6*x,2*y,W,H);
    // Two swifts riding the same current over the roof.
    g.strokeStyle=day?'#2f5470':'#163255'; g.lineCap='round';
    for(let i=0;i<2;i++) {
      const u=547+25*i+13*sin(t*.37+i)+6*x, v=46+9*i+4*cos(t*.64+i)+2*y;
      const dy=2.6+2.1*sin(t*4+i*2);
      g.lineWidth=1.5-.36*i;
      g.beginPath();
      g.moveTo(u-7,v-dy); g.quadraticCurveTo(u-2,v-dy,u,v);
      g.quadraticCurveTo(u+3,v-dy,u+7,v-dy-1); g.stroke();
    }
    g.drawImage(cache.plaza,-3*x,-y,W,H);
    // Nearby lamps answer the pointer without introducing a new hit target.
    if(!still) for(const u of [284,680]) {
      const dx=(x+1)*W/2-u, dy=y*H/2;
      const intensity=exp(-(dx*dx+dy*dy)/5100);
      if(intensity<.02) continue;
      g.save(); g.translate(u-3*x,129-y);
      g.globalAlpha*=intensity;
      const glow=g.createRadialGradient(0,0,4,0,0,42);
      glow.addColorStop(0,'#ffedb4'); glow.addColorStop(.24,'#ffcb69bb'); glow.addColorStop(1,'#ffb25500');
      g.fillStyle=glow; g.fillRect(-42,-42,84,84);
      g.fillStyle='#fffde7'; g.beginPath(); g.arc(0,0,5.5,0,tau); g.fill();
      g.restore();
    }
    g.drawImage(cache.oak,-14*x+a*1.6,-5*y+b*1.2,W,H);
    const opacity=g.globalAlpha;
    for(let i=0;i<7;i++){
      const k=(i*.381966+t*(.092+i*.0053))%1;
      const q=k*tau, p=sin(q+i*2.6);
      const u=(i%2?640:260)+38*p+37*cos(2*i)+k*30-10*x;
      const v=60+164*k-6*cos(q*2)-4*y;
      g.globalAlpha=opacity*.92*min(1,k*7,(1-k)*7);
      leaf(g,u,v,1.2+p*1.6+q,7+(i%3)*1.8,i%3===0?'#f78258':'#ffcd82',.04+.2*abs(cos(q*2)));
    }
    g.restore();
  };
})();
