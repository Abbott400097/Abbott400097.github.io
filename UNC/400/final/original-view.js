'use strict';

window.StudyOriginals = (() => {
  const { escape, text } = window.StudyMath;
  const data = window.OriginalPractice || { items: [] };
  const topics = window.OriginalTopics || {};
  const items = new Map(data.items.map(item => [Number(item.id), item]));
  const allIds = [...items.keys()].sort((a, b) => a - b);
  const byChapter = new Map();
  const allTopics = new Map();

  for (const [chapter, groups] of Object.entries(topics)) {
    const questions = new Map();
    byChapter.set(chapter, questions);
    for (const [name, refs] of groups) {
      for (const ref of refs) {
        const id = parseInt(ref, 10);
        if (!items.has(id)) continue;
        if (!questions.has(id)) questions.set(id, []);
        if (!allTopics.has(id)) allTopics.set(id, new Set());
        questions.get(id).push({ name, ref });
        allTopics.get(id).add(name);
      }
    }
  }
  const chapters = [...byChapter.keys()].sort();

  function chapterTitle(chapter) {
    const lesson = [...(window.FOUNDATIONS || []), ...(window.INFERENCE || [])].find(lesson => lesson.id === chapter);
    return `第 ${Number(chapter)} 章${lesson ? ` · ${lesson.title}` : ''}`;
  }

  function listHref(chapter) {
    return chapter ? `#original/ch-${chapter}` : '#original';
  }

  function detailHref(ref, chapter) {
    return `#original/${encodeURIComponent(ref)}${chapter ? `/ch-${chapter}` : ''}`;
  }

  function parseRef(ref) {
    let decoded;
    try {
      decoded = decodeURIComponent(ref);
    } catch {
      return {};
    }
    const match = /^(\d+)(?:\.(\d+)(?:[–-](\d+)\.(\d+))?)?$/.exec(decoded);
    const item = items.get(Number(match?.[1]));
    if (!item || !match[2]) return { item };
    const start = `${item.id}.${Number(match[2])}`;
    const end = match[4] ? `${item.id}.${Number(match[4])}` : start;
    const first = item.parts.indexOf(start);
    const last = item.parts.indexOf(end);
    const sameQuestion = !match[3] || Number(match[3]) === Number(item.id);
    const focus = sameQuestion && first !== -1 && last >= first
      ? (first === last ? start : `${start}–${end}`)
      : '';
    return { item, focus };
  }

  function pages(item) {
    return item.images.map((image, index) => `<figure class="original-page"><a href="${escape(image.src)}" target="_blank" rel="noopener" aria-label="放大原题 ${escape(item.id)} 第 ${image.page} 页"><img src="${escape(image.src)}" width="${image.width}" height="${image.height}" loading="${index === 0 ? 'eager' : 'lazy'}" decoding="async" alt="原题 ${escape(item.id)} 的英文题面，原 PDF 第 ${image.page} 页"></a><figcaption>原练习 PDF 第 ${image.page} 页 · 点图放大</figcaption></figure>`).join('');
  }

  function answerBlock(item) {
    const answer = window.InstructorAnswers?.[item.id];
    if (!answer?.parts?.length) return '';
    const pageText = answer.pages?.length ? `教师答案 PDF 第 ${answer.pages.join('、')} 页` : '';
    return `<details class="teacher-answer"><summary>题后答案 / Answer key</summary><div class="teacher-answer-body">
      ${answer.parts.map(part => `<article><h4>${escape(part.id)}</h4><p class="answer-english" lang="en">${text(part.en)}</p><p>${text(part.zh)}</p></article>`).join('')}${answer.note ? `<p class="callout">${text(answer.note)}</p>` : ''}${pageText ? `<p class="caption">${escape(pageText)}</p>` : ''}</div></details>`;
  }

  function picker(id, label, choices, current, action) {
    return `<form class="original-controls actions" data-original-picker>
      <label for="${id}">${label}</label>
      <select id="${id}" name="destination" required>${choices.map(([destination, name]) => `<option value="${escape(destination)}"${destination === current ? ' selected' : ''}${destination ? '' : ' disabled'}>${escape(name)}</option>`).join('')}</select>
      <button class="secondary" type="submit">${action}</button>
    </form>`;
  }

  function questionPicker(ids, chapter, currentId) {
    if (!ids.length) return '';
    const choices = ids.map(id => [detailHref(id, chapter), String(id)]);
    const current = currentId ? detailHref(currentId, chapter) : '';
    if (!current) choices.unshift(['', '选择题号']);
    return picker('original-question-picker', '跳到题号', choices, current, '查看');
  }

  function supplementary(chapter) {
    const groups = topics[chapter].filter(([, , exercises]) => exercises?.length);
    if (!groups.length) return '';
    return `<section class="section" aria-labelledby="original-supplementary"><h2 id="original-supplementary">本章原创补练</h2><div class="original-grid">${groups.map(([name, , exercises]) => `<article class="card original-group"><h3>${text(name, false)}</h3><div class="actions">${exercises.map(id => `<a class="secondary" href="#practice/${encodeURIComponent(id)}">原创练习 ${escape(id)}</a>`).join('')}</div></article>`).join('')}</div></section>`;
  }

  function questionRow(id, chapter) {
    const item = items.get(id);
    const chapterTopics = chapter ? byChapter.get(chapter).get(id) : null;
    const descriptions = chapterTopics
      ? chapterTopics.map(({ name, ref }) => `<li>${text(name, false)}${ref === item.id ? '' : ` <a class="text-link" href="${detailHref(ref, chapter)}">小问 ${escape(ref)}</a>`}</li>`)
      : [...(allTopics.get(id) || [])].map(name => `<li>${text(name, false)}</li>`);
    return `<li class="original-question-row">
      <a class="text-link original-question-link" href="${detailHref(id, chapter)}">原题 ${escape(id)}</a>
      <div>${descriptions.length ? `<ul class="original-question-topics">${descriptions.join('')}</ul>` : ''}<p class="caption">${item.parts.length ? `${item.parts.length} 个编号小问` : '独立题'}</p></div>
    </li>`;
  }

  function libraryList(chapter) {
    const ids = chapter ? [...byChapter.get(chapter).keys()].sort((a, b) => a - b) : allIds;
    const filters = [['#original', '全部章节'], ...chapters.map(id => [listHref(id), chapterTitle(id)])];
    const overview = data.standalone && data.subquestions
      ? `共 ${allIds.length} 个主编号。按 ${data.standalone} 道独立题与 ${data.subquestions} 个编号小问计，共 ${data.standalone + data.subquestions} 个作答单元。`
      : `共 ${allIds.length} 道原题。`;

    return `<section id="original-practice">
      <header class="page-head"><p class="eyebrow">INSTRUCTOR PROBLEMS</p><h1>老师的期末练习</h1><p>${overview}</p>
      ${picker('original-chapter-picker', '按章节筛选', filters, listHref(chapter), '筛选')}
      ${questionPicker(ids, chapter)}</header>
      <section class="section" aria-labelledby="original-list-title"><div class="section-head"><h2 id="original-list-title">${chapter ? escape(chapterTitle(chapter)) : '全部题号'}</h2>${chapter ? `<span class="caption">${ids.length} 个题号</span>` : ''}</div>
        ${ids.length ? `<ol class="card original-question-list" aria-label="原题题号">${ids.map(id => questionRow(id, chapter)).join('')}</ol>` : '<p>本章考点可用下方原创补练检验。</p>'}
      </section>
      ${chapter ? supplementary(chapter) : ''}
    </section>`;
  }

  function libraryDetail(item, focus, origin) {
    const id = Number(item.id);
    const candidate = /^ch-(\d{2})$/.exec(origin)?.[1];
    const chapterQuestions = byChapter.get(candidate);
    const chapter = chapterQuestions?.has(id) ? candidate : '';
    const ids = chapter ? [...chapterQuestions.keys()].sort((a, b) => a - b) : allIds;
    const position = ids.indexOf(id);
    const previous = ids[position - 1];
    const next = ids[position + 1];
    return `<article class="card original-entry" id="original-entry">
      <header class="original-entry-head">
        <a class="text-link" href="${listHref(chapter)}">${chapter ? `返回第 ${Number(chapter)} 章原题` : '返回原题目录'}</a>
        <h1>老师原题 ${escape(item.id)}</h1>
        ${questionPicker(ids, chapter, id)}
      </header>
      ${focus ? `<p class="callout">先做小问 ${escape(focus)}。题图和英文答案保留整道题的内容。</p>` : item.parts.length ? `<p class="caption">小问 ${escape(item.parts.join('、'))}</p>` : ''}
      ${pages(item)}${answerBlock(item)}
      <p class="source">题面来源为 Professor Handy 的 ECON 400 期末练习。</p>
      ${previous || next ? `<nav class="original-detail-nav actions" aria-label="前后题导航">
        ${previous ? `<a class="secondary" href="${detailHref(previous, chapter)}">上一题 · ${previous}</a>` : ''}
        ${next ? `<a class="secondary" href="${detailHref(next, chapter)}">下一题 · ${next}</a>` : ''}
      </nav>` : ''}
    </article>`;
  }

  function section(chapterId) {
    const questions = byChapter.get(chapterId);
    if (!questions) return '';
    return `<section class="section original-section" id="original-practice"><div class="section-head"><h2>本章原题</h2></div>
      <p>按本章考点找老师原题。每道题附英文答案和中文解释。</p>
      <a class="secondary" href="${listHref(chapterId)}">查看第 ${Number(chapterId)} 章原题</a>
    </section>`;
  }

  function library(ref, origin) {
    if (!ref) return libraryList('');
    const chapter = /^ch-(\d{2})$/.exec(ref)?.[1];
    if (byChapter.has(chapter)) return libraryList(chapter);
    const { item, focus } = parseRef(ref);
    if (item) return libraryDetail(item, focus, origin);
    return '<div class="page-head"><h1>找不到这道原题</h1><a class="primary" href="#original">返回原题目录</a></div>';
  }

  function mount(root) {
    for (const form of root.querySelectorAll('[data-original-picker]')) {
      form.onsubmit = event => {
        event.preventDefault();
        const destination = form.elements.destination.value;
        if (destination) location.hash = destination;
      };
    }
  }

  return { section, library, mount };
})();
