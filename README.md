# ACY Mechanical — Website

Marketing website for **ACY Mechanical, LLC**, a family-owned commercial heating,
air conditioning, and plumbing contractor in Winona, Mississippi (since 1973).

## Pages

- `index.html` — Home
- `about.html` — About / company history
- `services.html` — Services (HVAC, Plumbing, Mechanical)
- `jobs.html` — Careers & open positions
- `contact.html` — Contact form + live location map

## Stack

Static HTML/CSS/JS — no build step. Each page is self-contained (inline CSS/JS,
images embedded as base64). Shared styles live in `styles.css` and shared
behaviors in `site.js`. The contact page embeds a live Google Map of the
business location (204 Industrial Park Rd, Winona, MS 38967) with a directions link.

## Run locally

```bash
python3 -m http.server 8123 --bind 127.0.0.1
# open http://127.0.0.1:8123/
```

## Business details

- **Address:** 204 Industrial Park Rd, Winona, MS 38967 (PO Box 724)
- **Phone:** (662) 283-4324
- **Hours:** Mon–Thu 7:30am–5:00pm · Fri 7:30am–12:00pm
