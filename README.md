# Return Visit

An offline-ready iPhone Progressive Web App (PWA) for keeping track of door-to-door return visits, visit timestamps, notes, proximity maps, heatmaps, and portable JSON sharing over AirDrop or Messages.

## Features

- **Fast Doorstep Capture (`+ Add`):** Automatically reads your current GPS and reverse-geocodes the street address via OpenStreetMap Nominatim, with full support for editing the address/unit, looking up a typed address, dragging a pin on a mini-map, or typing raw `lat, lng` coordinates. Automatically logs Visit #1.
- **Visit History & 1-Tap Not Home:** Chronological visit timeline per person with editable dates/times, discussion notes, next topics, and a 1-tap **Not Home** button (with Undo).
- **Proximity Map & Heatmap:** Interactive OpenStreetMap view with **Pins / Heatmap / Both** layers, live GPS indicator, highlighted **top-3 closest pins**, status filters, and a swipe-up **Nearby** drawer with 1-tap Apple Maps directions.
- **On-Device JSON & AirDrop / Messages Sharing:** All records live locally in IndexedDB. Share a single person, a selected batch, or a full backup as a `.json` file via the iOS Share Sheet (AirDrop, Messages, Files), or copy/paste JSON.
- **Smart Import Preview:** Preview new vs. matching records and **Smart Merge** visit histories chronologically without losing existing data, or **Replace All** when restoring a full backup.
- **Zero-Setup Hosting:** No backend server and no paid map API keys required.

## Local Development

```bash
npm install
npm run dev
```

Run tests and production build:

```bash
npm test
npm run build
```

## Deploying to GitHub Pages

1. Push this repository to GitHub (default branch `main`).
2. In your GitHub repo settings, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Every push to `main` automatically runs tests, builds the PWA, and publishes to `https://<your-username>.github.io/<repo-name>/`.

## Installing on iPhone

1. Open your GitHub Pages URL in **Safari** on your iPhone.
2. Tap the **Share** button → **Add to Home Screen**.
3. Launch **Return Visit** from your Home Screen for full-screen, offline-capable use.
