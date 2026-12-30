(() => {
  const title = document.querySelector('.reader h1').textContent;
  const form = document.querySelector('.reader #contact form');
  if (form && !form.elements.guide) {
    const field = document.createElement('input');
    field.type = 'hidden';
    field.name = 'guide';
    field.value = title;
    form.append(field);
  }
  const controls = document.getElementById('discover');
  if (!controls) return;
  const search = document.getElementById('guide-search');
  const reset = document.getElementById('reset-guides');
  const status = document.getElementById('resource-status');
  const cards = [...document.querySelectorAll('.resource')];
  const buttons = [...controls.querySelectorAll('button')];
  const normalize = text => text.normalize('NFKC').toLowerCase().replace(/(\d)\s*(kw|ah)\b/g,'$1$2').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const index = cards.map(card => normalize(card.textContent));
  let topic = '0';
  function filter() {
    const words = normalize(search.value).split(' ');
    let count = 0;
    cards.forEach((card,i) => {
      const visible = (topic === '0' || card.dataset.topics.includes(topic)) && words.every(word => index[i].includes(word));
      card.hidden = !visible;
      if (visible) count++;
    });
    buttons.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.topic === topic)));
    const active = topic !== '0' || search.value.trim();
    status.textContent = !count ? 'No guides found. Try another term or clear the filters.' :
      active ? count + (count === 1 ? ' resource found' : ' resources found') : '';
    reset.hidden = !active;
  }
  function clear() {
    search.value = '';
    topic = '0';
    filter();
  }
  buttons.forEach(b => b.addEventListener('click', () => { topic = b.dataset.topic; filter(); }));
  search.addEventListener('input', filter);
  reset.addEventListener('click', () => { clear(); search.focus(); });
  window.addEventListener('hashchange', () => {
    const anchor = document.getElementById(location.hash.slice(1));
    if (anchor?.hidden && cards.includes(anchor)) { clear(); anchor.scrollIntoView(); }
  });
  controls.hidden = false;
  filter();
})();
