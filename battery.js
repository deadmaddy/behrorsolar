(() => {
  const hindi = document.documentElement.lang.startsWith('hi');
  const form = document.querySelector('#contact form');
  const tool = document.querySelector('.storage-tool');
  const watts = document.querySelector('#storage-load');
  const hours = document.querySelector('#storage-hours');
  const output = tool.querySelector('output');
  const include = document.querySelector('#use-estimate');
  const summary = document.createElement('div');
  summary.className = 'storage-summary';
  const text = document.createElement('span');
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.textContent = hindi ? 'चयन हटाएँ' : 'Clear selection';
  summary.append(text, remove);
  if (hindi) text.setAttribute('role', 'status');
  form.prepend(summary);
  const context = document.createElement('input');
  context.type = 'hidden';
  context.name = 'Battery assessment';
  form.append(context);
  const whatsapp = document.querySelectorAll('.shell-whatsapp, html[lang=hi] .shell-survey-phone, #contact a[href*="wa.me"], .service-links a[href*="wa.me"]');
  const originals = Array.from(whatsapp, link => link.href);
  const intro = hindi ? 'कृपया बैकअप के लिए सलाह दें। ' : 'Please assess battery backup for my home. ';
  let interest = '';
  let requested = '';
  function sync() {
    const value = [interest, requested].filter(Boolean).join(' · ');
    summary.hidden = context.disabled = !value;
    text.textContent = context.value = value;
    whatsapp.forEach((link, index) => {
      const url = new URL(originals[index]);
      if (value) url.searchParams.set('text', intro + value);
      link.href = url.href;
    });
  }
  const format = new Intl.NumberFormat('en-IN', {maximumFractionDigits: 3});
  function update() {
    const energy = watts.valueAsNumber * hours.valueAsNumber / 1000;
    include.hidden = true;
    if (!watts.validity.valid || !hours.validity.valid) {
      output.value = hindi ? 'कम से कम 1 W और 0.01 घंटे भरें' : 'Use at least 1 W and 0.01 hours';
    } else if (!watts.value || !hours.value) {
      output.value = hindi ? 'लोड और घंटे दोनों भरें' : 'Enter both values';
    } else if (!Number.isFinite(energy)) {
      output.value = hindi ? 'दोनों संख्याएँ जाँचें' : 'Check the values';
    } else {
      output.value = (energy < 0.001 ? '<0.001' : format.format(energy)) + (hindi ? ' kWh उपकरणों के लिए' : ' kWh at the appliances');
      include.hidden = false;
    }
    requested = '';
    sync();
  }
  tool.hidden = false;
  tool.addEventListener('input', update);
  include.addEventListener('click', () => {
    if (include.hidden) return;
    requested = watts.value + ' W × ' + hours.value + (hindi ? ' घंटे · ' : ' h · ') + output.value;
    sync();
  });
  document.querySelectorAll('[data-backup], .battery-path-card, #tata-mysine a[href="#contact"]').forEach(link => {
    link.addEventListener('click', () => {
      interest = link.dataset.backup || link.querySelector('h3')?.textContent || 'Tata MySine';
      sync();
    });
  });
  remove.addEventListener('click', () => {
    interest = requested = '';
    sync();
    form.querySelector('#cf-name').focus();
  });
  form.addEventListener('reset', () => {
    interest = requested = '';
    sync();
  });
  update();
})();
