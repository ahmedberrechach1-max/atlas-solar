(() => {
  'use strict';

  // FormSubmit forwards the request to the address below (the same service the portfolio uses).
  // First submission sends an activation e-mail to that address; after that every request is delivered.
  const FORM_ENDPOINT = 'https://formsubmit.co/ajax/ahmed.berrechach1@gmail.com';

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

  // carry the estimator value into the quote form
  $('#to-quote').addEventListener('click', () => {
    const field = $('#quote-form').elements.bill;
    if (!field.value) field.value = bill.value;
  });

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

  /* ---------- quote form ---------- */
  const form = $('#quote-form');
  const err = $('#q-error');
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  function fail(msg, field) {
    err.textContent = msg;
    err.hidden = false;
    if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    $$('[aria-invalid]', form).forEach((el) => el.removeAttribute('aria-invalid'));
    err.hidden = true;

    const f = form.elements;
    const v = (n) => f[n].value.trim();

    if (v('company').length < 2) return fail('Indiquez le nom de votre société.', f.company);
    if (!v('sector')) return fail('Choisissez le secteur de votre activité.', f.sector);
    if (v('contact').length < 2) return fail('Indiquez le nom de la personne à rappeler.', f.contact);
    if (v('phone').replace(/\D/g, '').length < 9) return fail('Indiquez un numéro de téléphone valide, au moins 9 chiffres.', f.phone);
    if (!emailOk(v('email'))) return fail('Indiquez une adresse e-mail valide, par exemple nom@societe.ma.', f.email);
    if (!v('bill') || Number(v('bill')) <= 0) return fail('Indiquez le montant moyen de votre facture mensuelle, en dirhams.', f.bill);

    const payload = Object.fromEntries(new FormData(form));
    payload._subject = 'Nouvelle demande de devis - Atlas Solar (concept)';
    payload._template = 'table';
    payload._captcha = 'false';
    const btn = $('#q-submit');
    btn.disabled = true;
    btn.textContent = 'Envoi en cours';

    try {
      if (FORM_ENDPOINT) {
        const res = await fetch(FORM_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload)
        });
        const out = await res.json().catch(() => ({}));
        if (!res.ok || String(out.success) === 'false') throw new Error('bad status');
      } else {
        await new Promise((r) => setTimeout(r, 500)); // demo mode
      }
    } catch (x) {
      btn.disabled = false;
      btn.textContent = 'Envoyer ma demande';
      return fail('L\'envoi a échoué. Vérifiez votre connexion et réessayez.');
    }

    $('#done-text').textContent = `Merci ${payload.contact.split(' ')[0]}. Un ingénieur d'Atlas Solar appellera ${payload.company} au ${payload.phone} sous 48 heures ouvrées pour planifier l'étude de toiture.`;
    form.hidden = true;
    const done = $('#done');
    done.hidden = false;
    done.focus();
    btn.disabled = false;
    btn.textContent = 'Envoyer ma demande';
  });

  $('#new-request').addEventListener('click', () => {
    form.reset();
    $('#done').hidden = true;
    form.hidden = false;
    form.elements.company.focus();
  });
})();

