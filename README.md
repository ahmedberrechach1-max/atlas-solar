# Atlas Solar

Concept project: fictional solar panel company for business clients, built for a portfolio. All figures are illustrative.

- Pure HTML, CSS and JavaScript. No server needed.
- Conversion-focused landing page: clear offer, 4-step method, key numbers, savings estimator, FAQ, quote request form.
- The estimator value is carried into the quote form.
- Form validation with specific error messages and a confirmation screen.

## The form in demo mode

Static hosting cannot receive form data. As delivered, the form validates and shows the confirmation screen, but sends nothing.

To receive real requests for free, create a form on Formspree (or Netlify Forms, Getform) and paste its URL in `script.js`:

```js
const FORM_ENDPOINT = 'https://formspree.io/f/your-id';
```

Free hosting: drag this folder to Netlify Drop, or push it to GitHub Pages.
