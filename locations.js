// Run after the shared finder. Route business enquiries with the current locality.
(() => {
  const form = document.getElementById('finder-form');
  const place = form.elements.locality;
  const select = document.getElementById('cf-location');
  const clean = () => place.value.trim() || place.defaultValue;
  form.addEventListener('input', () => {
    const category = form.elements.property;
    if (category.value === 'home') return;
    place.closest('label').hidden = false;
    place.disabled = false;
    const link = document.querySelector('#finder-result a');
    if (link) link.href = 'https://wa.me/919414453454?text=' + encodeURIComponent(
      category.selectedOptions[0].text + ' solar enquiry in ' + clean() + '. I can share my electricity bill.');
  });
  let manual = false;
  select.addEventListener('change', () => { manual = true; });
  form.addEventListener('submit', () => {
    if (manual) return;
    const name = clean();
    select.querySelector('[data-custom]')?.remove();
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
