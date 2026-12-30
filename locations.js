// Copy an optional finder locality without overwriting a manual survey choice.
(() => {
  const form = document.getElementById('finder-form');
  const place = form.elements.locality;
  const select = document.getElementById('cf-location');
  let manual = false;
  select.addEventListener('change', () => { manual = true; });
  form.addEventListener('submit', () => {
    if (manual) return;
    const name = place.value.trim();
    select.querySelector('[data-custom]')?.remove();
    if (!name) {
      select.value = '';
      return;
    }
    const match = [...select.options].find(o => o.text.toLowerCase() === name.toLowerCase());
    if (match) select.value = match.value;
    else if (name === place.defaultValue) select.value = select.querySelector('[selected]').value;
    else {
      const option = new Option(name, name, false, true);
      option.dataset.custom = '';
      select.add(option);
    }
  });
})();
