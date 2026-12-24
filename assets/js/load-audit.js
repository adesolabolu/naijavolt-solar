/* ==========================================================================
   NaijaVolt — Full-Day Load Audit Calculator
   Realistic 24-hour wattage & kWh breakdown for Nigerian homes and offices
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
  const formatWatts = (w) => {
    if (w >= 1000) return (w / 1000).toFixed(2).replace(/\.?0+$/, '') + ' kW';
    return Math.round(w).toLocaleString('en-NG') + 'W';
  };
  const waLink = (text) => {
    if (!phoneIntl) return '#';
    return 'https://wa.me/' + phoneIntl + '?text=' + encodeURIComponent(text);
  };

  /* ---------- Shared header & contact details ---------- */

  $$('[data-phone-text]').forEach((el) => { el.textContent = phoneDisplay || el.textContent; });
  $$('[data-phone-link]').forEach((el) => { if (phoneIntl) el.href = 'tel:+' + phoneIntl; });
  $$('[data-email-text]').forEach((el) => { el.textContent = email || el.textContent; });
  $$('[data-email-link]').forEach((el) => { if (email) el.href = 'mailto:' + email; });
  $$('[data-wa]').forEach((el) => {
    const text = el.dataset.waText || 'Hello NaijaVolt, I ran a load audit on your website.';
    el.href = waLink(text);
    el.target = '_blank';
    el.rel = 'noopener';
  });
  $$('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });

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
  }

  /* ======================================================================
     APPLIANCE CATALOG & CATEGORIES
     ====================================================================== */

  const CATEGORIES = {
    lighting: { label: 'Lighting & Wi-Fi', color: '#FFCE32' },
    cooling: { label: 'Cooling & AC', color: '#78E3AE' },
    office: { label: 'TV & Office', color: '#7AA7FF' },
    kitchen: { label: 'Kitchen & Cold', color: '#FF8B6A' },
    heavy: { label: 'Heavy & Utility', color: '#C5B8FF' },
    custom: { label: 'Custom items', color: '#E2E5F6' }
  };

  const BASE_CATALOG = [
    /* Lighting & Wi-Fi */
    {
      id: 'bulbs',
      category: 'lighting',
      name: 'LED Light Bulbs',
      hint: 'Indoor rooms, hallway & kitchen points',
      variants: [
        { id: 'led10', label: '10W LED bulb', watts: 10, duty: 1 },
        { id: 'led15', label: '15W bright LED', watts: 15, duty: 1 },
        { id: 'tube36', label: '36W fluorescent tube', watts: 36, duty: 1 }
      ],
      defaultVariant: 'led10',
      defaultQty: 8,
      defaultHours: 7
    },
    {
      id: 'security_light',
      category: 'lighting',
      name: 'Compound / Security Light',
      hint: 'Outdoor dusk-to-dawn floodlight',
      watts: 50,
      duty: 1,
      defaultQty: 2,
      defaultHours: 11
    },
    {
      id: 'wifi',
      category: 'lighting',
      name: 'Wi-Fi Router / Starlink',
      hint: 'Always-on internet for home or work',
      variants: [
        { id: 'fiber15', label: 'Fiber / 4G Router · 15W', watts: 15, duty: 1 },
        { id: 'starlink65', label: 'Starlink Dish · 65W', watts: 65, duty: 1 }
      ],
      defaultVariant: 'fiber15',
      defaultQty: 1,
      defaultHours: 24
    },
    {
      id: 'chargers',
      category: 'lighting',
      name: 'Phones, Powerbanks & Tablets',
      hint: 'Daily family phone & gadget charging',
      watts: 20,
      duty: 1,
      defaultQty: 4,
      defaultHours: 3
    },

    /* Cooling & AC */
    {
      id: 'fans',
      category: 'cooling',
      name: 'Standing / Ceiling Fans',
      hint: 'Standard Nigerian AC fan is ~65W; DC fan ~35W',
      variants: [
        { id: 'ac65', label: 'Standing / Ceiling Fan · 65W', watts: 65, duty: 1 },
        { id: 'dc35', label: 'DC / Rechargeable Fan · 35W', watts: 35, duty: 1 },
        { id: 'ox120', label: 'Industrial Ox Fan · 120W', watts: 120, duty: 1 }
      ],
      defaultVariant: 'ac65',
      defaultQty: 3,
      defaultHours: 10
    },
    {
      id: 'ac',
      category: 'cooling',
      name: 'Air Conditioner (AC)',
      hint: 'Pick exact HP & inverter vs standard (cycles automatically)',
      heavy: 'ac',
      variants: [
        { id: '1hp_inv', label: '1HP Inverter AC · 750W', watts: 750, duty: 0.65 },
        { id: '1hp_std', label: '1HP Standard AC · 1,000W', watts: 1000, duty: 0.75 },
        { id: '15hp_inv', label: '1.5HP Inverter AC · 1,100W', watts: 1100, duty: 0.65 },
        { id: '15hp_std', label: '1.5HP Standard AC · 1,450W', watts: 1450, duty: 0.75 },
        { id: '2hp_inv', label: '2HP Inverter AC · 1,500W', watts: 1500, duty: 0.65 },
        { id: '2hp_std', label: '2HP Standard AC · 1,950W', watts: 1950, duty: 0.75 }
      ],
      defaultVariant: '15hp_inv',
      defaultQty: 1,
      defaultHours: 8
    },

    /* TV & Office */
    {
      id: 'tv',
      category: 'office',
      name: 'Television',
      hint: 'Choose screen size for realistic wattage',
      variants: [
        { id: 'tv43', label: '32–43" LED TV · 65W', watts: 65, duty: 1 },
        { id: 'tv55', label: '50–55" Smart TV · 110W', watts: 110, duty: 1 },
        { id: 'tv65', label: '65"+ Smart TV · 160W', watts: 160, duty: 1 }
      ],
      defaultVariant: 'tv55',
      defaultQty: 1,
      defaultHours: 6
    },
    {
      id: 'decoder',
      category: 'office',
      name: 'Decoder / Soundbar / Console',
      hint: 'DStv, Apple TV, soundbar or home theatre',
      watts: 45,
      duty: 1,
      defaultQty: 1,
      defaultHours: 6
    },
    {
      id: 'pc',
      category: 'office',
      name: 'Laptop / Desktop PC',
      hint: 'Standard laptop charger averages ~65W',
      variants: [
        { id: 'laptop65', label: 'Laptop · 65W', watts: 65, duty: 1 },
        { id: 'workstation130', label: 'Gaming / Pro Laptop · 130W', watts: 130, duty: 1 },
        { id: 'desktop220', label: 'Desktop PC + Monitor · 220W', watts: 220, duty: 1 }
      ],
      defaultVariant: 'laptop65',
      defaultQty: 2,
      defaultHours: 8
    },

    /* Kitchen & Cold */
    {
      id: 'fridge',
      category: 'kitchen',
      name: 'Refrigerator',
      hint: 'Compressor cycles ~45% of plugged-in hours',
      variants: [
        { id: 'mini90', label: 'Mini / Bar Fridge · 90W', watts: 90, duty: 0.45 },
        { id: 'med180', label: 'Double-Door Fridge · 180W', watts: 180, duty: 0.45 },
        { id: 'large300', label: 'Large Side-by-Side · 300W', watts: 300, duty: 0.45 }
      ],
      defaultVariant: 'med180',
      defaultQty: 1,
      defaultHours: 24
    },
    {
      id: 'freezer',
      category: 'kitchen',
      name: 'Deep / Chest Freezer',
      hint: 'Compressor cycles ~45% over 24 hours',
      variants: [
        { id: 'frz150', label: 'Small 150L Freezer · 150W', watts: 150, duty: 0.45 },
        { id: 'frz220', label: 'Medium 250L Freezer · 220W', watts: 220, duty: 0.45 },
        { id: 'frz320', label: 'Large 400L+ Freezer · 320W', watts: 320, duty: 0.45 }
      ],
      defaultVariant: 'frz220',
      defaultQty: 1,
      defaultHours: 24
    },
    {
      id: 'microwave',
      category: 'kitchen',
      name: 'Microwave Oven',
      hint: 'High wattage but short daily runtime (~20–30 mins)',
      watts: 1200,
      duty: 1,
      defaultQty: 1,
      defaultHours: 0.5
    },
    {
      id: 'dispenser',
      category: 'kitchen',
      name: 'Water Dispenser / Kettle',
      hint: 'Heating element cycles on demand',
      variants: [
        { id: 'disp500', label: 'Water Dispenser · 500W', watts: 500, duty: 0.25 },
        { id: 'kettle1800', label: 'Electric Kettle · 1,800W', watts: 1800, duty: 1 }
      ],
      defaultVariant: 'disp500',
      defaultQty: 1,
      defaultHours: 1
    },
    {
      id: 'blender',
      category: 'kitchen',
      name: 'Blender / Kitchen Mixer',
      hint: 'Short bursts during cooking',
      watts: 500,
      duty: 1,
      defaultQty: 1,
      defaultHours: 0.5
    },

    /* Heavy & Utility */
    {
      id: 'pump',
      category: 'heavy',
      name: 'Borehole / Pumping Machine',
      hint: 'High startup surge; typically runs 30–60 mins/day',
      heavy: 'pump',
      variants: [
        { id: 'pump05', label: '0.5HP Surface Pump · 550W', watts: 550, duty: 1 },
        { id: 'pump1', label: '1HP Borehole Pump · 1,100W', watts: 1100, duty: 1 },
        { id: 'pump15', label: '1.5HP Borehole Pump · 1,500W', watts: 1500, duty: 1 }
      ],
      defaultVariant: 'pump1',
      defaultQty: 1,
      defaultHours: 1
    },
    {
      id: 'washer',
      category: 'heavy',
      name: 'Washing Machine',
      hint: 'Daily average across the week (e.g. 0.5–1 hr/day)',
      variants: [
        { id: 'semi400', label: 'Semi-Automatic · 400W', watts: 400, duty: 1 },
        { id: 'auto800', label: 'Automatic Front-Load · 800W', watts: 800, duty: 1 }
      ],
      defaultVariant: 'semi400',
      defaultQty: 1,
      defaultHours: 1
    },
    {
      id: 'iron',
      category: 'heavy',
      name: 'Pressing Iron',
      hint: 'Thermostat cycles (~70% active while ironing)',
      watts: 1200,
      duty: 0.7,
      defaultQty: 1,
      defaultHours: 0.5
    },
    {
      id: 'cctv',
      category: 'heavy',
      name: 'CCTV & Gate System',
      hint: 'Continuous 24-hour security recording',
      watts: 60,
      duty: 1,
      defaultQty: 1,
      defaultHours: 24
    }
  ];

  const PRESETS = {
    flat: {
      bulbs: { on: true, variant: 'led10', qty: 5, hours: 6 },
      wifi: { on: true, variant: 'fiber15', qty: 1, hours: 24 },
      chargers: { on: true, qty: 2, hours: 3 },
      fans: { on: true, variant: 'ac65', qty: 2, hours: 10 },
      tv: { on: true, variant: 'tv43', qty: 1, hours: 5 },
      pc: { on: true, variant: 'laptop65', qty: 1, hours: 8 },
      fridge: { on: true, variant: 'mini90', qty: 1, hours: 24 }
    },
    family: {
      bulbs: { on: true, variant: 'led10', qty: 10, hours: 7 },
      security_light: { on: true, qty: 2, hours: 11 },
      wifi: { on: true, variant: 'starlink65', qty: 1, hours: 24 },
      chargers: { on: true, qty: 4, hours: 3 },
      fans: { on: true, variant: 'ac65', qty: 3, hours: 10 },
      tv: { on: true, variant: 'tv55', qty: 1, hours: 6 },
      decoder: { on: true, qty: 1, hours: 6 },
      pc: { on: true, variant: 'laptop65', qty: 2, hours: 7 },
      fridge: { on: true, variant: 'med180', qty: 1, hours: 24 },
      freezer: { on: true, variant: 'frz220', qty: 1, hours: 24 },
      pump: { on: true, variant: 'pump1', qty: 1, hours: 0.5 }
    },
    duplex: {
      bulbs: { on: true, variant: 'led15', qty: 14, hours: 8 },
      security_light: { on: true, qty: 4, hours: 12 },
      wifi: { on: true, variant: 'starlink65', qty: 1, hours: 24 },
      chargers: { on: true, qty: 5, hours: 3 },
      fans: { on: true, variant: 'ac65', qty: 4, hours: 10 },
      ac: { on: true, variant: '15hp_inv', qty: 2, hours: 8 },
      tv: { on: true, variant: 'tv65', qty: 2, hours: 6 },
      pc: { on: true, variant: 'laptop65', qty: 2, hours: 8 },
      fridge: { on: true, variant: 'large300', qty: 1, hours: 24 },
      freezer: { on: true, variant: 'frz220', qty: 1, hours: 24 },
      pump: { on: true, variant: 'pump1', qty: 1, hours: 1 },
      cctv: { on: true, qty: 1, hours: 24 }
    },
    shop: {
      bulbs: { on: true, variant: 'led15', qty: 8, hours: 10 },
      wifi: { on: true, variant: 'fiber15', qty: 1, hours: 12 },
      chargers: { on: true, qty: 3, hours: 4 },
      fans: { on: true, variant: 'ox120', qty: 2, hours: 10 },
      pc: { on: true, variant: 'desktop220', qty: 2, hours: 9 },
      freezer: { on: true, variant: 'frz320', qty: 2, hours: 16 },
      cctv: { on: true, qty: 1, hours: 24 }
    },
    empty: {}
  };

  /* ---------- State ---------- */

  let activeCategory = 'all';
  let activePreset = 'family';
  let customCounter = 1;
  const itemsState = new Map();
  const customItems = [];

  function initItemState(item) {
    const variantObj = item.variants
      ? item.variants.find((v) => v.id === item.defaultVariant) || item.variants[0]
      : null;
    itemsState.set(item.id, {
      on: false,
      variant: variantObj ? variantObj.id : null,
      watts: variantObj ? variantObj.watts : item.watts,
      duty: variantObj ? variantObj.duty : (item.duty || 1),
      qty: item.defaultQty || 1,
      hours: item.defaultHours || 4
    });
  }

  BASE_CATALOG.forEach(initItemState);

  function applyPreset(presetKey) {
    activePreset = presetKey;
    const preset = PRESETS[presetKey] || {};
    BASE_CATALOG.forEach((item) => {
      initItemState(item);
      const entry = preset[item.id];
      if (entry) {
        const state = itemsState.get(item.id);
        state.on = Boolean(entry.on);
        if (entry.variant && item.variants) {
          const v = item.variants.find((x) => x.id === entry.variant);
          if (v) {
            state.variant = v.id;
            state.watts = v.watts;
            state.duty = v.duty;
          }
        }
        if (typeof entry.qty === 'number') state.qty = entry.qty;
        if (typeof entry.hours === 'number') state.hours = entry.hours;
      }
    });
    if (presetKey === 'empty') {
      customItems.forEach((c) => { c.on = false; });
    }
    $$('[data-preset]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.preset === presetKey);
    });
    renderAll();
  }

  function getItemDailyKwh(watts, qty, hours, duty) {
    return (watts * qty * hours * (duty || 1)) / 1000;
  }

  function getActiveEntries() {
    const entries = [];
    BASE_CATALOG.forEach((item) => {
      const s = itemsState.get(item.id);
      if (s && s.on && s.qty > 0) {
        const variantObj = item.variants ? item.variants.find((v) => v.id === s.variant) : null;
        entries.push({
          id: item.id,
          category: item.category,
          name: item.name,
          variantLabel: variantObj ? variantObj.label : '',
          heavy: item.heavy || '',
          watts: s.watts,
          duty: s.duty,
          qty: s.qty,
          hours: s.hours,
          dailyKwh: getItemDailyKwh(s.watts, s.qty, s.hours, s.duty)
        });
      }
    });
    customItems.forEach((c) => {
      if (c.on && c.qty > 0) {
        entries.push({
          id: c.id,
          category: 'custom',
          name: c.name,
          variantLabel: 'Custom',
          heavy: c.watts >= 900 ? 'heavy' : '',
          watts: c.watts,
          duty: 1,
          qty: c.qty,
          hours: c.hours,
          dailyKwh: getItemDailyKwh(c.watts, c.qty, c.hours, 1)
        });
      }
    });
    return entries;
  }

  /* ---------- Render appliance list ---------- */

  const auditList = $('#auditList');

  function renderRowHtml(item, state, isCustom) {
    const dailyKwh = getItemDailyKwh(state.watts, state.qty, state.hours, state.duty);
    const variantSelect = item.variants
      ? '<select class="audit-row__select" data-variant aria-label="Choose size for ' + item.name + '">' +
          item.variants.map((v) =>
            '<option value="' + v.id + '"' + (v.id === state.variant ? ' selected' : '') + '>' + v.label + '</option>'
          ).join('') +
        '</select>'
      : '';

    const removeBtn = isCustom
      ? '<button class="audit-row__remove" type="button" data-remove-custom="' + item.id + '" aria-label="Remove ' + item.name + '">Remove</button>'
      : '';

    return (
      '<div class="audit-row' + (state.on ? ' is-active' : '') + '" data-item-id="' + item.id + '"' + (isCustom ? ' data-custom="true"' : '') + '>' +
        '<div class="audit-row__head">' +
          '<label class="audit-check">' +
            '<input type="checkbox" data-toggle' + (state.on ? ' checked' : '') + '>' +
            '<span class="audit-check__box" aria-hidden="true"><svg class="icon"><use href="#i-check"></use></svg></span>' +
            '<span class="audit-row__info">' +
              '<strong>' + item.name + '</strong>' +
              '<small>' + (item.hint || (state.watts + 'W custom load')) + '</small>' +
            '</span>' +
          '</label>' +
          '<div class="audit-row__right">' +
            '<span class="audit-row__kwh" data-row-kwh>' + (state.on ? dailyKwh.toFixed(2) + ' kWh/day' : state.watts + 'W') + '</span>' +
            removeBtn +
          '</div>' +
        '</div>' +
        '<div class="audit-row__controls"' + (state.on ? '' : ' hidden') + '>' +
          variantSelect +
          '<div class="audit-inputs">' +
            '<div class="audit-mini">' +
              '<label>Qty</label>' +
              '<div class="audit-stepper">' +
                '<button type="button" data-qty-delta="-1" aria-label="Decrease quantity">\u2212</button>' +
                '<span data-qty-val>' + state.qty + '</span>' +
                '<button type="button" data-qty-delta="1" aria-label="Increase quantity">+</button>' +
              '</div>' +
            '</div>' +
            '<div class="audit-mini">' +
              '<label>Watts</label>' +
              '<input type="number" data-watts-input min="1" max="15000" step="5" value="' + state.watts + '" aria-label="Watts for ' + item.name + '">' +
            '</div>' +
            '<div class="audit-mini">' +
              '<label>Hrs / day</label>' +
              '<input type="number" data-hours-input min="0.5" max="24" step="0.5" value="' + state.hours + '" aria-label="Hours per day for ' + item.name + '">' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderCatalog() {
    if (!auditList) return;
    const catKeys = activeCategory === 'all'
      ? ['lighting', 'cooling', 'office', 'kitchen', 'heavy', 'custom']
      : [activeCategory];

    const groupsHtml = catKeys.map((catKey) => {
      const catItems = catKey === 'custom'
        ? customItems
        : BASE_CATALOG.filter((i) => i.category === catKey);

      if (!catItems.length) return '';

      const rowsHtml = catItems.map((item) => {
        const state = catKey === 'custom' ? item : itemsState.get(item.id);
        return renderRowHtml(item, state, catKey === 'custom');
      }).join('');

      return (
        '<section class="audit-group" data-group="' + catKey + '">' +
          '<h2 class="audit-group__title">' + CATEGORIES[catKey].label + '</h2>' +
          '<div class="audit-group__rows">' + rowsHtml + '</div>' +
        '</section>'
      );
    }).join('');

    auditList.innerHTML = groupsHtml;
  }

  /* ---------- Summary calculation & rendering ---------- */

  const auditSummaryBody = $('#auditSummaryBody');
  const auditEmptyState = $('#auditEmptyState');
  const auditItemCount = $('#auditItemCount');
  const auditDailyKwh = $('#auditDailyKwh');
  const auditDailyWh = $('#auditDailyWh');
  const auditPeakWatts = $('#auditPeakWatts');
  const auditRunningWatts = $('#auditRunningWatts');
  const auditCategoryBar = $('#auditCategoryBar');
  const auditCategoryLegend = $('#auditCategoryLegend');
  const auditGridMonthly = $('#auditGridMonthly');
  const auditMinInverter = $('#auditMinInverter');
  const auditMinBattery = $('#auditMinBattery');
  const auditFitText = $('#auditFitText');
  const auditWaBtn = $('#auditWaBtn');
  const copyAuditBtn = $('#copyAuditBtn');
  const auditStatus = $('#auditStatus');

  function buildAuditText(entries, totals) {
    const lines = [
      'Hello NaijaVolt, here is my full-day load audit from your website:',
      '',
      'APPLIANCES AUDITED'
    ];
    entries.forEach((e) => {
      const label = e.variantLabel && e.variantLabel !== 'Custom'
        ? e.name + ' (' + e.variantLabel + ')'
        : e.name;
      lines.push(
        '- ' + e.qty + '\u00D7 ' + label + ' @ ' + e.watts + 'W \u00D7 ' + e.hours + ' hrs/day = ' + e.dailyKwh.toFixed(2) + ' kWh'
      );
    });
    lines.push(
      '',
      '24-HOUR TOTALS',
      'Total daily energy: ' + totals.dailyKwh.toFixed(1) + ' kWh/day (' + Math.round(totals.dailyKwh * 1000).toLocaleString('en-NG') + ' Wh/day)',
      'Connected peak load: ' + formatWatts(totals.peakWatts),
      'Typical running load: ' + formatWatts(totals.runningWatts),
      'Suggested minimum inverter: ' + totals.minInverterLabel,
      'Suggested 1-day LiFePO4 battery: ' + totals.minBatteryLabel,
      '',
      'Please help me review this audit and recommend the right setup.'
    );
    return lines.join('\n');
  }

  let latestAuditText = '';

  function renderSummary() {
    const entries = getActiveEntries();
    const count = entries.length;

    if (auditItemCount) {
      auditItemCount.textContent = count + (count === 1 ? ' item checked' : ' items checked');
    }

    if (!count) {
      if (auditSummaryBody) auditSummaryBody.hidden = true;
      if (auditEmptyState) auditEmptyState.hidden = false;
      latestAuditText = '';
      return;
    }

    if (auditSummaryBody) auditSummaryBody.hidden = false;
    if (auditEmptyState) auditEmptyState.hidden = true;

    const dailyKwh = entries.reduce((sum, e) => sum + e.dailyKwh, 0);
    const peakWatts = entries.reduce((sum, e) => sum + e.watts * e.qty, 0);
    const largestSingle = entries.reduce((max, e) => Math.max(max, e.watts), 0);
    const runningWatts = Math.max(
      largestSingle,
      Math.round(entries.reduce((sum, e) => sum + e.watts * e.qty * (e.duty || 1) * (e.hours >= 4 ? 0.78 : 0.45), 0))
    );

    const hasAc = entries.some((e) => e.heavy === 'ac');
    const hasPump = entries.some((e) => e.heavy === 'pump');
    const acUnits = entries.filter((e) => e.heavy === 'ac').reduce((s, e) => s + e.qty, 0);

    let reqKva = (Math.max(runningWatts * 1.4, peakWatts * 0.85) * 1.25) / 800;
    if (hasPump || acUnits >= 1) reqKva = Math.max(reqKva, 3.5);
    if (acUnits >= 2 || entries.some((e) => e.heavy === 'ac' && e.watts >= 1100)) reqKva = Math.max(reqKva, 5);
    if (acUnits >= 3 || dailyKwh > 18) reqKva = Math.max(reqKva, 8);
    if (dailyKwh > 26) reqKva = Math.max(reqKva, 10);

    const standardKvas = [1.5, 3.5, 5, 8, 10, 15];
    const minInverter = standardKvas.find((k) => k >= reqKva - 0.01) || 15;
    const minInverterLabel = (minInverter === 15 && reqKva > 15 ? '15+' : String(minInverter)) + ' kVA';

    const rawBattery = dailyKwh / 0.82;
    const minBattery = rawBattery <= 15
      ? Math.max(2.5, Math.ceil(rawBattery / 2.5) * 2.5)
      : Math.ceil(rawBattery / 5) * 5;
    const minBatteryLabel = (Number.isInteger(minBattery) ? String(minBattery) : minBattery.toFixed(1)) + ' kWh';

    const gridMonthly = dailyKwh * 30 * 209;

    if (auditDailyKwh) auditDailyKwh.textContent = dailyKwh.toFixed(1);
    if (auditDailyWh) {
      auditDailyWh.textContent =
        Math.round(dailyKwh * 1000).toLocaleString('en-NG') + ' Wh / day \u00B7 ' +
        Math.round(dailyKwh * 30).toLocaleString('en-NG') + ' kWh / month';
    }
    if (auditPeakWatts) auditPeakWatts.textContent = formatWatts(peakWatts);
    if (auditRunningWatts) auditRunningWatts.textContent = formatWatts(runningWatts);
    if (auditGridMonthly) auditGridMonthly.textContent = '\u2248 ' + formatNaira(gridMonthly) + ' / mo';
    if (auditMinInverter) auditMinInverter.textContent = minInverterLabel;
    if (auditMinBattery) auditMinBattery.textContent = minBatteryLabel;

    /* Category breakdown */
    const byCat = {};
    entries.forEach((e) => {
      byCat[e.category] = (byCat[e.category] || 0) + e.dailyKwh;
    });
    const catList = Object.entries(byCat)
      .filter((pair) => pair[1] > 0)
      .sort((a, b) => b[1] - a[1]);

    if (auditCategoryBar) {
      auditCategoryBar.innerHTML = catList.map(([catKey, kwh]) => {
        const pct = Math.max(3, (kwh / dailyKwh) * 100);
        return '<span style="width:' + pct.toFixed(1) + '%;background:' + CATEGORIES[catKey].color + '"></span>';
      }).join('');
    }
    if (auditCategoryLegend) {
      auditCategoryLegend.innerHTML = catList.map(([catKey, kwh]) => {
        const pct = Math.round((kwh / dailyKwh) * 100);
        return (
          '<li>' +
            '<span class="audit-legend__name"><i style="background:' + CATEGORIES[catKey].color + '"></i>' + CATEGORIES[catKey].label + '</span>' +
            '<span class="audit-legend__val">' + kwh.toFixed(1) + ' kWh (' + pct + '%)</span>' +
          '</li>'
        );
      }).join('');
    }

    /* Practical fit advice */
    if (auditFitText) {
      if (!hasAc && !hasPump && runningWatts <= 500 && dailyKwh <= 2.6) {
        auditFitText.textContent = 'A portable solar generator like the itel Power Tank 1000, EcoFlow RIVER 2 or oraimo PowerBox 600 can comfortably handle this daily load without wiring.';
      } else if (!hasAc && !hasPump && runningWatts <= 1500 && dailyKwh <= 5.5) {
        auditFitText.textContent = 'You can cover this with a high-output portable generator (EcoFlow DELTA 2 or BLUETTI AC180) for outages, or step up to a wired 3.5 kVA / 5 kWh solar system for full 24-hour coverage.';
      } else if (hasAc || hasPump) {
        auditFitText.textContent = 'Because your audit includes ' + (hasAc && hasPump ? 'air conditioning and a water pump' : (hasAc ? 'air conditioning' : 'a borehole/pumping machine')) + ', a wired ' + minInverterLabel + ' hybrid solar-inverter with ' + minBatteryLabel + ' LiFePO4 storage is the safe, reliable choice.';
      } else {
        auditFitText.textContent = 'At ' + dailyKwh.toFixed(1) + ' kWh/day, a wired ' + minInverterLabel + ' solar-inverter system with ' + minBatteryLabel + ' LiFePO4 battery gives you seamless silent power without managing cords.';
      }
    }

    latestAuditText = buildAuditText(entries, {
      dailyKwh: dailyKwh,
      peakWatts: peakWatts,
      runningWatts: runningWatts,
      minInverterLabel: minInverterLabel,
      minBatteryLabel: minBatteryLabel
    });

    if (auditWaBtn) {
      auditWaBtn.href = waLink(latestAuditText);
    }

    if (auditStatus) {
      auditStatus.textContent = 'Total daily load updated: ' + dailyKwh.toFixed(1) + ' kilowatt hours per day, peak ' + formatWatts(peakWatts) + '.';
    }
  }

  function renderAll() {
    renderCatalog();
    renderSummary();
  }

  /* ---------- Event wiring ---------- */

  function findItemState(row) {
    const id = row.dataset.itemId;
    if (row.dataset.custom === 'true') {
      const item = customItems.find((c) => c.id === id);
      return { item: item, state: item, isCustom: true };
    }
    const item = BASE_CATALOG.find((i) => i.id === id);
    return { item: item, state: itemsState.get(id), isCustom: false };
  }

  function refreshRowKwh(row, state) {
    const kwhEl = $('[data-row-kwh]', row);
    if (!kwhEl) return;
    if (!state.on) {
      kwhEl.textContent = state.watts + 'W';
    } else {
      kwhEl.textContent = getItemDailyKwh(state.watts, state.qty, state.hours, state.duty).toFixed(2) + ' kWh/day';
    }
  }

  if (auditList) {
    auditList.addEventListener('change', (event) => {
      const row = event.target.closest('.audit-row');
      if (!row) return;
      const { item, state } = findItemState(row);
      if (!state) return;

      if (event.target.matches('[data-toggle]')) {
        state.on = event.target.checked;
        row.classList.toggle('is-active', state.on);
        const controls = $('.audit-row__controls', row);
        if (controls) controls.hidden = !state.on;
        refreshRowKwh(row, state);
        renderSummary();
        return;
      }

      if (event.target.matches('[data-variant]') && item && item.variants) {
        const chosen = item.variants.find((v) => v.id === event.target.value);
        if (chosen) {
          state.variant = chosen.id;
          state.watts = chosen.watts;
          state.duty = chosen.duty;
          const wattsInput = $('[data-watts-input]', row);
          if (wattsInput) wattsInput.value = String(chosen.watts);
          refreshRowKwh(row, state);
          renderSummary();
        }
        return;
      }
    });

    auditList.addEventListener('input', (event) => {
      const row = event.target.closest('.audit-row');
      if (!row) return;
      const { state } = findItemState(row);
      if (!state) return;

      if (event.target.matches('[data-watts-input]')) {
        const val = parseFloat(event.target.value);
        if (!Number.isNaN(val) && val > 0) {
          state.watts = Math.min(15000, val);
          refreshRowKwh(row, state);
          renderSummary();
        }
        return;
      }

      if (event.target.matches('[data-hours-input]')) {
        const val = parseFloat(event.target.value);
        if (!Number.isNaN(val) && val >= 0) {
          state.hours = Math.max(0.5, Math.min(24, val));
          refreshRowKwh(row, state);
          renderSummary();
        }
      }
    });

    auditList.addEventListener('click', (event) => {
      const removeBtn = event.target.closest('[data-remove-custom]');
      if (removeBtn) {
        const idx = customItems.findIndex((c) => c.id === removeBtn.dataset.removeCustom);
        if (idx !== -1) {
          customItems.splice(idx, 1);
          renderAll();
        }
        return;
      }

      const stepBtn = event.target.closest('[data-qty-delta]');
      if (stepBtn) {
        const row = stepBtn.closest('.audit-row');
        if (!row) return;
        const { state } = findItemState(row);
        if (!state) return;
        const delta = Number(stepBtn.dataset.qtyDelta);
        state.qty = Math.max(1, Math.min(30, state.qty + delta));
        const valEl = $('[data-qty-val]', row);
        if (valEl) valEl.textContent = String(state.qty);
        refreshRowKwh(row, state);
        renderSummary();
      }
    });
  }

  $$('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      $$('[data-cat]').forEach((other) => {
        const on = other === btn;
        other.classList.toggle('is-active', on);
        other.setAttribute('aria-pressed', String(on));
      });
      renderCatalog();
    });
  });

  $$('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyPreset(btn.dataset.preset);
    });
  });

  /* Custom appliance form */
  const customForm = $('#customApplianceForm');
  const customError = $('#customError');

  if (customForm) {
    customForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (customError) customError.textContent = '';

      const name = String($('#customName').value || '').trim();
      const watts = parseFloat($('#customWatts').value);
      const qty = parseInt($('#customQty').value, 10);
      const hours = parseFloat($('#customHours').value);

      if (name.length < 2) {
        if (customError) customError.textContent = 'Enter an appliance name, e.g. Hair Dryer or Printer.';
        $('#customName').focus();
        return;
      }
      if (Number.isNaN(watts) || watts < 1 || watts > 15000) {
        if (customError) customError.textContent = 'Enter a realistic wattage between 1W and 15,000W.';
        $('#customWatts').focus();
        return;
      }

      customItems.push({
        id: 'custom-' + (customCounter++),
        category: 'custom',
        name: name,
        hint: 'Added custom appliance',
        on: true,
        watts: Math.round(watts),
        duty: 1,
        qty: Math.max(1, Math.min(30, Number.isNaN(qty) ? 1 : qty)),
        hours: Math.max(0.5, Math.min(24, Number.isNaN(hours) ? 2 : hours))
      });

      $('#customName').value = '';
      if (activeCategory !== 'all' && activeCategory !== 'custom') {
        activeCategory = 'all';
        $$('[data-cat]').forEach((btn) => {
          const on = btn.dataset.cat === 'all';
          btn.classList.toggle('is-active', on);
          btn.setAttribute('aria-pressed', String(on));
        });
      }
      renderAll();
    });
  }

  /* Copy full breakdown */
  if (copyAuditBtn) {
    let copyTimer = null;
    copyAuditBtn.addEventListener('click', () => {
      if (!latestAuditText) return;
      const done = () => {
        copyAuditBtn.textContent = 'Copied breakdown!';
        window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => {
          copyAuditBtn.textContent = 'Copy full breakdown';
        }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(latestAuditText).then(done).catch(done);
      } else {
        const ta = document.createElement('textarea');
        ta.value = latestAuditText;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.append(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (_) { /* ignore */ }
        ta.remove();
        done();
      }
    });
  }

  /* Initial render with 3-Bed Family Home preset */
  applyPreset(activePreset);
})();
