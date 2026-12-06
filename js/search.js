(() => {
  const root = document.getElementById('search-root');
  if (!root) return;

  const entries = window.PHYSICS_SEARCH_INDEX || [];
  const pagePrefix = document.body.dataset.searchPrefix || '';
  const normalize = value => value.toLocaleLowerCase('ru').replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();

  const overlay = document.getElementById('search-overlay');
  const input = document.getElementById('search-input');
  const results = document.getElementById('search-results');
  const openButton = document.getElementById('open-search');
  let previousFocus = null;

  function open() {
    previousFocus = document.activeElement;
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => input.focus(), 30);
  }
  function close() {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (previousFocus && previousFocus.focus) previousFocus.focus();
  }
  function render(query) {
    const q = normalize(query);
    if (!q) {
      results.innerHTML = '<div class="search-hint">Начните вводить запрос. Поиск работает по названиям, пояснениям и формулам.</div>';
      return;
    }
    const found = entries.filter(entry => normalize(entry.text).includes(q)).slice(0, 30);
    if (!found.length) {
      results.innerHTML = '<div class="search-empty">Ничего не найдено. Попробуйте изменить запрос.</div>';
      return;
    }
    results.innerHTML = found.map(entry => `<a class="search-result" href="${pagePrefix}${entry.path}"><span class="search-result-title">${entry.title}</span><span class="search-result-meta">${entry.meta}</span></a>`).join('');
  }

  openButton?.addEventListener('click', open);
  input?.addEventListener('input', () => render(input.value));
  overlay?.addEventListener('click', e => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) close();
    if ((e.key === '/' || (e.ctrlKey && e.key.toLowerCase() === 'k')) && !['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      open();
    }
  });
})();
