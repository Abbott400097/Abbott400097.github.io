window.LectureCoach = (() => {
  'use strict';

  const { escape, text, typeset } = window.StudyMath;
  const math = value => text(value, false, false);
  const lessons = window.LectureSteps || {};
  const has = chapter => Object.hasOwn(lessons, chapter);
  const lesson = (chapter, section) => has(chapter) ? lessons[chapter][section] : undefined;
  const topic = (chapter, section) => '#ch-' + chapter + '/section-' + section;

  function navigation(unit) {
    return '<nav class="coach-navigation" aria-label="讲义小节"><label for="lecture-topic">本章小节</label>' +
      '<select id="lecture-topic">' + unit.sections.map((section, index) =>
        '<option value="' + escape(section.id) + '">' + (index + 1) + '. ' + escape(lesson(unit.id, section.id)?.title || section.title) + '</option>'
      ).join('') + '</select></nav>';
  }

  function view(unit, section, index) {
    const following = unit.sections[index + 1];
    const next = following ? { href: topic(unit.id, following.id), label: '去下一小节' } :
      unit.id === '10' ? { href: '#ch-10/quiz', label: '做本章自测' } :
        { href: '#ch-' + String(Number(unit.id) + 1).padStart(2, '0'), label: '去下一章' };
    return '<div class="lecture-coach" data-lecture-coach="' + escape(section.id) + '" data-chapter="' + escape(unit.id) +
      '" data-next="' + escape(next.href) + '" data-next-label="' + escape(next.label) + '"></div>';
  }

  function exampleTable(table) {
    const marked = new Set((table.highlight || []).map(([row, column]) => row + '-' + column));
    return '<div class="coach-table" lang="en"><table><thead><tr>' + table.head.map(heading => '<th scope="col">' + math(heading) + '</th>').join('') +
      '</tr></thead><tbody>' + table.rows.map((row, index) => '<tr>' + row.map((value, column) => {
        const mark = marked.has(index + '-' + column) ? ' class="coach-cell-highlight"' : '';
        return column === 0 ? '<th scope="row"' + mark + '>' + math(value) + '</th>' : '<td' + mark + '>' + math(value) + '</td>';
      }).join('') + '</tr>').join('') + '</tbody></table></div>';
  }

  function example(value, index) {
    return '<details class="lecture-example" id="example-' + (index + 1) +
      '"><summary><span class="guide-tag">展开例子</span><span>' + math(value.title) + '</span></summary>' +
      '<div class="lecture-example-body"><p class="guide-question">' + math(value.question) + '</p>' +
      value.answer.map(line => '<p>' + math(line) + '</p>').join('') + '</div></details>';
  }

  function numberLines(visual) {
    const { kind, reference, unit } = visual;
    const rows = visual.values.map(item => kind === 'comparison' ? {
      label: item.label,
      left: Math.min(item.value, reference),
      right: Math.max(item.value, reference),
      point: item.value,
      description: item.value + ' ' + unit
    } : {
      label: item.label, left: item.lo, right: item.hi, description: item.lo + ' to ' + item.hi + ' ' + unit
    });
    const numbers = rows.flatMap(row => [row.left, row.right]).concat(visual.domain || []);
    const min = Math.min(reference, ...numbers);
    const max = Math.max(reference, ...numbers);
    const pad = Math.max((max - min) * .135, .1);
    const position = value => (value - min + pad) / (max - min + 2 * pad) * 100;
    return '<figure class="coach-number-lines" lang="en"><figcaption>' + (visual.caption ? math(visual.caption) :
      'The dashed line marks ' + escape(reference) + ' ' + escape(unit) + '.') + '</figcaption>' +
      rows.map(row => '<div class="coach-line-row"><span>' + math(row.label) +
        '</span><div class="coach-track" aria-hidden="true"><i class="coach-reference" style="left:' + position(reference) + '%"></i>' +
        '<i class="coach-segment" style="left:' + position(row.left) + '%;width:' + (position(row.right) - position(row.left)) + '%"></i>' +
        (row.point === undefined ? '' : '<i class="coach-dot" style="left:' + position(row.point) + '%"></i>') +
        '</div><span>' + escape(row.description) + '</span></div>').join('') + '</figure>';
  }

  function graph(visual) {
    if (!visual) return '';
    if (visual.kind === 'density') return densityGraph(visual);
    if (visual.kind === 'tails') {
      return '<figure class="coach-tail" lang="en">' + window.PlainGuide.tailPlot(visual.reference, visual.tail, 'Shading marks results at least as extreme as the observed statistic.') +
        '<figcaption>' + math('The vertical line marks the observed test statistic. The shaded area gives the \\(p\\)-value.') + '</figcaption></figure>';
    }
    return numberLines(visual);
  }

  function densityGraph(visual) {
    const points = visual.points;
    const [min] = points[0];
    const [max] = points.at(-1);
    const ceiling = Math.max(...points.map(point => point[1]));
    const x = value => 38 + 396 * (value - min) / (max - min);
    const y = value => 115 - 96 * value / ceiling;
    const xy = ([a, b]) => x(a) + ',' + y(b);

    function height(value) {
      const index = points.findIndex(([a]) => a >= value);
      if (index <= 0) return points[0][1];
      const [a, b] = points[index - 1];
      const [c, d] = points[index];
      return b + (d - b) * (value - a) / (c - a);
    }

    let area = '';
    const shownTicks = [min, max];
    let description = 'A density curve.';
    if (visual.shade) {
      const from = Math.max(min, visual.shade[0]);
      const to = Math.min(max, visual.shade[1]);
      const edge = [[from, height(from)], ...points.filter(([a]) => from < a && a < to), [to, height(to)]];
      const polygon = [[from, 0], ...edge, [to, 0]];
      area = '<polygon class="coach-density-area" points="' + polygon.map(xy).join(' ') + '"/>';
      shownTicks.push(from, to);
      description = 'The density curve is shaded from ' + from + ' to ' + to + (visual.unit ? ' ' + visual.unit : '') + '.';
    }
    const ticks = [...new Set(shownTicks)].sort((a, b) => a - b).map(value =>
      '<text x="' + x(value) + '" y="137" text-anchor="middle">' + escape(value) + '</text>'
    ).join('');
    return '<figure class="coach-density" lang="en"><svg viewBox="0 0 472 151" role="img" aria-label="' + escape(description) +
      '"><path d="M38 15 V115 H434" class="coach-density-axis"/>' + area +
      '<polyline class="coach-density-line" points="' + points.map(xy).join(' ') + '"/>' + ticks +
      '</svg><figcaption>' + math(visual.caption) + '</figcaption></figure>';
  }

  function progressFor(host, length) {
    const key = 'econ400-lecture-v1-' + host.dataset.chapter + '-' + host.dataset.lectureCoach;
    let progress = { index: 0, answers: {} };
    try {
      const saved = JSON.parse(sessionStorage.getItem(key));
      if (Number.isInteger(saved?.index) && saved.index >= 0 && saved.index < length && saved.answers) {
        progress = saved;
      }
    } catch {
      // Keep progress in memory when session storage is unavailable.
    }
    return {
      progress,
      save() {
        try { sessionStorage.setItem(key, JSON.stringify(progress)); } catch {
          // The current card remains usable without storage.
        }
      }
    };
  }

  function activate(host) {
    const { steps } = lesson(host.dataset.chapter, host.dataset.lectureCoach);
    const { progress, save } = progressFor(host, steps.length);

    function render(focus = '') {
      const index = progress.index;
      const step = steps[index];
      const response = progress.answers[index] || {};
      const revealed = response.revealed === true;
      const incorrect = Number.isInteger(response.choice) && response.choice !== step.correct;
      const id = 'coach-question-' + host.dataset.lectureCoach;
      const hint = !revealed && (response.hint || incorrect)
        ? '<p class="coach-hint" lang="en" tabindex="-1">' + (incorrect ? 'Try again. ' : '') + math(step.hint) + '</p>'
        : '';
      const translation = step.explainZh ? '<details class="coach-translation"><summary>中文解析</summary><p lang="zh-CN">' + math(step.explainZh) + '</p></details>' : '';
      const takeaway = revealed ? '<div class="coach-feedback" tabindex="-1"><p lang="en"><strong>' +
        (response.choice === step.correct ? 'Correct.' : 'Answer.') + '</strong> ' + math(step.explain) + '</p>' +
        (step.visual?.before ? '' : graph(step.visual)) + translation + '</div>' : '';
      const back = index > 0 ? '<button type="button" class="coach-link" data-coach-action="back">上一步</button>' : '';
      const next = index + 1 < steps.length ? '<button type="button" class="coach-primary" data-coach-action="next">下一步</button>' :
        '<a class="coach-primary" href="' + escape(host.dataset.next) + '">' + escape(host.dataset.nextLabel) + '</a>';
      host.innerHTML = '<div class="coach-progress"><span>第 ' + (index + 1) + ' / ' + steps.length +
        ' 步</span><progress max="' + steps.length + '" value="' + (index + Number(revealed)) + '" aria-label="已走完的步骤"></progress></div>' +
        (step.setup ? '<p class="coach-setup" lang="en">' + math(step.setup) + '</p>' : '') +
        (step.table ? exampleTable(step.table) : '') +
        (step.visual?.before ? graph(step.visual) : '') +
        '<h3 id="' + id + '" class="coach-question" lang="en" tabindex="-1">' + math(step.prompt) + '</h3><div class="coach-choices" lang="en" role="group" aria-labelledby="' + id + '">' +
        step.options.map((option, choice) => {
          const mark = revealed && choice === step.correct ? ' data-mark="correct"' : incorrect && response.choice === choice ? ' data-mark="retry"' : '';
          const explanation = mark.includes('correct') ? '<span class="sr-only"> (correct choice)</span>' : '';
          return '<button type="button" data-coach-action="answer" data-choice="' + choice + '"' + mark + (revealed ? ' disabled' : '') +
            '><span class="coach-letter" aria-hidden="true">' + String.fromCharCode(65 + choice) + '</span><span>' + math(option) + explanation + '</span></button>';
        }).join('') + '</div>' + hint + takeaway + '<div class="coach-actions">' + back +
        (revealed ? next : '<button type="button" class="coach-link" data-coach-action="hint">给个提示</button><button type="button" class="coach-link" data-coach-action="show">直接带我做</button>') +
        '</div>';
      typeset(host);
      if (focus) {
        const element = host.querySelector(focus);
        element?.focus({ preventScroll: true });
        if (focus === '.coach-question') host.scrollIntoView({ block: 'start' });
        else element?.scrollIntoView({ block: 'nearest' });
      }
    }

    host.addEventListener('click', event => {
      const button = event.target.closest('button[data-coach-action]');
      if (!button) return;
      const index = progress.index;
      const current = progress.answers[index] || {};
      let focus = '.coach-question';
      switch (button.dataset.coachAction) {
        case 'answer': {
          const choice = Number(button.dataset.choice);
          const revealed = choice === steps[index].correct;
          progress.answers[index] = { choice, revealed };
          focus = revealed ? '.coach-feedback' : '.coach-hint';
          break;
        }
        case 'show':
          progress.answers[index] = { ...current, revealed: true };
          focus = '.coach-feedback';
          break;
        case 'hint':
          progress.answers[index] = { ...current, hint: true };
          focus = '.coach-hint';
          break;
        case 'back':
          progress.index--;
          break;
        case 'next':
          progress.index++;
          break;
      }
      save();
      render(focus);
    });
    render();
  }

  function mount(root, target) {
    const select = root.querySelector('#lecture-topic');
    if (!select) return;
    const sections = [...root.querySelectorAll('.coached-section')];
    const requested = target ? document.getElementById(target)?.closest('.coached-section') : null;
    const active = requested || sections[0];
    if (!active) return;
    sections.forEach(section => { section.hidden = section !== active; });
    const host = active.querySelector('[data-lecture-coach]');
    if (!host) return;
    select.value = host.dataset.lectureCoach;
    select.addEventListener('change', () => { location.hash = topic(host.dataset.chapter, select.value); });
    activate(host);
  }

  return { has, lesson, navigation, view, example, mount };
})();
