/* A small instrument for the portfolio. All envelopes and the score run on
   the audio clock. Sound is synthesized locally after a visitor interacts. */
window.portfolioSound=function(){
  'use strict';
  let ctx,fx,wing,finale,bed,night,duck,master,noise,room,impulse;
  let enabled=false,musical=false,away=false,active=false,clock=null,sleep;
  let bar=0,passage=0,afterDark=false,next=0,step=0;
  const voices=new Set(),last=new Map();
  const freq=n=>440*2**((n-69)/12);
  const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
  function gain(v){
    const g=ctx.createGain();g.gain.value=v;return g;
  }
  function init(){
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return false;
    ctx=new AC({latencyHint:'interactive'});
    fx=gain(1);bed=gain(0);duck=gain(1);master=gain(0);
    // A cancelled ascent can fade without cutting other effects or music.
    wing=gain(1);wing.connect(fx);
    finale=gain(1);finale.connect(fx);
    night=gain(0);night.connect(duck);
    const sum=gain(1),comp=ctx.createDynamicsCompressor();
    comp.threshold.value=-16;comp.knee.value=8;comp.ratio.value=5;
    comp.attack.value=.003;comp.release.value=.18;
    // A final continuous soft ceiling also catches coincident transients
    // in the compressor's attack interval on very fast repeated inputs.
    const limit=ctx.createWaveShaper();
    limit.curve=Float32Array.from({length:4097},(_,i)=>.86*Math.tanh(1.64*(i/2048-1)));
    fx.connect(sum);bed.connect(duck);duck.connect(sum);
    sum.connect(comp);comp.connect(limit);limit.connect(master);master.connect(ctx.destination);
    const sr=ctx.sampleRate;
    noise=ctx.createBuffer(1,Math.ceil(sr*1.2),sr);
    let seed=871;
    const random=()=>((seed=Math.imul(seed,16807)>>>0)/2147483648-1);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=random();
    // A stereo chamber with a short pre-delay. Only a little of each
    // metal strike reaches it, so the timing window stays easy to hear.
    impulse=ctx.createBuffer(2,Math.ceil(sr*1.75),sr);
    for(let channel=0;channel<2;channel++){
      const d=impulse.getChannelData(channel);let z=0;
      for(let i=Math.round((.021+.003*channel)*sr);i<d.length;i++){
        z=.7*z+.3*random();
        d[i]=z*Math.pow(1-i/d.length,3.6);
      }
    }
    const send=gain(.18),haze=gain(.56);
    fx.connect(send);duck.connect(haze);
    room=ctx.createConvolver();room.buffer=impulse;
    send.connect(room);haze.connect(room);room.connect(sum);
    return true;
  }
  function ramp(node,v,seconds){
    const a=node.gain,t=ctx.currentTime;
    // Anchor a fresh fade now, even when the last envelope finished long ago.
    if(a.cancelAndHoldAtTime){a.cancelAndHoldAtTime(t);a.setValueAtTime(a.value,t)}
    else{const hold=a.value;a.cancelScheduledValues(t);a.setValueAtTime(hold,t)}
    a.linearRampToValueAtTime(v,t+seconds);
  }
  function hush(bus,fade=.025){
    for(const voice of voices){
      if(bus&&voice.bus!==bus)continue;
      voice.src.stop(ctx.currentTime+fade);
      voices.delete(voice);
    }
  }
  // Sine, struck triangle, or a noise burst through a moving bandpass.
  function note(hz,level,len,delay=0,shift=1,pan=0,type='sine',attack=.004,bus=fx){
    if(!active||!level||voices.size>=116)return;
    const t=ctx.currentTime+delay,end=t+len;
    const dust=type==='noise',src=dust?ctx.createBufferSource():ctx.createOscillator();
    let node=src;
    if(dust){
      src.buffer=noise;
      const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=1.25;
      src.connect(filter);node=filter;
    }else src.type=type;
    node.frequency.setValueAtTime(hz,t);
    node.frequency.exponentialRampToValueAtTime(hz*shift,end);
    const env=gain(0);node.connect(env);
    env.gain.setValueAtTime(0,t);
    env.gain.linearRampToValueAtTime(level,t+attack);
    if((bus===bed||bus===night||bus===finale)&&attack>.4){
      env.gain.linearRampToValueAtTime(level*.71,t+len*.65);
      env.gain.linearRampToValueAtTime(0,end);
    }else env.gain.exponentialRampToValueAtTime(.00001,end);
    if(pan&&ctx.createStereoPanner){
      const stereo=ctx.createStereoPanner();stereo.pan.value=pan;
      env.connect(stereo);stereo.connect(bus);
    }else env.connect(bus);
    const voice={src,bus};voices.add(voice);
    src.onended=()=>{voices.delete(voice);src.disconnect();env.disconnect()};
    src.start(t);src.stop(end+.005);
  }
  const air=(hz,level,len,delay,shift,pan=0,attack=.006,bus)=>
    note(hz,level,len,delay,shift,pan,'noise',attack,bus);
  function bell(n,level,len,delay=0,pan=0,bus){
    const f=freq(n);
    note(f,level,len,delay,.999,pan,'sine',.004,bus);
    note(f*2.003,level*.32,len*.64,delay,1.001,-pan,'sine',.004,bus);
    note(f*3.97,level*.135,len*.32,delay,.999,pan,'sine',.001,bus);
    note(f*5.32,level*.052,len*.16,delay,1,-pan,'sine',.002,bus);
  }
  function tap(delay=0,amount=1,pitch=1,pan=0){
    note(782*pitch,.097*amount,.072,delay,.54,pan,'triangle',.001);
    air(3100*pitch,.095*amount,.052,delay,.59,pan,.001);
    note(161*pitch,.095*amount,.105,delay,.68,pan,'sine',.002);
  }
  function weight(delay=0,amount=1){
    note(165,.26*amount,.38,delay,.32,0,'sine',.003);
    note(82,.16*amount,.56,delay,.74);
    air(820,.18*amount,.16,delay,.24,0,.001);
  }
  function chime(notes,level=.113,len=1.36,spacing=.083,start=0){
    notes.forEach((n,i)=>bell(n,level/(1+.12*i),len+i*.08,start+spacing*i,(i%2?1:-1)*(.08+.05*i)));
  }
  // Eight four-beat bars in D. Common tones sustain across the harmony;
  // the upper voice swaps between two broken phrases on alternate passes.
  const score=[
    [38,54,57,64,74,81],[35,50,57,61,78,74],
    [31,47,54,57,71,78],[33,52,57,62,76,69],
    [38,49,54,57,73,76],[42,49,57,64,69,78],
    [31,50,54,59,74,83],[33,52,59,61,81,76]
  ];
  // A second eight-bar phrase in the same key and tempo. The low voices
  // move in half notes. A triplet figure answers the three flight gates.
  const nocturne=[
    [35,50,57,61, 74,78,81,78,73],[31,50,54,59, 71,74,78,81,83],
    [38,49,54,57, 81,78,76,74,69],[33,52,59,61, 73,76,81,76,71],
    [42,49,57,64, 69,73,76,81,78],[40,50,55,59, 76,79,83,86,81],
    [31,47,54,57, 83,81,78,74,71],[38,50,57,64, 69,74,78,76,74]
  ];
  const nightFlight=()=>window.voyage?.rank===3&&document.documentElement.dataset.nightFlying==='true';
  function moonlight(start,beat){
    const chord=nocturne[passage++%nocturne.length];
    for(let i=0;i<4;i++){
      const side=[0,-.42,.4,-.14][i],at=start+.134*i;
      note(freq(chord[i]),i?.018:.036,5.4*beat,at,1.001,side,'sine',.76,night);
      if(i)note(freq(chord[i])*.996,.01,4.9*beat,at+.15,1.002,-side,'sine',1.07,night);
    }
    // Space the high notes unevenly, leaving room for the collect sounds.
    const steps=passage%2?[0,2,3,7,9]:[1,3,5,6,10];
    steps.forEach((pulse,i)=>{
      const at=start+pulse*beat/3,side=[-.34,.08,.42,.15,-.36][i],f=freq(chord[i+4]);
      note(f,i===2?.047:.034,2*beat,at,.999,side,'sine',.022,night);
      note(f*2.005,.008,.63,at,1,-side,'sine',.006,night);
    });
    note(freq(chord[2]),.032,1.65*beat,start+beat*2,1,-.12,'sine',.045,night);
  }
  function compose(){
    if(!active||!musical)return;
    const beat=60/69,now=ctx.currentTime;
    // Switch on the existing audio clock, including entry midway through a
    // bar. Only the incoming score keeps scheduling notes during the fade.
    const dark=nightFlight();
    if(dark!==afterDark){
      const outgoing=afterDark?night:bed;
      ramp(outgoing,0,.78);hush(outgoing,.8);
      afterDark=dark;
      ramp(dark?night:bed,.34,.86);
      next=now+.035;
    }
    if(next<now)next=now+.04;
    if(next-now>.6)return;
    if(afterDark){moonlight(next-now,beat);next+=4*beat;return}
    const chord=score[bar%score.length],alt=(bar>>3)%2;
    chord.slice(0,4).forEach((n,i)=>{
      const side=[0,-.52,.42,-.17][i],a=i?.019:.036;
      const start=next-now+i*.1;
      note(freq(n),a,beat*5.6,start,1.002,side,'sine',.94,bed);
      if(i)note(freq(n)*.997,a*.54,beat*5.32,start+.09,.999,-side,'sine',1.33,bed);
    });
    const phrase=alt?[5,3,4]:[4,5,3];
    phrase.forEach((k,i)=>{
      if(i===1&&bar%3===1)return;
      const at=next-now+beat*([.5,1.75,3][i]+(alt?.25:0));
      note(freq(chord[k]),.023-i*.003,beat*3,at,.999,i%2?.54:-.48,'sine',.065,bed);
    });
    next+=4*beat;bar++;
  }
  function syncMusic(){
    if(!active)return;
    if(musical&&clock===null){
      afterDark=nightFlight();
      ramp(afterDark?night:bed,.34,.42);next=ctx.currentTime+.04;compose();clock=setInterval(compose,240);
    }else if(!musical&&clock!==null){
      clearInterval(clock);clock=null;
      for(const bus of [bed,night]){ramp(bus,0,.22);hush(bus,.24)}
    }
  }
  function sync(){
    if(!ctx)return;
    const live=enabled&&!document.hidden&&!away;
    clearTimeout(sleep);
    if(live){
      if(ctx.state!=='running')ctx.resume().catch(()=>{});
      if(!active){
        active=true;
        ramp(master,1,.005);ramp(duck,1,.01);
        syncMusic();
      }
    }else{
      active=false;last.clear();clearInterval(clock);clock=null;
      ramp(master,0,.018);ramp(bed,0,.018);ramp(night,0,.018);hush();
      sleep=setTimeout(()=>{if(!active)ctx.suspend().catch(()=>{})},65);
    }
  }
  function enable(on,effects=true){
    try{
      if(on&&!ctx&&!init())return false;
      enabled=!!on;sync();
      // Switching off effects also stops scheduled notes during music.
      if(active){
        ramp(fx,effects?1:0,.016);
        if(!effects){hush(fx);hush(wing,.04);hush(finale);last.clear();ramp(duck,1,.045)}
      }
      return true;
    }catch{
      enabled=false;active=false;
      if(ctx)ctx.close?.()?.catch?.(()=>{});
      ctx=null;return false;
    }
  }
  function music(on){musical=!!on;syncMusic()}
  function tone(f=300,vol=.045,length=.42,shift=1.1,delay=0){
    if(!active||![f,vol,length,shift,delay].every(Number.isFinite))return;
    note(clamp(f,30,7000),clamp(vol*1.45,0,.19),clamp(length,.018,3),clamp(delay,0,3),clamp(shift,.18,2.5));
  }
  function resume(){
    if(active&&ctx&&ctx.state!=='running'&&ctx.state!=='closed')ctx.resume().catch(()=>{});
  }
  // A circular, two-phrase melody in D. Four low strings answer the
  // high line. Adjacent notes can arrive together after a fast pass.
  const melody=[74,78,81,78,76,74,71,69,74,78,83,81,78,76,73,69];
  function stringTone(index,pan,coda){
    const now=ctx.currentTime;
    const start=Math.max(now,(last.get('map-note')??-1)+.056);
    const delay=start-now;
    if(delay>1)return;
    if(coda){
      note(freq(50),.086,1.72,delay+.09);
      chime([62,69,74,78,81,86],.073,1.32,.055,delay+.075);
      return;
    }
    last.set('map-note',start);
    const i=index%melody.length,f=freq(melody[i]),beat=i%4===0;
    note(f,beat?.117:.097,1.05,delay,.999,pan,'sine',.009);
    note(f*2.005,.031,.58,delay,.998,-pan*.42,'sine',.003);
    note(f*3.012,.015,.26,delay,.99,pan,'sine',.003);
    if(beat)note(freq([50,55,47,45][i/4]),.075,1.36,delay,1,-pan*.42,'sine',.024);
  }
  // A shared D major scale. A node keeps its pitch while
  // crossing the sphere. Motion moves its sound across the stereo field.
  function mapTone(name,id,pan){
    const index=Math.abs(Math.round(Number(id)||0));
    const pitch=[62,69,74,66,76,71,78,64,81,73][index%10];
    const side=clamp(Number(pan)||0,-.7,.7);
    if(name==='map-turn'){
      // Short, damped travel notches, one per arc, never per input sample.
      tap(0,.33,.84+.042*(index%4),side);
      note(freq([62,66,69,71,74,71,69,66][index%8]),.054,.26,0,.992,side,'sine',.006);
    }else if(name==='map-select'){
      tap(0,.57,1.02,side);
      bell(pitch,.117,.97,.008,side);
      bell(pitch+7,.076,.83,.084,-side*.42);
      bell(pitch+12,.048,.7,.154,side*.3);
    }else if(name==='map-release'){
      bell(69,.062,.32,0,side);bell(62,.061,.48,.061,0);
    }else{
      bell(pitch,name==='map-tool'?.09:.073,.53,0,side);
      note(freq(pitch-12),.051,.33,.001,1,side,'sine',.009);
    }
  }
  // This one-bar reprise is an effect. It never starts the music transport.
  function homecoming(){
    hush(finale);
    ramp(finale,1,.012);
    const beat=60/69;
    for(const [pitch,side,offset,volume] of [[38,0,0,.044],[57,-.36,.08,.031],[66,.33,.19,.025],[71,-.19,.55,.016]]){
      note(freq(pitch),volume,4*beat-offset,offset,1.001,side,'sine',.64,finale);
    }
    // Echo the orbit melody. A quiet answering octave resolves over the pad.
    const phrase=[62,69,74,78,81,76,78,86];
    const pulse=[0,1,2,3,4,6,7,9];
    phrase.forEach((n,i)=>{
      const t=pulse[i]*beat/3,side=.44*Math.sin(i*1.45-.6);
      note(freq(n),i===7?.068:.078,1.51,t,.999,side,'sine',.012,finale);
      note(freq(n)*2.003,.015,.54,t,.998,-side,'sine',.004,finale);
    });
    bell(74,.052,1.24,3*beat+.064,-.17,finale);
    note(freq(50),.075,1.33,3*beat,1,0,'sine',.022,finale);
    air(540,.083,.91,2*beat,5.8,.11,.57,finale);
  }
  function cue(name,level=1,pan=0){
    if(!active)return;
    const t=ctx.currentTime;
    if(name==='ascent-cancel'){
      ramp(wing,0,.035);hush(wing,.04);
      last.delete('ascent-wing');last.delete('ascent-lift');last.delete('ascent-land');
      if(musical)ramp(duck,1,.16);
      return;
    }
    if(name==='voyage-stop'){
      ramp(finale,0,.055);hush(finale,.061);
      if(last.delete('voyage-finale')&&musical)ramp(duck,1,.26);
      return;
    }
    if(name==='map-note'||name==='map-coda'){
      stringTone(Math.abs(Math.round(level)),clamp(pan,-.7,.7),name==='map-coda');return;
    }
    const interval=name==='map-turn'?.105:name==='map-tool'?.16:name==='tick'?.055:.085;
    if(t-(last.get(name)??-1)<interval)return;
    last.set(name,t);
    if(name==='voyage-star'){
      const step=clamp(Math.round(Number(level)||1),1,10)-1;
      const f=freq([62,64,66,69,71,74,76,78,81,86][step]),side=clamp(Number(pan)||0,-.72,.72);
      note(f,.085,.65,0,.998,side,'sine',.006);
      note(f*2.002,.021,.26,0,.997,-side*.4,'sine',.003);
      return;
    }
    if(name==='voyage-route'){
      note(freq(50),.082,1.1,0,1,0,'sine',.014);
      chime([69,74,81],.079,.93,.106,.018);
      return;
    }
    if(name==='voyage-finale'){
      if(musical){
        ramp(duck,.3,.09);
        duck.gain.setValueAtTime(.3,t+2.58);
        duck.gain.linearRampToValueAtTime(1,t+3.62);
      }
      homecoming();return;
    }
    if(name.startsWith('map-')){mapTone(name,level,pan);return}
    if(name==='draft'){tap(0,.17,1+level*.12,pan);return}
    if(name==='seat'){
      tap(0,.14,1.32,pan);tap(.026,.07,.87,pan);return;
    }
    if(name==='type-set'){
      tap(0,.19,1.23,pan);tap(.045,.16,1.43,pan);tap(.082,.13,.96,pan);return;
    }
    if(name==='drop-print'||name==='snap-print'||name==='proof'){
      const chord=name==='proof'?[78,81,86]:name==='snap-print'?[74,78,81]:[66,69,74];
      tap(0,.21,1+level*.09,pan);
      bell(chord[level],.038,name==='proof'?.71:.34,.018,pan);return;
    }
    if(name==='print'){
      const n=clamp(Math.round(level),0,2);
      tap(0,.34,.88+n*.17,pan);
      bell([69,74,78][n],.048,.34,.015,pan);
      return;
    }
    if(musical&&name!=='tick'){
      ramp(duck,.36,.026);duck.gain.linearRampToValueAtTime(1,t+((name==='gold'||name==='final')?1.45:.56));
    }
    switch(name){
      // Two short folds, then a rush of air from the footer towards the left.
      // All scheduled crossings stay on the same interruptible effects bus.
      case 'ascent-wing':
        ramp(wing,1,.009);
        air(3800,.118,.106,0,.42,.33,.002,wing);
        air(1800,.134,.128,.043,2.1,.26,.007,wing);
        note(416,.047,.096,.002,.48,.26,'triangle',.002,wing);
        note(freq(62),.093,.84,.009,.999,.22,'sine',.009,wing);
        air(540,.144,.48,.067,3,.16,.134,wing);
        air(310,.195,.59,.152,5.4,-.34,.272,wing);
        note(freq(69),.047,.68,.316,1,-.23,'sine',.016,wing);
        break;
      case 'ascent-lift':{
        // Lift starts at .55 s. The lead-in ends at each gate and the
        // descending noise behind the short pluck follows the opposite wing.
        const gates=[[.08,74,-.52],[.54,78,.54],[.97,81,-.43]];
        for(const [at,key,side] of gates){
          const pre=Math.min(at,.23),hz=freq(key),strike=at-.012;
          air(430,.162,pre+.26,at-pre,7.8,side,pre-.019,wing);
          air(2180,.102,.34,at,.18,-side*.5,.013,wing);
          note(hz,.084,.99,strike,.998,side,'sine',.006,wing);
          note(hz*2.004,.022,.44,strike,.996,side*.72,'sine',.003,wing);
          note(hz*3.02,.01,.16,strike,.993,side*.47,'sine',.002,wing);
        }
        air(340,.14,.69,1,5.4,.32,.241,wing);
        break;
      }
      case 'ascent-land':
        note(freq(62),.081,1.15,0,1,.12,'sine',.012,wing);
        bell(86,.064,1.32,0,.51,wing);
        note(freq(81),.039,1.21,.068,1,.05,'sine',.013,wing);
        air(2050,.062,.36,.013,.45,.42,.026,wing);
        break;
      case 'on':tap(0,.52);chime([69,76],.092,.91,.115);break;
      case 'tick':
        tap(0,.77,[.95,1,1.125,1.25][step%4],step%2?.12:-.12);
        note(freq([76,78,81,78][step++%4]),.046,.148,.005,.998);break;
      case 'open':air(420,.145,.48,0,4);chime([62,69,76],.106,.93,.102);break;
      case 'armed':tap(0,.92,.91);chime([66,74],.103,.84,.097);break;
      case 'gate':{
        const pitch=[62,66,69,74,76,78,81,86][Math.min(7,Math.max(0,level-1))];
        bell(pitch,.105,1.14);bell(pitch+12,.046,.72,.03,.14);
        air(670,.21,.24,0,2.8);break;
      }
      case 'prepare':bell(69,.09,.33,0,-.12);bell(74,.08,.26,.125,.12);break;
      case 'align':
        tap(0,.88,1.58);bell(81,.189,.74);bell(86,.132,.83,.046,.13);
        note(587.33,.089,.43,0,1,0,'sine',.009);break;
      case 'close':case 'grasp':
        air(1690,.21,.34,0,.21,0,.039);
        note(327,.12,.33,0,.32,0,'triangle',.014);
        tap(.08,.78,1.12,-.18);tap(.148,1,.78,.18);
        if(name==='grasp'){weight(.29,.66);bell(74,.092,.84,.32)}
        break;
      case 'hit':weight(0,.73);tap(0,.89);chime([62,69,74],.128,1.1,.081,.018);break;
      case 'miss':
        note(294,.124,.64,0,.42,0,'triangle',.009);
        [.055,.266,.433,.557,.644,.71].forEach((d,i)=>tap(d,1.12-i*.108,1.22-i*.109,.26-i*.104));
        air(1760,.22,.78,.56,.12,-.24,.125);weight(1.05,.74);tap(1.19,.52,.66);break;
      case 'return':air(540,.156,.45,0,4,.1,.067);note(291,.103,.45,0,2.3);bell(76,.099,.74,.16);break;
      case 'seat':tap(0,.72,1.12);weight(0,.62);break;
      case 'gold':{
        const k=clamp(Math.round(Number(level)||1),1,3);
        const run=[[62,69,78,81],[66,73,78,81,85],[69,74,78,81,86,90]][k-1];
        air(2700,.102,.81,0,1.45,.18,.062);
        note(freq(run[0]-12),.14,1.35,.018);
        chime(run,.157,1.73,.101-.008*k,.011);
        if(k>1)bell(86,.064,1.52,.61,-.37);
        if(k===3)bell(93,.061,1.61,.72,.4);
        break;
      }
      case 'final':
        weight(0,.87);chime([69,74,78,81],.135,1.63,.12);
        weight(.58);chime([62,69,78,86],.15,2.26,.038,.58);
        chime([90,93,98],.061,1.75,.073,.87);air(2150,.19,1.05,.24,2,.32,.32);break;
      case 'release':tap(0,.66);air(650,.18,.43,0,3);note(209,.104,.37,0,1.75);break;
      case 'scan':note(486,.086,.46,0,2.16,-.3);note(973,.065,.4,.09,.54,.3);tap(.33,.58,1.44);break;
      case 'view':tap(0,.76,1.23,-.3);tap(.068,.72,1,.3);bell(78,.079,.74,.11);break;
    }
  }
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',()=>{away=true;sync()});
  window.addEventListener('pageshow',()=>{away=false;sync()});
  return {enable,music,tone,cue,resume};
};
