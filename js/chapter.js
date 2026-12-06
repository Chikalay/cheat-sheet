(() => {
  const chapterRoot = document.getElementById('chapter-content');
  if (!chapterRoot) return;

  function renderMath(scope = document.body) {
    if (window.renderMathInElement) {
      window.renderMathInElement(scope, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '\\[', right: '\\]', display: true },
          { left: '\\(', right: '\\)', display: false },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false,
        ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code']
      });
    }
  }

  const escapeHtml = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const hasRelation = latex => /(?<!\\)=(?!=)/.test(latex) || /\\(?:approx|implies|equiv|propto|neq|sim|ll|gg|gt|lt|ge|le|geq|leq|to|rightarrow)\b/.test(latex) || /\\(?:frac|sqrt|sum|int|sin|cos|tg|log|ln|cdot|times)\b/.test(latex);

  function latexFromNode(node) {
    const raw = node.textContent.trim();
    const match = raw.match(/\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]|\$([\s\S]*?)\$/);
    return match ? (match[1] || match[2] || match[3] || '').trim() : '';
  }

  function convertDisplayMath(copy) {
    const walker = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) if (walker.currentNode.nodeValue.includes('$$')) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      const source = node.nodeValue;
      const expression = /\$\$([\s\S]*?)\$\$/g;
      let previous = 0;
      let match;
      const fragment = document.createDocumentFragment();
      while ((match = expression.exec(source))) {
        if (match.index > previous) fragment.appendChild(document.createTextNode(source.slice(previous, match.index)));
        const span = document.createElement('span');
        span.className = 'math';
        span.textContent = `\\(${match[1].trim()}\\)`;
        fragment.appendChild(span);
        previous = expression.lastIndex;
      }
      if (previous < source.length) fragment.appendChild(document.createTextNode(source.slice(previous)));
      node.replaceWith(fragment);
    });
  }

  function rangeHtml(container, startNode, endNode) {
    const range = document.createRange();
    if (startNode) range.setStartAfter(startNode);
    else range.setStart(container, 0);
    if (endNode) range.setEndBefore(endNode);
    else range.setEnd(container, container.childNodes.length);
    const wrapper = document.createElement('div');
    wrapper.appendChild(range.cloneContents());
    return wrapper.innerHTML.trim();
  }

  function cleanSegment(markup) {
    if (!markup) return '';
    const wrapper = document.createElement('div');
    wrapper.innerHTML = markup;
    if (!wrapper.textContent.trim()) return '';
    const walker = document.createTreeWalker(wrapper, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.nodeValue.trim()) {
        node.nodeValue = node.nodeValue.replace(/^[\s\u00a0,;:.–—]+/, '');
        break;
      }
    }
    return wrapper.innerHTML.trim();
  }

  function formulaMarkup(latex) {
    // Keep an equation and every equivalent form on one visual level.
    // Equality chains are not split into primary and faded secondary pieces.
    return `<span class="formula-equation math">\\(${escapeHtml(latex)}\\)</span>`;
  }

  function markSpecialRows(item, text) {
    if (/шунт для амперметра/i.test(text)) item.classList.add('is-shunt');
  }

  function tidyLead(html) {
    const box = document.createElement('div');
    box.innerHTML = html;
    box.querySelectorAll('[data-moved]').forEach(node => node.remove());
    let text = box.innerHTML
      .replace(/\(\s*\)/g, '')
      .replace(/\(\s*,/g, '(')
      .replace(/,\s*\)/g, ')')
      .replace(/\s+,/g, ',')
      .replace(/,\s*\./g, '.')
      .replace(/:\s*,/g, ':')
      .replace(/\s{2,}/g, ' ')
      .trim();
    text = text
      .replace(/(<strong>[^<]*?):\s*<\/strong>/gi, '$1</strong>')
      .replace(/\s*:\s*\.?\s*$/g, '')
      .replace(/\s+\.\s*$/g, '')
      .replace(/\(\s*\.\s*\)/g, '')
      .trim();
    const probe = document.createElement('div');
    probe.innerHTML = text;
    if (!probe.textContent.replace(/[\s,;:.()–—]/g, '')) return '';
    return text;
  }

  function segmentInfo(container, startNode, endNode) {
    const raw = rangeHtml(container, startNode, endNode);
    const probe = document.createElement('div');
    probe.innerHTML = raw;
    const asLabel = /:\s*$/.test(probe.textContent);
    return { html: capitalize(tidyLead(cleanSegment(raw))), asLabel };
  }

  function capitalize(markup) {
    if (!markup) return '';
    const wrapper = document.createElement('div');
    wrapper.innerHTML = markup;
    const walker = document.createTreeWalker(wrapper, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.nodeValue.trim()) continue;
      if (!node.parentElement.closest('.math')) {
        node.nodeValue = node.nodeValue.replace(/^(\s*)(\p{Ll})/u, (all, space, letter) => space + letter.toUpperCase());
      }
      break;
    }
    return wrapper.innerHTML;
  }

  function buildFormulaRows(formulaNodes, copy) {
    const nodes = formulaNodes.filter(node => latexFromNode(node));
    if (!nodes.length) return '';
    nodes.forEach(node => node.setAttribute('data-moved', ''));
    const lead = tidyLead(rangeHtml(copy, null, nodes[0]));
    const labels = nodes.map(() => '');
    const notes = nodes.map(() => []);
    nodes.forEach((node, index) => {
      if (!index) return;
      const segment = segmentInfo(copy, nodes[index - 1], node);
      if (!segment.html) return;
      if (segment.asLabel) labels[index] = segment.html;
      else notes[index - 1].push(segment.html);
    });
    const tail = segmentInfo(copy, nodes[nodes.length - 1], null);
    const windows = nodes.map((node, index) => {
      const label = labels[index] ? `<div class="formula-label">${labels[index]}</div>` : '';
      const note = notes[index].length ? `<div class="formula-note">${notes[index].join(' ')}</div>` : '';
      return `<div class="formula-window">${label}${formulaMarkup(latexFromNode(node))}${note}</div>`;
    }).join('');
    const tailNote = tail.html ? `<div class="formula-note">${tail.html}</div>` : '';
    return `<div class="formula-showcase">${lead ? `<div class="formula-showcase-title">${lead}</div>` : ''}<div class="formula-windows">${windows}</div>${tailNote}</div>`;
  }

  function promoteInlineFormulas(root) {
    root.querySelectorAll('.subtopic-body p:not(.formula-line)').forEach(paragraph => {
      if (paragraph.closest('.formula-explanation, .prefix-board, .degree-card, .formula-note, .placeholder-note')) return;
      const formulas = [...paragraph.querySelectorAll('.math')].filter(node =>
        !node.classList.contains('constant-inline') && hasRelation(latexFromNode(node)));
      if (!formulas.length) return;
      formulas.forEach(node => {
        const line = document.createElement('p');
        line.className = 'formula-line math';
        line.textContent = `\\(${latexFromNode(node)}\\)`;
        paragraph.before(line);
        node.setAttribute('data-moved', '');
      });
      const rest = tidyLead(paragraph.innerHTML);
      if (rest) paragraph.innerHTML = rest;
      else paragraph.remove();
    });
  }

  function prepareConnectionComparisons(root) {
    [...root.querySelectorAll('ul, ol')].forEach(list => {
      const directItems = [...list.children].filter(node => node.tagName === 'LI');
      const sequence = directItems.find(item => item.dataset.connectionType === 'series' || /^\s*последовательн/i.test(item.textContent));
      const parallel = directItems.find(item => item.dataset.connectionType === 'parallel' || /^\s*параллельн/i.test(item.textContent));
      if (!sequence || !parallel) return;

      const stripConnectionPrefix = item => {
        const leadingText = [...item.childNodes].find(node => node.nodeType === Node.TEXT_NODE && /^\s*(?:Последовательное|Параллельное)/i.test(node.nodeValue));
        if (leadingText) {
          leadingText.nodeValue = leadingText.nodeValue.replace(/^\s*(?:Последовательное|Параллельное)(?:\s+соединение)?(?:\s+резисторов)?\s*:?\s*/i, '');
        }
      };
      stripConnectionPrefix(sequence);
      stripConnectionPrefix(parallel);

      const makeCard = (item, title) => {
        const card = document.createElement('div');
        card.className = 'comparison-card';
        const heading = document.createElement('div');
        heading.className = 'comparison-card-title';
        heading.textContent = title;
        card.appendChild(heading);
        const content = document.createElement('div');
        content.className = 'comparison-card-content';
        content.innerHTML = item.innerHTML;
        const explanation = content.querySelector('.formula-explanation');
        if (explanation) {
          explanation.innerHTML = explanation.innerHTML.replace(/^\s*(?:Последовательное|Параллельное)(?:\s+соединение)?(?:\s+резисторов)?\s*:\s*/i, '');
          if (!explanation.textContent.trim() || /^[\s,;:.–—]+$/.test(explanation.textContent)) explanation.remove();
        }
        content.querySelectorAll('.formula-explanation').forEach(node => {
          if (!node.textContent.trim() || /^[\s,;:.–—]+$/.test(node.textContent)) node.remove();
        });
        card.appendChild(content);
        return card;
      };

      if (directItems.length === 2) {
        list.classList.add('comparison-grid-list');
        list.insertBefore(sequence, list.firstChild);
        list.appendChild(parallel);
        [[sequence, 'Последовательное соединение'], [parallel, 'Параллельное соединение']].forEach(([item, title]) => {
          item.classList.add('comparison-card-item');
          const heading = document.createElement('div');
          heading.className = 'comparison-card-title';
          heading.textContent = title;
          item.insertBefore(heading, item.firstChild);
          item.querySelectorAll('.formula-explanation').forEach(node => {
            node.innerHTML = node.innerHTML.replace(/^\s*(?:Последовательное|Параллельное)(?:\s+соединение)?(?:\s+резисторов)?\s*:\s*/i, '');
            if (!node.textContent.trim() || /^[\s,;:.–—]+$/.test(node.textContent)) node.remove();
          });
        });
        return;
      }

      const containerItem = document.createElement('li');
      containerItem.className = 'comparison-grid-container';
      const grid = document.createElement('div');
      grid.className = 'comparison-grid';
      grid.appendChild(makeCard(sequence, 'Последовательное соединение'));
      grid.appendChild(makeCard(parallel, 'Параллельное соединение'));
      containerItem.appendChild(grid);
      const before = sequence;
      before.replaceWith(containerItem);
      parallel.remove();
    });
  }

  // Each equation is now paired with its own nearby label/explanation. A law's
  // verbal statement stays before its equation; ordinary items show formula → text.
  function arrangeFormulaRows(source) {
    const root = document.createElement('div');
    root.innerHTML = source || '';
    const items = [...root.querySelectorAll('li')].reverse();

    items.forEach(item => {
      const nestedLists = [...item.children].filter(node => /^(UL|OL)$/.test(node.tagName));
      const customLayout = item.classList.contains('manual-formula-item') ||
        item.classList.contains('formula-stack-item') ||
        item.classList.contains('particle-values-item') ||
        item.classList.contains('sphere-potential-item') ||
        item.classList.contains('special-case-layout') ||
        item.classList.contains('shunt-item') ||
        item.classList.contains('constant-item') ||
        item.classList.contains('constant-value-item') ||
        item.classList.contains('molar-volume-reference') ||
        item.classList.contains('keep-together');
      if (customLayout) return;

      const copy = document.createElement('div');
      [...item.childNodes].forEach(node => {
        if (!(node.nodeType === 1 && /^(UL|OL)$/.test(node.tagName))) copy.appendChild(node.cloneNode(true));
      });
      convertDisplayMath(copy);
      const originalText = copy.textContent.trim();
      if (/^\s*последовательн/i.test(originalText)) item.dataset.connectionType = 'series';
      if (/^\s*параллельн/i.test(originalText)) item.dataset.connectionType = 'parallel';
      markSpecialRows(item, originalText);
      const formulaNodes = [...copy.querySelectorAll('.math')].filter(node => hasRelation(latexFromNode(node)));

      let ordered = copy.innerHTML.trim();
      if (formulaNodes.length) {
        ordered = buildFormulaRows(formulaNodes, copy);
        item.classList.add('has-formula');
      }
      item.innerHTML = ordered;
      nestedLists.forEach(list => item.appendChild(list));
    });

    prepareConnectionComparisons(root);
    return root.innerHTML;
  }

  // Chapter text is already present in this HTML file. JavaScript only applies
  // the existing formula layout and the table-of-contents scroll highlight.
  chapterRoot.querySelectorAll('.subtopic-body').forEach(body => {
    body.innerHTML = arrangeFormulaRows(body.innerHTML);
  });
  promoteInlineFormulas(chapterRoot);

  const constantTargets = [
    { test: /N_A/, href: 'chapter6.html#const-na' },
    { test: /varepsilon_0|\\varepsilon_0/, href: 'chapter4.html#const-eps0' },
    { test: /9\s*\\cdot\s*10\^9|9 \\cdot 10\^9/, href: 'chapter4.html#const-k' },
    { test: /1\{,\}38\s*\\cdot\s*10\^\{-23\}/, href: 'chapter6.html#const-kb' },
    { test: /1\{,\}6\s*\\cdot\s*10\^\{-19\}/, href: 'chapter4.html#const-e' },
    { test: /8\{,\}31/, href: 'chapter6.html#const-r' },
    { test: /6\{,\}67\s*\\cdot\s*10\^\{-11\}/, href: 'chapter2.html#const-g' },
    { test: /96[, ]?500|96500/, href: 'chapter4.html#const-f' },
    { test: /3\s*\\cdot\s*10\^8/, href: 'chapter7.html#const-c' },
    { test: /6\{,\}63\s*\\cdot\s*10\^\{-34\}/, href: 'chapter9.html#const-h' }
  ];
  chapterRoot.querySelectorAll('.math').forEach(node => {
    if (node.closest('.const-jump') || node.closest('[id^="const-"]')) return;
    const raw = node.textContent;
    const match = constantTargets.find(item => item.test.test(raw));
    if (!match) return;
    const link = document.createElement('a');
    link.className = 'const-jump';
    link.href = match.href;
    link.title = 'Открыть определение постоянной';
    node.replaceWith(link);
    link.append(node);
  });

  renderMath(chapterRoot);

  const motionOk = window.matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)').matches;
  if (motionOk && 'IntersectionObserver' in window) {
    const revealer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    chapterRoot.querySelectorAll('.subtopic-body > ul > li, .subtopic-body > ol > li, .study-card, .law-card, .faraday-card, .first-law-card, .thermo-block, .power-source-card, .efficiency-card, .condition-card, .electrical-work-card, .hydraulic-press-card, .device-card, .process-card, .phase-card, .comparison-card').forEach(card => {
      if (card.closest('.reveal')) return;
      card.classList.add('reveal');
      revealer.observe(card);
    });
  }

  const tocLinks = [...chapterRoot.querySelectorAll('.toc a')];
  const details = [...chapterRoot.querySelectorAll('.subtopic')];
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          tocLinks.forEach(link => link.classList.toggle('is-active', link.hash === `#${entry.target.id}`));
        }
      });
    }, { rootMargin: '-15% 0px -72% 0px' });
    details.forEach(el => observer.observe(el));
  }
})();
