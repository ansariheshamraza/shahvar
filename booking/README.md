# SHAHVAR `/booking/` Page Integration Guide

This folder is integrated directly inside your existing `shahvar-main/` repository so it publishes cleanly at `https://shahvar.vercel.app/booking/` without modifying your homepage theme.

## What Is Wired In
- **Analytics & Search Console:** `GTM-W3CBQQT5`, `G-67WXB40Y27` (plus custom `booking_submitted`, `whatsapp_click`, and `instagram_click` events), Search Console verification meta tag, canonical URL, Open Graph tags, JSON-LD `ClothingStore` + `BreadcrumbList` schema, and an updated root `sitemap.xml`.
- **Absolute Base URLs:** All stylesheet, script, logo, store photo, and gallery paths use `https://shahvar.vercel.app/...`.
- **Zero Front-Page Changes:** Your existing `index.html`, `css/style.css`, and subpages remain untouched.

## Connect Google Sheets (Free)
1. Open your Google Sheet -> **Extensions -> Apps Script**.
2. Paste `booking/google-apps-script/Code.gs`, click **Save**, then **Deploy -> New deployment -> Web app** (`Execute as: Me`, `Who has access: Anyone`).
3. Paste the Web App URL into `CONFIG.GOOGLE_SCRIPT_URL` in `booking/js/app.js`.
4. Push/upload `shahvar-main/` to Vercel, then submit `https://shahvar.vercel.app/booking/` in Google Search Console.
