# Friendship-App

Marketing landing page prototype for Friendship App.

## Run locally

Because this is a static web page, you can open `index.html` directly in a browser,
or run a small static file server:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Localization-ready content

All visible landing-page copy is keyed through `data-i18n` attributes and a dictionary
in `script.js`, making it straightforward to add future locales.
