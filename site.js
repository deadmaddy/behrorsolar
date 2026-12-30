(function () {
  'use strict';

  const nav = document.getElementById('main-nav');
  const toggle = document.querySelector('.nav-toggle');
  const mobile = window.matchMedia('(max-width: 992px)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const dropdowns = nav ? Array.from(nav.querySelectorAll('.nav-dropdown')) : [];
  const background = Array.from(document.querySelectorAll('main, footer, .contact-actions'));
  let savedOverflow = '';
  let savedInert = [];

  function closeDropdowns(except) {
    dropdowns.forEach(function (dropdown) {
      if (dropdown !== except) dropdown.open = false;
    });
  }

  function setMenu(open, restoreFocus) {
    if (!nav || !toggle) return;
    open = Boolean(open && mobile.matches);
    const wasOpen = nav.classList.contains('nav-open');
    document.documentElement.classList.toggle('menu-open', open);
    nav.classList.toggle('nav-open', open);
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    const hindi = document.documentElement.lang === 'hi';
    toggle.setAttribute('aria-label', hindi ? (open ? 'मेन्यू बंद करें' : 'मेन्यू खोलें') : (open ? 'Close navigation menu' : 'Open navigation menu'));
    nav.inert = mobile.matches && !open;
    if (open && !wasOpen) {
      savedOverflow = document.body.style.overflow;
      savedInert = background.map(function (element) { return element.inert; });
      document.body.style.overflow = 'hidden';
      background.forEach(function (element) { element.inert = true; });
    } else if (!open && wasOpen) {
      document.body.style.overflow = savedOverflow;
      background.forEach(function (element, index) { element.inert = savedInert[index]; });
    }
    if (!open) closeDropdowns();
    if (restoreFocus) toggle.focus();
  }

  if (nav && toggle) {
    toggle.addEventListener('click', function () {
      setMenu(!nav.classList.contains('nav-open'));
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a[href]')) setMenu(false);
    });
    dropdowns.forEach(function (dropdown) {
      const summary = dropdown.querySelector('summary');
      dropdown.addEventListener('toggle', function () {
        if (dropdown.open) closeDropdowns(dropdown);
      });
      dropdown.addEventListener('pointerenter', function () {
        if (!mobile.matches && finePointer.matches) {
          closeDropdowns(dropdown);
          dropdown.open = true;
        }
      });
      dropdown.addEventListener('pointerleave', function () {
        if (!mobile.matches && !dropdown.contains(document.activeElement)) dropdown.open = false;
      });
      dropdown.addEventListener('focusout', function (event) {
        if (!dropdown.contains(event.relatedTarget)) dropdown.open = false;
      });
      summary.addEventListener('keydown', function (event) {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        event.preventDefault();
        closeDropdowns(dropdown);
        dropdown.open = true;
        const links = dropdown.querySelectorAll('a[href]');
        const link = event.key === 'ArrowUp' ? links[links.length - 1] : links[0];
        if (link) link.focus();
      });
    });
    document.addEventListener('click', function (event) {
      if (!nav.contains(event.target) && !toggle.contains(event.target)) {
        closeDropdowns();
        if (nav.classList.contains('nav-open')) setMenu(false, true);
      }
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        const activeDropdown = dropdowns.find(function (dropdown) {
          return dropdown.open && dropdown.contains(document.activeElement);
        });
        if (activeDropdown) {
          activeDropdown.open = false;
          activeDropdown.querySelector('summary').focus();
          event.preventDefault();
        } else if (nav.classList.contains('nav-open')) {
          setMenu(false, true);
          event.preventDefault();
        } else {
          closeDropdowns();
        }
      }
      if (event.key !== 'Tab' || !nav.classList.contains('nav-open')) return;
      const controls = [toggle].concat(Array.from(nav.querySelectorAll('a[href], summary')))
        .filter(function (element) { return element.getClientRects().length > 0; });
      const index = controls.indexOf(document.activeElement);
      const direction = event.shiftKey ? -1 : 1;
      const next = (index + direction + controls.length) % controls.length;
      controls[next].focus();
      event.preventDefault();
    });
    mobile.addEventListener('change', function () {
      const focused = document.activeElement;
      const wasOpen = nav.classList.contains('nav-open');
      setMenu(false);
      if (mobile.matches && nav.contains(focused)) toggle.focus();
      if (!mobile.matches && wasOpen && focused === toggle) {
        const firstLink = nav.querySelector('a[href]');
        if (firstLink) firstLink.focus();
      }
    });
    document.documentElement.classList.add('nav-enhanced');
    setMenu(false);
  }
  // The early layout hint is no longer needed once navigation is initialized.
  document.documentElement.classList.remove('nav-pending');

})();
// Keep the native POST and redirect for browsers without progressive enhancement.
(() => {
  if (!window.fetch || !window.AbortController || !window.FormData ||
      !FormData.prototype.delete) return;
  const form = document.querySelector('form[action="https://api.web3forms.com/submit"]');
  if (!form) return;
  const submit = form.querySelector('button[type="submit"]');
  const redirect = form.elements.namedItem('redirect');
  if (!submit || !redirect || !/^https:\/\/behrorsolar\.in\/thank-you(?:\.html)?$/.test(redirect.value)) return;
  const hi = document.documentElement.lang.startsWith('hi');
  const original = submit.textContent;
  const status = document.createElement('div');
  status.className = 'enquiry-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.setAttribute('aria-atomic', 'true');
  status.tabIndex = -1;
  submit.after(status);
  const texts = hi ? {
    sending: 'भेज रहे हैं…', retry: 'फिर से भेजें',
    offline: 'इंटरनेट कनेक्शन नहीं है। आपकी जानकारी इसी फ़ॉर्म में है। कनेक्शन लौटने पर फिर से भेजें।',
    rejected: 'संदेश नहीं भेजा जा सका। अपनी जानकारी जाँचकर फिर से भेजें।',
    uncertain: 'संदेश मिलने की पुष्टि नहीं हुई। दोबारा भेजने से पहले आप हमें फ़ोन या WhatsApp कर सकते हैं।',
    call: 'फ़ोन करें'
  } : {
    sending: 'Sending…', retry: 'Try again',
    offline: 'You’re offline. Your details are still here. Reconnect and try again.',
    rejected: 'We couldn’t send your enquiry. Check your details and try again.',
    uncertain: 'We couldn’t confirm receipt. Your enquiry may have reached us. Call or WhatsApp us to check before sending again.',
    call: 'Call us'
  };
  let pending = null;
  let disabled = [];
  function restore() {
    for (const control of disabled) control.disabled = false;
    disabled = [];
    pending = null;
    form.removeAttribute('aria-busy');
    submit.textContent = original;
  }
  function failure(reason) {
    restore();
    submit.textContent = texts.retry;
    status.textContent = texts[reason];
    const actions = document.createElement('div');
    for (const [selector, label] of [['.shell-call', texts.call], ['.shell-whatsapp', 'WhatsApp']]) {
      const source = document.querySelector(selector);
      if (!source) continue;
      const link = document.createElement('a');
      link.href = source.href;
      link.textContent = label;
      if (selector === '.shell-whatsapp') {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      actions.append(link);
    }
    status.append(actions);
    status.focus();
  }
  // Bubble after page-specific handlers have set location and commercial context.
  document.addEventListener('submit', async event => {
    if (event.target !== form || event.defaultPrevented) return;
    event.preventDefault();
    if (pending) return;
    if (navigator.onLine === false) return failure('offline');
    const controller = new AbortController();
    pending = controller;
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const data = new FormData(form);
      // The provider must return JSON. Keep the native redirect in the HTML.
      data.delete('redirect');
      disabled = Array.from(form.elements).filter(el => !el.disabled && el.matches('input,select,button,textarea'));
      for (const control of disabled) control.disabled = true;
      form.setAttribute('aria-busy', 'true');
      submit.textContent = texts.sending;
      status.textContent = texts.sending;
      const response = await fetch(form.action, {
        method: 'POST', body: data, headers: {Accept: 'application/json'},
        signal: controller.signal, redirect: 'error', credentials: 'omit'
      });
      if (pending !== controller) return;
      if (!response.ok) return failure(response.status >= 500 || response.status === 408 ? 'uncertain' : 'rejected');
      const result = await response.json();
      if (pending !== controller) return;
      if (result?.success !== true) return failure(result?.success === false ? 'rejected' : 'uncertain');
      // Keep the lock through navigation. Never follow a URL from a response.
      location.assign(location.protocol === 'file:' ? redirect.value : new URL(redirect.value).pathname);
    } catch {
      if (pending === controller) failure('uncertain');
    } finally {
      clearTimeout(timeout);
    }
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted && pending) {
      pending.abort();
      restore();
      status.textContent = '';
    }
  });
})();

// Use the rendered bar edges. WebKit can return unresolved CSS functions for
// right/bottom, which cannot be parsed as numbers for IntersectionObserver.
(() => {
  const bar = document.querySelector('.contact-actions');
  if (!bar || !window.IntersectionObserver) return;
  const forms = new Set();
  const covered = new Set();
  let links, frame;
  function sync() {
    bar.hidden = Boolean(forms.size || covered.size) && !bar.contains(document.activeElement);
  }
  function track(set, entries) {
    for (const entry of entries) {
      if (entry.isIntersecting) set.add(entry.target);
      else set.delete(entry.target);
    }
    sync();
  }
  let observer;
  try {
    observer = new IntersectionObserver(entries => track(forms, entries), {rootMargin: '0px 0px 88px 0px'});
    document.querySelectorAll('form:not(#finder-form)').forEach(form => observer.observe(form));
  } catch {
    if (observer) observer.disconnect();
    return;
  }
  document.documentElement.classList.add('contact-ready');
  document.addEventListener('focusin', sync);
  bar.addEventListener('focusout', () => queueMicrotask(sync));

  function measure() {
    frame = null;
    // Temporarily expose a hidden bar only for this synchronous layout read.
    const hidden = bar.hidden;
    bar.hidden = false;
    const rect = bar.getBoundingClientRect();
    bar.hidden = hidden;
    if (!rect.width || !rect.height || !Number.isFinite(rect.left) || !Number.isFinite(rect.top)) return;
    const inset = n => -Math.max(0, Math.floor(n) - 12);
    if (links) links.disconnect();
    covered.clear();
    try {
      links = new IntersectionObserver((entries, current) => {
        if (current === links) track(covered, entries);
      }, {rootMargin: inset(rect.top) + 'px 0px 0px ' + inset(rect.left) + 'px'});
      document.querySelectorAll('main .btn, main .hp-button, .hp-finder, .hp-track, main summary, footer a')
        .forEach(el => links.observe(el));
    } catch {
      if (links) links.disconnect();
      links = null;
    }
    sync();
  }
  function schedule() {
    if (frame == null) frame = requestAnimationFrame(measure);
  }
  window.addEventListener('resize', schedule);
  window.addEventListener('orientationchange', schedule);
  window.addEventListener('pageshow', schedule);
  if (window.visualViewport) visualViewport.addEventListener('resize', schedule);
  if (document.fonts) document.fonts.ready.then(schedule);
  schedule();
})();
