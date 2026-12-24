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
     PRODUCT CATALOG (shared by Planner matcher & Shop basket)
     ====================================================================== */

  const PRODUCTS = {
    river2: {
      id: 'river2',
      name: 'EcoFlow RIVER 2',
      meta: '300W \u00B7 256Wh LiFePO4',
      output: '300W',
      capacity: '256Wh',
      maxWatts: 300,
      maxDailyKwh: 1.0,
      weight: '3.5 kg',
      price: 320000,
      deal: 'X-Stream 1-hr charge \u00B7 5-yr brand cover',
      image: 'src/assets/images/gen_ecoflow_river2_1798079537823.jpg',
      summary: 'Featherweight LiFePO4 station for laptops, Starlink, Wi-Fi and a fan.'
    },
    itel1000: {
      id: 'itel1000',
      name: 'itel Power Tank 1000',
      meta: '500W \u00B7 1000Wh LiFePO4',
      output: '500W',
      capacity: '1000Wh',
      maxWatts: 500,
      maxDailyKwh: 3.2,
      weight: '11.5 kg',
      price: 335000,
      deal: 'Free 12V LED bulb kit \u00B7 12-mo warranty',
      image: 'src/assets/images/gen_itel_powertank_1798079536512.jpg',
      summary: 'Value 1kWh LiFePO4 tank for standing fans, TV, lights, Wi-Fi and laptops all night.'
    },
    eb3a: {
      id: 'eb3a',
      name: 'BLUETTI EB3A',
      meta: '600W \u00B7 268Wh LiFePO4',
      output: '600W',
      capacity: '268Wh',
      maxWatts: 600,
      maxDailyKwh: 1.5,
      weight: '4.6 kg',
      price: 385000,
      deal: 'Save \u20A645k with 100W foldable panel',
      image: 'src/assets/images/gen_bluetti_eb3a_1798079537824.jpg',
      summary: 'Rugged 600W pure sine wave backup with wireless pad and UPS switchover.'
    },
    powerbox600: {
      id: 'powerbox600',
      name: 'oraimo PowerBox 600',
      meta: '600W \u00B7 599Wh LiFePO4',
      output: '600W',
      capacity: '599Wh',
      maxWatts: 600,
      maxDailyKwh: 2.5,
      weight: '7.2 kg',
      price: 495000,
      deal: 'Free solar cable \u00B7 18-mo Carlcare cover',
      image: 'src/assets/images/gen_oraimo_powerbox_1798079540784.jpg',
      summary: 'Built for Nigerian evenings: fans, Smart TV, laptops, routers and studio lights.'
    },
    delta2: {
      id: 'delta2',
      name: 'EcoFlow DELTA 2',
      meta: '1800W \u00B7 1024Wh LiFePO4',
      output: '1800W',
      capacity: '1024Wh',
      maxWatts: 1800,
      maxDailyKwh: 5.0,
      weight: '12 kg',
      price: 980000,
      deal: 'Save \u20A690k on 220W solar panel bundle',
      image: 'src/assets/images/gen_ecoflow_delta2_1798079539762.jpg',
      summary: 'Powers a family fridge, fans, Smart TV, Wi-Fi and blender with 50-min fast charge.'
    },
    ac180: {
      id: 'ac180',
      name: 'BLUETTI AC180',
      meta: '1800W \u00B7 1152Wh LiFePO4',
      output: '1800W',
      capacity: '1152Wh',
      maxWatts: 1800,
      maxDailyKwh: 6.2,
      weight: '16 kg',
      price: 1120000,
      deal: 'Free Lagos & Abuja delivery \u00B7 5-yr cover',
      image: 'src/assets/images/gen_bluetti_ac180_1798079547962.jpg',
      summary: 'Heavy-duty LiFePO4 backup for chest freezers, POS, blenders and home offices.'
    }
  };

  /* ======================================================================
     PLANNER & PACKAGE MATCHER
     ====================================================================== */

  const applianceCards = $$('.appliance');
  const appliances = applianceCards.map((el) => ({
    id: el.dataset.appliance,
    name: el.dataset.name,
    kwh: parseFloat(el.dataset.kwh) || 0,
    watts: parseInt(el.dataset.watts, 10) || 0,
    heavy: el.dataset.heavy || '',
    defaultQty: parseInt(el.dataset.defaultQty, 10) || 0,
    el: el,
    toggleBtn: $('.appliance__toggle', el),
    qtyWrap: $('.appliance__qty', el),
    qtyValue: $('[data-qty-value]', el)
  }));

  const BACKUP_MODES = {
    6: { label: 'Evening \u00B7 6 hrs', short: 'Evening (6 hrs)', factor: 0.72 },
    10: { label: 'Overnight \u00B7 10 hrs', short: 'Overnight (10 hrs)', factor: 1.0 },
    16: { label: 'Full day \u00B7 16 hrs', short: 'Full day (16 hrs)', factor: 1.38 }
  };

  const INVERTER_TIERS = [
    { kva: 1.5, label: '1.5', name: 'Lite', desc: 'Clean everyday backup for lights, phones, Wi-Fi and fans.', invCost: 420000, minBatt: 2.5 },
    { kva: 3.5, label: '3.5', name: 'Home Essential', desc: 'Built for everyday essentials: lights, fans, TV, office and fridge.', invCost: 720000, minBatt: 5 },
    { kva: 5, label: '5', name: 'Family Plus', desc: 'Balanced family hybrid with room for freezers, pump or an AC.', invCost: 1150000, minBatt: 5 },
    { kva: 8, label: '8', name: 'Whole Home', desc: 'High-capacity hybrid for multi-AC homes, borehole pump and appliances.', invCost: 1950000, minBatt: 10 },
    { kva: 10, label: '10', name: 'Big Loads', desc: 'Heavy-duty solar built for large homes, shops and busy offices.', invCost: 2550000, minBatt: 15 },
    { kva: 15, label: '15+', name: 'Custom Design', desc: 'Engineered to order for multi-AC compounds, clinics and commercial loads.', invCost: 3600000, minBatt: 20 }
  ];

  const FUEL_RATE_PER_HOUR = 1.1 * 950; // litres/hour × Naira/litre
  const MAX_QTY = 6;

  const planner = {
    quantities: new Map(appliances.map((a) => [a.id, a.defaultQty])),
    backupHours: 10,
    hours: 8,
    packagesOpen: false,
    packageFilter: 'all'
  };

  const activeHoursBtn = $('[data-hours].is-active');
  if (activeHoursBtn) planner.hours = Number(activeHoursBtn.dataset.hours) || 8;
  const activeBackupBtn = $('[data-backup].is-active');
  if (activeBackupBtn) planner.backupHours = Number(activeBackupBtn.dataset.backup) || 10;

  const resultBody = $('#resultBody');
  const resultEmpty = $('#resultEmpty');
  const planStatus = $('#planStatus');
  const breakdownToggle = $('#breakdownToggle');
  const costBreakdown = $('#costBreakdown');
  const viewPackagesBtn = $('#viewPackagesBtn');
  const viewPackagesLabel = $('#viewPackagesLabel');
  const matchedPackagesEl = $('#matchedPackages');
  const matchedPackagesGrid = $('#matchedPackagesGrid');
  const matchedPackagesMeta = $('#matchedPackagesMeta');
  const matchedPackagesNote = $('#matchedPackagesNote');
  const closePackagesBtn = $('#closePackagesBtn');
  const pkgFilterButtons = $$('[data-pkg-filter]');

  let currentMatchedPackages = [];

  const setText = (selector, value) => {
    const el = $(selector);
    if (el) el.textContent = value;
  };

  function roundTo50k(value) {
    return Math.round(value / 50000) * 50000;
  }

  function formatCompactNaira(amount) {
    if (amount >= 1000000) {
      const m = amount / 1000000;
      const fixed = m >= 10 ? m.toFixed(1) : (Math.round(m * 20) / 20).toFixed(2).replace(/0$/, '');
      return '\u20A6' + fixed + 'm';
    }
    return '\u20A6' + Math.round(amount / 1000) + 'k';
  }

  function priceText(low, high) {
    return formatCompactNaira(low) + ' \u2013 ' + formatCompactNaira(high);
  }

  function formatWatts(w) {
    if (w >= 1000) return (w / 1000).toFixed(1).replace(/\.0$/, '') + ' kW';
    return Math.round(w) + 'W';
  }

  function formatBattery(kwh) {
    return Number.isInteger(kwh) ? String(kwh) : kwh.toFixed(1);
  }

  function paybackText(months) {
    if (months < 24) return '~' + Math.round(months) + ' months';
    return '~' + (months / 12).toFixed(1) + ' yrs';
  }

  function formatItemList(items) {
    return items.map((item) => (item.qty > 1 ? item.qty + '\u00D7 ' + item.name : item.name)).join(', ');
  }

  function snapBattery(targetKwh, minBatt) {
    const raw = Math.max(minBatt, targetKwh);
    if (raw <= 15) return Math.ceil(raw / 2.5) * 2.5;
    return Math.ceil(raw / 5) * 5;
  }

  function calcSystemPricing(tier, batteryKwh, panelCount) {
    const panelCost = panelCount * 165000;
    const hardwareCost = tier.invCost + panelCost;
    const batteryCost = Math.round(batteryKwh * 265000);
    const installCost = roundTo50k(220000 + panelCount * 38000 + batteryKwh * 14000);
    const mid = hardwareCost + batteryCost + installCost;
    const low = roundTo50k(mid * 0.9);
    const high = roundTo50k(mid * 1.12);
    const stagedLow = roundTo50k((tier.invCost + batteryCost + Math.round(installCost * 0.62)) * 0.92);
    const stagedHigh = roundTo50k((tier.invCost + batteryCost + Math.round(installCost * 0.68)) * 1.1);
    return {
      hardwareCost: roundTo50k(hardwareCost),
      batteryCost: roundTo50k(batteryCost),
      installCost: installCost,
      low: low,
      high: high,
      stagedLow: stagedLow,
      stagedHigh: stagedHigh
    };
  }

  function getPlan() {
    const items = appliances
      .map((a) => ({ ...a, qty: planner.quantities.get(a.id) || 0 }))
      .filter((a) => a.qty > 0);

    if (!items.length) return { empty: true };

    const backup = BACKUP_MODES[planner.backupHours] || BACKUP_MODES[10];
    const baseEnergy = items.reduce((sum, a) => sum + a.kwh * a.qty, 0);
    const energy = Math.max(0.4, baseEnergy * backup.factor);

    const totalUnits = items.reduce((sum, a) => sum + a.qty, 0);
    const rawWatts = items.reduce((sum, a) => sum + a.watts * a.qty, 0);
    const largestSingle = items.reduce((max, a) => Math.max(max, a.watts), 0);
    const peakWatts = Math.max(largestSingle, Math.round(rawWatts * (totalUnits > 2 ? 0.85 : 1)));

    const ac1Qty = planner.quantities.get('ac1') || 0;
    const ac15Qty = planner.quantities.get('ac15') || 0;
    const pumpQty = planner.quantities.get('pump') || 0;
    const totalAc = ac1Qty + ac15Qty;
    const hasHeavy = totalAc > 0 || pumpQty > 0;

    let minKva = (peakWatts * 1.32) / 800;
    if (pumpQty > 0 || ac1Qty === 1) minKva = Math.max(minKva, 3.5);
    if (ac15Qty >= 1 || totalAc >= 2) minKva = Math.max(minKva, 5);
    if (totalAc >= 3 || (ac15Qty >= 2)) minKva = Math.max(minKva, 8);
    if (energy > 14) minKva = Math.max(minKva, 8);
    if (energy > 21) minKva = Math.max(minKva, 10);
    if (energy > 30) minKva = Math.max(minKva, 15);

    let tierIndex = INVERTER_TIERS.findIndex((t) => t.kva >= minKva - 0.001);
    if (tierIndex === -1) tierIndex = INVERTER_TIERS.length - 1;
    const tier = INVERTER_TIERS[tierIndex];

    const battery = snapBattery(energy / 0.82, tier.minBatt);
    const rawPanels = Math.max(2, Math.ceil(Math.max(1.1, energy / 3.6) / 0.55));
    const panelCount = rawPanels >= 4 && rawPanels % 2 === 1 ? rawPanels + 1 : rawPanels;
    const panelsKwp = Number((panelCount * 0.55).toFixed(1));

    const pricing = calcSystemPricing(tier, battery, panelCount);
    const fuel = planner.hours * FUEL_RATE_PER_HOUR * 30;
    const fuelRounded = Math.round(fuel / 1000) * 1000;
    const months = ((pricing.low + pricing.high) / 2) / fuel;

    const portableMatches = hasHeavy
      ? []
      : Object.values(PRODUCTS)
          .filter((p) => p.maxWatts >= peakWatts && p.maxDailyKwh >= energy * 0.82)
          .sort((a, b) => a.price - b.price);

    return {
      empty: false,
      tierIndex: tierIndex,
      tier: tier,
      name: tier.name,
      desc: tier.desc,
      inverter: tier.label,
      battery: battery,
      panelCount: panelCount,
      panels: panelsKwp,
      energy: energy,
      peakWatts: peakWatts,
      hasHeavy: hasHeavy,
      backup: backup,
      backupHours: planner.backupHours,
      items: items,
      low: pricing.low,
      high: pricing.high,
      pricing: pricing,
      fuel: fuel,
      fuelRounded: fuelRounded,
      months: months,
      hours: planner.hours,
      portableMatches: portableMatches
    };
  }

  function buildMatchedPackages(plan) {
    if (!plan || plan.empty) return [];
    const packages = [];

    // 1. Recommended full installed solar system
    packages.push({
      id: 'sys-recommended',
      type: 'system',
      best: true,
      kicker: 'Best match \u00B7 Installed solar',
      name: plan.name + ' ' + plan.inverter + ' kVA Solar',
      fit: 'Full solar + LiFePO4 build sized for your ' + plan.energy.toFixed(1) + ' kWh/day (' + plan.backup.short.toLowerCase() + ') load.',
      specs: [
        { label: 'Inverter', value: plan.inverter + ' kVA' },
        { label: 'Battery', value: formatBattery(plan.battery) + ' kWh' },
        { label: 'Solar', value: plan.panelCount + '\u00D7550W' }
      ],
      priceMain: priceText(plan.low, plan.high),
      priceNote: 'Installed \u00B7 panels, surge board & 12-mo cover',
      quoteData: {
        label: 'Matched solar package',
        title: plan.name + ' ' + plan.inverter + ' kVA Solar (Recommended)',
        specsLine: plan.inverter + ' kVA inverter \u00B7 ' + formatBattery(plan.battery) + ' kWh LiFePO4 \u00B7 ' + plan.panels.toFixed(1) + ' kWp (' + plan.panelCount + ' \u00D7 550W panels)',
        priceLine: priceText(plan.low, plan.high) + ' installed'
      }
    });

    // 2. Compatible portable solar generators (when load allows)
    plan.portableMatches.forEach((product, idx) => {
      const isClosestPortable = idx === 0;
      packages.push({
        id: 'port-' + product.id,
        productId: product.id,
        type: 'portable',
        best: false,
        kicker: (isClosestPortable ? 'Plug & play match' : 'Extra portable runtime') + ' \u00B7 Solar generator',
        name: product.name,
        image: product.image,
        fit: product.summary + ' Handles your ' + formatWatts(plan.peakWatts) + ' peak load with no electrician needed.',
        specs: [
          { label: 'Output', value: product.output },
          { label: 'Capacity', value: product.capacity },
          { label: 'Weight', value: product.weight }
        ],
        priceMain: formatNaira(product.price),
        priceNote: product.deal || 'Fixed unit price \u00B7 add folding panels anytime',
        quoteData: {
          label: 'Matched solar generator',
          title: product.name,
          specsLine: product.output + ' output \u00B7 ' + product.capacity + ' battery \u00B7 ' + product.weight + ' (plug & play)',
          priceLine: formatNaira(product.price)
        }
      });
    });

    // 3. Staged Start (Inverter + LiFePO4 Battery first, add panels later)
    packages.push({
      id: 'sys-staged',
      type: 'system',
      best: false,
      kicker: 'Flexible budget \u00B7 Staged start',
      name: plan.name + ' ' + plan.inverter + ' kVA (Inverter + Battery)',
      fit: 'Start silent power now via NEPA/grid charging, pre-wired so you can mount roof solar panels whenever you are ready.',
      specs: [
        { label: 'Inverter', value: plan.inverter + ' kVA' },
        { label: 'Battery', value: formatBattery(plan.battery) + ' kWh' },
        { label: 'Panels', value: 'Add later' }
      ],
      priceMain: priceText(plan.pricing.stagedLow, plan.pricing.stagedHigh),
      priceNote: 'Solar-ready install \u00B7 zero hardware wasted later',
      quoteData: {
        label: 'Staged solar-ready package',
        title: plan.name + ' ' + plan.inverter + ' kVA (Inverter + Battery First)',
        specsLine: plan.inverter + ' kVA hybrid inverter \u00B7 ' + formatBattery(plan.battery) + ' kWh LiFePO4 \u00B7 Solar-ready wiring (panels later)',
        priceLine: priceText(plan.pricing.stagedLow, plan.pricing.stagedHigh) + ' installed'
      }
    });

    // 4. Next-step headroom upgrade (when not already at max tier)
    if (plan.tierIndex < INVERTER_TIERS.length - 1) {
      const nextTier = INVERTER_TIERS[plan.tierIndex + 1];
      const nextBattery = snapBattery(Math.max(plan.battery + 5, plan.energy * 1.45), nextTier.minBatt);
      const nextPanels = Math.max(plan.panelCount + 2, Math.ceil((nextBattery * 0.35) / 0.55));
      const nextPanelsEven = nextPanels >= 4 && nextPanels % 2 === 1 ? nextPanels + 1 : nextPanels;
      const nextKwp = Number((nextPanelsEven * 0.55).toFixed(1));
      const nextPricing = calcSystemPricing(nextTier, nextBattery, nextPanelsEven);

      packages.push({
        id: 'sys-upgrade',
        type: 'system',
        best: false,
        kicker: 'Room to grow \u00B7 Installed solar',
        name: nextTier.name + ' ' + nextTier.label + ' kVA Solar',
        fit: 'Extra battery autonomy and inverter headroom if you plan to add an AC, chest freezer or longer backup hours.',
        specs: [
          { label: 'Inverter', value: nextTier.label + ' kVA' },
          { label: 'Battery', value: formatBattery(nextBattery) + ' kWh' },
          { label: 'Solar', value: nextPanelsEven + '\u00D7550W' }
        ],
        priceMain: priceText(nextPricing.low, nextPricing.high),
        priceNote: 'Installed \u00B7 ' + nextKwp.toFixed(1) + ' kWp array & surge board',
        quoteData: {
          label: 'Headroom upgrade package',
          title: nextTier.name + ' ' + nextTier.label + ' kVA Solar',
          specsLine: nextTier.label + ' kVA inverter \u00B7 ' + formatBattery(nextBattery) + ' kWh LiFePO4 \u00B7 ' + nextKwp.toFixed(1) + ' kWp (' + nextPanelsEven + ' \u00D7 550W panels)',
          priceLine: priceText(nextPricing.low, nextPricing.high) + ' installed'
        }
      });
    }

    return packages;
  }

  function renderMatchedPackages(plan) {
    if (!matchedPackagesGrid) return;
    currentMatchedPackages = buildMatchedPackages(plan);

    const systemCount = currentMatchedPackages.filter((p) => p.type === 'system').length;
    const portableCount = currentMatchedPackages.filter((p) => p.type === 'portable').length;
    const totalCount = currentMatchedPackages.length;

    if (viewPackagesLabel) {
      viewPackagesLabel.textContent = (planner.packagesOpen ? 'Hide matching packages' : 'View matching packages') + ' (' + totalCount + ')';
    }
    if (viewPackagesBtn) {
      viewPackagesBtn.setAttribute('aria-expanded', String(planner.packagesOpen));
    }

    setText('[data-pkg-count="all"]', String(totalCount));
    setText('[data-pkg-count="system"]', String(systemCount));
    setText('[data-pkg-count="portable"]', String(portableCount));

    if (matchedPackagesMeta && plan && !plan.empty) {
      matchedPackagesMeta.textContent =
        plan.energy.toFixed(1) + ' kWh/day \u00B7 ' +
        formatWatts(plan.peakWatts) + ' peak \u00B7 ' +
        plan.backup.short;
    }

    pkgFilterButtons.forEach((btn) => {
      const on = btn.dataset.pkgFilter === planner.packageFilter;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });

    const filtered = currentMatchedPackages.filter(
      (p) => planner.packageFilter === 'all' || p.type === planner.packageFilter
    );

    if (matchedPackagesNote) {
      if (planner.packageFilter === 'portable' && portableCount === 0) {
        matchedPackagesNote.hidden = false;
        matchedPackagesNote.innerHTML =
          'Your current load includes ' +
          (plan.hasHeavy ? 'an air conditioner or pumping machine' : 'more power than a carryable unit covers') +
          ', which requires a wired solar-inverter system. Want a plug-and-play unit just for rooms, Wi-Fi and fans? <a href="#shop">Browse portable solar generators</a>.';
      } else if (portableCount === 0 && plan.hasHeavy) {
        matchedPackagesNote.hidden = false;
        matchedPackagesNote.innerHTML =
          'Note: Air conditioners and pumping machines need a fixed inverter system rather than a portable generator. Remove heavy loads above if you want to compare plug-and-play units.';
      } else {
        matchedPackagesNote.hidden = true;
        matchedPackagesNote.textContent = '';
      }
    }

    if (!filtered.length) {
      matchedPackagesGrid.innerHTML = '';
      return;
    }

    matchedPackagesGrid.innerHTML = filtered.map((pkg) => {
      const thumbHtml = pkg.image
        ? '<div class="pkg-card__thumb"><img src="' + pkg.image + '" width="60" height="60" alt="" loading="lazy"></div>'
        : '';

      const specsHtml = pkg.specs
        .map((s) => '<div><dt>' + s.label + '</dt><dd>' + s.value + '</dd></div>')
        .join('');

      const actionsHtml = pkg.type === 'portable'
        ? '<button class="btn btn--ink" type="button" data-pkg-add="' + pkg.productId + '"><svg class="icon" aria-hidden="true"><use href="#i-plus"></use></svg> Add to basket</button>' +
          '<button class="pkg-card__link" type="button" data-pkg-quote="' + pkg.id + '">Request quote</button>'
        : '<button class="btn ' + (pkg.best ? 'btn--ink' : 'btn--sun') + ' btn--full" type="button" data-pkg-quote="' + pkg.id + '">Request this package <svg class="icon" aria-hidden="true"><use href="#i-arrow"></use></svg></button>';

      return (
        '<article class="pkg-card' + (pkg.best ? ' pkg-card--best' : '') + '">' +
          '<p class="pkg-card__kicker">' + pkg.kicker + '</p>' +
          '<div class="pkg-card__top">' +
            '<div>' +
              '<h4 class="pkg-card__title">' + pkg.name + '</h4>' +
              '<p class="pkg-card__fit">' + pkg.fit + '</p>' +
            '</div>' +
            thumbHtml +
          '</div>' +
          '<dl class="pkg-card__specs">' + specsHtml + '</dl>' +
          '<div class="pkg-card__price">' +
            '<strong>' + pkg.priceMain + '</strong>' +
            '<span>' + pkg.priceNote + '</span>' +
          '</div>' +
          '<div class="pkg-card__actions">' + actionsHtml + '</div>' +
        '</article>'
      );
    }).join('');
  }

  function setPackagesOpen(open, shouldScroll) {
    planner.packagesOpen = open;
    if (matchedPackagesEl) matchedPackagesEl.hidden = !open;
    const plan = getPlan();
    if (!plan.empty) renderMatchedPackages(plan);
    if (open && shouldScroll && matchedPackagesEl) {
      matchedPackagesEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function renderPlanner(announce) {
    const plan = getPlan();

    appliances.forEach((a) => {
      const qty = planner.quantities.get(a.id) || 0;
      const on = qty > 0;
      a.el.classList.toggle('is-selected', on);
      if (a.toggleBtn) a.toggleBtn.setAttribute('aria-pressed', String(on));
      if (a.qtyWrap) a.qtyWrap.hidden = !on;
      if (a.qtyValue) a.qtyValue.textContent = String(qty || 1);
    });

    const backupMode = BACKUP_MODES[planner.backupHours] || BACKUP_MODES[10];
    $$('[data-backup]').forEach((btn) => {
      const on = Number(btn.dataset.backup) === planner.backupHours;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    setText('#backupHint', backupMode.label);

    $$('[data-hours]').forEach((btn) => {
      const on = Number(btn.dataset.hours) === planner.hours;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    setText('#genHoursHint', planner.hours + ' hours selected');

    if (plan.empty) {
      if (resultBody) resultBody.hidden = true;
      if (resultEmpty) resultEmpty.hidden = false;
      if (matchedPackagesEl) matchedPackagesEl.hidden = true;
      planner.packagesOpen = false;
      if (planStatus && announce !== false) {
        planStatus.textContent = 'No appliances selected. Pick at least one thing to power.';
      }
      return;
    }

    if (resultBody) resultBody.hidden = false;
    if (resultEmpty) resultEmpty.hidden = true;

    setText('#planMode', plan.portableMatches.length ? 'Installed or portable' : 'Installed solar');
    setText('#planName', plan.name);
    setText('#planDesc', plan.desc);
    setText('#planLoad', plan.energy.toFixed(1) + ' kWh');
    setText('#planWatts', formatWatts(plan.peakWatts));
    setText('#specArray', plan.panels.toFixed(1));
    setText('#specBattery', formatBattery(plan.battery));
    setText('#specInverter', plan.inverter);
    setText('#planPrice', priceText(plan.low, plan.high));

    if (plan.portableMatches.length) {
      const cheapestPortable = plan.portableMatches[0];
      setText(
        '#planAltHint',
        'Plug-and-play solar generator also fits from ' + formatNaira(cheapestPortable.price) + ', or staged install from ' + formatCompactNaira(plan.pricing.stagedLow) + '.'
      );
    } else {
      setText(
        '#planAltHint',
        'Or start staged from ' + formatCompactNaira(plan.pricing.stagedLow) + ' (inverter + battery) and add roof panels later.'
      );
    }

    setText('#bdHardwareLabel', plan.inverter + ' kVA inverter & ' + plan.panelCount + ' \u00D7 550W panels');
    setText('#bdHardware', formatCompactNaira(plan.pricing.hardwareCost));
    setText('#bdBatteryLabel', formatBattery(plan.battery) + ' kWh LiFePO4 battery');
    setText('#bdBattery', formatCompactNaira(plan.pricing.batteryCost));
    setText('#bdInstall', formatCompactNaira(plan.pricing.installCost));
    setText('#bdStaged', 'From ' + formatCompactNaira(plan.pricing.stagedLow));

    setText('#fuelMonthly', '\u2248 ' + formatK(plan.fuelRounded) + ' / month');
    setText('#fuelPayback', paybackText(plan.months));

    renderMatchedPackages(plan);

    if (planStatus && announce !== false) {
      planStatus.textContent =
        plan.name + ': ' + plan.inverter + ' kVA inverter, ' + formatBattery(plan.battery) + ' kWh battery, ' +
        plan.panels.toFixed(1) + ' kWp solar. Estimated ' + priceText(plan.low, plan.high) + ' installed. ' +
        currentMatchedPackages.length + ' matching packages available.';
    }
  }

  appliances.forEach((a) => {
    if (a.toggleBtn) {
      a.toggleBtn.addEventListener('click', () => {
        const current = planner.quantities.get(a.id) || 0;
        planner.quantities.set(a.id, current > 0 ? 0 : 1);
        renderPlanner(true);
      });
    }
    $$('[data-qty-step]', a.el).forEach((stepBtn) => {
      stepBtn.addEventListener('click', () => {
        const delta = Number(stepBtn.dataset.qtyStep);
        const current = planner.quantities.get(a.id) || 0;
        const next = Math.max(0, Math.min(MAX_QTY, current + delta));
        planner.quantities.set(a.id, next);
        renderPlanner(true);
      });
    });
  });

  $$('[data-backup]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hours = Number(btn.dataset.backup);
      if (!hours || hours === planner.backupHours) return;
      planner.backupHours = hours;
      renderPlanner(true);
    });
  });

  $$('[data-hours]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hours = Number(btn.dataset.hours);
      if (!hours || hours === planner.hours) return;
      planner.hours = hours;
      renderPlanner(true);
    });
  });

  if (breakdownToggle && costBreakdown) {
    breakdownToggle.addEventListener('click', () => {
      const open = breakdownToggle.getAttribute('aria-expanded') !== 'true';
      breakdownToggle.setAttribute('aria-expanded', String(open));
      breakdownToggle.textContent = open ? 'Hide breakdown' : 'Cost breakdown';
      costBreakdown.hidden = !open;
    });
  }

  if (viewPackagesBtn) {
    viewPackagesBtn.addEventListener('click', () => {
      setPackagesOpen(!planner.packagesOpen, !planner.packagesOpen);
    });
  }

  if (closePackagesBtn) {
    closePackagesBtn.addEventListener('click', () => {
      setPackagesOpen(false, false);
      if (viewPackagesBtn) viewPackagesBtn.focus();
    });
  }

  pkgFilterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.pkgFilter;
      if (!filter || filter === planner.packageFilter) return;
      planner.packageFilter = filter;
      const plan = getPlan();
      if (!plan.empty) renderMatchedPackages(plan);
    });
  });

  if (matchedPackagesGrid) {
    matchedPackagesGrid.addEventListener('click', (event) => {
      const addBtn = event.target.closest('[data-pkg-add]');
      if (addBtn) {
        addToBasket(addBtn.dataset.pkgAdd, addBtn);
        return;
      }
      const quoteBtn = event.target.closest('[data-pkg-quote]');
      if (quoteBtn) {
        const chosen = currentMatchedPackages.find((p) => p.id === quoteBtn.dataset.pkgQuote);
        if (chosen) openQuote('package', chosen);
      }
    });
  }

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
    if (!btn) return;
    if (!addOriginals.has(btn)) addOriginals.set(btn, btn.innerHTML);
    window.clearTimeout(addTimers.get(btn));
    btn.classList.add('is-added');
    btn.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg> Added';
    addTimers.set(btn, window.setTimeout(() => {
      btn.classList.remove('is-added');
      btn.innerHTML = addOriginals.get(btn);
    }, 1500));
  }

  function addToBasket(id, triggerBtn) {
    const product = PRODUCTS[id];
    if (!product) return;
    basket.set(id, (basket.get(id) || 0) + 1);
    renderBasket();
    flashAdded(triggerBtn || $('[data-add="' + id + '"]'));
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

    if (context.chosenPackage && context.plan) {
      const pkg = context.chosenPackage.quoteData;
      const plan = context.plan;
      quotePreview.append(previewBlock(
        pkg.label,
        pkg.title,
        pkg.specsLine + '\n' +
          'Runs: ' + formatItemList(plan.items) + ' \u00B7 ' + plan.energy.toFixed(1) + ' kWh/day (' + plan.backup.short + ')',
        'Estimate: ' + pkg.priceLine,
        true
      ));
    } else if (context.plan) {
      const plan = context.plan;
      quotePreview.append(previewBlock(
        'Solar plan',
        plan.name,
        plan.inverter + ' kVA inverter \u00B7 ' + formatBattery(plan.battery) + ' kWh battery \u00B7 ' + plan.panels.toFixed(1) + ' kWp (' + plan.panelCount + ' \u00D7 550W panels)\n' +
          'Runs: ' + formatItemList(plan.items) + ' \u00B7 ' + plan.energy.toFixed(1) + ' kWh/day (' + plan.backup.short + ')',
        'Estimate: ' + priceText(plan.low, plan.high) + ' installed',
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

    if (context.chosenPackage && context.plan) {
      const pkg = context.chosenPackage.quoteData;
      const plan = context.plan;
      lines.push(
        'SELECTED PACKAGE',
        'Package: ' + pkg.title,
        'Specs: ' + pkg.specsLine,
        'What must stay on: ' + formatItemList(plan.items),
        'Load & backup: ' + plan.energy.toFixed(1) + ' kWh/day (' + formatWatts(plan.peakWatts) + ' peak, ' + plan.backup.short + ')',
        'Website estimate: ' + pkg.priceLine,
        ''
      );
    } else if (context.plan) {
      const plan = context.plan;
      lines.push(
        'SOLAR PLAN',
        'Plan: ' + plan.name,
        'What must stay on: ' + formatItemList(plan.items),
        'Load & backup: ' + plan.energy.toFixed(1) + ' kWh/day (' + formatWatts(plan.peakWatts) + ' peak, ' + plan.backup.short + ')',
        'Recommended system: ' + plan.inverter + ' kVA inverter \u00B7 ' + formatBattery(plan.battery) + ' kWh battery \u00B7 ' + plan.panels.toFixed(1) + ' kWp (' + plan.panelCount + ' \u00D7 550W panels)',
        'Website estimate: ' + priceText(plan.low, plan.high) + ' installed (staged start from ' + formatCompactNaira(plan.pricing.stagedLow) + ')',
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

  function openQuote(source, chosenPackage) {
    if (!quoteDialog) return;
    setMenu(false);
    hideToast();

    const plan = getPlan();
    const summary = basketSummary();
    quoteContext = { plan: null, chosenPackage: null, basket: null };

    if (source === 'basket') {
      quoteContext.basket = summary;
    } else if (source === 'package' && chosenPackage) {
      quoteContext.plan = plan.empty ? null : plan;
      quoteContext.chosenPackage = chosenPackage;
      if (summary) quoteContext.basket = summary;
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
