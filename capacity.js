(() => {
  const root = document.querySelector('[data-size]');
  const modes = root.querySelector('.cap-modes');
  const form = document.querySelector('#contact form');
  const locationField = form.querySelector('#cf-location');
  const hindi = document.documentElement.lang.startsWith('hi');
  const field = document.createElement('input');
  field.type = 'hidden';
  field.name = 'Solar package';
  form.append(field);
  const summary = document.createElement('div');
  summary.className = 'cap-context';
  const status = document.createElement('span');
  status.setAttribute('role','status');
  const edit = document.createElement('a');
  edit.href = '#compare-sizes';
  edit.textContent = hindi ? 'बदलें' : 'Change';
  summary.append(status, ' · ', edit);
  form.prepend(summary);
  let selected = '';
  function sync() {
    const mode = modes.querySelector(':checked');
    const label = mode.parentElement.textContent.trim();
    const choice = brand => [root.dataset.size + ' kW', label, brand, locationField.value].filter(Boolean).join(' · ');
    root.dataset.active = mode.value;
    root.querySelectorAll('[data-mode]').forEach(panel => {
      panel.hidden = panel.dataset.mode !== mode.value;
    });
    status.textContent = field.value = choice(selected);
    document.querySelectorAll('[data-wa], .shell-whatsapp, #contact a[href*="wa.me"]').forEach(link => {
      const url = new URL(link.href);
      const message = hindi ? 'कृपया साइट सर्वे कराएँ।' : 'Please arrange a site survey.';
      url.searchParams.set('text', choice(link.dataset.wa || selected) + ' · ' + message);
      link.href = url.href;
    });
  }
  modes.hidden = false;
  modes.addEventListener('change', sync);
  locationField.addEventListener('change', sync);
  root.querySelectorAll('[data-brand]').forEach(link => link.addEventListener('click', () => {
    selected = link.dataset.brand;
    sync();
  }));
  document.querySelector('[data-hybrid]').addEventListener('click', event => {
    event.preventDefault();
    const radio = modes.querySelector('[value="hybrid"]');
    radio.checked = true;
    sync();
    modes.scrollIntoView({block:'center'});
    radio.focus({preventScroll:true});
  });
  window.addEventListener('pageshow', sync);
  sync();
})();
