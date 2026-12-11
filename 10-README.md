# Atlas Solar

Concept project: fictional solar installer for businesses, built for a portfolio.

Live: https://ahmedberrechach1-max.github.io/atlas-solar/

- Static landing page (HTML, CSS, JavaScript). No build step, served from the repository root.
- Savings estimator, count-up stats, FAQ, quote form.
- The quote form posts to FormSubmit (https://formsubmit.co), which forwards each request to
  ahmed.berrechach1@gmail.com. No backend, no API key. The first submission triggers a one-time
  activation e-mail to that address.

## Before publishing

1. Change the FormSubmit address in `script.js` (`FORM_ENDPOINT`) to the client's own e-mail.
2. Replace the illustrative figures (120+ sites, 18 MWc, 30 %, 25 years) with the client's real ones.

The company and its figures are fictional.
