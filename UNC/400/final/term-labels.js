'use strict';

window.StudyTermLabels = (() => {
  const { escape } = window.StudyMath;
  const labels = new Map();

  function register(zh, en, aliases = []) {
    if (!zh || !en) return;
    const label = { zh, en };
    for (const phrase of [zh, ...aliases]) {
      if (phrase !== '组合' && /\p{Script=Han}/u.test(phrase)) labels.set(phrase, label);
    }
  }

  for (const chapter of Object.values({ ...window.LessonNotesA, ...window.LessonNotesB })) {
    for (const section of Object.values(chapter.sections)) {
      for (const [zh, en] of section.terms || []) register(zh, en);
    }
  }

  for (const entry of [
    ...(window.StudyTermsFoundations || []),
    ...(window.StudyTermsInference || []),
    ...(window.StudyTermsPractice || [])
  ]) register(entry.zh, entry.en, entry.aliases);

  // Short classroom phrases and compounds that need their own everyday exam wording.
  for (const [zh, en, aliases] of [
    ['分子', 'numerator'],
    ['分母', 'denominator'],
    ['等可能', 'equally likely', ['等概率']],
    ['加权和', 'weighted sum'],
    ['绝对值', 'absolute value'],
    ['联合与条件分布', 'joint and conditional distributions'],
    ['联合与边际 PMF', 'joint and marginal probability mass functions'],
    ['标准差单位', 'standard deviation units', ['标准正态单位']],
    ['不独立', 'not independent', ['非独立', '不相互独立']],
    ['不互斥', 'not mutually exclusive', ['非互斥']],
    ['非正态', 'nonnormal'],
    ['非正态总体', 'nonnormal population'],
    ['非正态分布', 'nonnormal distribution'],
    ['不服从正态分布', 'not normally distributed'],
    ['观测统计量', 'observed test statistic', ['观测到的检验统计量']],
    ['左侧备择', 'left-tailed alternative'],
    ['右侧备择', 'right-tailed alternative'],
    ['备择', 'alternative hypothesis'],
    ['双侧', 'two-sided'],
    ['单侧', 'one-sided'],
    ['双尾', 'two-tailed'],
    ['单尾', 'one-tailed'],
    ['零分布', 'null distribution'],
    ['标准正态零分布', 'standard normal null distribution'],
    ['拒绝线', 'rejection cutoff', ['拒绝阈值']],
    ['漏盖概率', 'noncoverage probability', ['漏盖率']],
    ['阈值', 'threshold'],
    ['真值', 'true value'],
    ['代表性样本', 'representative sample'],
    ['二次项系数', 'coefficient on the quadratic term']
  ]) register(zh, en, aliases);

  const phrases = [...labels.keys()].sort((left, right) => right.length - left.length);
  const pattern = phrases.length ? new RegExp(phrases.map(phrase => phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'gu') : null;
  const script = /\p{Script=Han}/u;
  const compact = value => value.toLowerCase().replace(/[^a-z0-9]/g, '');
  const afterMath = {
    p: { '值法': 'p-value method', '值': 'p-value' },
    t: { '分布': "Student's t distribution", '统计量': 't-statistic', '检验': 't-test', '表': 't-table' },
    z: { '分布': 'standard normal distribution', '统计量': 'z-statistic', '检验': 'z-test', '分数': 'z-score', '得分': 'z-score', '值': 'z-value', '表': 'z-table' },
    f: { '分布': 'F distribution', '统计量': 'F-statistic', '检验': 'F-test' },
    'chi^2': { '分布': 'chi-square distribution', '检验': 'chi-square test' }
  };

  function partialNote(rest, english) {
    const match = rest.match(/^\s*[（(]\s*([A-Za-z][^)）]{1,110})[)）]/u);
    if (!match || script.test(match[1])) return null;
    const given = compact(match[1]);
    const standard = compact(english);
    const acronym = english.split(/[^A-Za-z]+/).filter(Boolean).map(word => word[0]).join('').toLowerCase();
    const explicitAcronym = english.match(/\(([A-Z][A-Z0-9-]+)\)$/)?.[1].toLowerCase();
    const synonym = /^(independent|independence)$/.test(given) && /^(independent|independence)$/.test(standard);
    const isAcronym = (given === acronym || given === explicitAcronym) && given !== standard;
    const isTranslation = synonym || given === standard ||
      (given.length >= 3 && standard.includes(given)) ||
      (standard.length >= 3 && given.includes(standard));
    if (!isAcronym && !isTranslation) return null;
    return { length: match[0].length, expand: isAcronym && /\s/.test(english) };
  }

  function note(english, plain) {
    const display = english.replace(/\s+\(([A-Z][A-Z0-9-]*)\)$/, ', $1');
    return plain ? ` (${display})` : ` <span class="term-label" lang="en">(${escape(display)})</span>`;
  }

  function writer(plain = false) {
    const seen = new Set();
    const safe = plain ? value => value : escape;

    function gloss(english, remaining, expand = true) {
      if (!english) return { html: '', length: 0 };
      const id = compact(english);
      const existing = partialNote(remaining, english);
      const alreadyNamed = seen.has(id);
      seen.add(id);
      if (alreadyNamed || (existing && !(expand && existing.expand))) return { html: '', length: 0 };
      return { html: note(english, plain), length: existing?.length || 0 };
    }

    function prose(value) {
      if (!pattern || !script.test(value)) return safe(value);
      let output = '';
      let offset = 0;
      for (const hit of value.matchAll(pattern)) {
        if (hit.index < offset) continue;
        const name = hit[0];
        const end = hit.index + name.length;
        const { en } = labels.get(name);
        output += safe(value.slice(offset, end));
        const remaining = value.slice(end);
        offset = end;
        if (name === '总体' && /^(?:来看|而言|上讲|上看|布局)/u.test(remaining)) continue;
        const label = gloss(en, remaining);
        output += label.html;
        offset += label.length;
      }
      return output + safe(value.slice(offset));
    }

    function mathSuffix(tex, remaining) {
      const key = tex.trim().replace(/^\\(?:mathrm|mathit|text)\{([a-z])\}$/i, '$1').replace(/^\\chi\^\{?2\}?$/, 'chi^2').toLowerCase();
      const table = afterMath[key];
      if (!table) return null;
      const match = remaining.match(/^\s*(值法|分布|统计量|检验|分数|得分|值|表)/u);
      if (!match || !Object.hasOwn(table, match[1])) return null;
      const english = labels.get(`${key} ${match[1]}`)?.en || table[match[1]];
      const label = gloss(english, remaining.slice(match[0].length));
      return { length: match[0].length + label.length, html: safe(match[0]) + label.html };
    }

    function unitLabel(unit, remaining) {
      if (!unit.includes('百分点')) return '';
      const yearly = /[\/／]年$/.test(unit);
      return gloss(yearly ? 'percentage points per year' : labels.get('百分点')?.en || 'percentage point', remaining, false).html;
    }

    return { prose, mathSuffix, unitLabel };
  }

  function namesIn(value) {
    if (!pattern) return [];
    return [...new Set(Array.from(String(value ?? '').matchAll(pattern), match => labels.get(match[0]).en))];
  }

  return { writer, namesIn, plain: value => writer(true).prose(String(value ?? '')), lookup: value => labels.get(value)?.en, size: labels.size };
})();
