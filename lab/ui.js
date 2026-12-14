// The interface is independent of WebGL, so the kinematics and controls work offline in 2D too.
(() => {
  const zh = new URLSearchParams(location.search).get('lang') === 'zh';
  const L = (en,cn) => zh ? cn : en;
  const el = id => document.getElementById(id);
  const level = Math.max(0,Math.min(3,Number(new URLSearchParams(location.search).get('gold'))||0));
  document.documentElement.dataset.gold=String(level);
  const turn = el('turn'), tele = el('teleop'), sound = el('sound'), slider = el('time'), tip = el('tip');
  if (zh) {
    document.documentElement.lang = 'zh-CN';
    document.title = 'Shadow Hand · 运动学演示';
    document.querySelectorAll('[data-zh]').forEach(s => s.textContent = s.dataset.zh);
    for(const [id,txt] of Object.entries({sim:'交互式机械手，使用方向键改变视角',reset:'重置',traces:'指尖轨迹',time:'旋转进度（毫秒）',sound:'声音'})){
      el(id).setAttribute('aria-label',txt);
      if(el(id).title) el(id).title=txt;
    }
  }
  if(new URLSearchParams(location.search).get('cover')==='1'){
    const hero=document.querySelector('.hero');
    hero.classList.add('cover');
    hero.inert=true;
  }
  const views=[...document.querySelectorAll('[data-view]')];
  document.querySelector('.views').setAttribute('aria-label',L('Camera view','相机视角'));
  views.forEach(button=>button.onclick=()=>window.handSim.view(button.dataset.view));
  window.labView=key=>views.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.view===key)));
  el('traces').onclick=()=>window.handSim.paths();
  const dial=document.querySelector('.sweep');
  el('sweep-ticks').innerHTML=Array.from({length:37},(_,i)=>'<path d="M10 82H'+(i%9?6:1)+'" transform="rotate('+(i*5)+' 68 82)"/>').join('');
  const dialText=dial.querySelector('text');
  const sweep=dial.querySelector('.fill');
  const groups = {WR:2, FF:3, MF:3, RF:3, LF:4, TH:5};
  document.querySelector('.hud-bars').innerHTML=Object.entries(groups).map(([label,n])=>'<div><b>'+'<i></i>'.repeat(n)+'</b><small>'+label+'</small></div>').join('');

  let audio, gain, osc;
  sound.addEventListener('click', async () => {
    try {
      if (!audio) {
        audio = new AudioContext();
        gain = audio.createGain(); gain.gain.value = 0; gain.connect(audio.destination);
        osc = audio.createOscillator(); osc.type='triangle'; osc.frequency.value=95;
        osc.connect(gain); osc.start();
      }
      await audio.resume();
      const on = sound.getAttribute('aria-pressed') !== 'true';
      sound.setAttribute('aria-pressed',on);
      sound.querySelector('use').setAttribute('href',on?'#soundOn':'#mute');
      if (on) ping();
      else gain.gain.setTargetAtTime(0,audio.currentTime,.01);
    } catch { sound.hidden = true; }
  });
  const ping = () => {
    if(!audio || sound.getAttribute('aria-pressed')!=='true') return;
    const node=audio.createOscillator(), vol=audio.createGain(), t=audio.currentTime;
    node.frequency.value=623; node.connect(vol);vol.connect(audio.destination);
    vol.gain.setValueAtTime(.045,t); vol.gain.exponentialRampToValueAtTime(.0001,t+.19);
    node.start(); node.stop(t+.2);
  };
  window.siteSound={ping};
  let lastPhase, lastTurn, lastManual, lastTime, lastAngle;
  window.labUpdate = (ms,running,manual,angle,speed,travel) => {
    if (lastManual !== manual) {
      lastManual=manual;
      tele.setAttribute('aria-pressed',manual); slider.disabled=manual;
      tip.querySelector('use').setAttribute('href',manual?'#control':'#orbit');
      tip.querySelector('span').textContent=manual ? L('Down to grasp · Slide sideways to select a finger','向下握合，左右移动切换手指') : L('Drag to orbit · Tap the hand to turn','拖动视角，点击手掌转动方块');
    }
    const phase=manual?L('Manual','手动'):!ms?L('Ready','待机'):ms<750?L('Grasp','抓取'):ms<1850?L('Rotate','旋转'):ms<2700?L('Release','松开'):L('Done','完成');
    if (phase!==lastPhase){
      if (running && phase===L('Rotate','旋转')) ping();
      lastPhase=phase;el('phase').textContent=phase;
    }
    const state=running?'pause':ms>0&&ms<2700?'resume':'turn';
    if(lastTurn!==state){
      lastTurn=state;
      turn.querySelector('use').setAttribute('href',running?'#pause':'#spin');
      turn.querySelector('span').textContent=running?L('Pause','暂停'):state==='resume'?L('Resume','继续'):L('Turn 90°','旋转 90°');
    }
    if(lastTime!==ms) {
      lastTime=ms;
      const a=travel/90;
      dialText.textContent=Math.round(a*90)+'°';
      sweep.style.strokeDasharray=(a*100)+' 100';
      slider.setAttribute('aria-valuetext',phase+' · '+(ms/1000).toFixed(2)+L(' seconds',' 秒'));
      slider.value=ms; slider.style.setProperty('--pct',ms/27+'%');
      el('elapsed').firstChild.nodeValue=(ms/1000).toFixed(2)+' ';
    }
    if(lastAngle!==angle) {
      lastAngle=angle;
      el('ro-cube').textContent=(Math.round(angle)%360)+'°';
    }
    if(audio && osc && sound.getAttribute('aria-pressed')==='true'){
      const t=audio.currentTime, s=Math.min(1,speed/2550);
      osc.frequency.setTargetAtTime(75+110*s,t,.07);
      gain.gain.cancelScheduledValues(t);
      gain.gain.setTargetAtTime(.025*s,t,.025);
      gain.gain.setTargetAtTime(0,t+.075,.04);
    }
  };
  tele.onclick=()=>window.handSim.setTeleop(!window.handSim.teleop);
  el('reset').onclick=()=>window.handSim.reset();
  slider.oninput=()=>window.handSim.scrub(+slider.value);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape') { e.preventDefault(); if(window.parent===window) window.handSim.reset(); else window.parent.postMessage('close-lab','*'); }
    if(e.target===el('sim') && (e.key==='Enter'||e.key===' ')){ e.preventDefault(); window.handSim.turn(); }
  });
})();
