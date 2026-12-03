'use strict';

window.StudyOriginals = (() => {
  const { escape, text } = window.StudyMath;
  const data = window.OriginalPractice || { items: [] };
  const topics = window.OriginalTopics || {};
  const items = new Map(data.items.map(item => [Number(item.id), item]));
  const number = topic => parseInt(topic, 10);

  function pages(item) {
    return item.images.map(image => `<figure class="original-page"><a href="${escape(image.src)}" target="_blank" rel="noopener" aria-label="放大原题 ${escape(item.id)} 第 ${image.page} 页"><img src="${escape(image.src)}" width="${image.width}" height="${image.height}" loading="lazy" decoding="async" alt="原题 ${escape(item.id)} 的题面，原 PDF 第 ${image.page} 页"></a><figcaption><span>原练习 PDF · 第 ${image.page} 页</span><a href="${escape(image.src)}" class="text-link" target="_blank" rel="noopener">放大题图</a></figcaption></figure>`).join('');
  }

  function answerBlock(item, focus = String(item.id)) {
    const answer = window.InstructorAnswers?.[item.id];
    if (!answer?.parts?.length) return '';
    const [left, right] = focus.split('–');
    const first = Number(left.split('.')[1]);
    const last = right ? Number(right.split('.')[1]) : first;
    const begin = first && last >= first ? answer.parts.filter(part => {
      const position = Number(part.id.split('.')[1]);
      return position >= first && position <= last;
    }) : answer.parts;
    const parts = begin.length ? begin : answer.parts;
    const pageText = answer.pages?.length ? `教师答案 PDF 第 ${answer.pages.join('、')} 页` : '';
    return `<details class="teacher-answer"><summary>题后答案 / Answer key${parts.length !== answer.parts.length ? ` · ${escape(focus)}` : ''}</summary><div class="teacher-answer-body">
      ${parts.map(part => `<article><h4>${escape(part.id)}</h4><p class="answer-english" lang="en">${text(part.en)}</p><p>${text(part.zh)}</p></article>`).join('')}${answer.note ? `<p class="callout">${text(answer.note)}</p>` : ''}${pageText ? `<p class="caption">${escape(pageText)}</p>` : ''}</div></details>`;
  }

  function originalItem(focus) {
    const item = items.get(number(focus));
    if (!item) return '';
    return `<details class="original-item"><summary>原题 ${escape(focus)}</summary><div class="original-item-body">${focus !== String(item.id) ? `<p class="caption">本考点先做 ${escape(focus)}，下图保留整道题的背景、选项与数据。</p>` : ''}${pages(item)}${answerBlock(item, focus)}<p class="source">题面来源为 Professor Handy 的 ECON 400 期末练习。</p></div></details>`;
  }

  function section(chapterId) {
    const groups = topics[chapterId] || [];
    if (!groups.length) return '';
    return `<section class="section original-section" id="original-practice"><div class="section-head"><h2>原题检验</h2><a class="text-link" href="#original">查看全部原题</a></div>
      <p>按考点展开英文原题。先写下条件、算式和结论，再在题图下展开英文答案和中文解释。</p>
      <div class="original-grid">${groups.map(([name, refs, supplementary = []]) => `<article class="card original-group"><h3>${text(name, false)}</h3>${refs.map(originalItem).join('')}${supplementary.length ? `<div class="actions"><span class="caption">${refs.length ? '同类补练' : '用站内原创题检验'}</span>${supplementary.map(id => `<a class="secondary" href="#practice/${id}">练习 ${id}</a>`).join('')}</div>` : ''}</article>`).join('')}</div></section>`;
  }

  function library(ref) {
    const selected = ref ? items.get(number(ref)) : null;
    if (ref && !selected) return `<div class="page-head"><h1>找不到这道原题</h1><p>题号范围为 1 至 ${data.items.length}。</p><a class="primary" href="#original">返回原题目录</a></div>`;
    const answerable = data.subquestions + data.standalone;
    const chapterLinks = Object.entries(topics).filter(([, groups]) => groups.some(([, refs]) => refs.some(focus => number(focus) === Number(selected?.id)))).map(([id]) => `<a class="secondary" href="#ch-${id}/original">第 ${id} 章考点</a>`).join('');
    const nav = data.items.map(item => `<a class="${String(selected?.id) === String(item.id) ? 'primary' : 'secondary'}" href="#original/${item.id}" aria-label="原练习第 ${item.id} 题">${item.id}</a>`).join('');
    return `<div class="page-head"><p class="eyebrow">INSTRUCTOR PROBLEMS</p><h1>老师的期末练习</h1><p>原练习有 ${escape(data.total || data.items.length)} 个主编号，其中 ${escape(data.standalone || '—')} 道独立题，另有 ${escape(data.subquestions || '—')} 个编号小问。按独立题与编号小问相加，共 ${Number.isFinite(answerable) ? answerable : '—'} 个作答单元。</p></div>
      <nav class="original-number-grid" aria-label="原题题号" id="original-picker">${nav}</nav>
      ${selected ? `<article class="card" id="original-entry"><div class="section-head"><h2>原题 ${escape(selected.id)}</h2><button class="quiet" type="button" data-jump="original-picker">换题 / Pick a question</button></div>${selected.parts.length ? `<p class="caption">小问 ${escape(selected.parts.join('、'))}</p>` : ''}${pages(selected)}${answerBlock(selected)}<p class="source">题面来源为 Professor Handy 的 ECON 400 期末练习。</p><div class="actions">${Number(selected.id) > 1 ? `<a class="secondary" href="#original/${Number(selected.id) - 1}">上一题</a>` : ''}${Number(selected.id) < data.items.length ? `<a class="secondary" href="#original/${Number(selected.id) + 1}">下一题</a>` : ''}${chapterLinks}</div></article>` : '<p class="callout">选一个题号查看原题与答案，或到每章末尾按考点练习。</p>'}`;
  }

  return { section, library };
})();
