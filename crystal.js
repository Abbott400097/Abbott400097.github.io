/* Amber optical block. Glass transport is solved in the cube's own coordinates.
   No full-screen render passes or external environment textures. */
window.makeCrystal = function makeCrystal(T, size) {
  'use strict';
  const object = new T.Group();
  const uniforms = {
    side:{value:size}, clock:{value:0}, energy:{value:0}, stamp:{value:0}, award:{value:0}, wave:{value:-1}
  };
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader: `
      uniform float side;
      varying vec3 point, outward, incident;
      varying mat3 basis;
      void main() {
        point=position*(2./side);
        outward=normal;
        vec4 world=modelMatrix*vec4(position,1.);
        basis=mat3(normalize(modelMatrix[0].xyz),
                   normalize(modelMatrix[1].xyz),
                   normalize(modelMatrix[2].xyz));
        incident=(world.xyz-cameraPosition)*basis;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader: `
      varying vec3 point, outward, incident;
      varying mat3 basis;
      uniform float clock,energy,stamp,award,wave;
      const vec3 gold=vec3(1.,.59,.118);
      const vec3 fire=vec3(1.,.285,.058);
      const vec3 pearl=vec3(1.,.83,.58);

      float sat(float t) {return clamp(t,0.,1.);}
      float sq(float a) {return a*a;}
      float pow5(float a) {return a*a*a*a*a;}
      float fine(float a,float width) {return 1./(1.+sq(a/width));}
      // Integrate narrow caustics over the pixel footprint on smaller displays.
      float hairline(float a,float width){
        float w=clamp(fwidth(a)*.48,width,.05);
        return fine(a,w)*min(1.,sqrt(width/w));
      }
      float edge(vec3 p) {
        vec3 b=1.-abs(p);
        return max(0., max(min(b.x,b.y),min(max(b.x,b.y),b.z)));
      }
      // Reflection cards, soft horizon, amber strip and narrow daylight key.
      vec3 studio(vec3 d, vec3 p) {
        vec3 q=normalize(d + p*.26);
        float horizon=smoothstep(-.55,.62,q.y);
        vec3 light=mix(vec3(.002,.009,.014),vec3(.19,.22,.28),horizon);
        float strip=q.y-.26*q.x+.02*sin(clock*.43);
        light+=vec3(1.,.94,.83)*(fine(strip-.48,.032)*1.31+fine(strip-.502,.005)*3.1);
        light+=vec3(1.,.74,.44)*fine(dot(q,vec3(.83,-.25,.15))-.16,.042)*2.;
        light+=vec3(.78,.89,1.)*fine(q.x+.64,.093)*smoothstep(-.4,.51,q.y)*3.;
        return light;
      }
      // Trace refracted rays inside the solid. Total internal reflection at
      // the side faces creates the clipped triangular secondary highlights.
      // A rose strip light turns up behind alternate facets. Radiance is
      // integrated along the refracted path, never painted over the shell.
      float roseKey(vec3 sight){
        float iris=.52+.39*sin(clock*.87-.95)+.15*sin(clock*1.43-.32);
        float facing=abs(sight.x);
        float tilt=basis[1].x+.58*basis[2].y;
        float show=smoothstep(.34,1.,iris+.22*tilt+.092*facing);
        float tier=1.-.05*smoothstep(1.,2.,award)-.62*smoothstep(2.,3.,award);
        return show*tier*(1.-step(.5,abs(stamp))*(1.-step(1.5,stamp)));
      }
      vec3 transport(vec3 pos,vec3 rd,float rose) {
        const float ior=1.49;
        vec3 sum=vec3(0.);
        vec3 throughput=vec3(1.);
        for(int i=0;i<4;++i){
          vec3 dir=mix(vec3(-1.),vec3(1.),step(vec3(0.),rd));
          vec3 t=(1.-pos*dir)/max(abs(rd),vec3(.00001));
          float distanceToWall=min(min(t.x,t.y),t.z);
          pos=clamp(pos+rd*distanceToWall,-1.,1.);
          vec3 n=dir*step(t,vec3(distanceToWall));
          float incidence=sat(dot(rd,n));
          vec3 world=basis*pos;
          float latitude=dot(world,vec3(.52,.83,-.24))-.68*sin(.74*clock-.63);
          float ribbon=fine(latitude,.38)+.24*fine(latitude-.35,.15);
          float lobe=.63+.37*dot(basis*n,vec3(-.62,.59,-.49));
          float stain=sat(rose*(.018+1.14*ribbon)*lobe);
          vec3 absorption=mix(vec3(.588,.977,2.26),vec3(.63,1.22,.782),stain);
          vec3 halfTone=exp(-absorption*distanceToWall);
          float bevel=edge(pos);
          float caustic=hairline(bevel,.015)+.15*fine(bevel,.11);
          float streak=hairline(bevel-.055,.006);
          float sun=sat(.5+.5*dot(basis*n,vec3(-.26,-.75,-.48)));
          throughput*=halfTone;
          vec3 exitRay=refract(rd,-n,ior);
          float transmission=step(.4,dot(exitRay,exitRay))*(.96-.96*pow5(1.-incidence));
          float hot=sat(.48-.56*world.y+.26*world.x);
          float band=fine(.78*world.x-.35*world.z+.53*world.y-.38*sin(.47*clock),.35);
          // A darker field makes room for focused paths and trapped light.
          float cap=smoothstep(.12,.81,dot(basis*n,vec3(.31,.68,.2)));
          float sweep=.32+.68*sin(world.y*1.62+world.z*.48+clock*.18);
          float surface=dot(world,vec3(-.61,1.,.37))+.72+sin(clock*.25)*.28;
          float lightwell=fine(surface,.121)+.17*fine(surface-.27,.027);
          float shard=1.-smoothstep(.025,.18,abs(dot(world,vec3(.67,.93,.44))-.32));
          vec3 light=fire*(.022+sun*sun*.18)+gold*(.04+4.1*hot*hot*hot)*(.14+1.17*band);
          light+=gold*(.13+.87*hot)*(lightwell*3.85+shard*.45+.24*sweep);
          light+=vec3(1.,.83,.43)*cap*.61;
          // A refracted rim from the blue-black environment on the upper half.
          light+=vec3(.26,.59,.94)*fine(world.y+world.x*.39-.42,.032)*.31;
          light+=vec3(1.,.79,.2)*studio(basis*exitRay,world)*.74;
          vec3 ruby=vec3(.82,.048,.425);
          light*=mix(vec3(1.),vec3(.95,.61,1.12),stain);
          light+=ruby*stain*(.83+1.24*band+.56*lightwell);
          vec3 tint=mix(gold,ruby,stain*.86);
          sum+=throughput*(transmission*light+tint*(caustic*2.2+streak*.64)*(.34+hot));
          throughput*=1.-transmission;
          rd=reflect(rd,n);
        }
        return sum;
      }

      // Trace minute inclusions across a pair of internal focal planes. These
      // turn with the glass, rather than tracking viewport coordinates.
      float flecks(vec3 p,vec3 rd,float plane) {
        vec3 s=p+rd*plane;
        vec2 cells=vec2(dot(s,vec3(.82,.16,.53)),dot(s,vec3(-.23,.97,.15)))*13.;
        vec2 cell=floor(cells);
        vec3 hashValue=fract(vec3(cell.xyx)*vec3(.1031,.1030,.0973)+plane);
        hashValue+=dot(hashValue,hashValue.yzx+33.33);
        vec3 r=fract((hashValue.xxy+hashValue.yzz)*hashValue.zyx);
        float lum=smoothstep(.88,1.,r.z)*(.52+.48*sin(clock*1.25+r.x*23.));
        float d=length(fract(cells)-.5-(r.xy-.5)*.67);
        float attenuation=1.-smoothstep(.65,.99,max(abs(s.z),max(abs(s.x),abs(s.y))));
        return lum*attenuation*fine(d,.041);
      }
      // The inner cut is a suspended octahedron. In its local frame each
      // opposing pair of triangular faces is one slab, |x ± y ± z| <= r.
      vec4 cuts(vec3 p){
        return vec4(p.x+p.y+p.z,p.x+p.y-p.z,p.x-p.y+p.z,-p.x+p.y+p.z);
      }
      vec3 inclusion(vec3 glass,vec3 origin,vec3 ray,float wash,float keyLight,out float coverage){
        vec3 viewRay=basis*ray;
        // Tip the long axis off the block's axes so the jewel cuts
        // diagonally across them as the assembly turns.
        const mat2 tilt=mat2(.921061,.389418,-.389418,.921061);
        origin.yz=tilt*origin.yz;ray.yz=tilt*ray.yz;
        float angle=.34+.21*clock;
        mat2 turn=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
        origin.xz=turn*origin.xz;
        ray.xz=turn*ray.xz;
        origin.y-=.028*sin(clock*1.36);
        origin.y*=.89;ray.y*=.89;
        vec4 q=cuts(origin),d=cuts(ray);
        d=mix(vec4(-1.),vec4(1.),step(vec4(0.),d))*max(abs(d),vec4(.0001));
        const float radius=.519;
        vec4 u=(radius-q)/d,v=(-radius-q)/d;
        vec4 lo=min(u,v),hi=max(u,v);
        float enter=max(max(lo.x,lo.y),max(lo.z,lo.w));
        float leave=min(min(hi.x,hi.y),min(hi.z,hi.w));
        float chord=leave-enter;
        float aa=clamp(fwidth(chord)*.52,.009,.064)+.026*(1.-smoothstep(.0,1.,award));
        coverage=smoothstep(-aa,aa,chord);
        vec3 hit=origin+ray*enter;
        vec3 normal=sign(hit)*vec3(.59847,.53264,.59847);
        vec3 n=normal;
        n.xz=vec2(dot(turn[0],normal.xz),dot(turn[1],normal.xz));
        n.yz=vec2(dot(tilt[0],n.yz),dot(tilt[1],n.yz));
        n=basis*n;
        float key=dot(n,normalize(vec3(-.53,.81,.48)));
        float fill=dot(n,normalize(vec3(.83,-.46,.27)));
        float shade=sat(.27+.67*key+.13*max(0.,fill)+.12*(1.-sat(chord))+.22*hit.y);
        // Keep half-lit facets distinct under the same filmic shoulder
        // as the outer glass. The thick centre absorbs more of the key.
        shade=shade*shade*(.42+.58*shade)*(.98-.32*sat(chord));
        float edgeDist=min(abs(hit.x),min(abs(hit.y),abs(hit.z)));
        float ridge=hairline(edgeDist,.0055);
        float flash=pow(sat(dot(reflect(viewRay,n),
                                normalize(vec3(-.33,.67,.65)))),19.);
        // Each catch increases the density of this same cut. A nearly
        // clear champagne crystal starts out showing the glass behind it.
        vec3 stepMix=smoothstep(vec3(0.,1.,2.),vec3(1.,2.,3.),vec3(award));
        vec3 champagne=mix(vec3(.093,.043,.017),vec3(.99,.54,.208),shade);
        vec3 ivory=mix(vec3(.151,.09,.067),vec3(1.38,1.13,.92),shade);
        vec3 rose=mix(vec3(.127,.018,.048),vec3(1.27,.214,.395),shade);
        vec3 sun=mix(vec3(.267,.073,.004),vec3(1.96,1.22,.051),shade);
        vec3 body=mix(mix(mix(champagne,ivory,stepMix.x),rose,stepMix.y),sun,stepMix.z);
        vec3 accent=mix(vec3(.94,.54,.19),pearl,stepMix.x);
        accent=mix(mix(accent,vec3(1.,.17,.32),stepMix.y),gold,stepMix.z);
        // Thin tips transmit more of the room light and take a fine highlight.
        float density=.41+dot(stepMix,vec3(.26,.12,.14));
        // Let the facets on the far side show through the first two cuts.
        vec3 farHit=abs(origin+ray*leave);
        float backEdge=min(farHit.x,min(farHit.y,farHit.z));
        float backlight=fine(backEdge,.019)*smoothstep(.0,.26,chord);
        float depth=smoothstep(.0,.81,chord);
        body+=pearl*backlight*(1.-density)*.164;
        // The amber floor reflects in the downward-facing rose facets.
        float bounce=sat(.16-.61*n.y-.36*hit.y);
        body+=gold*(stepMix.y-stepMix.z)*bounce*(.089+.15*backlight);
        body*=1.-.24*depth*(1.-density);
        // The far side of the stone picks up the same light as the
        // inner wall. An opposing facet catches a moving pearl highlight.
        vec3 reflected=reflect(viewRay,n);
        float plane=dot(reflected,vec3(.76,-.35,.54));
        float streak=fine(plane-.58*cos(clock*.87),.32);
        float gleam=fine(dot(reflected,vec3(-.47,.65,.59))-.4*sin(clock*1.16),.155);
        float blush=keyLight*(.26+.57*streak+.27*sat(.5+.5*n.y));
        vec3 berry=mix(vec3(.33,.014,.086),vec3(1.68,.22,.58),.28+.72*shade);
        body=mix(body,berry,blush*(1.-.55*stepMix.x+.35*stepMix.y-.64*stepMix.z));
        body+=vec3(1.,.46,.35)*blush*backlight*.21;
        body+=mix(pearl,vec3(1.,.61,.7),blush)*gleam*(.072+.155*streak);
        vec3 gloss=mix(accent,pearl,.48);
        body+=gloss*(.18*ridge+.106*fine(chord,.052)+.32*flash+.12*wash);
        body*=.77+.23*exp(-.72*max(enter,0.));
        glass+=accent*fine(chord,.125)*(.017+.081*density*density);
        body+=glass*(.08+.116*sat(chord));
        return mix(glass,body,coverage*density*(.52+.48*smoothstep(.0,.24,chord)));
      }
      void main() {
        vec3 n=normalize(outward);
        vec3 rd=normalize(incident);
        vec3 p=clamp(point,-.99999,.99999);
        vec3 world=basis*p;
        vec3 wn=basis*n;
        float cosine=sat(dot(-rd,n));
        float fresnel=.039+.961*pow5(1.-cosine);
        vec3 glassRay=refract(rd,n,1./1.49);
        float rose=roseKey(rd);
        vec3 transmitted=transport(p,glassRay,rose);
        vec3 reflected=studio(basis*reflect(rd,n),world);
        float height=sat(.5+.38*world.y);
        float rim=edge(p);
        float bevel=1.-smoothstep(.018,.052,rim);
        float lightAngle=dot(wn,normalize(vec3(-.5,.82,.54)));
        float foot=sat(.28-.67*world.y);
        float fragment=fine(world.x*.73+world.y*.34+.27*world.z-.28*sin(clock*.47),.31);
        vec3 c=transmitted;
        float sink=1.-smoothstep(-.19,1.,.43+.63*world.y-.38*world.x+.25*wn.y);
        c*=.24+sink*.82;
        c+=fire*(.01+.0087*height+.27*foot*fragment);
        float wash=fine(world.x+.34*world.y-(wave-.32)*5.,.29)*smoothstep(0.,.18,wave);
        // Refraction through a thin sleeve, then back into the lower-index
        // cavity. The tiny lateral displacement changes from face to face.
        float sleeve=.093/max(.35,-dot(glassRay,n));
        float coverage;
        c=inclusion(c,p+glassRay*sleeve,rd,wash,rose,coverage);
        c=mix(c,reflected*(.24+sink*.82),fresnel*.40);
        c+=gold*(.13+energy*.22)*fine(rim,.062);
        c+=pearl*sq(sat(.56+.58*lightAngle))*(.089+.28*energy)*bevel;
        c+=pearl*hairline(rim-.044,.0045)*(.16+.79*fragment);
        c+=gold*hairline(rim-.069,.0045)*.17;
        c+=pearl*(flecks(p,glassRay,.59)+flecks(p,glassRay,1.08))*(.64+.85*energy);
        c+=fire*sq(sat(.48+dot(wn,vec3(.5,.33,-.17))))*.09;
        c+=vec3(1.,.84,.62)*pow(sat(dot(basis*reflect(rd,n),normalize(vec3(-.51,.6,.65)))),130.)*1.2;
        // Fine alignment marks laser etched near the corners.
        vec3 b=1.-abs(p);
        float nearestCorner=max(max(b.x,b.y),b.z);
        float ticks=step(.095,nearestCorner)*(1.-smoothstep(.115,.29,nearestCorner));
        c+=pearl*.57*hairline(rim-.098,.0045)*ticks;
        c+=pearl*.33*hairline(rim-.123,.003)*fine(nearestCorner-.13,.043);
        // Soft edge dye, confined to the bevel. Cooler natural reflections
        // on the flats remain visible between successful catches.
        float width=clamp(fwidth(rim)*.58,.011,.052);
        float border=1.-smoothstep(.062-width,.062+width,rim);
        float key=sat(.47+.43*lightAngle+.09*foot);
        vec3 copper=mix(vec3(.54,.116,.043),vec3(1.18,.31,.115),key);
        vec3 yellow=mix(vec3(.69,.29,.018),vec3(1.33,.85,.073),key);
        vec3 lacquer=mix(copper,yellow,smoothstep(1.,2.,award));
        float stroke=smoothstep(.0,1.,award)*border;
        lacquer+=pearl*(hairline(rim-.051,.004)*.068+wash*.16);
        c=mix(c,lacquer,stroke*.97);
        c+=vec3(.004,.006,.012);
        c=pow(max(c,vec3(.0001)),vec3(1.06,1.07,1.05));
        c*=.98+energy*.34+.026*sin(clock*1.4);
        // Recompose the amber spectrum after refraction. Keep white speculars.
        vec3 lit=c;
        if(stamp>.5&&stamp<1.5) lit=vec3(c.b*.92+c.g*.032,c.r*.93,c.g*.66+c.r*.48);
        else if(stamp<-.5) lit=vec3(c.r*1.12,c.g*.25+c.b*.37,c.b*.98+c.r*.095);
        // A hit or miss briefly tints the shell, keeping the earned cut.
        gl_FragColor=vec4(mix(lit,c,coverage),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const body=new T.Mesh(new T.RoundedBoxGeometry(size,size,size,4,size*.023),material);
  body.name='Optical block';
  object.add(body);

  // Camera-facing diffraction at the eight polished corners. The block and
  // the hand depth-test these highlights like any other part of the scene.
  const vertices=[],coords=[],seeds=[];
  let index=0;
  for(let x of [-1,1]) for(let y of [-1,1]) for(let z of [-1,1]){
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
      vertices.push(x*size*.492,y*size*.492,z*size*.492);
      coords.push(u,v);
      seeds.push(index);
    }
    index++;
  }
  const corners=new T.BufferGeometry();
  corners.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  corners.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
  corners.setAttribute('seed',new T.Float32BufferAttribute(seeds,1));
  const glints=new T.Mesh(corners,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
    vertexShader:`
      uniform float side,clock,energy;
      attribute float seed;
      varying vec2 coord;
      varying float power;
      void main() {
        vec4 p=modelViewMatrix*vec4(position,1.);
        float s=side*length(modelMatrix[0].xyz);
        float pulse=.5+.5*sin(seed*2.73+clock*(1.32+seed*.11));
        power=.015+.023*energy+.235*pow(pulse,5.);
        p.z+=.025*s;
        p.xy+=uv*s*(.41+.12*energy);
        coord=uv;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 coord;
      varying float power;
      void main(){
        vec2 p=abs(coord);
        float d=length(p);
        float star=exp(-p.x*156.-p.y*6.1)+exp(-p.y*167.-p.x*3.9);
        float light=power*(star*.47+exp(-d*22.)*1.22+exp(-d*5.5)*.22);
        gl_FragColor=vec4(mix(vec3(1.,.48,.19),vec3(1.,.94,.76),min(1.,2.*light)),min(1.,light));
      }`
  }));
  object.add(glints);
  const halo=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
    vertexShader:`
      varying vec2 coord;
      uniform float side;
      void main(){
        float s=side*length(modelMatrix[0].xyz);
        vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
        p.xy+=position.xy*s*4.;
        p.z-=s*.65;
        coord=uv*2.-1.;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 coord;
      uniform float energy,stamp;
      void main(){
        float r=dot(coord,coord);
        float softness=(exp(-10.*r)*.24+exp(-4.9*r)*.035)*(1.-smoothstep(.55,1.,r));
        vec3 glow=stamp>1.5?vec3(1.,.79,.13):stamp>.5?vec3(.17,1.,.87):stamp<-.5?vec3(1.,.13,.27):vec3(1.,.48,.164);
        gl_FragColor=vec4(glow,softness*(1.+energy*.61));
      }`
  }));
  halo.frustumCulled=false;
  object.add(halo);
  return {object,update(time,energy=0,grade=0,award=0,wave=-1) {
    uniforms.wave.value=wave;
    uniforms.award.value=award;
    uniforms.stamp.value=grade;
    uniforms.clock.value=time;
    uniforms.energy.value=Math.max(0,Math.min(1,energy));
  }};
};
