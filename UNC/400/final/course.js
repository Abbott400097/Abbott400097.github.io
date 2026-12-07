'use strict';

window.CourseUnits = [];

window.CourseStudio = (() => {
  const { escape, text, typeset } = window.StudyMath;
  const colors = { purple: '#6346bf', teal: '#08786e', orange: '#ad5318', blue: '#2871b9', rose: '#b13f6e' };
  const palette = Object.values(colors);
  const observers = [];
  const remembered = new Map();
  const math = value => text(value, false);
  const key = (unit, section) => `${unit.id}-${section.id}`;
  const target = section => `topic-${section.id}`;
  const href = (unit, section) => `#ch-${unit.id}/section-${section.id}`;
  const seriesColor = (series, index) => colors[series.color] || palette[index % palette.length];
  const topicNotes = id => window.LessonNotesA?.[id] || window.LessonNotesB?.[id];

  function pageRange(ranges = []) {
    return ranges.map(([from, to = from]) => from === to ? from : `${from}–${to}`).join('、');
  }

  function sourceBadge(id, note, annotated = false) {
    if (!note?.pages?.length) return '';
    const preview = window.SlidePreview.button;
    const original = preview(id, 'original', note.pages, `PPT ${id} 原版 PDF 第 ${pageRange(note.pages)} 页`);
    const extra = annotated ? preview(id, 'annotated', note.annotatedPages, `批注版 PDF 第 ${pageRange(note.annotatedPages)} 页`, 'slide-badge annotated-badge') : '';
    return `<span class="slide-badges">${original}${extra}</span>`;
  }

  function primer(note) {
    if (!note) return '';
    const terms = (note.terms || []).map(([zh, en]) => `<div><dt>${text(zh, false, false)}</dt><dd lang="en">${math(en)}</dd></div>`).join('');
    const symbols = (note.symbols || []).map(symbol => `<div class="symbol-entry"><dt>\\(${escape(symbol.tex)}\\)</dt><dd><span>${text(symbol.zh, false, false)}</span><span lang="en">${math(symbol.en)}</span>${symbol.unit ? `<small>${math(symbol.unit)}</small>` : ''}</dd></div>`).join('');
    return `<div class="section-primer">${terms ? `<div class="term-column"><h3>中英术语</h3><dl class="term-list">${terms}</dl></div>` : ''}${symbols ? `<div class="symbol-column"><h3>这节的符号与单位</h3><dl class="symbol-list">${symbols}</dl></div>` : ''}</div>`;
  }

  function examLanguage(exam) {
    if (!exam?.prompt) return '';
    return `<div class="exam-language"><h3>英文考试会怎么问</h3><p class="english-stem" lang="en">${math(exam.prompt)}</p>${exam.meaning ? `<p class="caption">${math(exam.meaning)}</p>` : ''}<details><summary>参考答法 / Model answer</summary><p lang="en">${math(exam.answer)}</p></details></div>`;
  }

  function numberedList(items) {
    return `<ol class="course-steps">${items.map(item => `<li>${math(item)}</li>`).join('')}</ol>`;
  }

  function guided(block, name = '跟做例题') {
    if (!block) return '';
    return `<div class="guided-exercise"><h3>${name}</h3><p>${math(block.prompt)}</p>
      <details><summary>展开分步推导</summary>${numberedList(block.steps)}<p class="course-answer">${math(block.answer)}</p></details></div>`;
  }

  function formulaPanel(block, unit, note) {
    return `<div class="course-equation"><div class="equation-heading"><h4>${math(block.label)}</h4>${sourceBadge(unit.id, note)}</div><div class="equation-scroll" tabindex="0">\\[${escape(block.tex)}\\]</div>
      ${block.meaning ? `<p>${math(block.meaning)}</p>` : ''}</div>`;
  }

  function controlHtml(figId, control) {
    const id = `${figId}-${control.key}`;
    if (control.options) {
      const optionText = label => window.StudyTermLabels.plain(String(label).replace(/\\[()[\]]/g, '').replace(/\\(?:mathrm|text)\{([^}]*)\}/g, '$1').replace(/\\[,;!%]/g, match => match === '\\%' ? '%' : ' '));
      return `<div class="figure-control"><label for="${id}">${math(control.label)}</label><select class="field" id="${id}" data-control="${escape(control.key)}">${control.options.map(option => `<option value="${escape(option.value)}" ${String(option.value) === String(control.value) ? 'selected' : ''}>${escape(optionText(option.label))}</option>`).join('')}</select></div>`;
    }
    return `<div class="figure-control"><div class="figure-control-heading"><label for="${id}">${math(control.label)}</label><output for="${id}" id="${id}-value"></output></div><input id="${id}" type="range" data-control="${escape(control.key)}" min="${escape(control.min)}" max="${escape(control.max)}" step="${escape(control.step)}" value="${escape(control.value)}"></div>`;
  }

  function interactive(unit, section) {
    const figure = section.figure;
    if (!figure) return '';
    const figId = `figure-${key(unit, section)}`;
    return `<figure class="course-figure" data-course-figure="${key(unit, section)}" aria-labelledby="${figId}-label">
      <div class="figure-head"><h3 id="${figId}-label">${math(figure.title)}</h3><button class="quiet figure-reset" type="button" data-reset>重置</button></div>
      <figcaption>${math(figure.caption)}</figcaption>
      <div class="figure-controls">${figure.controls.map(control => controlHtml(figId, control)).join('')}</div>
      <div class="figure-graph"><canvas aria-describedby="${figId}-result" role="img"></canvas><div class="figure-legend"></div></div>
      <div class="figure-table" hidden></div><p class="figure-result" id="${figId}-result" aria-live="polite"></p>
    </figure>`;
  }

  function sourceFigure(figure) {
    const license = figure.licenseUrl ? ` · <a class="text-link" href="${escape(figure.licenseUrl)}" target="_blank" rel="noopener">许可</a>` : '';
    return `<figure class="source-figure"><a class="source-image" href="${escape(figure.file)}" target="_blank" rel="noopener"><img src="${escape(figure.file)}" width="${escape(figure.width)}" height="${escape(figure.height)}" alt="${escape(figure.alt)}" decoding="async" loading="lazy"></a><figcaption><h3>${math(figure.title)}</h3><p>${math(figure.caption)}</p><p class="caption">${escape(figure.creator)} · <a class="text-link" href="${escape(figure.url)}" target="_blank" rel="noopener">原图</a>${license}</p></figcaption></figure>`;
  }

  function chapter(unit, legacyLesson) {
    const sources = (window.StudyFigures || []).filter(figure => figure.chapter === unit.id);
    const notes = topicNotes(unit.id);
    const coach = window.LectureCoach;
    const coached = coach.has(unit.id);
    const guide = window.PlainGuide.view(unit.id, coached ? '通勤综合图解' : undefined);
    const outline = `${window.StudyPath.panel(unit.id)}
    <div id="course-contents" class="course-outline"><div><h2>这一章要解决什么？</h2><ul>${unit.goals.map(goal => `<li>${math(goal)}</li>`).join('')}</ul></div><nav aria-label="本章小节"><h2>按小节阅读</h2>${unit.sections.map((section, index) => `<a href="${href(unit, section)}"><span>${index + 1}.</span><span>${math(section.title)}</span>${section.figure ? '<small>含演示</small>' : ''}</a>`).join('')}</nav></div>`;
    const header = `<header class="lesson-header course-header${coached ? ' coached-header' : ''}"><p class="eyebrow">第 ${unit.id} 章 · <span lang="en">${escape(legacyLesson.english)}</span></p><h1>${math(unit.title || legacyLesson.title)}</h1>${coached ? '' : `<p>${math(unit.intro)}</p>`}
    <div class="section-nav">${!guide ? `<button class="quiet" type="button" data-jump="study-path">通勤串讲</button>` : ''}${coached ? '' : `<button class="quiet" type="button" data-jump="course-contents">本章目录</button>`}<button class="quiet" type="button" data-jump="lesson-formulas">公式</button><button class="quiet" type="button" data-jump="lesson-quiz">精选自测</button><button class="quiet" type="button" data-jump="original-practice">原题与答案</button></div></header>`;
    const sections = `<div id="lesson-explain" class="course-sections">${unit.sections.map((section, index) => {
      const note = notes?.sections?.[section.id];
      const preceding = unit.sections[index - 1];
      const lesson = coach.lesson(unit.id, section.id);
      const introduction = `${section.hook ? `<p class="section-hook">${math(section.hook)}</p>` : ''}${note?.sourceNote ? `<p class="caption source-note-inline">${math(note.sourceNote)}</p>` : ''}`;
      const material = `${preceding ? `<p class="section-back caption">需要前一步？ <a class="text-link" href="${href(unit, preceding)}">${math(preceding.title)}</a></p>` : ''}${primer(note)}
      <div class="course-reading">${section.paragraphs.map(part => `<p>${math(part)}</p>`).join('')}</div>
      ${(section.math || []).map(block => formulaPanel(block, unit, note)).join('')}${interactive(unit, section)}${sources.filter(figure => figure.section === section.id).map(sourceFigure).join('')}${guided(section.guided)}${examLanguage(note?.exam)}${section.recall ? `<details class="recall"><summary>${math(section.recall.prompt)}</summary><p>${math(section.recall.answer)}</p></details>` : ''}`;
      return `<section class="course-section${coached ? ' coached-section' : ''}" id="${target(section)}"><header><div class="section-source"><p class="chapter-section-number">${unit.id}.${index + 1}</p>${sourceBadge(unit.id, note, true)}</div><h2>${lesson ? text(lesson.title, false, false) : math(section.title)}</h2>${lesson ? '' : introduction}</header>
      ${lesson ? coach.view(unit, section, index) : ''}${lesson?.example ? coach.example(lesson.example, index) : window.PlainGuide.examples(unit.id, section.id)}
      ${lesson ? `<details class="lecture-access"><summary>展开原讲义、公式和图解</summary><div class="lecture-access-body"><h3>${math(section.title)}</h3>${introduction}${material}</div></details>` : material}</section>`;
    }).join('')}</div>`;
    const takeaways = `${sources.some(figure => !unit.sections.some(section => section.id === figure.section)) ? `<section class="section"><h2>对照图</h2>${sources.filter(figure => !unit.sections.some(section => section.id === figure.section)).map(sourceFigure).join('')}</section>` : ''}
    <section class="section card course-takeaways"><h2>合上讲义，试着复述</h2><ul>${unit.takeaway.map(item => `<li>${math(item)}</li>`).join('')}</ul></section>`;
    return coached
      ? `${header}${coach.navigation(unit)}${sections}${guide}<details class="lecture-access lecture-support"><summary>学习路线、本章目录和要点</summary><div class="lecture-access-body"><p>${math(unit.intro)}</p>${outline}${takeaways}</div></details>`
      : `${header}${outline}${sections}${takeaways}`;
  }

  function diagramIndex(units) {
    return `<div class="page-head"><p class="eyebrow">VISUAL EXPLORATIONS</p><h1>按概念找图解</h1><p>进入小节即可看到推导、交互图和读图任务。先预测改变一个参数会发生什么，再操作验证。</p><div class="actions"><a class="secondary" href="#lab/classic">打开三个综合实验</a></div></div>
      <div class="diagram-index">${units.map(unit => {
        const diagrams = unit.sections.filter(section => section.figure);
        return `<section class="card"><h2>${unit.id} · ${math(unit.title || unit.english)}</h2><div class="chapter-list">${diagrams.map(section => `<a href="${href(unit, section)}">${math(section.figure.title)}</a>`).join('')}</div></section>`;
      }).join('')}</div>`;
  }

  function sourceIndex(units) {
    return `<section class="section" id="ppt-index"><div class="section-head"><h2>逐章核对 PPT</h2></div><p>页码从每份 PDF 的第一页算起。十章的标题与议程页用于导航，各教学页可在下方找到对应小节。展开一章，可从课件页段跳到讲解。一个主题多次出现时会列出多个页段。</p><div class="decision">${units.map(unit => {
      const note = topicNotes(unit.id);
      const sections = note?.sections || {};
      const rows = unit.sections.map(section => {
        const pages = sections[section.id];
        const original = window.SlidePreview.button(unit.id, 'original', pages?.pages, pageRange(pages?.pages), 'slide-preview-page-link');
        const annotated = window.SlidePreview.button(unit.id, 'annotated', pages?.annotatedPages, pageRange(pages?.annotatedPages), 'slide-preview-page-link');
        return `<tr><td><a class="text-link" href="${href(unit, section)}">${math(section.title)}</a></td><td>${original}</td><td>${annotated}</td></tr>`;
      }).join('');
      return `<details><summary>第 ${unit.id} 章 · ${escape(unit.english || unit.title)} ${note?.pages ? `<span class="caption">（原版 ${note.pages} 页）</span>` : ''}</summary><div class="table-wrap"><table><thead><tr><th scope="col">讲解与考点</th><th scope="col">原版 PDF 页</th><th scope="col">批注版 PDF 页</th></tr></thead><tbody>${rows}</tbody></table></div>${note?.gaps?.length ? `<h3 class="scope-heading">原案例、软件演示与延伸阅读</h3><ul>${note.gaps.map(item => `<li>${math(item)}</li>`).join('')}</ul>` : ''}</details>`;
    }).join('')}</div></section>`;
  }

  function niceTicks(bounds, targetCount, includeEnds = false) {
    const [lower, upper] = bounds;
    const raw = (upper - lower) / targetCount;
    const scale = 10 ** Math.floor(Math.log10(raw));
    const interval = [1, 2, 2.5, 5, 10].find(step => step * scale >= raw) * scale;
    const ticks = [];
    for (let value = Math.ceil(lower / interval) * interval; value <= upper + interval * 1e-6; value += interval) ticks.push(Number(value.toPrecision(8)));
    return ticks.length ? ticks : includeEnds ? bounds : [];
  }

  function draw(canvas, spec) {
    if (!canvas.isConnected || !spec.series?.length) return;
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    const [x0, x1] = spec.x, [y0, y1] = spec.y;
    const left = width < 400 ? 46 : 57, right = width - 16, top = 27, bottom = height - 45;
    const X = x => left + (x - x0) / (x1 - x0) * (right - left);
    const Y = y => bottom - (y - y0) / (y1 - y0) * (bottom - top);
    const xTicks = spec.xTicks || niceTicks(spec.x, width < 480 ? 5 : 8, true);
    const yTicks = spec.yTicks || niceTicks(spec.y, 5, true);
    const number = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 4, notation: 'standard', useGrouping: false });
    const grid = '#e4e5ee', axis = '#7b869e';
    const line = (a, b, c, d) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); };
    ctx.fillStyle = '#fbfcff'; ctx.fillRect(0, 0, width, height);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = '#45516c';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    ctx.strokeStyle = grid;
    for (const tick of yTicks.filter(y => y >= y0 && y <= y1)) {
      ctx.fillText(number.format(tick), left - 7, Y(tick)); line(left, Y(tick), right, Y(tick));
    }
    ctx.textAlign = 'center';
    let labelEnd = -Infinity;
    for (const tick of xTicks.filter(x => x >= x0 && x <= x1)) {
      line(X(tick), top, X(tick), bottom);
      const label = number.format(tick), labelWidth = ctx.measureText(label).width;
      if (X(tick) - labelWidth / 2 > labelEnd + 7) { ctx.fillText(label, X(tick), bottom + 13); labelEnd = X(tick) + labelWidth / 2; }
    }
    ctx.strokeStyle = axis;
    line(left, bottom, right, bottom); line(left, top, left, bottom);
    if (y0 < 0 && y1 > 0) line(left, Y(0), right, Y(0));
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillText(window.StudyTermLabels.plain(spec.xLabel), (left + right) / 2, height - 11, width - 64);
    ctx.textAlign = 'left'; ctx.fillText(window.StudyTermLabels.plain(spec.yLabel), 11, 12, width - 18);
    ctx.save();
    ctx.beginPath(); ctx.rect(left - 1, top - 1, right - left + 2, bottom - top + 2); ctx.clip();
    const ordered = spec.series.map((series, index) => ({ series, index })).sort((a, b) => Number(b.series.kind === 'area') - Number(a.series.kind === 'area'));
    for (const { series, index } of ordered) {
      const points = series.data.filter(point => point?.every(Number.isFinite));
      if (!points.length) continue;
      const color = seriesColor(series, index);
      ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2.25; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.setLineDash(series.dashed ? [6, 5] : []);
      const bottomValue = series.baseline ?? Math.max(0, y0);
      const baseline = Y(bottomValue);
      if (series.kind === 'points') {
        for (const [x, y] of points) {
          ctx.beginPath(); ctx.arc(X(x), Y(y), series.radius ?? 4, 0, Math.PI * 2); ctx.fill();
          ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = .75; ctx.stroke(); ctx.restore();
        }
      } else if (series.kind === 'bars') {
        const width = series.width ?? (x1 - x0) / Math.max(10, points.length * 1.25);
        for (const [x, y] of points) {
          ctx.globalAlpha = .75;
          ctx.fillRect(X(x - width / 2), Math.min(Y(y), baseline), X(x + width / 2) - X(x - width / 2), Math.abs(Y(y) - baseline));
        }
        ctx.globalAlpha = 1;
      } else if (series.kind === 'segments') {
        for (const [a, b, c, d] of points) line(X(a), Y(b), X(c), Y(d));
      } else {
        ctx.beginPath(); ctx.moveTo(X(points[0][0]), Y(points[0][1]));
        for (const [x, y] of points.slice(1)) ctx.lineTo(X(x), Y(y));
        if (series.kind === 'area') {
          ctx.lineTo(X(points.at(-1)[0]), baseline); ctx.lineTo(X(points[0][0]), baseline); ctx.closePath();
          ctx.globalAlpha = .2; ctx.fill(); ctx.globalAlpha = 1;
        } else ctx.stroke();
      }
    }
    ctx.restore();
  }

  function figureTable(data) {
    if (!data) return '';
    const marks = new Set((data.highlights || []).map(position => position.join(':')));
    const label = value => text(value);
    return `<table><thead><tr><th scope="col">${label(data.corner || '组别')}</th>${data.columns.map(column => `<th scope="col">${label(column)}</th>`).join('')}</tr></thead><tbody>${data.rows.map((row, i) => `<tr><th scope="row">${label(row)}</th>${data.values[i].map((value, j) => `<td ${marks.has(`${i}:${j}`) ? 'class="highlight-cell"' : ''}>${label(value)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }

  function mount(container, unit) {
    if (!unit) return;
    for (const section of unit.sections.filter(section => section.figure)) {
      const figure = section.figure;
      const host = container.querySelector(`[data-course-figure="${key(unit, section)}"]`);
      if (!host || host.closest('[hidden]')) continue;
      const fields = [...host.querySelectorAll('[data-control]')];
      const saved = remembered.get(key(unit, section));
      if (saved) for (const input of fields) input.value = saved[input.dataset.control];
      const canvas = host.querySelector('canvas');
      const graph = host.querySelector('.figure-graph');
      const results = host.querySelector('.figure-result');
      const legend = host.querySelector('.figure-legend');
      const table = host.querySelector('.figure-table');
      let spec;
      function refresh() {
        const values = {};
        for (const [index, input] of fields.entries()) {
          const control = figure.controls[index];
          values[control.key] = control.options ? control.options.find(option => String(option.value) === input.value)?.value : input.valueAsNumber;
          if (!control.options) {
            const value = host.querySelector(`#${input.id}-value`);
            value.innerHTML = `\\(${escape(input.value)}\\)`;
            typeset(value);
          }
        }
        remembered.set(key(unit, section), values);
        spec = figure.build(values);
        graph.hidden = !spec.series?.length;
        canvas.setAttribute('aria-label', spec.description || `${figure.title}。图中的结论列在下方。`);
        const legendKeys = new Set();
        legend.innerHTML = (spec.series || []).flatMap((series, index) => {
          const color = seriesColor(series, index);
          const identity = `${series.name}:${series.kind}:${color}:${Boolean(series.dashed)}`;
          if (!series.name || legendKeys.has(identity)) return [];
          legendKeys.add(identity);
          return [`<span><i class="legend-${series.kind}${series.dashed ? ' legend-dashed' : ''}" style="--series-color: ${color}"></i>${math(series.name)}</span>`];
        }).join('');
        table.hidden = !spec.cells;
        table.innerHTML = figureTable(spec.cells);
        results.innerHTML = math(spec.summary);
        for (const element of [legend, results, table]) typeset(element);
        draw(canvas, spec);
      }
      let frame = 0;
      host.addEventListener('input', () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(refresh);
      });
      host.querySelector('[data-reset]').addEventListener('click', () => {
        cancelAnimationFrame(frame);
        for (const [index, input] of fields.entries()) input.value = figure.controls[index].value;
        refresh();
      });
      refresh();
      if (typeof ResizeObserver === 'function') {
        const watch = new ResizeObserver(() => { if (host.isConnected) draw(canvas, spec); });
        watch.observe(canvas);
        observers.push(watch);
      }
    }
  }

  function stop() {
    for (const observer of observers.splice(0)) observer.disconnect();
  }

  return { chapter, diagramIndex, guided, mount, stop, sourceIndex, topicNotes, pageRange };
})();
