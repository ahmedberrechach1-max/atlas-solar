(() => {
  'use strict';

  // Rough assumptions for the estimator (illustrative only)
  const SAVING_RATE = 0.3;        // share of the bill saved on average
  const COST_PER_MAD_YEAR = 4.2;  // installation cost as a multiple of yearly savings (about 4.2 years payback)

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const nf = new Intl.NumberFormat('fr-FR');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- savings estimator ---------- */
  const bill = $('#bill');
  function estimate() {
    const monthly = Number(bill.value);
    const yearly = Math.round((monthly * 12 * SAVING_RATE) / 1000) * 1000;
    const low = Math.round(yearly * 0.85 / 1000) * 1000;
    const high = Math.round(yearly * 1.15 / 1000) * 1000;
    const years = (COST_PER_MAD_YEAR).toFixed(1).replace('.', ',');
    $('#bill-out').textContent = `${nf.format(monthly)} MAD`;
    $('#save').textContent = `${nf.format(low)} à ${nf.format(high)} MAD`;
    $('#payback').textContent = `Amortissement estimé : environ ${years} ans.`;
  }
  bill.addEventListener('input', estimate);
  estimate();

  /* ---------- count-up, once, when the stats come into view ---------- */
  const stats = $$('[data-count]');
  function countUp(el) {
    const end = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = end + suffix; return; }
    const dur = 1100;
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { countUp(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.6 });
    stats.forEach((el) => io.observe(el));
  }

})();
