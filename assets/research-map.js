// Public project registry. Keep ids stable across renames and reordering.
// 'native' is reserved for pages with bespoke demos already in index.html.
// New rows can use 'build', 'selected' or 'orbit'. See README for examples.
window.networkWorks = [
  {
    id: 'pi0', section: 'native',
    name: 'π₀ × Shadow Hand', zh: 'π₀ 与 Shadow Hand',
    en: 'I fine-tuned π₀ on one 24 GB GPU. Even when training loss fell, the hand still struggled to turn a block in its palm.',
    cn: '我用一张 24 GB 显卡微调了 π₀。训练损失降了下来，机械手却依然很难在掌中转动方块。',
    link: '#pi0-details',
    tools: ['MuJoCo', 'Shadow Hand', 'LeRobot', 'OpenPI', 'LoRA', 'VLA', 'MPC', 'Camera frames']
  },
  {
    id: 'memory', section: 'native',
    name: 'Action as Memory', zh: '把动作当作记忆',
    en: 'I replay the same commands in two simulations. When only one gripper lifts the block, can the policy tell which one succeeded?',
    cn: '我在两组仿真中回放相同的指令。如果只有一只机械爪拿起了方块，策略能分辨出哪一次成功了吗？',
    link: '#memory-details',
    tools: ['VLA', 'Camera frames', 'Joint states']
  },
  {
    id: 'ideal', section: 'native',
    name: 'Dexterous manipulation', zh: '灵巧操作',
    en: 'At UNC’s IDEAL Lab, I added camera views to DexBench and helped record demonstrations for more than ten tasks.',
    cn: '在北卡教堂山的 IDEAL 实验室，我给 DexBench 接入了多视角相机，并参与录制了十多项任务的遥操作示范。',
    link: '#ideal',
    tools: ['Isaac Lab', 'Shadow Hand', 'DexBench', 'Vision Pro', 'Camera frames']
  },
  {
    id: 'models', section: 'native',
    name: 'Models from scratch', zh: '从零搭建基础模型',
    en: 'I built a scalar autograd engine and a small GPT training loop, then fine-tuned Qwen2.5 with LoRA.',
    cn: '我先写了一个标量自动微分引擎，搭建小型 GPT 的训练流程，再用 LoRA 微调 Qwen2.5。',
    link: '#models-details',
    tools: ['Python', 'Autograd', 'PyTorch', 'Qwen', 'LoRA']
  },
  {
    id: 'signalmap', section: 'native',
    name: 'SignalMap', zh: 'SignalMap 校园活动地图',
    en: 'What can I walk to between classes? I matched UNC events from five sources to campus buildings and refreshed the map hourly.',
    cn: '课间走几步，能赶上什么活动？我把五个来源的活动匹配到校园建筑，每小时更新一次地图。',
    link: '#signalmap-details',
    tools: ['TypeScript', 'Leaflet', 'OpenStreetMap', 'Search']
  },
  {
    id: 'human-atlas', section: 'native',
    name: 'Human Atlas', zh: '人类名人堂',
    en: 'I built a bilingual directory where you can look up chess standings, Nobel Prizes and creative credits on their own terms.',
    cn: '我做了一个中英双语的人物索引，国际象棋排名、诺贝尔奖和作品署名各自保留原有的记录方式。',
    link: 'https://abbott400097.github.io/human-atlas/',
    tools: ['Python', 'JavaScript', 'Lichess', 'Search']
  },
  {
    id: 'twin', section: 'native',
    name: 'Local AI Twin', zh: 'Twin · 本地 AI 分身',
    en: 'My AI twin runs locally. It can recall a previous conversation and look up passages in my files.',
    cn: '我的 AI 分身在本地运行，能回忆先前的对话，也能从我的文档里找出相关段落。',
    link: 'https://github.com/Abbott400097/Twin',
    tools: ['Python', 'Ollama', 'Qwen', 'Mem0', 'Qdrant', 'LlamaIndex', 'Search']
  },
  {
    id: 'video-frame-boost', section: 'native',
    name: 'Video Frame Boost', zh: 'Video Frame Boost 视频补帧',
    en: 'I built a browser extension that fills gaps between video frames and lets viewers adjust playback sharpness.',
    cn: '我做了一个浏览器扩展，在相邻视频帧之间生成中间帧，观看时还能调节画面锐度。',
    link: 'https://github.com/Abbott400097/Realtime-Video-Frame-Boost',
    tools: ['JavaScript', 'Canvas', 'Interpolation']
  },
  {
    id: 'mirror', section: 'native',
    name: 'Hand Mirror', zh: '手势镜像',
    en: 'The hand on this site can follow your fingers. Close your hand as the rings meet to catch the cube.',
    cn: '网站里的机械手能跟着你的手指动。等两个圆环重合时握拳，就能抓住方块。',
    link: '#mirror',
    tools: ['Three.js', 'MediaPipe', 'Camera frames', 'JavaScript', 'Web Audio']
  },
  {
    id: 'flight', section: 'native',
    name: 'Air Mail', zh: '纸翼飞行',
    en: 'Fly a paper plane across the archipelago. Find letters, collect island stamps and unlock the night sky.',
    cn: '驾驶纸飞机探索群岛，在岛上寻找信封、收集邮票，解锁夜航。',
    link: '#flight',
    tools: ['JavaScript', 'Canvas', 'Web Audio']
  },
  {
    id: 'gripper-handoffs', section: 'orbit', pull: 'uni-robot-agent', diagram: 'handoff',
    subject: ['Robot control', '机器人控制'], metric: '56',
    outcome: ['runs with direct control alone. No false handoffs detected.', '次仅用直接控制的测试，交接误报为零。'],
    name: 'Gripper handoffs', zh: '夹爪控制权交接',
    en: 'When did the robot switch from a learned policy to direct control? My tool reads saved runs and counts only commands the gripper executed.',
    cn: '策略模型何时把夹爪交给直接指令控制？我写了一个离线分析工具，从运行记录里找出交接时刻，只统计实际执行的指令。',
    link: 'https://github.com/Open-RUA/uni-robot-agent/pull/67',
    tools: ['Python', 'MuJoCo', 'Robot trajectories']
  },
  {
    id: 'tet-untangle', section: 'orbit', pull: 'NeDO', diagram: 'tetra',
    subject: ['Mesh repair', '网格修复'], metric: '11,497',
    outcome: ['cells repaired across ten synthetic meshes. All 60,000 ended with positive signed volume.', '个单元得到修复。十组合成网格的 60,000 个单元，有向体积最终全部为正。'],
    name: 'Untangling a mesh', zh: '修复翻转网格',
    en: 'A mesh can look fine from the outside even when cells have flipped inside out. My method moves only interior vertices to repair them.',
    cn: '表面看似完好，内部的四面体却可能已经翻转。我提交的修复方法只移动内部顶点，边界保持不动。',
    link: 'https://github.com/zhojyu/nedo/pull/20',
    tools: ['PyTorch', 'Mesh geometry', 'L-BFGS']
  },
  {
    id: 'closed-mesh-sdf', section: 'orbit', pull: 'tinyNeDO', diagram: 'field',
    subject: ['GPU simulation', 'GPU 仿真'], metric: '74,088',
    outcome: ['interior voxels correctly identified on the test cube, up from zero. That’s every voxel inside.', '个内部体素全部识别正确。原先的算法一个也没识别出来。'],
    name: 'Inside the cube', zh: '立方体的内与外',
    en: 'Skipping triangles punched holes in a collision mesh. I processed all 6,912 faces of a test cube in five GPU batches to keep the surface closed.',
    cn: '跳过部分三角面会让碰撞网格出现孔洞。我把测试立方体的 6,912 个三角面分成五批交给 GPU，保留完整表面。',
    link: 'https://github.com/wrong-nebula/tinyNeDO/pull/22',
    tools: ['WebGPU', 'Mesh geometry', 'Signed distance fields']
  },
  // Add new projects here. Omit section for Independent builds.
  // { id: 'your-slug', section: 'selected', name: 'Title', zh: '标题',
  //   en: 'What changed?', cn: '做出了什么改进？', year: '2027',
  //   link: 'https://example.org/demo/', tools: ['Python', 'PyTorch'] },
];

window.networkTools = {
  'Robot trajectories': ['I reconstruct control changes from a sequence of execution receipts.', '我通过连续的执行回执还原控制权的变化。'],
  'Mesh geometry': ['The orientation of triangles and tetrahedra determines which side is inside.', '三角面和四面体的朝向决定哪一侧是内部。'],
  'L-BFGS': ['I use this optimizer to move interior vertices away from inverted configurations.', '我用这个优化器调整内部顶点，消除单元翻转。'],
  'WebGPU': ['I accumulate triangle contributions across GPU dispatches in the browser.', '我在浏览器中分批执行 GPU 计算，累积每个三角面的贡献。'],
  'Signed distance fields': ['Distance measures how far a point is from the surface. Its sign tells us whether the point is inside.', '距离表示点离表面有多远，符号表示点在内部还是外部。'],
  'MuJoCo': ['I measured how far the hand turned a block toward its target in simulation.', '我在仿真中测量机械手把方块朝目标姿态转动了多少。'],
  'Shadow Hand': ['I tested whether π₀ could coordinate all 20 actuators to turn a block.', '我测试了 π₀ 能否协调全部 20 个执行器来转动方块。'],
  'LeRobot': ['I converted demonstrations into datasets of images, hand states and actions.', '我把示范转成包含图像、机械手状态和动作的数据集。'],
  'OpenPI': ['I adapted π₀ for the hand and compared 7, 14 and 20 action dimensions.', '我为机械手适配了 π₀，比较了 7、14 和 20 维动作。'],
  'LoRA': ['I fine-tuned π₀ and Qwen2.5 while keeping their base weights frozen.', '我在冻结基础权重的情况下微调了 π₀ 和 Qwen2.5。'],
  'Isaac Lab': ['I tuned joint stiffness, damping and force limits on the simulated hand.', '我调节了仿真机械手的关节刚度、阻尼和驱动力限制。'],
  'DexBench': ['I added camera views so the policy could see each grasp from several angles.', '我接入了多台相机，让策略能从不同角度观察同一次抓取。'],
  'Vision Pro': ['I helped record teleoperated demonstrations for more than ten manipulation tasks.', '我参与录制了十多项灵巧操作任务的遥操作示范。'],
  'VLA': ['I study how vision-language-action policies use past actions and visual evidence.', '我研究视觉语言动作策略如何利用动作历史和画面中的线索。'],
  'MPC': ['I compared guided, smoothed and random-shooting controllers as sources of demonstrations.', '我比较了引导式、平滑和随机采样三种模型预测控制器生成的示范。'],
  'Camera frames': ['I compare what a robot can see with what it can infer from its past commands.', '我比较机器人从相机画面和历史指令中分别能获得哪些信息。'],
  'Joint states': ['I test whether the robot’s own state helps it detect a missed grasp.', '我测试机器人能否借助自身的关节状态判断有没有抓空。'],
  'Python': ['I use Python to train models, build Human Atlas and run my local AI twin.', '我用 Python 训练模型、构建人类名人堂，也用它运行本地 AI 分身。'],
  'Autograd': ['I wrote a scalar engine that walks the computation graph backward to accumulate gradients.', '我写了一个标量自动微分引擎，反向遍历计算图来累积梯度。'],
  'PyTorch': ['I built a small GPT training loop to study attention and backpropagation.', '我搭建了小型 GPT 训练流程，用来研究注意力机制和反向传播。'],
  'Qwen': ['I fine-tuned Qwen2.5-1.5B and used Qwen3-4B for my local AI twin.', '我微调了 Qwen2.5-1.5B，也用 Qwen3-4B 运行本地 AI 分身。'],
  'TypeScript': ['I used TypeScript for SignalMap, the campus event map I built with Next.js and React.', '我用 TypeScript、Next.js 和 React 开发了校园活动地图 SignalMap。'],
  'Leaflet': ['I used Leaflet to show events by building on the UNC campus map.', '我用 Leaflet 在北卡教堂山的校园地图上按建筑展示活动。'],
  'OpenStreetMap': ['I drew 1,236 campus building footprints from OpenStreetMap data.', '我用 OpenStreetMap 数据绘制了校园里 1,236 座建筑的轮廓。'],
  'Search': ['I built search for campus venues, people’s names and passages in local files.', '我做过校园场地搜索、双语人名检索和本地文档检索。'],
  'Lichess': ['I show live chess standings in Human Atlas and keep a snapshot as a fallback.', '我在人类名人堂展示实时棋手排名，并保留一份快照供断网时使用。'],
  'Ollama': ['I run the language model for my AI twin on my own machine.', '我在自己的电脑上运行 AI 分身使用的语言模型。'],
  'Mem0': ['I use Mem0 to recall details from earlier conversations with my AI twin.', '我用 Mem0 让 AI 分身回忆之前的对话细节。'],
  'Qdrant': ['I store the vectors for my AI twin’s conversation memory locally.', '我在本地存储 AI 分身的对话记忆向量。'],
  'LlamaIndex': ['I use LlamaIndex to retrieve relevant passages from my notes and PDFs.', '我用 LlamaIndex 从笔记和 PDF 中检索相关段落。'],
  'JavaScript': ['I use JavaScript for browser interactions, from video controls to steering the glider.', '我用 JavaScript 实现浏览器里的交互，包括视频调节和纸飞机操控。'],
  'Canvas': ['I use Canvas to draw video frames and the glider’s route in the browser.', '我用 Canvas 在浏览器里绘制视频帧和纸飞机航线。'],
  'Interpolation': ['I generate intermediate frames between consecutive frames of web video.', '我在网页视频的相邻两帧之间生成中间帧。'],
  'Three.js': ['I render the articulated hand and the cube in 3D on this site.', '我用 Three.js 在这个网站里渲染可活动的三维机械手和方块。'],
  'MediaPipe': ['I map 21 hand landmarks to the movements of the virtual fingers.', '我把 21 个手部关键点映射成虚拟手指的动作。'],
  'Web Audio': ['I wrote a melody you can play by tracing the rim of this globe.', '沿着这颗星球的外缘滑动，就能奏出我写的一段旋律。']
};
