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
    return '<div class="coach-table" lang="en"><table><thead><tr>' + table.head.map(heading => '<th scope="col">' + math(heading) + '</th>').join('') +
      '</tr></thead><tbody>' + table.rows.map(row => '<tr>' + row.map((value, column) =>
        column === 0 ? '<th scope="row">' + math(value) + '</th>' : '<td>' + math(value) + '</td>'
      ).join('') + '</tr>').join('') + '</tbody></table></div>';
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
    if (visual.kind === 'tails') {
      return '<figure class="coach-tail" lang="en">' + window.PlainGuide.tailPlot(visual.reference, visual.tail, 'Shading marks results at least as extreme as the observed statistic.') +
        '<figcaption>' + math('The vertical line marks the observed test statistic. The shaded area gives the \\(p\\)-value.') + '</figcaption></figure>';
    }
    return numberLines(visual);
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

  return { has, lesson, navigation, view, mount };
})();
