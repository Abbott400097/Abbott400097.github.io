/* The 810 × 760 fallback exposures use the original pose cameras. Each compact
   record stores seven projected corners relative to the centre, a visible-edge
   mask, a radius and the portions hidden behind the fingers. No camera, readback
   or WebGL is needed to apply a finish to an existing still. */
(()=>{
 'use strict';
 const packed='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';
 const edgePairs=[[1,2],[2,3],[3,4],[4,5],[5,6],[6,1],[0,1],[0,3],[0,5]];
 let maps;
 function geometry(){
   const bytes=atob(packed);
   let cursor=0;
   const byte=()=>bytes.charCodeAt(cursor++);
   const rows=()=>Array.from({length:byte()},()=>[byte(),byte(),byte()]);
   function read(){
     const xy=()=>.8*(byte()-128);
     const corners=Array.from({length:7},()=>[xy(),xy()]);
     const edges=byte()+256*byte(),radius=byte()/3;
     return {corners,edges,radius,gaps:rows(),shadow:rows()};
   }
   const take=()=>Array.from({length:byte()},read);
   const orbit=take(),capture=take(),xray=take(),holdScan=take(),spill=take(),win=take();
   return {orbit,capture,xray,holdScan,spill,win,spillScan:spill,winScan:win};
 }
 const unit=x=>Math.min(1,Math.max(0,x));
 function ease(x){x=unit(x);return x*x*(3-2*x)}
 const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
 const color=(a,b,k)=>'rgb('+mix(a,b,k).map(Math.round).join(',')+')';
 // Display-space shadow, light and ridge colours for the four cuts.
 // The 2D exposures have already passed through the filmic curve.
 const cuts=[
   [[125,74,38],[255,213,153],[255,219,163]],
   [[161,115,88],[255,248,238],[255,250,245]],
   [[135,39,72],[255,154,184],[255,206,215]],
   [[177,92,6],[255,241,102],[255,249,179]]
 ];
 const opacities=[.39,.68,.78,.90];
 // The three visible panes fold the same ribbon of light at their
 // shared edges. Inset each pane to preserve the bevel in the exposure.
 function refraction(ctx,data,sweep,strength){
   const {corners,radius:r}=data;
   for(let j=1;j<=5;j+=2){
     const face=[corners[0],corners[j],corners[j+1],corners[j===5?1:j+2]];
     const x=(face[0][0]+face[2][0])*.5,y=(face[0][1]+face[2][1])*.5;
     const dx=face[1][0]-face[0][0],dy=face[1][1]-face[0][1];
     const area=Math.abs(dx*(face[3][1]-face[0][1])-dy*(face[3][0]-face[0][0]));
     if(area<r*r*.06)continue;
     const bend=x/r*.37-y/r*.22;
     const axis=.68+bend*.55;
     const band=(sweep*.98-bend*.58)*r;
     const sx=band*Math.cos(axis),sy=band*Math.sin(axis);
     const width=1.12*r;
     const ux=width*Math.cos(axis),uy=width*Math.sin(axis);
     const wet=ctx.createLinearGradient(sx-ux,sy-uy,sx+ux,sy+uy);
     wet.addColorStop(0,'#9b295400');
     wet.addColorStop(.23,'#a82c6744');
     wet.addColorStop(.46,'#e4408d99');
     wet.addColorStop(.63,'#fb699c75');
     wet.addColorStop(.69,'#ffc5998b');
     wet.addColorStop(.77,'#f48d7135');
     wet.addColorStop(1,'#ffca8a00');
     ctx.beginPath();
     for(const [u,v] of face)ctx.lineTo(x+.947*(u-x),y+.947*(v-y));
     ctx.closePath();
     ctx.globalAlpha=strength*(.52+.48*ease(area/(r*r*1.8)))*(.84-.14*y/r);
     ctx.fillStyle=wet;ctx.fill();
   }
 }
 // Rebuild the three projected axes from the camera-facing corner. Each
 // axis has two antipodal tips. Only facets facing the viewer are painted.
 function jewel(ctx,data,scan,gold,wash,shift){
   const {radius:r,corners}=data;
   if(!r)return;
   const [a,b,c]=[1,3,5].map(i=>corners[0].map((u,j)=>(u-corners[i][j])/(1.94*r)));
   const cross=(u,v)=>Math.abs(u[0]*v[1]-u[1]*v[0]);
   const axes=[a,b,c].map((v,i)=>{
     const z=cross([b,c,a][i],[c,a,b][i]);
     const length=Math.hypot(...v,z)||1;
     return [v[0]/length,v[1]/length,z/length];
   });
   const scale=[.514,.575,.514],faces=[];
   for(let k=0;k<8;k++){
     const sign=axes.map((_,i)=>k&(1<<i)?1:-1);
     const normal=[0,1,2].map(j=>axes.reduce((total,v,i)=>total+v[j]*sign[i]/scale[i],0));
     if(normal[2]<=0)continue;
     const len=Math.hypot(...normal)||1;
     const key=(-normal[0]*.48-normal[1]*.76+normal[2]*.45)/len;
     const light=unit(.32+.7*key+.1*wash);
     const glint=unit(.35+(.82*normal[0]-.25*normal[1]+.46*normal[2])/len);
     const points=axes.map((v,i)=>[r*scale[i]*sign[i]*v[0],r*scale[i]*sign[i]*v[1]]);
     faces.push({points,light,glint,depth:normal[2]});
   }
   ctx.save();
   if(!scan&&data.shadow.length){
     const d=r*.586/15;
     ctx.beginPath();ctx.rect(-r,-r,2*r,2*r);
     for(const [y,l,h] of data.shadow)ctx.rect((l-15.5)*d,(y-15.5)*d,(h-l)*d,d);
     ctx.clip('evenodd');
   }
   const tier=Math.max(0,Math.min(2,Math.floor(gold))),t=ease(gold-tier);
   const [shadow,light,ridge]=cuts[tier].map((rgb,i)=>mix(rgb,cuts[tier+1][i],t));
   const amber=ease(gold-1)-ease(gold-2);
   const density=opacities[tier]+(opacities[tier+1]-opacities[tier])*t;
   ctx.lineJoin='round';ctx.lineWidth=.7;
   for(const {points,light:f,glint} of faces.sort((l,h)=>l.depth-h.depth)){
     ctx.beginPath();
     for(const xy of points)ctx.lineTo(...xy);
     ctx.closePath();
     const gradient=ctx.createLinearGradient(0,-r*.53,0,r*.53);
     const flare=shift*(.16+.84*glint)*(1-.43*ease(gold)+.31*ease(gold-1));
     const lit=mix(shadow,light,unit(f+.17));
     gradient.addColorStop(0,color(lit,[255,188,169],flare*.56));
     gradient.addColorStop(.36,color(mix(shadow,light,unit(f+.04)),[255,187,153],flare*.47));
     gradient.addColorStop(.60,color(mix(shadow,light,unit(f-.03)),[246,80,146],flare*.68));
     const base=mix(shadow,light,unit(f-.15));
     gradient.addColorStop(1,color(mix(base,[177,50,99],flare*.88),[255,173,79],amber*(1-f)*.28));
     ctx.globalAlpha=density;
     ctx.fillStyle=gradient;ctx.fill();
     ctx.globalAlpha=density*(.36+.17*wash);
     ctx.strokeStyle=color(ridge,[255,255,255],wash*.22);ctx.stroke();
   }
   ctx.restore();
 }
 function edging(ctx,data,scan,gold,wash){
   if(gold<=0)return;
   const f=ease(gold-1),r=data.radius;
   const ink=ctx.createLinearGradient(-r,-r,r,r);
   ink.addColorStop(0,color([255,166,116],[255,232,136],f));
   ink.addColorStop(.63,color([240,121,79],[255,208,67],f));
   ink.addColorStop(1,color([215,93,54],[239,168,42],f));
   ctx.beginPath();
   for(let i=0;i<edgePairs.length;i++){
     if(!(data.edges&(1<<i)))continue;
     const [a,b]=edgePairs[i],[x,y]=data.corners[a],[u,v]=data.corners[b];
     let start=0;
     function segment(stop){
       if(stop<=start)return;
       ctx.moveTo(x+(u-x)*start/48,y+(v-y)*start/48);
       ctx.lineTo(x+(u-x)*stop/48,y+(v-y)*stop/48);
     }
     if(!scan)for(const [edge,low,high] of data.gaps){
       if(edge!==i)continue;
       segment(Math.max(0,low-.45));start=high+.45;
     }
     segment(48);
   }
   ctx.lineCap='round';
   ctx.globalAlpha=ease(gold)*.91;
   ctx.strokeStyle=ink;ctx.lineWidth=r*.061;ctx.stroke();
   ctx.globalAlpha*=.17+wash*.32;
   ctx.strokeStyle='#fff6cd';ctx.lineWidth=r*.021;ctx.stroke();
 }
 function overlay(back){
   if(!maps)maps=geometry();
   const canvas=document.createElement('canvas');
   const ctx=canvas.getContext('2d');
   if(!ctx)return ()=>{};
   canvas.width=1215;canvas.height=1140;
   canvas.id='flat-print';canvas.setAttribute('aria-hidden','true');
   canvas.style.pointerEvents='none';
   back.after(canvas);
   let latest=null,last='';
   function paint(){
     if(!latest||!back.complete||!back.naturalWidth)return;
     const {frame,m,k,gold,wash,step,key}=latest;
     if(last===key||back.currentSrc!==frame.src)return;
     last=key;
     const data=maps[m]?.[k],scan=m==='xray'||m.endsWith('Scan');
     ctx.clearRect(0,0,1215,1140);
     if(!data||frame.cy<-.16||frame.cy>1.16)return;
     ctx.save();
     ctx.setTransform(1.5,0,0,1.5,1215*frame.cx,1140*frame.cy);
     // Fade the wide reflection before any fingers cross the glass.
     // Win and spill stills already carry their own outcome colours.
     const free=m==='orbit'||m==='xray';
     const yaw=free?k/(maps[m].length-1)*2-1:0;
     const pass=free?1:m==='capture'||m==='holdScan'?1-ease(k/6):0;
     const sweep=Math.sin(step/24*.95-.95+yaw*1.72);
     const shift=pass*ease(1.22-Math.abs(sweep)*1.21)*(1-.81*ease(gold-2));
     if(shift>.004&&!data.gaps.length)refraction(ctx,data,sweep,shift);
     jewel(ctx,data,scan,gold,wash,shift);
     edging(ctx,data,scan,gold,wash);
     ctx.restore();
   }
   back.addEventListener('load',paint);
   return (frame,m,k,state)=>{
     const gold=state.gold||0,t=state.wave??-1;
     const wash=t<0?0:Math.exp(-(((t-.32)/.115)**2));
     const changing=m==='orbit'||m==='xray'||((m==='capture'||m==='holdScan')&&k<6);
     const step=changing&&!state.still?Math.floor((state.poseTime||0)*24):0;
     const key=m+k+'/'+step+'/'+Math.round(gold*255)+'/'+Math.round(wash*60);
     if(latest?.key===key)return;
     latest={frame,m,k,gold,wash,step,key};
     paint();
   };
 }
 let image,update;
 window.flatPrint=(back,frame,m,k,state)=>{
   if(image!==back){image=back;update=overlay(back)}
   update(frame,m,k,state);
 };
})();
