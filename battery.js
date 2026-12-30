(() => {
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
  remove.textContent = 'Clear selection';
  summary.append(text, remove);
  form.prepend(summary);
  const context = document.createElement('input');
  context.type = 'hidden';
  context.name = 'Battery assessment';
  form.append(context);
  const whatsapp = document.querySelectorAll('.shell-whatsapp, #contact a[href*="wa.me"], .service-links a[href*="wa.me"]');
  const originals = Array.from(whatsapp, link => link.href);
  let interest = '';
  let requested = '';
  function sync() {
    const value = [interest, requested].filter(Boolean).join(' · ');
    summary.hidden = context.disabled = !value;
    text.textContent = context.value = value;
    whatsapp.forEach((link, index) => {
      const url = new URL(originals[index]);
      if (value) url.searchParams.set('text', 'Please assess battery backup for my home. ' + value);
      link.href = url.href;
    });
  }
  const format = new Intl.NumberFormat('en-IN', {maximumFractionDigits: 3});
  function update() {
    const energy = watts.valueAsNumber * hours.valueAsNumber / 1000;
    include.hidden = true;
    if (!watts.validity.valid || !hours.validity.valid) {
      output.value = 'Use at least 1 W and 0.01 hours';
    } else if (!watts.value || !hours.value) {
      output.value = 'Enter both values';
    } else if (!Number.isFinite(energy)) {
      output.value = 'Check the values';
    } else {
      output.value = (energy < 0.001 ? '<0.001' : format.format(energy)) + ' kWh at the appliances';
      include.hidden = false;
    }
    requested = '';
    sync();
  }
  tool.hidden = false;
  tool.addEventListener('input', update);
  include.addEventListener('click', () => {
    if (include.hidden) return;
    requested = watts.value + ' W × ' + hours.value + ' h · ' + output.value;
    sync();
  });
  document.querySelectorAll('.battery-path-card, #tata-mysine a[href="#contact"]').forEach(link => {
    link.addEventListener('click', () => {
      interest = link.querySelector('h3')?.textContent || 'Tata MySine';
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
