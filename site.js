(() => {
'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const root = document.documentElement, head = $('.mast');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const reader = $('#reader'), lab = $('#lab'), palette = $('#palette');
const query = new URLSearchParams(location.search);
let zh = query.has('lang') ? query.get('lang') === 'zh' : root.lang.startsWith('zh');
let dark = root.dataset.theme === 'dark';
const t = (en,cn) => zh ? cn : en;
const save = (key,value) => { try { localStorage.setItem('bl2-'+key, value) } catch {} };
const git = 'https://github.com/Abbott400097/';

function color() {
  root.dataset.theme = dark ? 'dark' : 'light';
  $('#theme').setAttribute('aria-pressed',String(dark));
  $('meta[name=theme-color]').content = dark ? '#080c14' : '#f8f8f6';
}
function language() {
  root.lang = zh ? 'zh-CN' : 'en';
  document.title = t('Bingxi Li — Robot Learning & Embodied AI','李秉羲 — 机器人学习与具身智能');
  all('[data-zh]').forEach(el=>{
    if (!('en' in el.dataset)) el.dataset.en = el.innerHTML;
    el.innerHTML = zh ? el.dataset.zh : el.dataset.en;
  });
  all('[data-title]').forEach(el=>{
    const label = t(...el.dataset.title.split('|'));
    el.title = label;
    el.setAttribute('aria-label',label);
  });
  $('#name').setAttribute('aria-label',t('Bingxi Li','李秉羲'));
  const sw = $('#language');
  sw.textContent = t('中','EN');
  sw.lang = t('zh-CN','en');
  sw.title = t('切换到中文','Switch to English');
  sw.setAttribute('aria-label',sw.title);
  $('#navigation').setAttribute('aria-label',t('Main','主导航'));
  $('#lab').setAttribute('aria-label',t('Hand simulator','机械手模拟器'));
  $('#keymenu kbd').textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';
}
color(); language();
$('#theme').onclick = () => { dark = !dark; color(); save('color',root.dataset.theme) };
$('#language').onclick = () => {
  zh = !zh; language(); save('lang',zh ? 'zh':'en');
  if(query.has('lang')) {const url=new URL(location.href);url.searchParams.set('lang',zh?'zh':'en');history.replaceState(history.state,'',url)}
};
const clock = new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZoneName:'short'});
function tick(){
  const now = new Date();
  $('#now').dateTime = now.toISOString();
  $('#now').textContent = clock.format(now);
}
tick();setInterval(()=>{if(!document.hidden) tick()},1000);

const menu = $('#menu'), nav = $('#navigation');
function toggle(open) {menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('visible',open)}
menu.onclick = (event) => {
 const open=!nav.classList.contains('visible');toggle(open);
 if(open&&event.detail===0)nav.querySelector('a').focus({preventScroll:true});
};
document.addEventListener('click',e => {if(!menu.contains(e.target))toggle(false)});
head.addEventListener('focusout',e=>{if(!head.contains(e.relatedTarget))toggle(false)});
const anchors = all('#navigation a').map(link=>[link,$(link.hash)]);
function section() {
  head.classList.toggle('pinned',scrollY>6);
  let active;
  for(const [a,target] of anchors) if(target.getBoundingClientRect().top <= innerHeight*.32)active=a;
  if(innerHeight+scrollY>=root.scrollHeight-2)active=anchors.at(-1)[0];
  for(const [a] of anchors){
    a.classList.toggle('active',active===a);
    if(a===active) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
section();
let pending=false;
window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;section()})}},{passive:true});
window.addEventListener('resize',()=>{section();if(innerWidth>760)toggle(false)});
if(window.IntersectionObserver&&!motion.matches){
 const appear=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(!entry.isIntersecting) return;
  entry.target.classList.add('entered'); appear.unobserve(entry.target);
 }),{rootMargin:'0px 0px -3% 0px'});
 all('.paper,.chapter-title,.profile').forEach(el=>appear.observe(el));
}

// The inline study and the full lab share one scene, including offline.
window.setLabSource=(child,options)=>{
 child.src='lab/index.html'+options;
};
function openLab(event){
 toggle(false);
 if(palette.open)palette.close();
 if(lab.open)return;
 const child=document.createElement('iframe');
 child.title=t('Shadow Hand kinematics','Shadow Hand 运动学');
 child.onload=()=>{if(lab.open)child.focus({preventScroll:true})};
 const preview=event?.currentTarget?.closest?.('.rig-scene');
 const position=preview?.querySelector('input')?.value||0;
 const options=(zh?'?lang=zh':'?lang=en')+'&v=orbit-22'+(query.has('flat')?'&flat':'')+'&gold='+(root.dataset.gold||0)+'&amber=1&at='+position;
 window.setLabSource(child,options);
 lab.showModal();
 $('#stage').replaceChildren(child);
}
all('[data-lab]').forEach(b=>b.onclick=openLab);
window.addEventListener('message',e=>{if(e.data==='close-lab'&&e.source===$('#stage iframe')?.contentWindow&&lab.open)dismiss(lab)});
lab.addEventListener('close',()=>$('#stage').replaceChildren());

// Keep the former project URLs and browser back navigation working.
const titles = {
 memory:['Action as Memory','把动作当作记忆'],
 pi0:['π₀ for Shadow Hand','π₀ 与 Shadow Hand'],
 models:['Models from scratch','从零搭建基础模型'],
 signalmap:['SignalMap','SignalMap']
};
const wrap = (tag,body)=>'<'+tag+'>'+body+'</'+tag+'>';
const p = (e,c)=>wrap('p',t(e,c)), h=(e,c)=>wrap('h3',t(e,c));
const links = paths=>'<div class="resources">'+paths.map(([url,label])=>'<a href="'+url+'">'+label+' ↗</a>').join('')+'</div>';
function table(headers,rows){
 return '<table><thead><tr>'+headers.map(s=>wrap('th',s)).join('')+'</tr></thead><tbody>'+rows.map(row=>wrap('tr',row.map(s=>wrap('td',s)).join(''))).join('')+'</tbody></table>';
}
const stories={
 memory:()=>[
   p('In a Diffusion Policy study, I kept seeing a robot stop before its first successful grasp. It had sent a command to close its fingers. What evidence did it have that it actually held the block?',
     '在一项扩散策略实验中，我反复看到机器人在第一次抓取成功前停下来。它发出了合拢手指的指令，可它凭什么判断自己已经拿到了方块？'),
   h('Hold the commands fixed','固定指令，改变结果'),
   p('I designed paired simulations that replay the same controls while changing whether the gripper actually picks up or deposits the object. The action history matches in both runs. Camera frames and the state of the robot can tell a different story.',
     '我设计了成对的仿真实验。两次回放的控制指令相同，变化的是机械爪是否真正拿起或放下了物体。动作历史一致，但相机画面和机器人自身状态可能揭示差异。'),
   p('At Georgia Tech’s Trustworthy Autonomous Systems Laboratory, I build the training and closed-loop evaluation pipelines to test how policies use these signals during long tasks. This question is still open.',
     '在佐治亚理工学院的 TASL，我搭建了训练和闭环评估流程，研究策略在长程任务中如何利用这些信号。工作仍在进行中。'),
   h('A separate benchmark','另一项基准复现'),
   p('I also reproduced two existing checkpoints on 760 paired RoboMME episodes and reviewed failures and timeouts by task.',
     '我还在 760 对 RoboMME 回合中复现了两个已有检查点，并逐项分析失败与超时。'),
   table([t('Checkpoint','检查点'),t('Task success','任务成功率')],[['π₀.₅','18.0%'],['FrameSamp+Modul','45.8%']]),
   p('These percentages describe the reference checkpoints. The Action as Memory experiments are ongoing.',
     '表中数字只描述基准检查点的表现。「把动作当作记忆」的实验仍在开展。'),
   links([['https://tasl-lab.github.io/','Georgia Tech · TASL'],['Bingxi_Li_CV.pdf',t('Research CV','研究简历')]])
 ].join(''),
 pi0:()=>[
   p('Can a robot hand with 20 actuators learn to turn a block on a single 24 GB GPU? I built a pipeline in MuJoCo to collect demonstrations, convert them to LeRobot, normalize observations and actions, fine-tune π₀ with LoRA and evaluate the resulting behavior.',
   '一张 24 GB 显卡能训练出控制 20 个执行器、转动方块的机械手策略吗？我在 MuJoCo 中采集示范，转换成 LeRobot 格式，做观测与动作归一化，用 LoRA 微调 π₀，再回到仿真里评估。'),
   h('What the loss hid','损失曲线没告诉我的事'),
   p('Guided model predictive control (MPC) brought training loss down to 0.190. In simulation, that policy still behaved almost randomly. The strongest recorded improvement came from a narrower set of reactive demonstrations.',
   '引导式模型预测控制（MPC）将训练损失降到了 0.190，但策略在仿真中的表现仍接近随机。动作分布较窄的反应式示范给出了最强的历史信号。'),
   table([t('Source','示范来源'),t('Episodes','回合'),t('Loss','损失'),t('Behavior','行为')],[
    [t('Reactive','反应式控制'),'100','0.088',t('Some progress','有进展')],
    [t('Guided MPC','引导式 MPC'),'50','0.190',t('Near random','近似随机')],
    [t('Smoothed MPC','平滑 MPC'),'252','0.760',t('Near random','近似随机')],
    [t('Random-shooting MPC','随机采样 MPC'),'500','0.790',t('Near random','近似随机')]
   ]),
   p('In the reactive run, 73% of evaluation episodes moved closer to the goal, with median progress of +0.091. That measures partial progress. The checkpoint was lost and the result remains unreproduced. Full rotation is still unsolved.',
     '历史反应式实验中，73% 的评估回合更接近目标，中位进展为 +0.091。这只衡量局部进展。检查点后来丢失，结果尚未复现，完整旋转任务也未解决。'),
   h('Does action size explain the failure?','失败与动作维数有关吗？'),
   p('I kept the random-action dataset and training recipe fixed and exposed 7, 14 or 20 coordinates. The predicted actions varied over time in all three runs. Dimension alone could not explain the failure in this test.',
     '我固定随机动作数据集和训练方法，只改变可见的动作维数。三组预测动作都随时间变化，在这次测试中，维数本身无法解释失败。'),
   table([t('Dims','维数'),t('Step 0','第 0 步损失'),t('Step 400','第 400 步损失'),t('Temporal SD','时间标准差')],[['7','0.981','0.313','0.143'],['14','2.481','0.615','0.115'],['20','4.025','0.877','0.078']]),
   h('Checking the data','核对训练数据'),
   p('Random actions helped verify the training path. A separate PPO collector in Isaac Lab produced one-frame episodes, which I could not use for learning. I also found that a missing target in the observations can make an otherwise sensible policy look broken.',
     '随机动作用来验证训练流程。另一条 Isaac Lab 的 PPO 路线只采到了单帧回合，无法用于学习。我还发现，观测中缺少目标信息也会让策略显得失效。'),
   links([[git+'openpi-dexterous-public',t('Code and log','代码与日志')],[git+'openpi-dexterous-public/blob/main/REPORT.pdf',t('Report (PDF)','报告 (PDF)')]])
 ].join(''),
 models:()=>[
  p('I wanted to follow a single number from a forward pass to a weight update. I started with scalar operations, storing their local derivatives and traversing the computation graph in reverse to accumulate gradients.',
   '我想跟踪一个数从前向传播到权重更新的全过程。于是从标量运算开始，保存局部导数，再反向遍历计算图来累积梯度。'),
  h('From one scalar to a transformer','从一个标量到 Transformer'),
  p('I built a compact GPT-style training stack in PyTorch to study attention and backpropagation. Then I used Hugging Face Transformers and PEFT to fine-tune Qwen2.5-1.5B with LoRA. The smaller trainable matrices made it possible to study adaptation while keeping the base model frozen.',
   '我用 PyTorch 搭了小型 GPT 训练流程来研究注意力机制和反向传播。随后用 Hugging Face Transformers 和 PEFT，通过 LoRA 微调 Qwen2.5-1.5B。训练小型低秩矩阵时，基础模型的参数保持冻结。'),
  links([[git+'micrograd','micrograd'],[git+'lora_qwen','lora_qwen']])
 ].join(''),
 signalmap:()=>[
  p('An event page tells you when something starts. Between classes, I also want to know what I can walk to. I built a live campus map that groups events by building and highlights what is about to start.',
    '活动页面能告诉你几点开始。课间我还想知道，走几步能赶上什么活动。于是我做了一张实时校园地图，按建筑汇总活动，突出即将开始的场次。'),
  h('Making venue names useful','把地点名称放到地图上'),
  p('The hourly importer brought in more than 580 events from five sources, including Heel Life, the UNC Calendar, Libraries and Athletics. It matched 74% to 86 buildings. Fuzzy search handles aliases, and the map draws 1,236 OpenStreetMap building footprints.',
    '系统每小时从 Heel Life、学校日历、图书馆、体育部门等五个来源刷新活动。580 多场活动中，74% 匹配到了 86 座建筑。地图绘制了 1,236 个 OpenStreetMap 建筑轮廓，并支持别名模糊搜索。'),
  p('Selecting a building lifts its footprint and opens a timeline with countdowns. The map also flags Campus Life Experience credits, so students can find eligible events.',
    '点选建筑后，对应轮廓会抬升，并显示活动时间和倒计时。地图还会标出符合 Campus Life Experience 学分要求的活动。'),
  p('The project illustration uses 34 simplified campus footprints. Building heights and event markers are illustrative.','项目插画使用了 34 个简化的校园建筑轮廓。楼高和活动标记仅作示意。'),h('Built with','技术栈'),
  wrap('p','Next.js, React, TypeScript, Prisma, SQLite, Leaflet.'),
  links([[git+'Signal-Map',t('Source code','查看代码')],['https://www.openstreetmap.org/copyright',t('Map data © OpenStreetMap contributors','地图数据 © OpenStreetMap 贡献者')]])
 ].join('')
};
function enhance(id) {
 const charts=all('.story table');
 if(!charts.length)return;
 const bar=(table,index,max)=>{
   for(const row of table.tBodies[0].rows){
     const cell=row.cells[index];
     cell.style.setProperty('--p',100*parseFloat(cell.textContent)/max+'%');
     cell.classList.add('plot');
   }
 };
 if(id==='memory'){bar(charts[0],1,100);return}
 if(id!=='pi0')return;
 bar(charts[0],2,.79);
 bar(charts[1],1,4.025);bar(charts[1],2,4.025);
 const notes = [
  t('Keyframes kept the commands in a narrower range. This was the strongest recorded signal, but the original checkpoint is gone.','关键帧让动作集中在更窄的范围。这一组的历史表现最好，但原检查点已丢失。'),
  t('Searching near a reactive prior reduced training loss. At inference the hand still behaved close to a random policy.','在反应式控制器附近搜索降低了训练损失。实际推理时，机械手的动作仍接近随机。'),
  t('Smoothing made the commands less abrupt without producing a convincing improvement in the learned policy.','平滑处理让动作衔接更流畅，但没有充分证据表明学到的策略有所改善。'),
  t('The controller itself made progress. Its demonstrations did not transfer that behavior to the learned policy.','控制器本身取得了进展，但策略没有从这些示范中学到相应的行为。')];
 const note=document.createElement('div');
 note.className='annotation';note.setAttribute('aria-live','polite');
 charts[0].after(note);
 const buttons=[...charts[0].tBodies[0].rows].map(row=>{
   const cell=row.cells[0],button=document.createElement('button');
   button.textContent=cell.textContent;
   button.setAttribute('aria-label',t('Inspect ','查看 ')+cell.textContent);
   cell.replaceChildren(button);
   return button;
 });
 buttons.forEach((b,i)=>b.onclick=()=>{
  buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)));
  const name=document.createElement('strong');name.textContent=b.textContent;
  note.replaceChildren(name,document.createTextNode(notes[i]));
 });
 buttons[1].click();
}


function detail(id) {
 if(!Object.hasOwn(stories,id))return;
 $('#reader-cat').textContent = id==='memory'?t('Research notes / Georgia Tech','研究笔记 / 佐治亚理工学院'):t('Project notes / 2026','项目笔记 / 2026');
 $('.story').innerHTML='<h2 id="reader-title">'+t(...titles[id])+'</h2>'+stories[id]();
 enhance(id);
 if(!reader.open)reader.showModal();
 reader.scrollTop=0;
}
function route(){
 const id=location.hash.slice(1);
 if(id.endsWith('-details') && Object.hasOwn(stories,id.slice(0,-8))) {detail(id.slice(0,-8));return}
 if(reader.open)reader.close();
 if(id==='skills'||id==='honors') {
   const d=document.getElementById(id);d.open=true;
   requestAnimationFrame(()=>d.scrollIntoView({block:'start'}));
 }
 if(id==='simulator')openLab();
}
all('[data-detail]').forEach(el=>el.addEventListener('click',e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 const key=el.dataset.detail;
 history.pushState({article:key},'','#'+key+'-details');
 detail(key);
}));
window.addEventListener('hashchange',route);
function dismiss(d){
 if(d===reader && history.state?.article && location.hash.endsWith('-details')) {history.back();return}
 if(d===reader||d===lab&&location.hash==='#simulator')history.replaceState(null,'',location.pathname+location.search);
 d.close();
}
all('dialog').forEach(d=>{
 d.addEventListener('cancel',e=>{e.preventDefault();dismiss(d)});
 d.querySelector('.close').onclick=()=>dismiss(d);
 d.addEventListener('click',e=>{
   if(e.target!==d)return;
   const r=d.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss(d);
 });
});
function commands(){
 if(palette.open){palette.close();return}
 if(document.querySelector('dialog[open]'))return;
 const target=$('#commands');target.replaceChildren();
 for(const [key,label,action] of shortcuts()){
  const button=document.createElement('button');button.textContent=label;
  const k=button.appendChild(document.createElement('kbd'));k.textContent=key.toUpperCase();
  button.onclick=()=>{palette.close();action()};target.appendChild(button);
 }
 palette.showModal();
}
function shortcuts(){
 return [...anchors.map(([link],i)=>['rpac'[i], link.textContent,()=>link.click()]),
  ['m',t('Catch with my hand','手势抓取'),()=>window.openMirror()],
  ['o',t('Project globe','项目星图'),()=>document.querySelector('[data-show=orbit]').click()],
  ['f',t('Air Mail','纸翼飞行'),()=>document.querySelector('[data-show=flight]').click()],
  ['s',t('Hand simulator','机械手模拟器'),openLab],
  ['v',t('Open CV','查看简历'),()=>$('.cv').click()],
  ['t',t('Toggle theme','切换主题'),()=>$('#theme').click()],
  ['l',t('Switch language','切换语言'),()=>$('#language').click()]];
}
$('#keymenu').onclick=commands;
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('visible')){toggle(false);menu.focus();return}
 if(e.target.matches('input,textarea,select')||e.isComposing)return;
 const key=e.key.toLowerCase();
 if((key==='k'&&(e.ctrlKey||e.metaKey))||((key==='/'||key==='?')&&!e.metaKey&&!e.ctrlKey)){
  if(!reader.open&&!lab.open){e.preventDefault();commands()}
  return;
 }
 if(palette.open&&!e.metaKey&&!e.ctrlKey&&!e.altKey){
  const shortcut=shortcuts().find(row=>row[0]===key);
  if(shortcut){e.preventDefault();palette.close();shortcut[2]()}
 }
});
// Each address has its own feedback timer, even when copied in quick succession.
for(const button of all('.mail-copy')){
 const row=button.closest('.mail-row'), address=row.querySelector('.address span');
 const label=button.querySelector('span');
 let reset;
 button.onclick=async()=>{
  const value=address.textContent;
  let copied=false;
  try{await navigator.clipboard.writeText(value);copied=true}
  catch{
   // Some browsers disable the Clipboard API on local file previews.
   const field=document.createElement('textarea');
   field.value=value;
   field.readOnly=true;
   field.style.cssText='position:fixed;top:0;left:-100vw;opacity:0;font-size:16px';
   document.body.append(field);
   field.select();
   try{copied=document.execCommand('copy')}catch{}
   field.remove();
   button.focus({preventScroll:true});
  }
  clearTimeout(reset);
  row.classList.toggle('mail-copied',copied);
  if(!copied){
   const range=document.createRange(),selection=window.getSelection();
   range.selectNodeContents(address);
   selection.removeAllRanges();
   selection.addRange(range);
  }
  label.textContent=copied?t('Copied','已复制'):t('Selected','已选中');
  reset=setTimeout(()=>{
   label.textContent=t(label.dataset.en,label.dataset.zh);
   row.classList.remove('mail-copied');
  },2100);
 };
}
route();
})();
