(() => {
  const options = document.querySelector('#cf-product-interest');
  const links = document.querySelectorAll('[data-hybrid-product]');
  if (options) {
    // The live form script handles focus and selection using these same values.
    for (const link of links) {
      const name = link.dataset.hybridProduct;
      if (!Array.from(options.options).some(option => option.value === name)) {
        options.add(new Option(name, name), options.options.length - 1);
      }
    }
    const whatsapp = document.querySelectorAll('.shell-whatsapp, #contact a[href*="wa.me"]');
    const original = Array.from(whatsapp, link => link.href);
    function refresh() {
      whatsapp.forEach((link, i) => {
        const url = new URL(original[i]);
        if (options.value) url.searchParams.set('text', 'Please arrange a backup assessment for ' + options.value + '.');
        link.href = url.href;
      });
    }
    options.addEventListener('change', refresh);
    window.addEventListener('pageshow', refresh);
  }
  const plan = document.querySelector('.service-plan');
  if (!plan) return;
  const watts = plan.querySelector('#plan-watts');
  const hours = plan.querySelector('#plan-hours');
  const result = plan.querySelector('output');
  const format = new Intl.NumberFormat('en-IN', {maximumFractionDigits: 3});
  function update() {
    const kwh = watts.valueAsNumber * hours.valueAsNumber / 1000;
    if (!watts.validity.valid || !hours.validity.valid) {
      result.value = 'Use at least 1 W and 0.01 hours';
    } else if (!watts.value || !hours.value) {
      result.value = 'Enter both values';
    } else if (!Number.isFinite(kwh)) {
      result.value = 'Check the values';
    } else {
      result.value = (kwh < 0.001 ? '<0.001' : format.format(kwh)) + ' kWh at the appliances';
    }
  }
  plan.hidden = false;
  plan.addEventListener('input', update);
  window.addEventListener('pageshow', update);
})();
