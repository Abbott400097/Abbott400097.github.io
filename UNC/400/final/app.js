'use strict';

const lessons = [...(window.FOUNDATIONS || []), ...(window.INFERENCE || [])];
const final = window.FINAL_PRACTICE || { questions: [], coverage: [], reference: [], exam: {} };
const { text: mathText, typeset, escape: esc } = window.StudyMath;
const unitById = new Map(window.CourseUnits.map(unit => [unit.id, unit]));
const shortQuiz = { '01': [0, 2, 4], '02': [1, 2, 3], '03': [0, 3, 4], '04': [0, 2, 3], '05': [0, 1, 2], '06': [0, 2], '07': [0, 2, 3], '08': [0, 2], '09': [0, 2], '10': [0, 1, 3] };
const formulaTopics = {
  '01': ['weighted-mean', 'spread-variance', 'quartiles-boxplot', 'covariance-correlation', 'line-prediction'],
  '02': ['addition-overlap', 'conditional-denominator', 'total-probability', 'event-independence', 'bayes-reversal'],
  '03': ['pmf-to-cdf', 'moments-transformations', 'moments-transformations', 'first-success', 'first-success', 'counting-slots', 'binomial-count'],
  '04': ['cdf-and-quantiles', 'probability-is-area', 'continuous-mean-variance', 'normal-standardization', 'inverse-normal'],
  '05': ['joint-cells', 'renormalize-condition', 'covariance-and-correlation', 'independence-by-factorization', 'linear-combinations', 'renormalize-condition'],
  '06': ['least-squares-objective', 'slope-correlation-units', 'fit-and-variation', 'fit-and-variation', 'binary-units-and-r'],
  '07': ['hold-others-fixed', 'logs-four-forms', 'quadratic-marginal', 'interactions-difference', 'short-long-ovb'],
  '08': ['average-cancels', 'proportion-discrete', 'central-limit', 'slope-uncertainty'],
  '09': ['invert-pivot', 'estimated-scale', 'three-templates', 'three-templates', 'design-precision'],
  '10': ['match-sampling-scale', 'match-sampling-scale', 'match-sampling-scale', 'two-decision-methods', 'errors-and-power']
};
const formulaSheetPages = ['1', '1', '1–2', '2', '2–3', '3–4', '4', '5', '5'];

function chapterFormulae(lesson) {
  const { topicNotes, pageRange } = window.CourseStudio;
  return lesson.formulas.map((formula, index) => {
    const section = formulaTopics[lesson.id][index];
    const note = topicNotes(lesson.id)?.sections?.[section];
    return { ...formula, tex: window.StudyFormulae.chapter[lesson.id][index], source: note ? `PPT ${lesson.id} · PDF 第 ${pageRange(note.pages)} 页` : null, sourcePages: note?.pages, chapter: lesson.id, section: `#ch-${lesson.id}/section-${section}` };
  });
}

const examReference = final.reference.map((section, index) => ({ ...section, items: section.items.map((formula, pos) => ({ ...formula, tex: window.StudyFormulae.exam[index][pos], source: `期末公式表 · PDF 第 ${formulaSheetPages[index]} 页` })) }));
const groups = [
  { name: '数据与随机性', description: '先把问题变成数据、事件和概率分布。', ids: ['01', '02', '03', '04', '05'] },
  { name: '回归建模', description: '用最小平方刻画关系，练习解释系数、单位和对照组。', ids: ['06', '07'] },
  { name: '统计推断', description: '用抽样分布量化不确定性，再构造区间、检验假设。', ids: ['08', '09', '10'] }
];
const examTime = 180 * 60 * 1000;
const storageKey = 'econ400-final-study-v1';
const main = document.querySelector('main');
const sidebar = document.querySelector('.sidebar');
const sidebarBody = document.querySelector('#sidebar-body');
const sidebarToggle = document.querySelector('#sidebar-toggle');
const searchDialog = document.querySelector('#search-dialog');
const searchInput = document.querySelector('#search-input');
const searchResults = document.querySelector('#search-results');
const state = restore();
let formulaScope = 'all';
let labScope = 'sampling';
let route = [];
let timer;

function restore() {
  const empty = { completed: {}, checked: {}, exam: null };
  try { return { ...empty, ...JSON.parse(localStorage.getItem(storageKey) || '{}') }; }
  catch { return empty; }
}

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); }
  catch { /* Continue in memory if storage is unavailable. */ }
}

const getLesson = id => lessons.find(lesson => lesson.id === id);
const getQuestion = id => final.questions.find(q => String(q.id) === String(id));
const chapterLink = (lesson, suffix = '') => `#ch-${lesson.id}${suffix}`;
const lessonLinks = ids => ids.map(id => getLesson(id)).filter(Boolean).map(lesson => `<a href="${chapterLink(lesson)}">${esc(lesson.id)}　${mathText(lesson.title, false)}</a>`).join('');
const list = (items = [], tag = 'ul', useMath = true) => `<${tag}>${items.map(item => `<li>${useMath ? mathText(item) : esc(item)}</li>`).join('')}</${tag}>`;
const paras = text => String(text || '').split(/\n{2,}/).map(part => `<p>${mathText(part)}</p>`).join('');
const heading = (title, label, description = '') => `<div class="page-head"><p class="eyebrow">${esc(label)}</p><h1>${esc(title)}</h1>${description ? `<p>${esc(description)}</p>` : ''}</div>`;
const btnLink = (href, label, primary = false) => `<a class="${primary ? 'primary' : 'secondary'}" href="${href}">${esc(label)}</a>`;
const jump = (id, label) => `<button class="quiet" type="button" data-jump="${esc(id)}">${esc(label)}</button>`;
const fieldId = (q, index) => `${q.id}-${index}`;

function side() {
  const count = lessons.filter(lesson => state.completed[lesson.id]).length;
  const total = lessons.length || 10;
  sidebarBody.innerHTML = `<div class="side-progress"><div>学习进度 <span>${count} / ${total} 章</span></div><div class="progress-track" role="progressbar" aria-label="已完成章节" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${count}"><i style="width:${count / total * 100}%"></i></div></div>
    ${groups.map(group => `<div class="side-group"><p class="side-label">${esc(group.name)}</p>${group.ids.map(getLesson).filter(Boolean).map(lesson => `<a class="side-link" href="${chapterLink(lesson)}" ${route[0] === `ch-${lesson.id}` ? 'aria-current="page"' : ''}><span class="side-num">${lesson.id}</span>${esc(lesson.title)}${state.completed[lesson.id] ? '<span class="side-done" aria-label="已完成">✓</span>' : ''}</a>`).join('')}</div>`).join('')}
    <div class="side-group"><p class="side-label">复习入口</p><a class="side-link" href="#path">十章怎么连起来</a><a class="side-link" href="#original">老师原题与答案</a><a class="side-link" href="#review">错题复习</a><a class="side-link" href="#coverage">PPT 与考点核对</a></div>`;
}

function home() {
  const next = lessons.find(lesson => !state.completed[lesson.id]) || lessons[0];
  return `<section class="hero"><div><p class="eyebrow">ECON 400 · FINAL REVIEW</p><h1>从数据出发<span>学会统计推断</span></h1><p>${mathText('从概率、概率分布和最小二乘讲起。读懂公式，动手算题，再用一套完整的模拟考检验掌握程度。', false)}</p><div class="actions">${next ? btnLink(chapterLink(next), next.id === '01' ? '从第 1 章开始' : `继续第 ${Number(next.id)} 章`, true) : ''}${btnLink('#exam', '查看模拟考')}</div></div><figure class="hero-figure"><canvas id="hero-plot" role="img" aria-label="两个以同一总体均值为中心的抽样分布。样本量越大，分布越窄。">样本量越大，样本均值的标准误越小。</canvas><figcaption>${mathText('样本越多，样本均值通常越稳定。', false)}</figcaption></figure></section>
    <div class="quick-strip"><a href="#path">十章怎么连起来<small>用同一个例子串起来</small></a><a href="#formulas">公式速查<small>公式、使用条件、PPT 页码</small></a><a href="#original">老师原题与答案<small>英文原题、题后解析</small></a></div>
    <section class="section"><div class="section-head"><h2>学习路线</h2><a class="text-link" href="#coverage">查看考点对照</a></div><div class="grid-3">${groups.map(group => `<article class="card route-card"><h3>${mathText(group.name, false)}</h3><p class="caption">${mathText(group.description, false)}</p><div class="chapter-list">${lessonLinks(group.ids)}</div></article>`).join('')}</div></section>
    <section class="section"><div class="section-head"><h2>按考纲安排复习</h2></div><div class="grid-2"><article class="card"><h3>把复习时间集中到第 6–10 章</h3><p>${mathText('考纲预计约 75% 的分数来自后半学期。先补足条件概率、期望和方差，再做回归解释、抽样分布、置信区间与假设检验的混合题。', false)}</p></article><article class="card"><h3>用三轮练习检验掌握程度</h3><p>${mathText('第一轮看推导并闭卷做章末题。第二轮完整计时，写出统计量、条件和语境结论。第三轮按错因复盘，再尝试复述解题步骤。', false)}</p></article></div></section>
    <section class="section"><div class="section-head"><h2>从题干找到方法</h2></div><div class="decision">
    <details><summary>${mathText('题目给了条件，要求从总体缩小到某一组', false)}</summary><p>${mathText('先把分母改成已知组。反向推断用贝叶斯定理。若变量是连续的，先看联合密度的支持域，再按条件切片。', false)} <a class="text-link" href="#ch-02">${mathText('条件概率', false)}</a> · <a class="text-link" href="#ch-05">${mathText('联合分布', false)}</a></p></details>
    <details><summary>${mathText('题目问一个因素变动后预测值怎样变', false)}</summary><p>${mathText('先认变量单位和函数形式。其他控制变量固定后求两个预测值之差，或求局部边际效应。检验因果解释还要讨论识别假设。', false)} <a class="text-link" href="#ch-07">${mathText('多元回归', false)}</a></p></details>
    <details><summary>${mathText('题目给样本统计量，问精度或总体参数范围', false)}</summary><p>${mathText('区分总体数据的波动和估计量的标准误。算区间时写估计值 ± 临界值 × 标准误，再解释重复抽样覆盖。', false)} <a class="text-link" href="#ch-09">${mathText('置信区间', false)}</a></p></details>
    <details><summary>${mathText('题目声称某个参数等于指定值', false)}</summary><p>${mathText('先用备择假设决定哪一端算极端，再在 H₀ 之下求统计量和 p 值。结尾写显著性水平、你的决定、对原问题的证据。')} <a class="text-link" href="#ch-10">${mathText('假设检验', false)}</a></p></details></div></section>`;
}

function formulaList(formulas) {
  return `<div class="formulas">${formulas.map(f => {
    const source = f.sourcePages ? window.SlidePreview.button(f.chapter, 'original', f.sourcePages, f.source) :
      f.source ? `<span class="slide-badge">${esc(f.source)}</span>` : '';
    return `<div class="formula"><div class="equation-heading"><strong>${mathText(f.name)}</strong>${source}</div><div class="equation-scroll" tabindex="0">${f.tex ? `\\[${esc(f.tex)}\\]` : mathText(f.expr)}</div><small>${mathText(f.when)}</small>${f.section ? `<a class="text-link formula-source-link" href="${f.section}">看符号、单位和推导</a>` : ''}</div>`;
  }).join('')}</div>`;
}

function optionList(opts, name, selected, correct, reveal, english, bilingual = true) {
  return `<div class="choice-set">${opts.map((option, index) => {
    const result = reveal && index === correct ? 'correct' : reveal && index === selected ? 'incorrect' : '';
    const translated = english?.[index];
    const displayed = translated ? mathText(translated) : mathText(option.replace(/、/g, '; '));
    const gloss = translated && bilingual && /\p{Script=Han}/u.test(option) ? `<small class="choice-translation">${mathText(option)}</small>` : '';
    return `<label class="choice ${result}"><input type="radio" name="${esc(name)}" value="${index}" ${index === selected ? 'checked' : ''} ${reveal && name.startsWith('mock-') ? 'disabled' : ''}><span><b>${String.fromCharCode(65 + index)}.</b> <span lang="${translated ? 'en' : 'zh-CN'}">${displayed}</span>${gloss}</span></label>`;
  }).join('')}</div>`;
}

function examStem(english, chinese) {
  return english ? `<p class="english-stem" lang="en">${mathText(english)}</p><details class="translation"><summary>中文题意</summary>${paras(chinese)}</details>` : paras(chinese);
}

function quizAnswer(check, english, selected) {
  const lead = !Number.isInteger(selected) ? '' : selected === check.correct ? '答对了。' : '再对照一下。';
  return `<p>${lead}答案 ${String.fromCharCode(65 + check.correct)}。</p>${english?.answer ? `<p class="answer-english" lang="en">${mathText(english.answer)}</p>` : ''}<p>${mathText(check.why)}</p>`;
}

function quizCard(lesson, check, index, displayIndex = index) {
  const key = `${lesson.id}-${index}`;
  const selected = state.checked[key];
  const reveal = Number.isInteger(selected);
  const english = window.QuizEnglish?.[key];
  return `<article class="card quiz-card" data-quiz="${key}"><fieldset><legend class="sr-only" lang="${english ? 'en' : 'zh-CN'}">${esc(english?.prompt || check.q)}</legend><h3>第 ${displayIndex + 1} 题 / Question ${displayIndex + 1}</h3>${examStem(english?.prompt, check.q)}${optionList(check.opts, `quiz-${key}`, selected, check.correct, reveal, english?.options)}</fieldset><details class="quiz-key" ${reveal ? 'open' : ''}><summary>题后答案 / Answer</summary><div class="feedback ${reveal ? selected === check.correct ? 'good' : 'bad' : ''}" aria-live="polite">${quizAnswer(check, english, selected)}</div></details></article>`;
}

function chapter(lesson) {
  if (!lesson) return notFound();
  const i = lessons.indexOf(lesson);
  const done = !!state.completed[lesson.id];
  const related = final.questions.filter(question => question.chapter === lesson.id || question.chapters?.includes(lesson.id));
  const unit = unitById.get(lesson.id);
  if (!unit) return notFound();
  const review = `
    <section class="section" id="lesson-formulas"><h2>公式与条件</h2>${formulaList(chapterFormulae(lesson))}</section>
    <section class="section" id="lesson-example"><h2>综合例题</h2>${unit.worked ? window.CourseStudio.guided(unit.worked, '从题干到解释') : `<div class="card reading">${paras(lesson.example.prompt)}${list(lesson.example.steps, 'ol')}<p class="answer">${mathText(lesson.example.answer)}</p></div>`}</section>
    <section class="section"><h2>常见失分点</h2><div class="card reading">${list(lesson.pitfalls)}</div></section>
    <section class="section" id="lesson-quiz"><h2>章节自测 · ${shortQuiz[lesson.id].length} 题</h2><p>先写出理由，再选答案查看解析。</p><div class="quiz">${shortQuiz[lesson.id].map((index, position) => quizCard(lesson, lesson.checks[index], index, position)).join('')}</div></section>
    ${window.StudyOriginals.section(lesson.id)}
    ${related.length ? `<p class="actions">${btnLink(`#practice/${related[0].id}`, '看对应期末练习')}${btnLink('#coverage', '考点对照')}</p>` : ''}
    ${window.StudyPath.nextStep(lesson.id)}
    <p class="source">${esc(lesson.source || `课程资料 · 第 ${lesson.id} 章原版与课堂批注`)}</p>
    <div class="in-page-links">${i > 0 ? btnLink(chapterLink(lessons[i - 1]), '上一章') : btnLink('#home', '学习路线')}<button class="${done ? 'secondary' : 'primary'}" data-complete="${lesson.id}" type="button" aria-pressed="${done}">${done ? '已完成 · 撤销' : '标记本章已完成'}</button>${i + 1 < lessons.length ? btnLink(chapterLink(lessons[i + 1]), '下一章') : btnLink('#exam', '去模拟考')}</div>`;
  return window.CourseStudio.chapter(unit, lesson) + (window.LectureCoach.has(unit.id)
    ? `<details class="lecture-access lecture-support"><summary>公式汇总、自测和老师原题</summary><div class="lecture-access-body">${review}</div></details>`
    : review);
}

function formulas() {
  const scopes = [{ id: 'all', name: '全部' }, { id: 'reference', name: '考场公式' }, ...groups.map((group, index) => ({ id: String(index), name: group.name }))];
  return `${heading('公式速查', 'REFERENCE', '按章查找表达式和使用条件。复习时先判断题型，再看对应公式。')}
    <label for="formula-input" class="sr-only">筛选公式</label><input id="formula-input" type="search" placeholder="筛选公式、符号或用途">
    <div class="filters" aria-label="公式范围">${scopes.map(s => `<button type="button" data-formula="${s.id}" aria-pressed="${s.id === formulaScope}">${esc(s.name)}</button>`).join('')}</div><div id="formula-results" aria-live="polite"></div>`;
}

function paintFormulas() {
  const query = document.querySelector('#formula-input').value.trim().toLowerCase();
  const reference = examReference.map(section => ({ title: section.name, items: section.items }));
  const selected = formulaScope === 'all' ? lessons : groups[Number(formulaScope)]?.ids.map(getLesson).filter(Boolean) || [];
  const sections = [...(formulaScope === 'reference' || (formulaScope === 'all' && query) ? reference : []), ...selected.map(lesson => ({ title: `${lesson.id} · ${lesson.title}`, href: chapterLink(lesson, '/formulas'), items: chapterFormulae(lesson) }))];
  const results = sections.map(section => {
    const items = section.items.filter(f => `${section.title} ${f.name} ${f.expr} ${f.tex} ${f.when}`.toLowerCase().includes(query));
    return items.length ? `<section class="section"><h2>${section.href ? `<a href="${section.href}">${esc(section.title)}</a>` : esc(section.title)}</h2>${formulaList(items)}</section>` : '';
  }).join('');
  const container = document.querySelector('#formula-results');
  container.innerHTML = results || '<p class="callout">没有匹配公式。可以试试参数名或英文术语。</p>';
  typeset(container);
}

function review() {
  const missed = lessons.flatMap(lesson => lesson.checks.flatMap((check, index) => {
    const selected = state.checked[`${lesson.id}-${index}`];
    return Number.isInteger(selected) && selected !== check.correct ? [{ lesson, check, index }] : [];
  }));
  const mockMissed = state.exam?.submitted ? final.questions.filter(q => q.kind === 'choice' && state.exam.choices[q.id] !== q.parts[0].correct) : [];
  return `${heading('错题复习', 'REVIEW', '按题回看错误原因，回到对应章节用自己的话说出为什么。记录保存在当前浏览器。')}
    <section class="section"><h2>章节自测 · ${missed.length} 道待纠正</h2><div class="quiz">${missed.length ? missed.map(({ lesson, check, index }) => `<div><a class="text-link caption" href="${chapterLink(lesson, '/quiz')}">第 ${lesson.id} 章 · ${esc(lesson.title)}</a>${quizCard(lesson, check, index)}</div>`).join('') : '<p class="callout">这里会显示章末自测中最近一次答错的题目。</p>'}</div></section>
    <section class="section"><h2>模拟选择题 · ${mockMissed.length} 道未得分</h2><div class="stack">${mockMissed.length ? mockMissed.map(q => `<article class="card"><h3>第 ${esc(q.id)} 题</h3><p>${mathText(q.prompt)}</p><div class="actions">${btnLink(`#practice/${q.id}`, '看解析')}${getLesson(q.chapter) ? btnLink(`#ch-${q.chapter}`, '回到章节') : ''}</div></article>`).join('') : '<p class="callout">提交模拟考后，可以从这里重做答错或漏答的选择题。</p>'}</div></section>`;
}

function coverage() {
  const map = [
    { title: '从样本到可比较的量', detail: '先认观测单位、样本和总体，再用位置、离散程度与图形描述数据。', ids: ['01'] },
    { title: '从事件到概率分布', detail: '样本空间定义事件。条件概率缩小范围。随机变量把结果编码为数，再以 PMF、PDF、CDF 表示分布。', ids: ['02', '03', '04', '05'] },
    { title: '从散点到条件关系', detail: '最小平方最小化残差平方和。多个变量进入条件均值后，系数的含义随单位、变换和交互而变。', ids: ['06', '07'] },
    { title: '从一个样本到总体结论', detail: '抽样分布给统计量的精度。置信区间反映估计不确定性。假设检验衡量数据与指定参数值的相容程度。', ids: ['08', '09', '10'] }
  ];
  return `${heading('资料与考点', 'COVERAGE', '沿着概念图从数据、模型走到推断。下表用原练习题号索引对应考点和本站的新题。')}
    <section class="section"><h2>概念图</h2><div class="concept-grid">${map.map(node => `<article class="card"><h3>${mathText(node.title, false)}</h3><p>${mathText(node.detail, false)}</p><div class="chapter-list">${lessonLinks(node.ids)}</div></article>`).join('')}</div></section>
    ${window.CourseStudio.sourceIndex(window.CourseUnits)}
    <section class="section"><div class="section-head"><h2>原练习与原创题对照</h2><a class="text-link" href="#original">打开老师原题</a></div><div class="card table-wrap"><table class="coverage"><thead><tr><th scope="col">原资料题号</th><th scope="col">考查技能</th><th scope="col">章节</th><th scope="col">本站题号</th></tr></thead><tbody>${final.coverage.map(row => `<tr><td>${esc(row.label)}</td><td>${mathText(row.skill)}</td><td>${row.chapters.map(id => `<a href="#ch-${id}/original">${esc(id)}</a>`).join(' · ')}</td><td>${row.practice.map(id => `<a href="#practice/${id}">${esc(id)}</a>`).join(' · ')}</td></tr>`).join('')}</tbody></table></div></section>
    <section class="section"><h2>原题答案补充</h2><div class="card reading">${list([
      String.raw`原练习第 14 题第 8 问。带截距的简单回归互换因变量与解释变量后，两个斜率的乘积等于 \(R^2\)。按题面四舍五入的数字可估反向斜率为 \(\frac{0.35}{0.580}\approx 0.60\)。精确斜率需要未舍入的数值。`,
      '原练习第 17 题第 4 问。检验两组斜率相同只需检验交互项系数为零。若题意要求两条拟合线完全相同，还需要同时约束组别截距差为零。',
      String.raw`原练习第 40 题。按题给 \(1.96\) 和最保守的比例 \(0.5\) 计算，样本量下界为 \(1067.111\ldots\)，要求误差上限时须向上取整至 \(1068\)。`
    ])}</div></section>
    <section class="section"><h2>资料范围</h2><div class="card reading"><p>根据 10 章的原版课件和批注版、期末考纲与考场说明、公式表、原练习与解答，以及学生版概念图编写。「原题检验」保留老师的练习排版，另外提供站内原创模拟卷。</p><p>本站为独立复习资料。考试安排以课程发布的最新通知为准。</p></div></section>`;
}

function examInfo() {
  const e = final.exam;
  return `<section class="exam-info section"><div class="exam-stats"><span>180 分钟</span><span>25 道选择题 · 100 分</span><span>4 道大题 · 50 分</span></div><div class="grid-2"><details><summary>原考纲与考场安排</summary>${list(e.format, 'ul', false)}</details><details><summary>模考怎么做</summary>${list(e.strategy, 'ul', false)}<p>可在本页展开公式。本站记录在当前浏览器，交卷前可返回任意题。正式考试按课程要求只使用现场允许的材料。</p></details></div></section>`;
}

function exam() {
  if (state.exam?.submitted) return results();
  if (state.exam?.end) return sitting();
  return `${heading('期末模拟考', 'ENGLISH PRACTICE EXAM', '题干和选项用英文。做题时可展开中文题意，交卷后可看英文答案和中文推导。')}${examInfo()}
    <div class="card"><h2>开始 180 分钟模拟</h2><p>计时从开始按钮按下后起算，离开本页或刷新时继续。时间到会自动交卷。练习模式可以逐题翻阅解析。</p><div class="actions"><button class="primary" id="start-exam" type="button" ${final.questions.length ? '' : 'disabled'}>开始计时</button>${btnLink('#practice', '逐题练习')}${btnLink('#original', '老师原题')}</div></div>`;
}

function activeAnswered(q) {
  if (q.kind === 'choice') return Number.isInteger(state.exam?.choices[q.id]);
  return q.parts.every((_, i) => state.exam?.written[fieldId(q, i)]?.trim());
}

function questionTable(visual) {
  if (!visual?.headers || !visual?.rows) return '';
  return `<div class="table-wrap"><table><thead><tr>${visual.headers.map(x => `<th scope="col">${mathText(x)}</th>`).join('')}</tr></thead><tbody>${visual.rows.map(row => `<tr>${row.map(x => `<td>${mathText(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function question(q, mode) {
  const active = mode === 'active';
  const results = mode === 'results';
  const canReveal = !active && !(state.exam?.end && !state.exam.submitted);
  const language = window.ExamEnglish?.[q.id];
  return `<article class="question card" id="question-${q.id}"><div class="q-head"><h3>第 ${esc(q.id)} 题 / Question ${esc(q.id)}</h3><small>${esc(q.points)} 分 · points</small></div><div class="tags">${active ? '' : (q.topics || []).map(topic => `<span class="pill"><span>${mathText(topic, false)}</span></span>`).join('')}</div>${examStem(language?.prompt, q.prompt)}${questionTable(q.visual)}${q.note && !active ? `<p class="caption">${mathText(q.note)}</p>` : ''}
    ${q.parts.map((part, index) => {
      const [translatedPrompt, translatedAnswer] = language?.parts?.[index] || [];
      const answer = translatedAnswer || language?.options?.[part.correct] || part.answer.replace(/、/g, '; ');
      return `<div class="q-part"><fieldset><legend class="sr-only" lang="${language ? 'en' : 'zh-CN'}">${esc(part.opts ? language?.prompt || q.prompt : translatedPrompt || part.prompt || q.prompt)}</legend>${part.points ? `<p class="caption part-points">第 ${index + 1} 问 / Part ${index + 1} · ${part.points} 分</p>` : ''}${part.opts ? '' : examStem(translatedPrompt, part.prompt)}${questionTable(part.visual)}
      ${part.opts ? optionList(part.opts, `${active || results ? 'mock' : 'practice'}-${fieldId(q, index)}`, active || results ? state.exam.choices[q.id] : undefined, part.correct, results, language?.options, !active) : active ? `<label class="sr-only" for="written-${fieldId(q, index)}">第 ${esc(q.id)} 题第 ${index + 1} 问作答</label><textarea id="written-${fieldId(q, index)}" data-written="${fieldId(q, index)}" placeholder="Write your reasoning here or on paper. 英文作答或写在草稿上。">${esc(state.exam.written[fieldId(q, index)])}</textarea>` : results && state.exam.written[fieldId(q, index)] ? `<p class="callout">你的作答<br>${esc(state.exam.written[fieldId(q, index)])}</p>` : ''}
      </fieldset>${canReveal ? `<details class="quiz-key"><summary>题后答案与步骤 / Answer</summary><p class="answer-english" lang="en">${part.opts ? `${String.fromCharCode(65 + part.correct)}. ` : ''}${mathText(answer)}</p><p class="answer">${mathText(part.answer)}</p>${list(part.steps, 'ol')}</details>` : ''}</div>`;
    }).join('')}
    ${results && q.kind === 'written' ? `<label class="caption">本题自评（0–${esc(q.points)} 分） <input type="number" min="0" max="${q.points}" step="0.5" data-score="${q.id}" value="${esc(state.exam.scores[q.id])}" style="max-width:85px"></label>` : ''}
    ${!active && getLesson(q.chapter) ? `<p class="source"><a class="text-link" href="#ch-${q.chapter}">复习第 ${esc(q.chapter)} 章 · ${esc(getLesson(q.chapter).title)}</a></p>` : ''}</article>`;
}

function sitting() {
  return `${heading('模拟考进行中', 'TIMED EXAM', '选择题可随时改选。大题可以在纸上写步骤，也可以输入答案。')}
    <div class="exam-toolbar"><output id="clock" role="timer" aria-live="off" aria-label="剩余时间"></output><span id="exam-progress" class="caption"></span><button class="primary" id="submit-exam" type="button">交卷</button></div>
    ${window.StatTools.lookup()}
    <details class="card"><summary>查看公式</summary><div class="stack">${examReference.map(section => `<section><h3>${esc(section.name)}</h3>${formulaList(section.items)}</section>`).join('')}</div></details>
    <div class="exam-key" aria-label="跳到题目">${final.questions.map(q => `<button data-jump="question-${q.id}" type="button" aria-label="第 ${q.id} 题" ${activeAnswered(q) ? 'class="answered"' : ''}>${esc(q.id)}</button>`).join('')}</div>
    <div class="stack">${final.questions.map(q => question(q, 'active')).join('')}</div>`;
}

function examScore() {
  const choices = final.questions.filter(q => q.kind === 'choice');
  const written = final.questions.filter(q => q.kind === 'written');
  const correctPoints = choices.reduce((sum, q) => sum + (state.exam.choices[q.id] === q.parts[0].correct ? q.points : 0), 0);
  const writtenPoints = written.reduce((sum, q) => sum + (state.exam.scores[q.id] || 0), 0);
  const rated = written.filter(q => Number.isFinite(state.exam.scores[q.id])).length;
  return `选择题 ${correctPoints} / ${choices.reduce((sum, q) => sum + q.points, 0)} 分 · 大题自评 ${writtenPoints} / ${written.reduce((sum, q) => sum + q.points, 0)} 分（已评 ${rated}/${written.length}） · 合计 ${correctPoints + writtenPoints} / 150 分`;
}

function results() {
  return `${heading('模拟考结果', 'RESULTS', '展开每题的步骤复盘。大题分数由你根据作答与解析自评。')}
    <div class="card"><p id="exam-score" aria-live="polite">${examScore()}</p><div class="actions">${btnLink('#review', '复习失分题', true)}<button class="secondary" id="restart-exam" type="button">重开一轮</button></div></div>
    <section class="section stack">${final.questions.map(q => question(q, 'results')).join('')}</section>`;
}

function practice(id) {
  const q = getQuestion(id);
  if (id && !q) return notFound();
  const links = `<div class="exam-key" aria-label="选择练习题">${final.questions.map(item => `<a class="${String(item.id) === id ? 'primary' : 'secondary'}" href="#practice/${item.id}" aria-label="练习第 ${item.id} 题" ${String(item.id) === id ? 'aria-current="page"' : ''}>${esc(item.id)}</a>`).join('')}</div>`;
  const index = final.questions.indexOf(q);
  return `${heading('逐题练习', 'PROBLEM SET', '先自己做，再对照答案。题号与模拟卷共用。')}${state.exam?.end && !state.exam.submitted ? '<p class="callout">模拟考进行中，交卷后可以查看解析。 <a class="text-link" href="#exam">返回模拟考</a></p>' : ''}${links}
    ${q ? `${question(q, 'practice')}<div class="in-page-links">${index > 0 ? btnLink(`#practice/${final.questions[index - 1].id}`, '上一题') : ''}${index + 1 < final.questions.length ? btnLink(`#practice/${final.questions[index + 1].id}`, '下一题') : ''}</div>` : `<section class="stack">${final.questions.map(item => `<article class="card"><a class="text-link" href="#practice/${item.id}">第 ${esc(item.id)} 题</a><p>${esc(item.topics.join(' · '))}</p></article>`).join('')}</section>`}`;
}

function notFound() { return `${heading('没有这个页面', 'ECON 400')}${btnLink('#home', '返回学习路线', true)}`; }

function tick() {
  const run = state.exam;
  if (!run?.end || run.submitted) { clearInterval(timer); return; }
  const remaining = Math.max(0, Math.ceil((run.end - Date.now()) / 1000));
  if (remaining === 0) { submitExam(); return; }
  const clock = document.querySelector('#clock');
  if (clock) clock.value = [Math.floor(remaining / 3600), Math.floor(remaining / 60) % 60, remaining % 60].map(x => String(x).padStart(2, '0')).join(':');
}

function updateExamProgress() {
  const progress = document.querySelector('#exam-progress');
  if (!progress) return;
  progress.textContent = `已在线作答 ${final.questions.filter(activeAnswered).length} / ${final.questions.length} 题`;
  main.querySelectorAll('.exam-key [data-jump]').forEach(button => button.classList.toggle('answered', !!activeAnswered(getQuestion(button.dataset.jump.slice(9)))));
}

function submitExam() {
  state.exam.submitted = Date.now();
  save();
  render(false);
}

function goTo(id) {
  const target = document.getElementById(id);
  if (!target) return;
  for (let container = target.closest('details'); container; container = container.parentElement?.closest('details')) {
    container.open = true;
  }
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'start' });
}

function render(focus = true) {
  window.StatTools.stop();
  window.CourseStudio.stop();
  route = location.hash.slice(1).split('/');
  if (!route[0] || route[0] === 'content') route = ['home'];
  if (state.exam?.end <= Date.now() && !state.exam.submitted) { state.exam.submitted = Date.now(); save(); }
  const [page, part] = route;
  const selected = page.startsWith('ch-') ? getLesson(page.slice(3)) : null;
  const localTargets = { path: 'study-path', original: 'original-practice', guide: 'plain-guide' };
  const target = selected && part ? localTargets[part] || (part.startsWith('example-') ? part : part.startsWith('section-') ? `topic-${part.slice(8)}` : `lesson-${part.startsWith('topic-') ? 'explain' : part}`) : '';
  const views = { home, path: window.StudyPath.overview, formulas, lab: () => part === 'classic' ? window.StatTools.view(labScope) : window.CourseStudio.diagramIndex(window.CourseUnits), exam, practice: () => practice(part), original: () => window.StudyOriginals.library(part), review, coverage };
  for (const link of document.querySelectorAll('[data-nav]')) {
    const destination = page.startsWith('ch-') ? 'home' : page === 'practice' ? 'exam' : page;
    if (link.dataset.nav === destination) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  main.innerHTML = selected ? chapter(selected) : Object.hasOwn(views, page) ? views[page]() : notFound();
  document.title = `${selected?.title || { path: '学习顺序', formulas: '公式速查', lab: '交互图解', exam: '模拟考', practice: '逐题练习', original: '老师原题', review: '错题复习', coverage: '资料与考点' }[page] || '期末复习'} · ECON 400`;
  side();
  clearInterval(timer);
  if (state.exam?.end && !state.exam.submitted) { tick(); timer = setInterval(tick, 250); updateExamProgress(); }
  if (page === 'home') window.StatTools.hero();
  if (page === 'lab' && part === 'classic') window.StatTools.setup(labScope);
  if (page === 'formulas') paintFormulas();
  if (document.querySelector('#lookup-controls')) window.StatTools.setupLookup();
  window.LectureCoach.mount(main, target);
  typeset(main);
  if (selected) window.CourseStudio.mount(main, unitById.get(selected.id));
  window.PlainGuide.mount(main);
  if (focus) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
  if (target) goTo(target);
  if (page === 'original' && part) goTo('original-entry');
}

function search() {
  const query = searchInput.value.trim().toLowerCase();
  if (!query) { searchResults.innerHTML = '<p class="caption">输入中文、英文术语或公式名称。</p>'; return; }
  const entries = lessons.flatMap(lesson => [
    { title: `${lesson.id} · ${lesson.title}`, text: `${lesson.english} ${lesson.intro}`, href: chapterLink(lesson) },
    ...(unitById.get(lesson.id)?.sections || []).map(section => {
      const note = window.CourseStudio.topicNotes(lesson.id)?.sections?.[section.id];
      const inlineNames = window.StudyTermLabels.namesIn([section.title, ...section.paragraphs].join(' '));
      const keywords = [...(note?.terms || []).flat(), ...(note?.symbols || []).map(symbol => symbol.en), ...inlineNames].join(' ');
      return { title: section.title, text: `${keywords} ${section.paragraphs.join(' ')}`, href: chapterLink(lesson, `/section-${section.id}`) };
    }),
    ...lesson.formulas.map(f => ({ title: f.name, text: `${f.expr} · ${f.when}`, href: chapterLink(lesson, '/formulas') }))
  ]).concat(final.questions.map(q => ({ title: `模拟练习 · 第 ${q.id} 题`, text: `${q.topics.join(' · ')} ${q.prompt}`, href: `#practice/${q.id}` })),
    Object.entries(window.OriginalTopics || {}).flatMap(([chapter, topics]) => topics.flatMap(([skill, refs]) => refs.map(ref => ({ title: `原题 ${ref} · ${skill}`, text: `${chapter} 章原练习`, href: `#original/${parseInt(ref, 10)}` })))));
  const hits = entries.filter(e => e.title.toLowerCase().includes(query)).concat(entries.filter(e => !e.title.toLowerCase().includes(query) && e.text.toLowerCase().includes(query))).slice(0, 14);
  searchResults.innerHTML = hits.length ? `<div class="search-list">${hits.map(e => `<a href="${e.href}">${mathText(e.title)}<small>${esc(e.text.replace(/\\\([^\n]*?\\\)|\\\[[\s\S]*?\\\]/g, ' ').slice(0, 108))}${e.text.length > 108 ? '…' : ''}</small></a>`).join('')}</div>` : '<p class="caption">没有找到匹配内容。</p>';
  typeset(searchResults);
}

function openSearch() { searchDialog.showModal(); search(); searchInput.focus(); }

main.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.jump) goTo(button.dataset.jump);
  if (button.dataset.complete) {
    const id = button.dataset.complete;
    const done = state.completed[id] = !state.completed[id];
    save(); side();
    button.textContent = done ? '已完成 · 撤销' : '标记本章已完成';
    button.setAttribute('aria-pressed', done);
    button.className = done ? 'secondary' : 'primary';
  }
  if (button.dataset.formula) {
    formulaScope = button.dataset.formula;
    for (const control of main.querySelectorAll('[data-formula]')) control.setAttribute('aria-pressed', control === button);
    paintFormulas();
  }
  if (button.dataset.lab) { labScope = button.dataset.lab; window.StatTools.select(labScope); }
  if (button.id === 'start-exam') {
    state.exam = { end: Date.now() + examTime, submitted: 0, choices: {}, written: {}, scores: {} };
    save(); render();
  }
  if (button.id === 'submit-exam' && window.confirm('交卷后会显示答案，本轮无法再修改。现在交卷？')) { submitExam(); window.scrollTo(0, 0); }
  if (button.id === 'restart-exam' && window.confirm('重开会清除当前模拟卷作答和自评分。继续？')) { state.exam = null; save(); render(); }
});

main.addEventListener('input', event => {
  const element = event.target;
  if (element.id === 'formula-input') paintFormulas();
  if (element.dataset.written) { state.exam.written[element.dataset.written] = element.value; save(); updateExamProgress(); }
  if (element.dataset.score) {
    const max = getQuestion(element.dataset.score).points;
    if (element.value === '') delete state.exam.scores[element.dataset.score];
    else state.exam.scores[element.dataset.score] = Math.min(max, Math.max(0, Number(element.value)));
    save(); document.querySelector('#exam-score').textContent = examScore();
  }
});

main.addEventListener('change', event => {
  const input = event.target;
  if (input.dataset.score && input.value !== '') input.value = state.exam.scores[input.dataset.score];
  if (input.type !== 'radio') return;
  if (input.name.startsWith('mock-') && !state.exam?.submitted) {
    state.exam.choices[input.name.split('-')[1]] = Number(input.value);
    save(); updateExamProgress();
  }
  if (input.name.startsWith('quiz-')) {
    const key = input.name.slice(5);
    const [id, index] = key.split('-');
    const lesson = getLesson(id);
    const check = lesson.checks[Number(index)];
    state.checked[key] = Number(input.value);
    save();
    const card = input.closest('[data-quiz]');
    card.querySelectorAll('.choice').forEach((label, option) => {
      label.classList.toggle('correct', option === check.correct);
      label.classList.toggle('incorrect', option === Number(input.value) && option !== check.correct);
    });
    const feedback = card.querySelector('.feedback');
    feedback.className = `feedback ${state.checked[key] === check.correct ? 'good' : 'bad'}`;
    feedback.innerHTML = quizAnswer(check, window.QuizEnglish?.[key], state.checked[key]);
    card.querySelector('.quiz-key').open = true;
    typeset(feedback);
  }
});

document.querySelector('#search-open').addEventListener('click', openSearch);
document.querySelector('.skip').addEventListener('click', event => { event.preventDefault(); goTo('content'); });
searchInput.addEventListener('input', search);
searchResults.addEventListener('click', event => { if (event.target.closest('a')) searchDialog.close(); });
searchDialog.addEventListener('keydown', event => { if (event.key === 'Escape') { event.preventDefault(); searchDialog.close(); } });
sidebarToggle.addEventListener('click', () => sidebarToggle.setAttribute('aria-expanded', sidebar.classList.toggle('open')));
document.addEventListener('keydown', event => {
  if (event.key === '/' && !event.target.matches('input, textarea, [contenteditable]') && !searchDialog.open) { event.preventDefault(); openSearch(); }
});
window.addEventListener('hashchange', () => { sidebar.classList.remove('open'); sidebarToggle.setAttribute('aria-expanded', 'false'); render(); });
render(false);
