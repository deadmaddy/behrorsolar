(() => {
  const form = document.getElementById('finder-form');
  if (!form) return;
  const fields = form.elements;
  const config = JSON.parse(document.getElementById('finder-config').textContent);
  const result = document.getElementById('finder-result');
  const hindi = document.documentElement.lang === 'hi';
  const t = (en, hi) => hindi ? hi : en;
  const rate = 8;
  const format = new Intl.NumberFormat('en-IN', {maximumFractionDigits: 2});
  const number = n => n > 0 && n < 0.01 ? '<0.01' : format.format(n);
  const money = n => '₹' + number(n);
  const whatsapp = text => 'https://wa.me/919414453454?text=' + encodeURIComponent(text);
  const method = fields.namedItem('method');
  const amountLabel = document.getElementById('amount-label');
  const place = () => fields.locality.value.trim();
  const packages = config.packages;
  const size = item => item.nominalKw + ' kW';
  // Keep the estimate separate from notes the visitor writes in the enquiry.
  const enquiry = document.querySelector('#contact form');
  const context = add(enquiry, 'div', '', 'hp-survey-context');
  enquiry.prepend(context);
  const contextText = add(context, 'span');
  const clear = add(context, 'button', t('Remove estimate', 'अनुमान हटाएँ'));
  clear.type = 'button';
  const estimate = add(context, 'input');
  estimate.type = 'hidden';
  estimate.name = 'Solar estimate';
  let attached = false;
  function syncEstimate(summary = '') {
    const value = attached ? summary : '';
    context.hidden = estimate.disabled = !value;
    estimate.value = contextText.textContent = value;
  }
  function detach() {
    attached = false;
    syncEstimate();
  }
  clear.addEventListener('click', () => {
    detach();
    enquiry.querySelector('textarea')?.focus();
  });
  enquiry.addEventListener('reset', detach);
  syncEstimate();

  function add(parent, tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    parent.append(node);
    return node;
  }
  function link(parent, text, url) {
    const a = add(parent, 'a', text);
    a.href = url;
    return a;
  }
  function update() {
    syncEstimate();
    const home = fields.property.value === 'home';
    form.querySelectorAll('[data-res]').forEach(label => {
      label.hidden = !home;
      label.querySelector('input,select').disabled = !home;
    });
    amountLabel.textContent = method.value === 'bill'
      ? t('Average monthly bill (₹)', 'औसत मासिक बिल (₹)')
      : t('Average monthly units', 'औसत मासिक यूनिट');
    form.querySelector('button').hidden = !home;
    result.replaceChildren();
    if (!home) {
      const category = fields.property.selectedOptions[0].text;
      const enquiry = [category, place(), t('I’d like a solar estimate based on my electricity bill.', 'मुझे अपने बिजली बिल के हिसाब से सोलर का अनुमान चाहिए।')];
      add(result, 'p', t('Share a recent bill so we can size your system for your daytime use.', 'दिन की खपत के हिसाब से सोलर का आकार तय करने के लिए हाल का बिजली बिल भेजें।'));
      link(result, t('Send electricity bill on WhatsApp', 'WhatsApp पर बिल भेजें'), whatsapp(enquiry.filter(Boolean).join(' · ')));
    }
  }

  function showPrices(parent, item, backup) {
    const prices = add(parent, 'details');
    add(prices, 'summary', size(item) + t(' prices and subsidy estimates', ' की कीमत और अनुमानित सब्सिडी'));
    if (backup) {
      const hybrid = item.hybrid.tata;
      add(prices, 'p', 'Tata hybrid · ' + hybrid.panels + t(' panels · ', ' पैनल · ') + hybrid.inverterKw + ' kW · ' + hybrid.batteryKwh + ' kWh · ' +
        (hybrid.pricePendingExplicitConfirmation ? t('price on request', 'कीमत कोटेशन के अनुसार') : money(hybrid.price)) +
        t('. Premier hybrid is quoted separately.', '। प्रीमियर हाइब्रिड का अलग कोटेशन मिलता है।'));
    }
    for (const [key, system] of Object.entries(item.onGrid)) {
      add(prices, 'p', config.brands[key].name + ' · ' + system.dcKwp.toFixed(2) + ' kWp · ' + money(system.price) +
        t(' on-grid, ', ' ऑन-ग्रिड कीमत, ') + money(system.price - config.subsidy.centralMaximum) +
        t(' after maximum central subsidy, ', ' अधिकतम केंद्रीय सब्सिडी के बाद, ') + money(system.price - config.subsidy.combinedMaximum) +
        t(' with both maximum benefits if eligible.', ' पात्र होने पर दोनों अधिकतम लाभों के बाद।'));
    }
  }

  function recommend() {
    if (fields.property.value !== 'home') return;
    syncEstimate();
    const bill = method.value === 'bill';
    const amount = fields.amount.valueAsNumber;
    const units = bill ? amount / rate : amount;
    const cost = bill ? amount : amount * rate;
    const backup = fields.backup.value === 'yes';
    result.replaceChildren();
    if (!Number.isFinite(cost) || !(units > 0)) {
      result.textContent = t('Enter a positive monthly average.', 'मासिक औसत शून्य से ज़्यादा होना चाहिए।');
      return;
    }

    const usage = number(units) + t(' units', ' यूनिट');
    const calculation = bill ? money(cost) + ' ÷ ' + money(rate) + ' ≈ ' + usage
      : usage + ' × ' + money(rate) + ' ≈ ' + money(cost);
    add(result, 'p', [place(), calculation + t(' per month', ' प्रति माह')].filter(Boolean).join(' · '), 'hp-math');
    // The initial comparison is a display preference, not a promise of coverage.
    const [small, medium, large] = packages;
    const lowerBill = cost <= 4000;
    const options = lowerBill ? [small, medium] : [medium, large];
    const [smallMin, smallMax] = small.generationUnitsPer30Days;
    const [mediumMin, mediumMax] = medium.generationUnitsPer30Days;
    const [largeMin, largeMax] = large.generationUnitsPer30Days;
    const initial = lowerBill || units <= (mediumMax + largeMin) / 2 ? medium : large;
    const kind = backup ? t(' hybrid', ' हाइब्रिड') : t(' on-grid', ' ऑन-ग्रिड');
    const range = (a, b) => number(a) + '–' + number(b);
    const gap = (min, max) => range(units - max, units - min);
    const target = range(units * small.nominalKw / smallMax, units * small.nominalKw / smallMin);
    add(result, 'h3', options.map(size).join(t(' or ', ' या ')) + kind + '?');
    add(result, 'p', t('For ' + usage + ' a month, the estimated capacity is ' + target + ' kW.',
      'हर महीने ' + usage + ' के लिए लगभग ' + target + ' kW की क्षमता चाहिए।'));
    let reason;
    if (units < smallMin) {
      reason = t('Even 3 kW could produce more than you use. Consider a smaller system unless you plan to add appliances.',
        '3 kW से भी आपकी खपत से ज़्यादा बिजली बन सकती है। नए उपकरण नहीं लगवाने हैं तो छोटा सिस्टम भी देखें।');
    } else if (units <= smallMax) {
      reason = t('3 kW could cover your current use in a good month. Compare 5 kW if you expect your use to grow.',
        'अच्छे उत्पादन वाले महीने में 3 kW से काम चल सकता है। खपत बढ़ने की उम्मीद है तो 5 kW भी देखें।');
    } else if (lowerBill) {
      reason = t('3 kW could fall short by ' + gap(smallMin, smallMax) + ' units a month. 5 kW leaves room for higher use.',
        '3 kW से हर महीने ' + gap(smallMin, smallMax) + ' यूनिट कम पड़ सकती हैं। 5 kW में खपत बढ़ने की गुंजाइश है।');
    } else if (units < mediumMin) {
      reason = t('5 kW could already produce more than you use. Check your plans for extra appliances before going larger.',
        '5 kW से ही खपत से ज़्यादा बिजली बन सकती है। इससे बड़ा सिस्टम लेने से पहले आगे की ज़रूरत देखें।');
    } else if (units <= mediumMax) {
      reason = t('Your use is within the estimated output of 5 kW. Check your summer bills before choosing a larger system.',
        'आपकी खपत 5 kW के अनुमानित उत्पादन के दायरे में है। बड़ा सिस्टम चुनने से पहले गर्मियों के बिल देखें।');
    } else if (units < largeMin) {
      reason = t('5 kW could fall short by ' + gap(mediumMin, mediumMax) + ' units a month. Ask about an intermediate size before choosing 10 kW.',
        '5 kW से हर महीने ' + gap(mediumMin, mediumMax) + ' यूनिट कम पड़ सकती हैं। 10 kW चुनने से पहले बीच की क्षमता का खर्च भी पूछें।');
    } else if (units <= largeMax) {
      reason = t('Your use falls within the 10 kW range. Check a full year of bills and the space on your roof.',
        'आपकी खपत 10 kW के दायरे में है। साल भर के बिल और छत की जगह जाँचें।');
    } else {
      reason = t('Even 10 kW could leave a monthly gap of ' + gap(largeMin, largeMax) + ' units. Request a site assessment.',
        '10 kW से भी हर महीने ' + gap(largeMin, largeMax) + ' यूनिट कम पड़ सकती हैं। साइट सर्वे कराएँ।');
    }
    add(result, 'p', reason);
    add(result, 'p', t('Compare estimated output over 30 days', '30 दिन के अनुमानित उत्पादन की तुलना करें'), 'hp-compare');
    const choices = add(result, 'div', '', 'hp-choices');
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-label', t('Compare system sizes', 'सिस्टम की क्षमता की तुलना करें'));
    const panel = add(result, 'div', '', 'hp-selected');
    function choose(item) {
      options.forEach((p, i) => choices.children[i].setAttribute('aria-pressed', String(p === item)));
      panel.replaceChildren();
      const [min, max] = item.generationUnitsPer30Days;
      const difference = units > max ? number(units - max) + '–' + number(units - min) + t(' units short', ' यूनिट कम')
        : units < min ? number(min - units) + '–' + number(max - units) + t(' units above your use', ' यूनिट ज़्यादा')
        : t('your use is within this range', 'आपकी खपत इस दायरे में है');
      add(panel, 'strong', size(item) + kind + ' · ' + difference);
      if (backup) add(panel, 'p', t('For power cuts, list the appliances you need and for how many hours. That determines battery size.', 'बिजली कटने पर कौन से उपकरण कितने घंटे चलाने हैं, उसी से बैटरी की क्षमता तय होगी।'));
      showPrices(panel, item, backup);
      const links = add(panel, 'div', '', 'hp-actions');
      const path = backup ? '/hybrid-solar-behror-neemrana' : item.url;
      link(links, t('Explore ', 'जानकारी लें · ') + size(item) + kind, (hindi ? '/hi' : '') + path);
      const summary = [place(), size(item) + kind, calculation + t(' per month', ' प्रति माह')].filter(Boolean).join(' · ');
      syncEstimate(summary);
      link(links, t('Book a survey', 'सर्वे बुक करें'), '#contact').addEventListener('click', () => {
        attached = true;
        syncEstimate(summary);
      });
      link(links, 'WhatsApp', whatsapp(summary));
    }
    for (const item of options) {
      const button = add(choices, 'button');
      button.type = 'button';
      add(button, 'strong', size(item));
      add(button, 'span', item.generationUnitsPer30Days.join('–') + t(' units', ' यूनिट'));
      button.addEventListener('click', () => choose(item));
    }
    choose(initial);
    add(result, 'small', t('₹8 per unit is an estimate. Check actual units on your bill. Season, shade and roof direction affect output.',
      '₹8 प्रति यूनिट अनुमान है। सही खपत अपने बिल में देखें। मौसम, छाया और छत की दिशा से उत्पादन बदलता है।'));
  }

  form.addEventListener('input', event => {
    if (event.target === method) fields.amount.value = '';
    update();
  });
  form.addEventListener('invalid', () => {
    syncEstimate();
    result.replaceChildren();
    link(result, t('Book a free survey instead', 'निःशुल्क सर्वे बुक करें'), '#contact');
  }, true);
  form.addEventListener('submit', event => {
    event.preventDefault();
    recommend();
    if (result.childElementCount && result.getBoundingClientRect().top > window.innerHeight - 220) {
      result.scrollIntoView({block: 'start'});
    }
  });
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

