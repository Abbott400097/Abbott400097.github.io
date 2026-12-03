'use strict';

window.StudyMath = (() => {
  const operators = {
    '−': '-', '–': '-', '≤': '\\le ', '≥': '\\ge ', '≠': '\\ne ', '≈': '\\approx ',
    '∈': '\\in ', '∉': '\\notin ', '∪': '\\cup ', '∩': '\\cap ', '×': '\\times ',
    '·': '\\cdot ', '÷': '\\div ', '±': '\\pm ', '∓': '\\mp ', '→': '\\to ', '↔': '\\iff ',
    '⇒': '\\Rightarrow ', '∼': '\\sim ', '~': '\\sim ', '∝': '\\propto ', '⊥': '\\perp ',
    'Σ': '\\sum ', '∑': '\\sum ', '∫': '\\int ', '∞': '\\infty ', '∅': '\\varnothing ',
    'Ω': '\\Omega ', 'Φ': '\\Phi ', 'Θ': '\\Theta ', 'Δ': '\\Delta ', '∂': '\\partial ',
    'μ': '\\mu ', 'σ': '\\sigma ', 'α': '\\alpha ', 'β': '\\beta ', 'γ': '\\gamma ',
    'δ': '\\delta ', 'θ': '\\theta ', 'ρ': '\\rho ', 'λ': '\\lambda ', 'π': '\\pi ',
    'ε': '\\varepsilon ', 'τ': '\\tau ', 'φ': '\\varphi ', 'η': '\\eta ',
    '%': '\\%', '…': '\\ldots ', '′': "'", '″': "''", '∣': '\\mid ', ':': '\\colon '
  };
  const sub = Object.fromEntries(Array.from('₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓᵧ').map((key, index) => [key, '0123456789+-=()aehijklmnoprstuvxy'[index]]));
  const sup = Object.fromEntries(Array.from('⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ᵃᵇᶜᵈᵉᵍʰᶦʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻ·').map((key, index) => [key, '0123456789+-=()abcdeghijklmnoprstuvwxyz.'[index]]));
  const functionWords = new Set(['P', 'E', 'Var', 'Cov', 'Corr', 'sd', 'se', 'SE', 'SD', 'MSE', 'SSR', 'SST', 'SSE', 'IQR', 'df', 'MAE', 'CDF', 'PMF', 'PDF', 'CI', 'Bin', 'Binomial', 'Bernoulli', 'Uniform', 'Normal', 'Geom', 'exp', 'log', 'ln', 'min', 'max', 'sign', 'sgn', 'short', 'long', 'auxiliary', 'median', 'obs', 'tenure', 'age', 'power', 'bias', 'sqrt']);
  const mathRun = /[A-Za-z0-9\u0300-\u036f\u0370-\u03ff¹²³⁰-ₜᵃ-ᶻʰʲˡˢˣʸᵧ∑Σ∫∅∈∉∪∩≤≥≠≈∼∂∞√×÷·±∓−–→↔⇒∝⊥∣%$+*\/^_~=<>\[\](){}|,.!;:?'′″… \t-]+/gu;
  const fragment = /\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]/g;
  const escape = (value = '') => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const bracketPairs = { '(': ')', '[': ']', '{': '}' };
  const startsGroup = char => Object.hasOwn(bracketPairs, char);

  function groupEnd(source, start) {
    const stack = [bracketPairs[source[start]]];
    for (let i = start + 1; i < source.length; i++) {
      if (startsGroup(source[i])) stack.push(bracketPairs[source[i]]);
      else if (source[i] === stack.at(-1)) { stack.pop(); if (!stack.length) return i; }
    }
    return -1;
  }

  function closedGroup(source) { return startsGroup(source[0]) && groupEnd(source, 0) === source.length - 1; }

  function atom(char, mark) {
    const core = operators[char]?.trim() || char;
    const decoration = { '\u0302': '\\widehat', '\u0304': '\\overline', '\u0305': '\\overline', '\u0303': '\\widetilde', '\u0307': '\\dot' }[mark];
    return decoration ? `${decoration}{${core}}` : core;
  }

  function plainTex(source) {
    let tex = '';
    for (let i = 0; i < source.length; i++) {
      const char = source[i];
      const next = source[i + 1];
      if (/[A-Za-z\u0370-\u03ff]/.test(char) && next && /[\u0300-\u036f]/.test(next)) {
        tex += atom(char, next); i++; continue;
      }
      if (Object.hasOwn(sub, char) || (char !== '·' && Object.hasOwn(sup, char))) {
        const isSub = Object.hasOwn(sub, char);
        const alphabet = isSub ? sub : sup;
        let script = alphabet[char];
        while ((source[i + 1] !== '·' && Object.hasOwn(alphabet, source[i + 1])) ||
               (!isSub && source[i + 1] === '·' && /[⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(source[i + 2] || '')) ||
               (isSub && /[,.]/.test(source[i + 1] || '') && Object.hasOwn(sub, source[i + 2]))) {
          i++;
          script += alphabet[source[i]] || source[i];
        }
        tex += `${isSub ? '_' : '^'}{${script}}`;
        continue;
      }
      if (char === '^' || char === '_') {
        if (!next) continue;
        const end = startsGroup(next) ? groupEnd(source, i + 1) : -1;
        const token = end > i ? source.slice(i + 2, end) : source.slice(i + 1).match(/^(?:[+-]?\d+(?:\.\d+)?|[A-Za-z]+|.)/u)?.[0] || '';
        i = end > i ? end : i + token.length;
        tex += `${char}{${convert(token)}}`;
        continue;
      }
      if (char === '√') {
        const end = startsGroup(next) ? groupEnd(source, i + 1) : -1;
        const token = end > i ? source.slice(i + 2, end) : source.slice(i + 1).match(/^(?:\d+(?:\.\d+)?|[A-Za-z][²³]?|.)/u)?.[0] || '';
        i = end > i ? end : i + token.length;
        tex += `\\sqrt{${convert(token)}}`; continue;
      }
      if (startsGroup(char)) {
        const end = groupEnd(source, i);
        if (end > i) {
          const left = char === '{' ? '\\{' : char;
          const right = char === '{' ? '\\}' : bracketPairs[char];
          tex += `${left}${convert(source.slice(i + 1, end))}${right}`; i = end; continue;
        }
        if (char === '{') { tex += '\\{'; continue; }
      }
      if (char === '}') { tex += '\\}'; continue; }
      if (char === '$') { tex += '\\$'; continue; }
      if (char === '*') { tex += /[A-Za-zα-ω]$/.test(source.slice(0, i)) && (!next || ' +-−=,;)]'.includes(next)) ? '^{*}' : '\\cdot '; continue; }
      if (/[A-Za-z]/.test(char)) {
        const word = source.slice(i).match(/^[A-Za-z]+/)[0];
        if (next && /[\u0300-\u036f]/.test(source[i + word.length] || '')) { tex += char; continue; }
        if (functionWords.has(word) && word.length > 1) {
          tex += ['ln', 'log', 'exp', 'min', 'max', 'sgn'].includes(word) ? `\\${word} ` : `\\operatorname{${word}}`;
          i += word.length - 1; continue;
        }
      }
      tex += operators[char] || char;
    }
    return tex;
  }

  function convert(source) {
    if (/^[=≈≤≥<>]/.test(source)) return (operators[source[0]] || source[0]) + convert(source.slice(1));
    const binary = [];
    const divisions = [];
    for (let i = 0; i < source.length; i++) {
      const char = source[i];
      if (startsGroup(char)) { const end = groupEnd(source, i); if (end > i) { i = end; continue; } }
      if (char === '/') divisions.push(i);
      if (/[,.]/.test(char) && Object.hasOwn(sub, source[i - 1]) && Object.hasOwn(sub, source[i + 1])) continue;
      if (char === ',' && /\d{1,3}$/.test(source.slice(0, i)) && /^\d{3}(?:$|[^\d])/.test(source.slice(i + 1))) continue;
      if (i > 0 && '+−-=≈<>≤≥≠±,;∈∉→↔'.includes(char) && !'^_×·÷/+-−=<>±'.includes(source.slice(0, i).trimEnd().at(-1))) binary.push(i);
    }
    if (binary.length) {
      let start = 0;
      let tex = '';
      for (const index of binary) { tex += convert(source.slice(start, index)) + (operators[source[index]] || source[index]); start = index + 1; }
      return tex + convert(source.slice(start));
    }
    if (divisions.length === 1) {
      const at = divisions[0];
      const left = source.slice(0, at).trim();
      const right = source.slice(at + 1).trim();
      if (left && right) {
        const strip = part => closedGroup(part) ? part.slice(1, -1) : part;
        return `\\frac{${convert(strip(left))}}{${convert(strip(right))}}`;
      }
    }
    return plainTex(source);
  }

  function isFormula(value) {
    if (!value) return false;
    if (/^\d{1,2}:\d\d(?:\s*[ap]m)?$/i.test(value)) return false;
    if (/^[A-Za-z]+(?:[ -][A-Za-z]+)*$/.test(value)) return /^[A-Za-z]$/.test(value);
    return /\d|[\u0300-\u03ff¹²³⁰-ₜᵃ-ᶻ∑∫∅∈∉∪∩≤≥≠≈∂∞√×÷·±∓−→↔=∼]/u.test(value) || /[A-Za-z][([{_^]/.test(value);
  }

  function styledLegacy(text, prose, terms) {
    // Keep prose and R code separate so the same renderer can serve exam and study screens.
    const source = String(text ?? '').replace(/(?<!\d)0\/1(?!\d)/g, '0 或 1').replace(/\p{Script=Latin}/gu, char => {
      const decomposed = char.normalize('NFD');
      return /^[A-Za-z][\u0302-\u0305]$/.test(decomposed) ? decomposed : char;
    });
    let result = '';
    let offset = 0;
    for (const match of source.matchAll(mathRun)) {
      let word = match[0].trim();
      const leading = match[0].indexOf(word);
      if (!word) continue;
      const trail = word.match(/[.,!;:?]+$/)?.[0] || '';
      if (trail) word = word.slice(0, -trail.length);
      const at = match.index + leading;
      const afterWord = at + word.length;
      if (!word) continue;
      const asciiUnit = word.match(/\s+(kWh|kW|km\/h|m\/s|cm|mm|kg|mg|USD|pp|hrs?|mins?)$/);
      if (asciiUnit) word = word.slice(0, -asciiUnit[0].length);
      const tagLike = /^<[^=]+>$/.test(word);
      const code = /^lm\s*\(|^summary\s*\(|^(?:I|pnorm|pt|qnorm|qt|mutate)\(|<-|dplyr::|\bdata\s*=|\dL\b/.test(word);
      const unknown = word.match(/[A-Za-z]{3,}/g)?.filter(token => !functionWords.has(token)) || [];
      if (tagLike || (!code && (!isFormula(word) || unknown.length))) continue;
      const unit = source.slice(afterWord).match(/^\s*(?:个)?(?:百分点(?:\s*[\/／]\s*年)?|分钟|小时|秒钟|毫秒|千克|公斤|克|千米|公里|米|厘米|毫米|万元|美元|元|岁|年|人|次|件|笔|组|张|分)(?!钟以)/u)?.[0];
      const numericEnding = /\d$/.test(word) && !/[a-z]\d$/i.test(word);
      const attached = unit && numericEnding ? unit.trim().replace(/\s+/g, '') : '';
      if (at < offset) continue;
      result += prose(source.slice(offset, at));
      if (code) result += `<code class="inline-code">${escape(word)}</code>`;
      else result += `\\(${escape(convert(word))}${asciiUnit ? `\\,\\mathrm{${asciiUnit[1]}}` : attached ? `\\,\\text{${escape(attached)}}` : ''}\\)`;
      offset = afterWord + (attached ? unit.length : 0);
      if (attached && terms && !code) result += terms.unitLabel(attached, source.slice(offset));
      const joined = !code && !attached ? terms?.mathSuffix(word, source.slice(offset)) : null;
      if (joined) { result += joined.html; offset += joined.length; }
    }
    return result + prose(source.slice(offset));
  }

  function text(value, legacy = true, annotate = true) {
    const source = String(value ?? '');
    const terms = annotate && /\p{Script=Han}/u.test(source) ? window.StudyTermLabels?.writer() : null;
    const prose = terms?.prose || escape;
    const style = legacy ? part => styledLegacy(part, prose, terms) : prose;
    let result = '';
    let last = 0;
    for (const math of source.matchAll(fragment)) {
      result += style(source.slice(last, math.index)) + escape(math[0]);
      last = math.index + math[0].length;
      const joined = math[0].startsWith('\\(') ? terms?.mathSuffix(math[0].slice(2, -2), source.slice(last)) : null;
      if (joined) { result += joined.html; last += joined.length; }
    }
    return result + style(source.slice(last));
  }

  const options = {
    delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }],
    output: 'htmlAndMathml', strict: 'ignore', trust: false, ignoredClasses: ['katex'],
    throwOnError: false
  };

  function typeset(element) {
    if (element && window.renderMathInElement) window.renderMathInElement(element, options);
  }

  return { text, typeset, escape, convert };
})();
