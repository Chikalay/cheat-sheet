(() => {
  const themes = [
    { id: 'night', name: 'Ночь', swatch: '#0c1422' },
    { id: 'paper', name: 'Бумага', swatch: '#f3efe6' },
    { id: 'graphite', name: 'Графит', swatch: '#2a2e36' },
    { id: 'forest', name: 'Лес', swatch: '#1d3b2c' },
    { id: 'wine', name: 'Вино', swatch: '#6a3144' }
  ];
  const stored = localStorage.getItem('physics-theme');
  const currentTheme = themes.some(theme => theme.id === stored) ? stored : 'night';
  document.documentElement.dataset.theme = currentTheme === 'night' ? '' : currentTheme;

  const dropdown = document.getElementById('topics-dropdown');
  if (dropdown) {
    const dropdownButton = dropdown.querySelector('button');
    dropdownButton?.addEventListener('click', () => {
      const open = dropdown.classList.toggle('is-open');
      dropdownButton.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', event => {
      if (!dropdown.contains(event.target)) {
        dropdown.classList.remove('is-open');
        dropdownButton?.setAttribute('aria-expanded', 'false');
      }
    });
  }

  const searchButton = document.getElementById('open-search');
  if (searchButton && !document.getElementById('theme-switch')) {
    const wrap = document.createElement('div');
    wrap.className = 'theme-switch';
    wrap.id = 'theme-switch';
    const button = document.createElement('button');
    button.className = 'icon-button';
    button.type = 'button';
    button.setAttribute('aria-label', 'Цветовая схема');
    button.setAttribute('aria-expanded', 'false');
    button.title = 'Цветовая схема';
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" stroke="none"/></svg>';
    const panel = document.createElement('div');
    panel.className = 'theme-panel';
    panel.setAttribute('role', 'menu');
    themes.forEach(theme => {
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'theme-option';
      option.setAttribute('role', 'menuitemradio');
      option.dataset.themeId = theme.id;
      option.innerHTML = `<span class="theme-swatch" style="--swatch:${theme.swatch}"></span><span>${theme.name}</span>`;
      option.addEventListener('click', () => {
        document.documentElement.dataset.theme = theme.id === 'night' ? '' : theme.id;
        localStorage.setItem('physics-theme', theme.id);
        panel.querySelectorAll('.theme-option').forEach(item => {
          const on = item.dataset.themeId === theme.id;
          item.classList.toggle('is-current', on);
          item.setAttribute('aria-checked', String(on));
        });
        wrap.classList.remove('is-open');
        button.setAttribute('aria-expanded', 'false');
      });
      panel.append(option);
    });
    panel.querySelectorAll('.theme-option').forEach(item => {
      const on = item.dataset.themeId === currentTheme;
      item.classList.toggle('is-current', on);
      item.setAttribute('aria-checked', String(on));
    });
    button.addEventListener('click', event => {
      event.stopPropagation();
      const open = wrap.classList.toggle('is-open');
      button.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', event => {
      if (!wrap.contains(event.target)) {
        wrap.classList.remove('is-open');
        button.setAttribute('aria-expanded', 'false');
      }
    });
    wrap.append(button, panel);
    searchButton.before(wrap);
  }

  const toggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('header-nav');
  toggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  });

  const here = location.pathname.replace(/\\/g, '/').split('/').pop();
  document.querySelectorAll('.nav-link, .dropdown-item').forEach(link => {
    const file = link.getAttribute('href')?.split('/').pop();
    if (file && file === here) link.classList.add('is-current');
  });

  if (searchButton && !document.getElementById('print-page')) {
    const printButton = document.createElement('button');
    printButton.className = 'icon-button';
    printButton.id = 'print-page';
    printButton.type = 'button';
    printButton.setAttribute('aria-label', 'Печать шпаргалки');
    printButton.title = 'Печать шпаргалки';
    printButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8V4h10v4"/><path d="M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v6H7z"/></svg>';
    printButton.addEventListener('click', () => window.print());
    searchButton.before(printButton);
  }

  const icons = {
    intro: '<rect x="5" y="29" width="38" height="11" rx="2.5"/><path d="M11 29v5M17 29v3M23 29v5M29 29v3M35 29v5"/><g class="ic-move"><path d="M7 18h29"/><path d="M31 12.5 37.5 18 31 23.5"/></g>',
    kin: '<path class="ic-trail" d="M6 40C11 15 31 11 42 40"/><path d="M4 42h40"/><g class="ic-move"><circle class="mark" cx="15" cy="22" r="4.5"/><path d="M19.5 19.5 27 15"/><path d="M23.5 13.6 27.5 15l-1.8 3.8"/></g>',
    dyn: '<path d="M4 40h40"/><g class="ic-move"><rect class="soft" x="21" y="22" width="17" height="18" rx="2.5"/></g><g class="ic-push"><path d="M5 31h12"/><path d="M12.5 26.5 17 31l-4.5 4.5"/></g>',
    stat: '<path class="mark" d="M24 31 18.5 40h11z"/><path d="M12 42h24"/><g class="ic-move"><path d="M5 31h38"/><rect class="soft" x="7" y="21" width="9" height="10" rx="1.5"/><rect class="soft" x="34" y="24" width="6" height="7" rx="1.5"/></g>',
    elec: '<path class="mark ic-move" d="M27.5 4 12 27h10.5L19 44l17-24.5H25.5z"/><path class="ic-spark" d="M37 9l3.5-3.5M39 17h4.5M9 33l-3.5 2M10.5 40l-3 3"/>',
    mag: '<g class="ic-field"><path d="M13 12C15 4 33 4 35 12"/><path d="M8 13C9 0 39 0 40 13"/></g><path class="thick" d="M14 20v8a10 10 0 0 0 20 0v-8"/><rect class="mark" x="10.5" y="13" width="7" height="7" rx="1"/><rect class="mark half" x="30.5" y="13" width="7" height="7" rx="1"/>',
    mol: '<path d="M20 9a4 4 0 0 1 8 0v19.5a8 8 0 1 1-8 0z"/><path class="ic-column" d="M24 32V15"/><circle class="mark" cx="24" cy="34.5" r="4"/><g class="ic-move"><circle class="mark" cx="9" cy="13" r="2.6"/><circle class="mark" cx="39" cy="10" r="2.6"/><circle class="mark" cx="40" cy="27" r="2.6"/><circle class="mark" cx="8" cy="29" r="2.6"/></g>',
    osc: '<path d="M12 6h24"/><path class="ic-trail" d="M8.5 30.5A29 29 0 0 0 39.5 30.5"/><circle class="soft" cx="8.5" cy="30.5" r="3" opacity=".6"/><circle class="soft" cx="39.5" cy="30.5" r="3" opacity=".6"/><g class="ic-move"><path d="M24 6v24"/><circle class="mark" cx="24" cy="35" r="5"/></g>',
    opt: '<path d="M4 24h40" opacity=".35"/><path class="soft" d="M24 6c5 6 5 30 0 36-5-6-5-30 0-36z"/><path class="ic-ray" d="M4 14h20l17 10"/><path class="ic-ray" d="M4 34h20l17-10"/><circle class="mark" cx="41" cy="24" r="2.4"/>',
    quant: '<g class="ic-move"><ellipse cx="24" cy="24" rx="19" ry="7.5"/><ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(120 24 24)"/></g><circle class="mark" cx="24" cy="24" r="3.6"/>'
  };
  const chapterIcons = ['intro', 'kin', 'dyn', 'stat', 'elec', 'mag', 'mol', 'osc', 'opt', 'quant'];
  const iconSvg = key => `<svg viewBox="0 0 48 48" data-icon="${key}" aria-hidden="true">${icons[key]}</svg>`;
  document.querySelectorAll('[data-topic-icon]').forEach(box => {
    if (icons[box.dataset.topicIcon]) box.innerHTML = iconSvg(box.dataset.topicIcon);
  });
  const chapterNumber = (here.match(/chapter(\d+)\.html/) || [])[1];
  const chapterIcon = document.querySelector('.chapter-icon');
  if (chapterIcon && chapterNumber !== undefined) {
    chapterIcon.innerHTML = iconSvg(chapterIcons[Number(chapterNumber)]);
    chapterIcon.setAttribute('role', 'button');
    chapterIcon.tabIndex = 0;
    chapterIcon.title = 'Нажми меня';
  }
  const motionOk = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
  const play = element => {
    element.classList.remove('is-playing');
    void element.offsetWidth;
    element.classList.add('is-playing');
    clearTimeout(element.playTimer);
    element.playTimer = setTimeout(() => element.classList.remove('is-playing'), 1400);
  };
  chapterIcon?.addEventListener('click', () => play(chapterIcon));
  chapterIcon?.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); play(chapterIcon); }
  });
  document.querySelectorAll('.topic-card, .hero-start').forEach(card => {
    card.addEventListener('click', event => {
      if (!motionOk || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
      event.preventDefault();
      play(card);
      setTimeout(() => { location.href = card.href; }, 520);
    });
  });
  document.querySelectorAll('[data-open-search]').forEach(button => {
    button.addEventListener('click', () => searchButton?.click());
  });

  const pager = document.querySelector('.chapter-pagination');
  const titleWrap = document.querySelector('.chapter-title-wrap');
  const subtopicCount = document.querySelectorAll('details.subtopic').length;
  const meta = document.querySelector('.chapter-meta');
  if (meta && subtopicCount) {
    const word = subtopicCount % 10 === 1 && subtopicCount % 100 !== 11 ? 'подтема'
      : [2, 3, 4].includes(subtopicCount % 10) && ![12, 13, 14].includes(subtopicCount % 100) ? 'подтемы' : 'подтем';
    meta.textContent = `Глава ${chapterNumber} · ${subtopicCount} ${word}`;
  }
  if (pager && titleWrap && !document.querySelector('.chapter-steps')) {
    const steps = document.createElement('nav');
    steps.className = 'chapter-steps';
    steps.setAttribute('aria-label', 'Соседние главы');
    pager.querySelectorAll('.page-nav-link').forEach(link => {
      const step = document.createElement('a');
      step.className = `chapter-step${link.classList.contains('next') ? ' next' : ''}`;
      step.href = link.getAttribute('href');
      const name = link.querySelector('span:not([aria-hidden])')?.textContent || '';
      step.innerHTML = link.classList.contains('next') ? `<span>${name}</span><span aria-hidden="true">→</span>` : `<span aria-hidden="true">←</span><span>${name}</span>`;
      steps.append(step);
    });
    titleWrap.append(steps);
  }

  const topics = [...document.querySelectorAll('details.subtopic')];
  const toc = document.querySelector('.toc');
  if (toc && topics.length && !document.getElementById('toc-toggle')) {
    const fold = document.createElement('button');
    fold.className = 'toc-toggle';
    fold.id = 'toc-toggle';
    fold.type = 'button';
    const refresh = () => {
      const anyOpen = topics.some(item => item.open);
      fold.textContent = anyOpen ? 'Свернуть все' : 'Развернуть все';
    };
    refresh();
    fold.addEventListener('click', () => {
      const open = !topics.some(item => item.open);
      topics.forEach(item => { item.open = open; });
      refresh();
    });
    topics.forEach(item => item.addEventListener('toggle', refresh));
    toc.append(fold);
  }

  const remember = new Map();
  window.addEventListener('beforeprint', () => {
    topics.forEach(item => {
      remember.set(item, item.open);
      item.open = true;
    });
  });
  window.addEventListener('afterprint', () => {
    topics.forEach(item => {
      if (remember.has(item)) item.open = remember.get(item);
    });
    remember.clear();
  });
})();
