/* Spatial study of a five-finger tendon hand. Units are millimetres. */
window.buildManipulator = function(T) {
  const V=T.Vector3, D=Math.PI/180, TAU=2*Math.PI;
  const axisY=new V(0,1,0);
  const grp=(parent,x=0,y=0,z=0)=>{const o=new T.Group();if(parent)parent.add(o);o.position.set(x,y,z);return o};
  const model=grp(), wrist=grp(model), palm=grp(wrist), fore=grp(model);
  const metal=(color,roughness,metalness=.93)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const porcelain=metal(0xe0e2ec,.19,.81), silver=metal(0xb8bdd0,.17), pin=metal(0xeae5df,.105,.96), tin=metal(0x8a93a6,.30);
  const steel=metal(0x303545,.33),carbon=metal(0x141922,.42,.45),pad=metal(0x151824,.53,.2),gap=metal(0x050609,.51,.32);
  const copper=metal(0xff7130,.32,.69), led=new T.MeshBasicMaterial({color:0xffb877,toneMapped:false});
  function mesh(parent,geo,material,x,y,z){
    const o=new T.Mesh(geo,material);o.position.set(x,y,z);parent.add(o);return o;
  }
  const box=(p,x,y,z,w,h,d,r,m)=>mesh(p,new T.RoundedBoxGeometry(w,h,d,2,r),m,x,y,z);
  const cyl=(p,x,y,z,r,h,m,ax='y',n=32,r2=r)=>{
    const o=mesh(p,new T.CylinderGeometry(r,r2,h,n),m,x,y,z);
    if(ax==='x')o.rotation.z=Math.PI/2;
    if(ax==='z')o.rotation.x=Math.PI/2;return o;
  };
  const sphere=(p,x,y,z,w,h,d,m)=>{
    const o=mesh(p,new T.SphereGeometry(1,20,14),m,x,y,z);
    o.scale.set(w,h,d);return o;
  };
  function pipe(p,pts,r,m,detail=13){
    const curve=new T.CatmullRomCurve3(pts.map(v=>new V(...v)));
    mesh(p,new T.TubeGeometry(curve,detail,r,8,false),m,0,0,0);
  }
  function screw(p,x,y,z,r=1.3,ax='z'){
    for(const [rad,h,m,n] of [[1.23,.26,gap,18],[1,.43,pin,18],[.55,.51,steel,6]])
      cyl(p,x,y,z,r*rad,h,m,ax,n);
  }
  function hinge(p,x,y,z,r,w,ring=false){
    cyl(p,x,y,z,r,w,carbon,'x');
    for(let s of [-1,1]){
      const outer=dir=>x+s*(w/2+dir);
      cyl(p,outer(0),y,z,.985*r,.72,silver,'x');
      cyl(p,outer(.42),y,z,.81*r,.4,steel,'x');
      cyl(p,outer(.7),y,z,.7*r,.44,ring?copper:pin,'x');
      cyl(p,outer(.98),y,z,.56*r,.32,tin,'x');
      cyl(p,outer(1.17),y,z,.32*r,.24,gap,'x',6);
      cyl(p,outer(1.3),y,z,.19*r,.12,pin,'x',6);
      if(r>7)for(let i=0;i<5;i++){
        const a=i*TAU/5;
        cyl(p,outer(1.19),y+r*.69*Math.cos(a),z+r*.69*Math.sin(a),.46,.16,gap,'x',8);
      }
    }
  }
  // Long sheathed forearm, concentric machined collars, visible steel pull cables.
  cyl(fore,0,-170,0,22,282,carbon,'y',48,31);
  for(let j=0;j<20;j++){
    const a=TAU*j/20;
    const pts=[[-12,15,0],[-42,22,.01],[-72,24,.04],[-107,26,.22],[-163,28,.33],[-270,33,.54]].map(([y,r,k])=>[r*Math.cos(a+k),y,r*Math.sin(a+k)]);
    pipe(fore,pts,j%4===1?2.8:2.2,[silver,steel,carbon,pin][j%4],28);
  }
  for(let [y,r,h,m,r2] of [[-217,37,134,porcelain,40],[-150,37,4,steel],[-146,37,5,pin,36],[-126,33,38,steel,37],[-112,34,9,tin],[-105,33.3,3,gap],[-102,32,2,pin],[-99,31.9,4,steel],[-96,31,1.3,led],[-94,31,2,copper],[-91,30,4,tin],[-87,29,3,pin],[-84,29,5,steel],[-39,27,8,steel],[-35,28,2,pin],[-32,29,4,porcelain],[-28,29,2,gap],[-26,29,1.7,copper],[-23,29.5,5,tin],[-18,28,5,steel],[-16,28,1,pin],[-12,25,6,carbon,27]]){
    cyl(fore,0,y,0,r,h,m,'y',56,r2||r);
  }
  for(let j=0;j<12;j++){
    const panel=grp(fore);panel.rotation.y=TAU*j/12;
    box(panel,0,-128,33,15.6,38,5.8,1.8,j%4===1?tin:porcelain);
    screw(panel,0,-116,35.95,1.9);
    box(panel,0,-134,36,2.4,12,.5,.22,steel);
    box(panel,0,-43,26,8,7,4,1,steel);
    screw(panel,0,-43,28,1.3);
  }
  sphere(fore,0,0,0,23,21,19,steel);
  for(const s of [-1,1]){
    box(fore,s*20,-10,0,7.5,26,25,3.5,tin);
    for(let j=-1;j<=1;j++)pipe(fore,[[17*s,-32,j*9],[23*s,-17,j*10],[27*s,4,j*10],[29*s,14,j*9]],1.95,j?carbon:pin);
  }
  hinge(fore,0,0,0,14,48,true);
  // Sculpted chassis and layered palm.
  const shape=new T.Shape();
  shape.moveTo(-19,0);shape.quadraticCurveTo(-35,13,-33,37);shape.lineTo(-39,78);
  shape.quadraticCurveTo(-40,97,-12,97);shape.quadraticCurveTo(31,97,38,80);
  shape.lineTo(33,30);shape.quadraticCurveTo(30,5,18,0);shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth:13,bevelEnabled:true,bevelThickness:3.3,bevelSize:2.4,bevelSegments:4});
  mesh(palm,geo,tin,0,0,-8);
  box(palm,0,31,3,56,52,20,8,silver);
  box(palm,0,35,11,45,40,10,5,steel);
  for(let j=-1;j<2;j++)box(palm,j*14,36,16,12,32,5,2.4,pad);
  for(let j=0;j<10;j++)box(palm,-13.5+3*j,13,13,1.1,9,.6,.25,gap);
  box(palm,0,21,-10,53,34,9,4,porcelain);
  for(let sign of [-1,1]){
    const side=grp(palm,sign*30,38,0);side.rotation.z=-sign*.12;
    box(side,0,0,0,12,54,28,5,porcelain);
    box(side,sign*6,1,1,1,35,15,.46,steel);
    box(side,sign*6.6,0,1,.54,27,10,.25,tin);
    for(let y of [-19,20])screw(side,sign*6.7,y,0,1.85,'x');
    for(let j=0;j<3;j++){
      pipe(palm,[[17*sign,-5,-10+j*9],[27*sign,10,-12+j*10],[35*sign,26,-14+j*9],[38*sign,52,-12+j*10],[35*sign,78,-11+j*10]],1.36,j===2?silver:carbon);
    }
  }
  const fingers=[];
  for(let n=0;n<5;n++){
    const thumb=n===4,sign=n<2?-1:1;
    const x=[-32,-10.5,11,32,-26][n], y=[94,98,95,87,25][n];
    const lens=[[44,26,23],[48,28,25],[45,26,23],[38,22,20],[36,32,25]][n];
    if(!thumb){
      const base=grp(palm,x,y-22,0);
      base.rotation.z=-x*.003;
      box(base,0,0,1,19,40,26,5,porcelain);
      box(base,0,0,13,16,35,10,4,pad);
      box(base,0,0,-11,16,38,9,3.8,silver);
      for(let j=-1;j<=1;j++)pipe(palm,[[x*.62,7,-12],[x*.76,31,-15],[x*.91+j*4,52,-15],[x+j*4,y-20,-17],[x+j*4,y,-8]],1.45,j?steel:pin);
      screw(base,0,9,-15.55,1.5);
      for(let side of [-1,1]){
        if ((n===0&&side===-1)||(n===3&&side===1)) {
          box(base,side*9.65,0,.1,.68,31,16,.33,steel);
          box(base,side*10.1,0,.1,.25,26,13,.12,tin);
          for(let e of [-1,1])screw(base,side*10.25,e*11,0,1.34,'x');
          for(let t=-3;t<=3;t++)box(base,side*10.32,2.1*t,1,.35,.67,8,.17,carbon);
        }
      }
      for(let k=0;k<6;k++)box(base,0,-13+3*k,18.05,12,.45,.36,.18,steel);

    } else {
      sphere(palm,x,y,12,15,18,15,tin);
      box(palm,-22,35,17,22,37,15,7,pad);
      for(let i=0;i<9;i++)box(palm,-23,28+2.6*i,24.4,14,.46,.56,.14,steel);
      for(let f of [-1,1])pipe(palm,[[-21,7,f*6],[-32,16,f*9],[-39,35,f*12],[-42,54,f*11],[-41,66,f*10]],1.05,pin);
      screw(palm,-41,22,13,1.75,'x');
    }
    const base=grp(wrist,x,y,thumb?16:0);
    const planes=[];let pivot=base;
    for(let j=0;j<3;j++){
      const seg=grp(pivot,0,j?lens[j-1]:0,0);
      const r=[8.55,7.35,6.65][j]*(thumb?1.18:n===3?.87:1), l=lens[j], tip=j===2;
      hinge(seg,0,0,0,r*1.05,r*2.1,j===0&&n===4);
      cyl(seg,0,l*.48,0,r*.88,l*.91,steel,'y',20);
      box(seg,0,l*.50,-.5,r*2.05,l-r*1.12,r*1.84,r*.73,porcelain);
      box(seg,0,l*.51,r*.68,r*1.85,l-r*1.47,r*.88,r*.4,pad);
      if(tip){
        sphere(seg,0,l-3,0,r*1.01,r*1.05,r,carbon);
        box(seg,0,l*.74,-r*.66,1.6*r,l*.63,r*.77,r*.35,silver);
        box(seg,0,l*.77,r*.61,r*1.84,l*.65,r,2.95,pad);
        for(let a=0;a<6;a++)box(seg,0,l-1-a*1.54,r*1.13,r*1.44,.44,.44,.2,steel);
      } else {
        const d=grp(seg,0,0,0);
        box(d,0,l*.5,-r*.91,r*1.47,l-1.04*r,r*.6,1.9,silver);
        for(let side of [-1,1]){
          pipe(d,[[side*r*.76,4,-r*.62],[side*r*.89,l*.32,-r*.86],[side*r*.89,l*.68,-r*.86],[side*r*.76,l-4,-r*.62]],.75,pin,8);
          if(j===0){
            box(d,side*r*1.022,l*.50,0,.59,l*.46,5,.28,steel);
            box(d,side*r*1.06,l*.50,0,.39,l*.37,2.8,.18,tin);
            for(let dx of [-1,1])screw(d,side*r*1.05,l*.50+dx*l*.19,0,1.15,'x');
          }
        }
        screw(d,0,l*.5,-r*1.23,1.15);
      }
      pivot=seg;planes.push(seg);
    }
    fingers.push({base,planes,tip:grp(pivot,0,lens[2],0)});
  }
  // Bake the rigid parts of each bone together. The kinematic hierarchy remains independent.
  function bake(part){
    const groups=new Map();
    function collect(g){
      for(const o of [...g.children]){
        if(o.isMesh){
          o.updateWorldMatrix(true,false);
          const mat=new T.Matrix4().copy(part.matrixWorld).invert().multiply(o.matrixWorld);
          const raw=o.geometry,geo=raw.index?raw.toNonIndexed():raw;
          geo.applyMatrix4(mat);
          if(!groups.has(o.material))groups.set(o.material,[]);
          groups.get(o.material).push(geo);g.remove(o);
          if(geo!==raw)raw.dispose();
        }else collect(o);
      }
    }
    collect(part);
    groups.forEach((geos,m)=>{
      const geo=T.mergeGeometries(geos,false);
      const chunk=mesh(part,geo,m,0,0,0);chunk.castShadow=true;chunk.receiveShadow=true;
      for(const g of geos)g.dispose();
    });
  }
  // Bake non-articulating subassemblies without absorbing other links.
  bake(fore);bake(palm);
  fingers.forEach(({planes})=>planes.forEach((seg,i)=>{
    if(i<2)seg.remove(planes[i+1]);
    bake(seg);
    if(i<2)seg.add(planes[i+1]);
  }));
  const joints=[];
  const attitude=new T.Euler();
  let tracking=false;
  // Solve the instrument's links in palm space. A single reflection on the
  // root changes chirality, including the housings, pads and exposed cables.
  function mirror(frame){
    tracking=true;
    wrist.scale.x=1;
    model.quaternion.copy(frame.rotation);
    model.scale.set(frame.side*frame.scale,frame.scale,frame.scale);
    wrist.quaternion.identity();
    attitude.setFromQuaternion(frame.rotation,'ZXY');
    // The forearm follows most of a large turn. The remainder is taken
    // up by the wrist, keeping the cuff and linkage around a shared pivot.
    fore.rotation.set(-.38*Math.sin(attitude.x),0,-.48*frame.side*Math.sin(attitude.z),'XYZ');
    joints[0]=-fore.rotation.z;joints[1]=-fore.rotation.x;
    joints[19]=attitude.y*frame.side;
    fingers.forEach(({base,planes},i)=>{
      const {spread,twist,fold}=frame.digits[i];
      base.rotation.set(0,0,spread,'ZYX');
      planes.forEach((o,k)=>o.rotation.set(fold[k],k===0?twist:0,0,'XYZ'));
      if(i<4){
        const j=2+3*i;
        joints[j]=-spread;joints[j+1]=fold[0];joints[j+2]=fold[1]+fold[2];
      }else{
        joints[14]=spread;joints[15]=twist;
        for(let k=0;k<3;k++)joints[16+k]=fold[k];
      }
    });
  }
  function pose(t,amount,fx,fy,roll,mix,compression=0){
    if(tracking){
      tracking=false;
      model.scale.setScalar(1);
      wrist.scale.x=1;
      fore.rotation.x=0;
      fingers[4].planes[0].rotation.y=0;
    }
    // The four fingers cradle the block before the opposing thumb seats it.
    const grip=.79*amount;
    wrist.rotation.set((fy*5+Math.sin(t*.85)*2.1-6*grip-4*compression)*D, (11*fx+Math.sin(t*.54)*5)*D,(fx*3+Math.cos(t*.57)*2.4)*D,'YXZ');
    joints[0]=wrist.rotation.z;joints[1]=wrist.rotation.x;
    fingers.forEach(({base,planes},i)=>{
      const thumb=i===4;
      const flutter=4.6*Math.sin(t*1.25-i*.92)+3.6*Math.cos(t*.78+i*.83);
      const delay=[.095,.028,.005,.052,.165][i];
      const local=Math.max(0,(amount-delay)/(1-delay));
      const g=local*(.91+.09*local)*[.847,.784,.787,.845,.812][i];
      const curl=g+(1-amount)*(.052*fy+flutter*.013+mix*.11*Math.sin(t*2+i));
      const follow=g*4*(1-amount);
      if(!thumb){
        const splay=[-14,-4,6,17][i]*(1-.75*g)-fx*2.4*(1-amount);
        base.rotation.z=-splay*D;
        const angles=[9+i*3.4+curl*38+follow*4,15+i*3.25+curl*39-follow*4,11+i*1.7+curl*26-follow*7];
        planes.forEach((o,j)=>o.rotation.x=angles[j]*D);

        const idx=2+3*i;
        joints[idx]=splay*D;joints[idx+1]=angles[0]*D;joints[idx+2]=(angles[1]+angles[2])*D;
      }else{
        base.rotation.set(0,(20+g*11)*D,(50-17*g)*D,'ZYX');
        const angles=[28+curl*23,17+curl*23-follow*3,14+curl*26-follow*6];
        planes.forEach((o,j)=>o.rotation.x=angles[j]*D);
        joints[14]=base.rotation.z;joints[15]=base.rotation.y;joints[16]=angles[0]*D;joints[17]=angles[1]*D;joints[18]=angles[2]*D;joints[19]=wrist.rotation.y;
      }
    });
  }
  // In play the palm faces up, while each link still follows its own
  // measured joint. The last few degrees make room for the solid block.
  const stops=[[57,63,40],[53,65,36],[52,62,35],[57,57,38]];
  function cradle(frame,weight,seat,load){
    tracking=true;
    wrist.scale.x=frame.side;
    const mix=(a,b,k)=>a+(b-a)*k;
    const bounded=(v,a,b)=>Math.min(b,Math.max(a,v));
    fingers.forEach(({base,planes},i)=>{
      const {spread,fold,twist}=frame.digits[i],thumb=i===4;
      const splay=thumb?bounded(spread,-.28,1.35):spread;
      const openness=1-seat*(thumb?.83:.74);
      base.rotation.z=mix(base.rotation.z,splay,weight*openness);
      if(thumb){
        base.rotation.y*=1-weight*openness;
        planes[0].rotation.y=twist*weight*openness;
      }
      planes.forEach((seg,j)=>{
        const ref=seg.rotation.x;
        // Retain a slight supporting curve even with straight fingers.
        const bent=thumb ? fold[j]+[7,4,2][j]*D :
          fold[j]*.87+(j===0?7+i*1.7:j===1?10:5)*D;
        const stop=thumb?ref:stops[i][j]*D;
        const atContact=stop+.3*bounded(bent-stop,-.47,.36);
        // A fast fist should close around the incoming cube, never through it.
        const room=mix(bent,Math.min(bent,ref+7*D),load);
        const measured=mix(room,atContact,seat);
        seg.rotation.x=mix(ref,measured,weight);
      });
      if(thumb){
        joints[14]=base.rotation.z;
        joints[15]=base.rotation.y+planes[0].rotation.y;
        for(let j=0;j<3;j++)joints[16+j]=planes[j].rotation.x;
      }else{
        const offset=2+i*3;
        joints[offset]=-base.rotation.z;
        joints[offset+1]=planes[0].rotation.x;
        joints[offset+2]=planes[1].rotation.x+planes[2].rotation.x;
      }
    });
  }
  return {model,wrist,fore,palm,fingers,pose,mirror,cradle,joints};
};
