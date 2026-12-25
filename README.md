# P. Jogendra — Landing Pages &amp; Data Science

This is a static Vite portfolio. The active sources are `index.html`, `style.css`, `main.js`, and `data.js`; `effects/` contains the existing motion effects. Build with `pnpm build` and deploy the generated `dist/` directory to a static host.

The current Make site settings disable search indexing. If you want prospective clients to find the published site through search, review those settings and enable indexing before publishing.

## Update contact details and work

- In `data.js`, set `person.whatsapp` to the international number including its country code. Until then, the hero’s WhatsApp button points to the contact section and explains the fallback.
- In the same file, set `person.linkedin`, `person.github`, and `person.resume` to public URLs. Unconfirmed links are shown as “Not provided.”
- Update `demoLibrary` to add or edit live demos. Desktop and mobile screenshots are stored in `assets/library/`.

## Receive inquiries without requiring a mail app

The current form opens a prefilled email draft; the site does not send or store the inquiry. To switch to a hosted form service such as [Formspree](https://formspree.io/):

1. Create a form in your Formspree account and verify the recipient address. Copy the public endpoint (`https://formspree.io/f/YOUR_FORM_ID`).
2. In `index.html`, add the endpoint as the `action` on `#contact-form`, keep `method="post"`, and remove `disabled` from its submit button. Change the button text to “Send inquiry” and update `#contact-form-note` to reflect that it now sends the inquiry. Keep the existing input `name` attributes.
3. In `main.js`, remove the `contactForm` submit-handler block and its final line that enables the submit button. With no handler intercepting it, the browser posts the form directly to Formspree. Keep the separate package preselection code.
4. Deploy and send a test inquiry. Confirm the provider’s response and that the message reaches your inbox.

The Godger Rounded Disco Demo headline font is enabled in development preview only; the production build uses Instrument Serif.
