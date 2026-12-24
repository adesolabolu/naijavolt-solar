/* ==========================================================================
   NaijaVolt — page interactions
   Planner · shop filters · basket drawer · WhatsApp quote requests
   ========================================================================== */
(function () {
  'use strict';

  const cfg = window.NAIJAVOLT || {};
  const phoneIntl = String(cfg.phoneIntl || '').replace(/\D/g, '');
  const phoneDisplay = cfg.phoneDisplay || '';
  const email = cfg.email || '';
  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));

  const formatNaira = (amount) => '\u20A6' + Math.round(amount).toLocaleString('en-NG');
  const formatMillions = (amount) => '\u20A6' + (amount / 1000000).toFixed(1) + 'm';
  const formatK = (amount) => '\u20A6' + Math.round(amount / 1000) + 'k';
  const waLink = (text) => {
    if (!phoneIntl) return '#';
    return 'https://wa.me/' + phoneIntl + '?text=' + encodeURIComponent(text);
  };

  /* ---------- Business details from config ---------- */

  $$('[data-phone-text]').forEach((el) => { el.textContent = phoneDisplay || el.textContent; });
  $$('[data-phone-link]').forEach((el) => { if (phoneIntl) el.href = 'tel:+' + phoneIntl; });
  $$('[data-email-text]').forEach((el) => { el.textContent = email || el.textContent; });
  $$('[data-email-link]').forEach((el) => { if (email) el.href = 'mailto:' + email; });
  $$('[data-wa]').forEach((el) => {
    const text = el.dataset.waText || 'Hello NaijaVolt, I would like to talk about solar.';
    el.href = waLink(text);
    el.target = '_blank';
    el.rel = 'noopener';
  });
  $$('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });

  /* ---------- Header: sticky shadow + mobile menu ---------- */

  const header = $('#siteHeader');
  const menuBtn = $('.menu-btn');
  const mobileNav = $('#mobileNav');

  function updateHeader() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  function setMenu(open) {
    if (!menuBtn || !mobileNav) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileNav.hidden = !open;
  }

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    mobileNav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('click', (event) => {
      if (!mobileNav.hidden && header && !header.contains(event.target)) setMenu(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileNav.hidden) {
        setMenu(false);
        menuBtn.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1040 && !mobileNav.hidden) setMenu(false);
    });
  }

  /* ======================================================================
     PLANNER
     ====================================================================== */

  const applianceButtons = $$('.appliance');
  const appliances = applianceButtons.map((el) => ({
    id: el.dataset.appliance,
    name: el.dataset.name,
    kwh: parseFloat(el.dataset.kwh),
    el: el
  }));

  /* Daily kWh figures are typical-use estimates for one household item.
     Each tier's price range is an indicative installed range in Naira. */
  const TIERS = [
    { max: 1.5, name: 'Lite', desc: 'For lights, phones, Wi-Fi and a fan.', inverter: '1.5', battery: 2, low: 1600000, high: 2100000 },
    { max: 5, name: 'Home Essential', desc: 'For the everyday essentials: lights, fans, TV and fridge.', inverter: '3.5', battery: 5, low: 3000000, high: 3900000 },
    { max: 9, name: 'Family Plus', desc: 'For a busy family home with a freezer and a few AC hours.', inverter: '5', battery: 10, low: 5400000, high: 7000000 },
    { max: 15.5, name: 'Whole Home', desc: 'For larger homes running multiple ACs and a pump.', inverter: '8', battery: 15, low: 8800000, high: 11400000 },
    { max: 23, name: 'Big Loads', desc: 'For big homes, shops and small offices with heavy loads.', inverter: '10', battery: 20, low: 12000000, high: 15500000 },
    { max: Infinity, name: 'Custom design', desc: 'For multi-AC homes, shops and offices. We design this one by hand.', inverter: '15+', low: 16000000, high: 20500000 }
  ];

  const FUEL_RATE_PER_HOUR = 1.1 * 950; // litres/hour × Naira/litre
  const planner = {
    selected: new Set(appliances.filter((a) => a.el.getAttribute('aria-pressed') === 'true').map((a) => a.id)),
    hours: 8
  };

  const activeHours = $('.segmented button.is-active');
  if (activeHours) planner.hours = Number(activeHours.dataset.hours) || 8;

  const resultBody = $('#resultBody');
  const resultEmpty = $('#resultEmpty');
  const planStatus = $('#planStatus');

  const setText = (selector, value) => {
    const el = $(selector);
    if (el) el.textContent = value;
  };

  function roundTo100k(value) {
    return Math.round(value / 100000) * 100000;
  }

  function priceText(plan) {
    return formatMillions(plan.low) + ' \u2013 ' + formatMillions(plan.high);
  }

  function paybackText(months) {
    if (months < 24) return '~' + Math.round(months) + ' months';
    return '~' + (months / 12).toFixed(1) + ' yrs';
  }

  function getPlan() {
    const items = appliances.filter((a) => planner.selected.has(a.id));
    const energy = items.reduce((sum, a) => sum + a.kwh, 0);
    if (!items.length) return { empty: true };

    const tier = TIERS.find((t) => energy <= t.max + 0.0001);
    const isCustom = tier.name === 'Custom design';
    const panels = Math.max(0.6, Math.ceil((energy / 3.6) * 10) / 10);
    const battery = isCustom ? Math.max(25, Math.ceil((energy * 1.1) / 5) * 5) : tier.battery;
    const low = roundTo100k(isCustom ? 16000000 + Math.max(0, energy - 23) * 900000 : tier.low);
    const high = roundTo100k(isCustom ? 20500000 + Math.max(0, energy - 23) * 1100000 : tier.high);
    const fuel = planner.hours * FUEL_RATE_PER_HOUR * 30;
    const fuelRounded = Math.round(fuel / 1000) * 1000;
    const months = ((low + high) / 2) / fuel;

    return {
      empty: false,
      tier: tier.name,
      name: tier.name,
      desc: tier.desc,
      inverter: tier.inverter,
      battery: battery,
      panels: panels,
      energy: energy,
      items: items,
      low: low,
      high: high,
      fuel: fuel,
      fuelRounded: fuelRounded,
      months: months,
      hours: planner.hours
    };
  }

  function planSummaryText(plan) {
    if (!plan || plan.empty) return '';
    return [
      'Hello NaijaVolt, I would like a quote for this solar plan from your website.',
      '',
      'Plan: ' + plan.name,
      'What must stay on: ' + plan.items.map((item) => item.name).join(', '),
      'Daily load: ' + plan.energy.toFixed(1) + ' kWh',
      'Recommended system: ' + plan.inverter + ' kVA inverter \u00B7 ' + plan.battery + ' kWh battery \u00B7 ' + plan.panels.toFixed(1) + ' kWp solar',
      'Website estimate: ' + priceText(plan) + ' installed',
      'Generator hours assumed: ' + plan.hours + ' hrs/day (about ' + formatK(plan.fuelRounded) + ' per month in fuel avoided)'
    ].join('\n');
  }

  function renderPlanner(announce) {
    const plan = getPlan();

    applianceButtons.forEach((btn) => {
      const on = planner.selected.has(btn.dataset.appliance);
      btn.classList.toggle('is-selected', on);
      btn.setAttribute('aria-pressed', String(on));
    });

    $$('.segmented button').forEach((btn) => {
      const on = Number(btn.dataset.hours) === planner.hours;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    setText('#genHoursHint', planner.hours + ' hours selected');

    if (plan.empty) {
      if (resultBody) resultBody.hidden = true;
      if (resultEmpty) resultEmpty.hidden = false;
      if (planStatus && announce !== false) {
        planStatus.textContent = 'No appliances selected. Pick at least one thing to power.';
      }
      return;
    }

    if (resultBody) resultBody.hidden = false;
    if (resultEmpty) resultEmpty.hidden = true;

    setText('#planName', plan.name);
    setText('#planDesc', plan.desc);
    setText('#planLoad', plan.energy.toFixed(1) + ' kWh');
    setText('#specArray', plan.panels.toFixed(1));
    setText('#specBattery', String(plan.battery));
    setText('#specInverter', plan.inverter);
    setText('#planPrice', priceText(plan));
    setText('#fuelMonthly', '\u2248 ' + formatK(plan.fuelRounded) + ' / month');
    setText('#fuelPayback', paybackText(plan.months));

    if (planStatus && announce !== false) {
      planStatus.textContent = plan.name + ': ' + plan.inverter + ' kVA inverter, ' + plan.battery + ' kWh battery, ' + plan.panels.toFixed(1) + ' kWp solar. Estimated ' + priceText(plan) + ' installed. Payback ' + paybackText(plan.months) + '.';
    }
  }

  applianceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.appliance;
      if (planner.selected.has(id)) planner.selected.delete(id);
      else planner.selected.add(id);
      renderPlanner(true);
    });
  });

  $$('.segmented button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hours = Number(btn.dataset.hours);
      if (!hours || hours === planner.hours) return;
      planner.hours = hours;
      renderPlanner(true);
    });
  });

  renderPlanner(false);

  /* ======================================================================
     SHOP FILTERS
     ====================================================================== */

  const filterButtons = $$('.filter');
  const productCards = $$('.product');
  const filterStatus = $('#filterStatus');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((other) => {
        const on = other === btn;
        other.classList.toggle('is-active', on);
        other.setAttribute('aria-pressed', String(on));
      });
      let shown = 0;
      productCards.forEach((card) => {
        const categories = (card.dataset.category || '').split(/\s+/);
        const match = filter === 'all' || categories.includes(filter);
        card.hidden = !match;
        if (match) shown += 1;
      });
      if (filterStatus) {
        filterStatus.textContent = shown + (shown === 1 ? ' product shown.' : ' products shown.');
      }
    });
  });

  /* ======================================================================
     BASKET
     ====================================================================== */

  const PRODUCTS = {
    go300: { name: 'NaijaVolt Go 300', meta: '300W \u00B7 288Wh', price: 365000, image: 'assets/images/product-go300.jpg' },
    go600: { name: 'NaijaVolt Go 600', meta: '600W \u00B7 600Wh', price: 740000, image: 'assets/images/product-go600.jpg' },
    home1200: { name: 'NaijaVolt Home 1200', meta: '1200W \u00B7 1.2kWh', price: 1350000, image: 'assets/images/product-home1200.jpg' },
    shop2400: { name: 'NaijaVolt Shop 2400', meta: '2400W \u00B7 2.6kWh', price: 2400000, image: 'assets/images/product-shop2400.jpg' }
  };

  const basket = new Map();
  const basketDrawer = $('#basketDrawer');
  const basketItems = $('#basketItems');
  const basketFoot = $('#basketFoot');
  const basketTotal = $('#basketTotal');
  const basketQuoteBtn = $('#basketQuoteBtn');
  const toast = $('#toast');
  const toastText = $('#toastText');
  let toastTimer = null;

  const addTimers = new WeakMap();
  const addOriginals = new WeakMap();
  $$('[data-add]').forEach((btn) => addOriginals.set(btn, btn.innerHTML));

  function basketEntries() {
    return Array.from(basket.entries()).filter((entry) => entry[1] > 0);
  }

  function basketSummary() {
    const entries = basketEntries();
    if (!entries.length) return null;
    let count = 0;
    let total = 0;
    const lines = entries.map(([id, qty]) => {
      const product = PRODUCTS[id];
      count += qty;
      total += product.price * qty;
      return product.name + ' \u00D7 ' + qty + ' \u2014 ' + formatNaira(product.price * qty);
    });
    return { entries: entries, count: count, total: total, lines: lines };
  }

  function renderBasket() {
    const entries = basketEntries();
    const count = entries.reduce((sum, entry) => sum + entry[1], 0);
    const total = entries.reduce((sum, entry) => sum + PRODUCTS[entry[0]].price * entry[1], 0);

    $$('[data-basket-count]').forEach((el) => {
      el.textContent = String(count);
      el.hidden = count === 0;
    });
    $$('.basket-btn').forEach((btn) => {
      btn.setAttribute('aria-label', 'Open basket, ' + count + (count === 1 ? ' item' : ' items'));
    });
    if (basketTotal) basketTotal.textContent = formatNaira(total);
    if (basketFoot) basketFoot.hidden = entries.length === 0;

    if (!basketItems) return;

    if (!entries.length) {
      basketItems.innerHTML =
        '<div class="basket-empty">' +
          '<span class="basket-empty__icon" aria-hidden="true"><svg class="icon"><use href="#i-bag"></use></svg></span>' +
          '<h3>Your basket is empty.</h3>' +
          '<p>Pick a solar generator and we will confirm stock, delivery and payment with you before anything is dispatched.</p>' +
          '<button class="btn btn--ink btn--sm" type="button" data-browse-shop>Browse solar generators <svg class="icon" aria-hidden="true"><use href="#i-arrow"></use></svg></button>' +
        '</div>';
      return;
    }

    basketItems.innerHTML = entries.map(([id, qty]) => {
      const product = PRODUCTS[id];
      return (
        '<article class="basket-item" data-id="' + id + '">' +
          '<div class="basket-item__media"><img src="' + product.image + '" width="74" height="74" alt=""></div>' +
          '<div>' +
            '<h3>' + product.name + '</h3>' +
            '<p class="basket-item__meta">' + product.meta + '</p>' +
            '<div class="qty" role="group" aria-label="Quantity for ' + product.name + '">' +
              '<button type="button" data-qty="-1" aria-label="Decrease quantity of ' + product.name + '">\u2212</button>' +
              '<span aria-live="polite">' + qty + '</span>' +
              '<button type="button" data-qty="1" aria-label="Increase quantity of ' + product.name + '">+</button>' +
            '</div>' +
          '</div>' +
          '<div class="basket-item__side">' +
            '<strong>' + formatNaira(product.price * qty) + '</strong>' +
            '<button class="remove" type="button" data-remove aria-label="Remove ' + product.name + ' from basket">Remove</button>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  function bumpBasketButton() {
    $$('.basket-btn').forEach((btn) => {
      btn.classList.remove('is-bumped');
      // Force a reflow so the animation can replay on quick, repeated adds.
      void btn.offsetWidth;
      btn.classList.add('is-bumped');
    });
  }

  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { toast.hidden = true; }, 3800);
  }

  function hideToast() {
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.hidden = true;
  }

  function flashAdded(btn) {
    if (!btn || !addOriginals.has(btn)) return;
    window.clearTimeout(addTimers.get(btn));
    btn.classList.add('is-added');
    btn.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg> Added';
    addTimers.set(btn, window.setTimeout(() => {
      btn.classList.remove('is-added');
      btn.innerHTML = addOriginals.get(btn);
    }, 1500));
  }

  function addToBasket(id) {
    const product = PRODUCTS[id];
    if (!product) return;
    basket.set(id, (basket.get(id) || 0) + 1);
    renderBasket();
    flashAdded($('[data-add="' + id + '"]'));
    bumpBasketButton();
    showToast(product.name + ' added to your basket.');
  }

  function openBasket() {
    if (!basketDrawer) return;
    hideToast();
    setMenu(false);
    if (!basketDrawer.open) basketDrawer.showModal();
  }

  $$('[data-add]').forEach((btn) => {
    btn.addEventListener('click', () => addToBasket(btn.dataset.add));
  });

  if (basketItems) {
    basketItems.addEventListener('click', (event) => {
      const row = event.target.closest('.basket-item');
      if (row) {
        const id = row.dataset.id;
        const qtyBtn = event.target.closest('[data-qty]');
        const removeBtn = event.target.closest('[data-remove]');
        if (qtyBtn) {
          const delta = qtyBtn.dataset.qty;
          const next = (basket.get(id) || 0) + Number(delta);
          if (next <= 0) basket.delete(id);
          else basket.set(id, next);
          renderBasket();
          const focusTarget = $('[data-id="' + id + '"]');
          const sameBtn = focusTarget ? $('[data-qty="' + delta + '"]', focusTarget) : null;
          if (sameBtn) sameBtn.focus();
          else if (basketItems) {
            const fallback = $('button', basketItems) || basketQuoteBtn;
            if (fallback) fallback.focus();
          }
          return;
        }
        if (removeBtn) {
          basket.delete(id);
          renderBasket();
          if (basketItems) {
            const firstControl = $('button', basketItems);
            if (firstControl) firstControl.focus();
          }
          return;
        }
      }
      if (event.target.closest('[data-browse-shop]') && basketDrawer) {
        basketDrawer.close();
        window.setTimeout(() => { window.location.hash = '#shop'; }, 40);
      }
    });
  }

  if (basketQuoteBtn) {
    basketQuoteBtn.addEventListener('click', () => openQuote('basket'));
  }

  /* ======================================================================
     QUOTE DIALOG + WHATSAPP FORMS
     ====================================================================== */

  const quoteDialog = $('#quoteDialog');
  const quoteForm = $('#quoteForm');
  const quotePreview = $('#quotePreview');
  const quoteSuccess = $('#quoteSuccess');
  const contactForm = $('#contactForm');
  const contactSuccess = $('#contactSuccess');
  let quoteContext = { plan: null, basket: null };

  $$('.field__error').forEach((el) => {
    if (el.dataset.errorFor) el.id = el.dataset.errorFor + '-error';
  });

  function clearFieldError(form, input) {
    if (!input) return;
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
    const error = $('[data-error-for="' + input.id + '"]', form);
    if (error) error.textContent = '';
  }

  function setFieldError(form, name, message) {
    const input = form.elements.namedItem(name);
    if (!input) return;
    input.setAttribute('aria-invalid', 'true');
    const error = $('[data-error-for="' + input.id + '"]', form);
    if (error) {
      error.textContent = message;
      input.setAttribute('aria-describedby', error.id);
    }
  }

  function resetFormFeedback(form, successEl) {
    $$('input, select, textarea', form).forEach((input) => clearFieldError(form, input));
    if (successEl) {
      successEl.hidden = true;
      successEl.textContent = '';
    }
  }

  function validateForm(form) {
    const get = (name) => {
      const el = form.elements.namedItem(name);
      return el ? String(el.value || '').trim() : '';
    };
    const data = {
      name: get('name'),
      phone: get('phone'),
      city: get('city'),
      notes: get('notes') || get('message'),
      interest: get('interest')
    };

    $$('input, select, textarea', form).forEach((input) => clearFieldError(form, input));

    let firstInvalid = null;
    const mark = (name, message) => {
      setFieldError(form, name, message);
      if (!firstInvalid) firstInvalid = form.elements.namedItem(name);
    };

    if (data.name.length < 2) mark('name', 'Enter your full name.');
    const digits = data.phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) mark('phone', 'Enter a valid WhatsApp number, e.g. 0801 234 5678.');
    if (data.city.length < 2) mark('city', 'Enter your city or area.');

    if (firstInvalid) {
      firstInvalid.focus();
      return null;
    }
    return data;
  }

  function showSuccess(successEl, url) {
    if (!successEl) return;
    successEl.textContent = '';
    const message = document.createElement('span');
    message.textContent = phoneIntl
      ? 'WhatsApp should open in a new tab with your message ready to send.'
      : 'Add a WhatsApp number in assets/js/config.js to activate this button.';
    successEl.append(message);
    if (phoneIntl) {
      successEl.append(' ');
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = 'Tap here if WhatsApp did not open.';
      successEl.append(link);
    }
    successEl.hidden = false;
    if (phoneIntl) {
      window.open(url, '_blank', 'noopener');
    }
  }

  /* --- Contact form --- */

  function buildContactMessage(data) {
    const lines = [
      'Hello NaijaVolt, I would like to request a callback.',
      '',
      'Name: ' + data.name,
      'WhatsApp: ' + data.phone,
      'City/area: ' + data.city,
      'I need: ' + (data.interest || 'Not sure yet')
    ];
    if (data.notes) lines.push('Details: ' + data.notes);
    lines.push('', 'Sent from the NaijaVolt website.');
    return lines.join('\n');
  }

  if (contactForm) {
    $$('input, select, textarea', contactForm).forEach((input) => {
      input.addEventListener('input', () => clearFieldError(contactForm, input));
      input.addEventListener('change', () => clearFieldError(contactForm, input));
    });
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = validateForm(contactForm);
      if (!data) {
        if (contactSuccess) contactSuccess.hidden = true;
        return;
      }
      const url = waLink(buildContactMessage(data));
      showSuccess(contactSuccess, url);
    });
  }

  /* --- Quote preview + quote form --- */

  function previewBlock(label, title, text, price, preserveLines) {
    const block = document.createElement('div');
    block.className = 'qp-block';

    const labelEl = document.createElement('span');
    labelEl.className = 'qp-label';
    labelEl.textContent = label;
    block.append(labelEl);

    const titleEl = document.createElement('strong');
    titleEl.className = 'qp-title';
    titleEl.textContent = title;
    block.append(titleEl);

    if (text) {
      const textEl = document.createElement('p');
      textEl.className = preserveLines ? 'qp-text qp-text--lines' : 'qp-text';
      textEl.textContent = text;
      block.append(textEl);
    }
    if (price) {
      const priceEl = document.createElement('p');
      priceEl.className = 'qp-price';
      priceEl.textContent = price;
      block.append(priceEl);
    }
    return block;
  }

  function renderQuotePreview(context) {
    if (!quotePreview) return;
    quotePreview.textContent = '';

    if (context.plan) {
      const plan = context.plan;
      quotePreview.append(previewBlock(
        'Solar plan',
        plan.name,
        plan.inverter + ' kVA inverter \u00B7 ' + plan.battery + ' kWh battery \u00B7 ' + plan.panels.toFixed(1) + ' kWp solar\n' +
          'Runs: ' + plan.items.map((item) => item.name).join(', ') + ' \u00B7 ' + plan.energy.toFixed(1) + ' kWh/day',
        'Estimate: ' + priceText(plan) + ' installed',
        true
      ));
    }

    if (context.basket) {
      const b = context.basket;
      quotePreview.append(previewBlock(
        'Solar shop',
        b.count + (b.count === 1 ? ' item in basket' : ' items in basket'),
        b.lines.join('\n'),
        'Estimated total: ' + formatNaira(b.total),
        true
      ));
    }

    if (!context.plan && !context.basket) {
      quotePreview.append(previewBlock(
        'General enquiry',
        'Solar & inverter install',
        'Tell us what you want to power and we will take it from there.',
        '',
        false
      ));
    }
  }

  function buildQuoteMessage(context, data) {
    const lines = ['Hello NaijaVolt, I would like a quote.', ''];

    if (context.plan) {
      const plan = context.plan;
      lines.push(
        'SOLAR PLAN',
        'Plan: ' + plan.name,
        'What must stay on: ' + plan.items.map((item) => item.name).join(', '),
        'Recommended system: ' + plan.inverter + ' kVA inverter \u00B7 ' + plan.battery + ' kWh battery \u00B7 ' + plan.panels.toFixed(1) + ' kWp solar',
        'Website estimate: ' + priceText(plan) + ' installed',
        ''
      );
    }

    if (context.basket) {
      lines.push('SOLAR SHOP BASKET', ...context.basket.lines);
      lines.push('Estimated total: ' + formatNaira(context.basket.total), '');
    }

    lines.push(
      'MY DETAILS',
      'Name: ' + data.name,
      'WhatsApp: ' + data.phone,
      'City/area: ' + data.city
    );
    if (data.notes) lines.push('Notes: ' + data.notes);
    lines.push('', 'Sent from the NaijaVolt website.');
    return lines.join('\n');
  }

  function openQuote(source) {
    if (!quoteDialog) return;
    setMenu(false);
    hideToast();

    const plan = getPlan();
    const summary = basketSummary();
    quoteContext = { plan: null, basket: null };

    if (source === 'basket') {
      quoteContext.basket = summary;
    } else {
      quoteContext.plan = plan.empty ? null : plan;
      if (summary) quoteContext.basket = summary;
    }

    renderQuotePreview(quoteContext);
    if (quoteForm) resetFormFeedback(quoteForm, quoteSuccess);

    if (basketDrawer && basketDrawer.open) basketDrawer.close();
    if (!quoteDialog.open) quoteDialog.showModal();

    window.requestAnimationFrame(() => {
      const nameInput = $('#qName');
      if (nameInput) nameInput.focus();
    });
  }

  $$('[data-quote-plan]').forEach((btn) => {
    btn.addEventListener('click', () => openQuote('plan'));
  });

  if (quoteForm) {
    $$('input, select, textarea', quoteForm).forEach((input) => {
      input.addEventListener('input', () => clearFieldError(quoteForm, input));
      input.addEventListener('change', () => clearFieldError(quoteForm, input));
    });
    quoteForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = validateForm(quoteForm);
      if (!data) {
        if (quoteSuccess) quoteSuccess.hidden = true;
        return;
      }
      const url = waLink(buildQuoteMessage(quoteContext, data));
      showSuccess(quoteSuccess, url);
    });
  }

  /* --- Dialog open / close wiring --- */

  $$('[data-open-basket]').forEach((btn) => {
    btn.addEventListener('click', openBasket);
  });

  $$('[data-close-basket]').forEach((btn) => {
    btn.addEventListener('click', () => { if (basketDrawer) basketDrawer.close(); });
  });

  $$('[data-close-quote]').forEach((btn) => {
    btn.addEventListener('click', () => { if (quoteDialog) quoteDialog.close(); });
  });

  [basketDrawer, quoteDialog].forEach((dialog) => {
    if (!dialog) return;
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  });

  renderBasket();
  /* Team note: the basket and quote flow are intentionally front-end only.
     No payment is taken and no server is needed; WhatsApp receives the message. */
})();
