(() => {
  const tool = document.querySelector('#loan-tool');
  if (!tool) return;
  const field = id => tool.querySelector('#' + id);
  const rupees = new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0
  });
  const money = amount => rupees.format(Math.abs(amount));
  const show = (key, text) => { field(key).textContent = text; };
  const inputs = ['price', 'down', 'rate', 'months', 'grant', 'credit-month', 'saving', 'fees'].map(field);
  const presets = field('package');

  // Monthly reducing balance. Apply a credit only after the selected instalment.
  function calculate(principal, annual, months, credit, when) {
    const rate = annual / 1200;
    const emi = rate ? principal * rate / -Math.expm1(-months * Math.log1p(rate)) : principal / months;
    let balance = principal, interest = 0, applied = 0, count = 0;
    for (let m = 1; m <= months && balance > 1e-7; m++) {
      const charge = balance * rate;
      interest += charge;
      balance = Math.max(0, balance + charge - emi);
      if (m === when) {
        applied = Math.min(credit, balance);
        balance -= applied;
      }
      count = m;
    }
    return {emi, interest, applied, count};
  }

  function update() {
    const [price, down, annual, months, grant, when, saving, fees] =
      inputs.map(input => input.valueAsNumber);
    field('credit-month').disabled = field('credit-route').disabled = grant === 0;
    const invalid = inputs.find(input => !input.disabled && !input.validity.valid);
    let error = '';
    if (invalid) error = invalid.labels[0].textContent.trim() + ' — ' + invalid.validationMessage;
    else if (down > price) error = 'The down payment cannot exceed the installed price.';
    else if (grant > price) error = 'The subsidy cannot exceed the installed price.';
    show('loan-error', error);
    field('loan-result').hidden = Boolean(error);
    tool.querySelector('.loan-actions a').hidden = Boolean(error);
    if (error) return;

    const principal = price - down;
    const prepay = field('credit-route').value === 'principal';
    const {emi, interest, applied, count} =
      calculate(principal, annual, months, prepay ? grant : 0, when);
    const cost = price + fees + interest - grant;
    const margin = saving - emi;
    const recovery = spend => {
      if (spend <= 0) return 'Immediate';
      if (!saving && grant < spend) return 'No recovery at ₹0 savings';
      // Savings can cover the full cost before the grant arrives.
      const t = !saving ? when : Math.min(spend / saving, Math.max(grant ? when : 0, (spend - grant) / saving));
      return Math.ceil(t) + (Math.ceil(t) === 1 ? ' month' : ' months');
    };
    show('principal', money(principal));
    show('emi', money(emi));
    show('margin', money(margin) + (Math.abs(margin) < 0.5 ? ' difference' : margin < 0 ? ' short' : ' left'));
    show('upfront', money(down + fees));
    show('interest', money(interest));
    show('repaid', money(principal + interest));
    show('instalments', count);
    show('net-cost', money(cost));
    show('cash-cost', money(price - grant));
    show('loan-recovery', recovery(price + fees + interest));
    show('cash-recovery', recovery(price));
    let note = 'No subsidy included.';
    if (grant) {
      note = 'Month ' + when + ' · ';
      if (applied > 0.005) {
        note += money(applied) + ' goes towards the outstanding loan after that EMI. ';
        if (grant - applied > 0.005) note += 'The remaining ' + money(grant - applied) + ' is assumed paid to you. Confirm this with the bank.';
        else note += 'The regular EMI stays the same until the final payment.';
      } else {
        note += money(grant) + ' is assumed paid to you. ' +
          (prepay ? 'There is no balance left to prepay. Check the payment route with the lender.' : 'The loan schedule stays unchanged.');
      }
    }
    show('timing', note);
  }

  tool.addEventListener('input', event => {
    if (event.target === presets && presets.value) field('price').value = presets.value;
    if (event.target === field('price')) presets.value = '';
    update();
  });
  field('reset-loan').addEventListener('click', () => {
    for (const input of inputs) input.value = input.defaultValue;
    presets.selectedIndex = field('credit-route').selectedIndex = 0;
    update();
    presets.focus();
  });
  window.addEventListener('pageshow', update);
  update();
  tool.disabled = false;
})();
