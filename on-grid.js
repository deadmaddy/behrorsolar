(() => {
  const root = document.querySelector('.og-flow');
  if (!root) return;
  const find = selector => root.querySelector(selector);
  const panel = find('.og-body');
  const presets = [...root.querySelectorAll('[data-example]')];
  const [solar, home] = root.querySelectorAll('input[type=range]');
  const [generation, usage, exchange] = root.querySelectorAll('.og-map b');
  const status = find('.og-result');
  const play = find('.og-play');
  const hi = document.documentElement.lang.startsWith('hi');
  const kw = n => (n / 10).toFixed(1) + ' kW';
  let timer;
  let current = 0;
  function stop() {
    clearInterval(timer);
    timer = null;
    play.textContent = hi ? 'तीनों उदाहरण चलाएँ' : 'Play examples';
  }
  function show(animate = true) {
    // Integer tenths avoid a false import or export when both readings match.
    const a = Math.round(solar.valueAsNumber * 10);
    const b = Math.round(home.valueAsNumber * 10);
    const delta = a - b;
    const amount = kw(Math.abs(delta));
    panel.dataset.flow = delta > 0 ? 'export' : delta < 0 ? 'import' : 'balance';
    panel.toggleAttribute('data-dark', !a);
    panel.toggleAttribute('data-idle', !b);
    generation.textContent = kw(a);
    usage.textContent = kw(b);
    exchange.textContent = amount;
    solar.setAttribute('aria-valuetext', kw(a));
    home.setAttribute('aria-valuetext', kw(b));
    status.textContent = delta > 0
      ? (hi ? amount + ' ग्रिड को भेज रहे हैं' : 'Exporting ' + amount + ' to the grid')
      : delta < 0
        ? (hi ? amount + ' ग्रिड से ले रहे हैं' : 'Importing ' + amount + ' from the grid')
        : (hi ? 'ग्रिड से न बिजली ली, न भेजी' : 'No import or export');
    current = presets.findIndex(p => p.dataset.example === a + ',' + b);
    presets.forEach((p, i) => p.setAttribute('aria-pressed', String(i === current)));
    panel.classList.remove('og-moving');
    if (animate) requestAnimationFrame(() => requestAnimationFrame(() => panel.classList.add('og-moving')));
  }
  function select(i) {
    const [a, b] = presets[i].dataset.example.split(',');
    solar.value = a / 10;
    home.value = b / 10;
    show();
  }
  presets.forEach((p, i) => p.addEventListener('click', () => { stop(); select(i); }));
  for (const input of [solar, home]) input.addEventListener('input', () => { stop(); show(); });
  find('.og-reset').addEventListener('click', () => { stop(); select(0); });
  play.addEventListener('click', () => {
    if (timer) { stop(); panel.classList.remove('og-moving'); return; }
    play.textContent = hi ? 'रोकें' : 'Pause';
    const next = () => select((current + 1) % presets.length);
    next();
    timer = setInterval(next, 6000);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop(); }).observe(root);
  }
  show(false);
  root.classList.add('og-ready');
})();
