(() => {
  const form = document.getElementById('finder-form');
  if (!form) return;
  const fields = form.elements;
  const config = JSON.parse(document.getElementById('finder-config').textContent);
  const result = document.getElementById('finder-result');
  const hindi = document.documentElement.lang === 'hi';
  const t = (en, hi) => hindi ? hi : en;
  const money = n => '₹' + n.toLocaleString('en-IN');
  function line(text) {
    const p = document.createElement('p');
    p.textContent = text;
    result.append(p);
  }
  function link(text, url) {
    const a = document.createElement('a');
    a.textContent = text;
    a.href = url;
    result.append(a);
    return a;
  }
  function update() {
    const home = fields.property.value === 'home';
    const bill = fields.method.value === 'bill';
    form.querySelectorAll('[data-res]').forEach(label => {
      label.hidden = !home;
      label.querySelector('input,select').disabled = !home;
    });
    form.querySelector('[data-tariff]').hidden = !(home && bill);
    fields.tariff.disabled = !(home && bill);
    fields.tariff.required = home && bill;
    document.getElementById('amount-label').textContent = bill
      ? t('Average monthly bill (₹)', 'औसत मासिक बिल (₹)')
      : t('Average monthly units', 'औसत मासिक यूनिट');
    result.replaceChildren();
    if (!home) {
      line(t('Send your latest electricity bill for a Tata or Premier proposal sized to your daytime load.', 'दिन की खपत के अनुसार टाटा या प्रीमियर का प्रस्ताव पाने के लिए अपना हाल का बिजली बिल भेजें।'));
      link(t('Send electricity bill on WhatsApp', 'WhatsApp पर बिल भेजें'), 'https://wa.me/919414453454?text=' + encodeURIComponent(fields.property.selectedOptions[0].textContent + ' solar enquiry'));
    }
    form.querySelector('button').hidden = !home;
  }
  let previousSummary = '';
  form.addEventListener('input', event => {
    if (event.target === fields.method) fields.amount.value = '';
    update();
  });
  form.addEventListener('invalid', () => {
    result.replaceChildren();
    link(t('Book a free survey instead', 'निःशुल्क सर्वे बुक करें'), '#contact');
  }, true);
  form.addEventListener('submit', event => {
    event.preventDefault();
    recommend();
  });
  function recommend(selection) {
    if (fields.property.value !== 'home' || !form.reportValidity()) return;
    const bill = fields.method.value === 'bill';
    const units = fields.amount.valueAsNumber / (bill ? fields.tariff.valueAsNumber : 1);
    const locality = fields.locality.value.trim();
    if (!locality || !Number.isFinite(units) || units <= 0) {
      result.textContent = t('Enter your locality and a positive monthly average, or book a survey.', 'गाँव या शहर और औसत मासिक खपत दर्ज करें या सर्वे बुक करें।');
      return;
    }
    const packages = config.packages;
    const match = packages.find(p => p.generationUnitsPer30Days[0] >= units);
    const p = selection || match || packages[packages.length - 1];
    const backup = fields.backup.value === 'yes';
    result.replaceChildren();
    line(p.nominalKw + t(' kW · indicative production ', ' kW · अनुमानित उत्पादन ') +
      p.generationUnitsPerDay.join('–') + t(' units/day, ', ' यूनिट/दिन, ') +
      p.generationUnitsPer30Days.join('–') + t(' units per 30 days.', ' यूनिट प्रति 30 दिन।'));
    if (!match) line(t('Your use exceeds the conservative estimate for our largest listed package. Request a site assessment.', 'आपकी खपत सबसे बड़े पैकेज के अनुमान से अधिक है। साइट का आकलन कराएँ।'));
    else if (units > p.generationUnitsPer30Days[0]) {
      line(t('This package may leave some of your usage uncovered.', 'यह पैकेज आपकी पूरी खपत को कवर करने में कम पड़ सकता है।'));
    }
    for (const [key, item] of Object.entries(p.onGrid)) {
      line(config.brands[key].name + ' · ' + item.dcKwp.toFixed(2) + ' kWp · ' + money(item.price) +
        t(' full on-grid price, ', ' ऑन-ग्रिड कीमत, ') + money(item.price - config.subsidy.centralMaximum) +
        t(' after central assistance, ', ' केंद्रीय सहायता के बाद, ') + money(item.price - config.subsidy.combinedMaximum) +
        t(' after both benefits if eligible.', ' पात्र होने पर दोनों लाभों के बाद।'));
    }
    if (backup) {
      const hybrid = p.hybrid.tata;
      line('Tata hybrid · ' + hybrid.panels + t(' panels · ', ' पैनल · ') + hybrid.inverterKw + ' kW · ' + hybrid.batteryKwh + ' kWh · ' +
        (hybrid.pricePendingExplicitConfirmation ? t('price subject to quotation', 'कीमत कोटेशन के अनुसार') : money(hybrid.price)) +
        t('. Premier hybrid is custom quoted. Battery size depends on essential loads and backup duration.', '। प्रीमियर हाइब्रिड का अलग कोटेशन मिलता है। बैटरी का आकार ज़रूरी उपकरण और बैकअप अवधि पर निर्भर है।'));
    }
    const summary = [locality, p.nominalKw + ' kW', fields.amount.value + (bill ? ' INR/month @ ' + fields.tariff.value + ' INR/unit' : ' units/month'), 'Backup: ' + fields.backup.value].join(' · ');
    line(t('Confirm capacity after a roof and shading survey.', 'अंतिम क्षमता छत और छाया के सर्वे के बाद तय होगी।'));
    const packageLinks = document.querySelectorAll('.hp-quick[aria-label] a');
    link(t('Compare this package', 'पैकेज देखें'), packageLinks[packages.indexOf(p)]?.href || p.url);
    result.append(' · ');
    const survey = link(t('Book a survey', 'सर्वे बुक करें'), '#contact');
    survey.addEventListener('click', () => {
      const message = document.querySelector('#contact textarea');
      if (!message) return;
      const lines = message.value.split('\n').filter(value => value !== previousSummary);
      message.value = [...lines, summary].join('\n');
      previousSummary = summary;
    });
    result.append(' · ');
    link('WhatsApp', 'https://wa.me/919414453454?text=' + encodeURIComponent(summary));
    const choices = document.createElement('div');
    choices.className = 'hp-choices';
    choices.append(t('Compare sizes', 'क्षमता की तुलना'));
    for (const item of packages) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = item.nominalKw + ' kW';
      button.setAttribute('aria-pressed', String(item === p));
      button.addEventListener('click', () => recommend(item));
      choices.append(button);
    }
    result.append(choices);
    if (selection) choices.querySelector('[aria-pressed="true"]').focus();
  }
  form.hidden = false;
  update();
  const filters = document.querySelector('.hp-filter');
  if (filters) {
    const cards = [...document.querySelectorAll('#installations .gallery-card')];
    const more = document.querySelector('.hp-more');
    function filter(category, expanded) {
      let count = 0;
      for (const card of cards) {
        const matches = category === 'All' || (card.dataset.category || 'Residential') === category;
        if (matches) count++;
        card.hidden = !matches || (!expanded && count > 6);
      }
      more.hidden = count <= 6;
      more.setAttribute('aria-expanded', String(expanded));
      more.textContent = expanded ? 'Show fewer installations' : 'Show all installations';
      filters.querySelectorAll('button').forEach(button =>
        button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
    }
    filters.addEventListener('click', event => {
      if (event.target.dataset.filter) filter(event.target.dataset.filter, false);
    });
    more.addEventListener('click', () => filter(filters.querySelector('[aria-pressed="true"]').dataset.filter, more.getAttribute('aria-expanded') !== 'true'));
    filters.hidden = false;
    filter('All', false);
  }
})();

