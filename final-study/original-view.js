'use strict';

window.StudyOriginals = (() => {
  const { escape } = window.StudyMath;
  const data = window.OriginalPractice || { items: [] };
  const topics = window.OriginalTopics || {};
  const items = new Map(data.items.map(item => [Number(item.id), item]));
  const number = topic => parseInt(topic, 10);

  function pages(item) {
    return item.images.map(image => `<figure class="original-page"><a href="${escape(image.src)}" target="_blank" rel="noopener" aria-label="放大原题 ${escape(item.id)} 第 ${image.page} 页"><img src="${escape(image.src)}" width="${image.width}" height="${image.height}" loading="lazy" decoding="async" alt="原题 ${escape(item.id)} 的题面，原 PDF 第 ${image.page} 页"></a><figcaption><span>原练习 PDF · 第 ${image.page} 页</span><a href="${escape(image.src)}" class="text-link" target="_blank" rel="noopener">放大题图</a></figcaption></figure>`).join('');
  }

  function originalItem(focus) {
    const item = items.get(number(focus));
    if (!item) return '';
    return `<details class="original-item"><summary>原题 ${escape(focus)}</summary><div class="original-item-body">${focus !== String(item.id) ? `<p class="caption">本考点先做 ${escape(focus)}，下图保留整道题的背景、选项与数据。</p>` : ''}${pages(item)}<p class="source">题面来源为 Professor Handy 的 ECON 400 期末练习。</p></div></details>`;
  }

  function section(chapterId) {
    const groups = topics[chapterId] || [];
    if (!groups.length) return '';
    return `<section class="section original-section" id="original-practice"><div class="section-head"><h2>原题检验</h2><a class="text-link" href="#original">查看全部原题</a></div>
      <p>按考点展开老师的原练习。先写下使用的条件、算式和结论，再对照练习答案。</p>
      <div class="original-grid">${groups.map(([name, refs, supplementary = []]) => `<article class="card original-group"><h3>${escape(name)}</h3>${refs.map(originalItem).join('')}${supplementary.length ? `<div class="actions"><span class="caption">${refs.length ? '同类补练' : '用站内原创题检验'}</span>${supplementary.map(id => `<a class="secondary" href="#practice/${id}">练习 ${id}</a>`).join('')}</div>` : ''}</article>`).join('')}</div></section>`;
  }

  function library(ref) {
    const selected = ref ? items.get(number(ref)) : null;
    const answerable = data.subquestions + data.standalone;
    const chapterLinks = Object.entries(topics).filter(([, groups]) => groups.some(([, refs]) => refs.some(focus => number(focus) === Number(selected?.id)))).map(([id]) => `<a class="secondary" href="#ch-${id}/original">第 ${id} 章考点</a>`).join('');
    const nav = data.items.map(item => `<a class="${String(selected?.id) === String(item.id) ? 'primary' : 'secondary'}" href="#original/${item.id}" aria-label="原练习第 ${item.id} 题">${item.id}</a>`).join('');
    return `<div class="page-head"><p class="eyebrow">INSTRUCTOR PROBLEMS</p><h1>老师的期末练习</h1><p>原练习有 ${escape(data.total || data.items.length)} 个主编号，其中 ${escape(data.standalone || '—')} 道独立题，另有 ${escape(data.subquestions || '—')} 个编号小问。按独立题与编号小问相加，共 ${Number.isFinite(answerable) ? answerable : '—'} 个作答单元。</p></div>
      <nav class="original-number-grid" aria-label="原题题号">${nav}</nav>
      ${selected ? `<article class="card"><div class="section-head"><h2>原题 ${escape(selected.id)}</h2><p class="caption">${selected.parts.length ? `小问 ${escape(selected.parts.join('、'))}` : '独立题'}</p></div>${pages(selected)}<p class="source">题面来源为 Professor Handy 的 ECON 400 期末练习。</p>${chapterLinks ? `<div class="actions">${chapterLinks}</div>` : ''}</article>` : '<p class="callout">选一个题号查看原题截图，或到每章末尾按考点练习。</p>'}`;
  }

  return { section, library };
})();
