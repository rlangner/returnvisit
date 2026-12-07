# Return Visit

An offline-ready Progressive Web App (PWA) for iPhone and Android for keeping track of door-to-door return visits, visit timestamps, notes, proximity maps, heatmaps, and portable JSON sharing over AirDrop, Quick Share, or Messages.

## Features

- **Fast Doorstep Capture (`+ Add`):** Automatically reads your current GPS and reverse-geocodes the street address via OpenStreetMap Nominatim, with full support for editing the address/unit, looking up a typed address, dragging a pin on a mini-map, or typing raw `lat, lng` coordinates. Automatically logs Visit #1.
- **Visit History & 1-Tap Not Home:** Chronological visit timeline per person with editable dates/times, discussion notes, next topics, and a 1-tap **Not Home** button (with Undo).
- **Proximity Map & Heatmap:** Interactive OpenStreetMap view with **Pins / Heatmap / Both** layers, live GPS indicator, highlighted **top-3 closest pins**, status filters, and a swipe-up **Nearby** drawer with 1-tap Apple Maps directions.
- **On-Device JSON & AirDrop / Messages Sharing:** All records live locally in IndexedDB. Share a single person, a selected batch, or a full backup as a `.json` file via the iOS Share Sheet (AirDrop, Messages, Files), or copy/paste JSON.
- **Smart Import Preview:** Preview new vs. matching records and **Smart Merge** visit histories chronologically without losing existing data, or **Replace All** when restoring a full backup.
- **English & Spanish UI:** Switch the entire interface between English and Español in **Data & Settings**.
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

## Installing on Android

### Chrome (Recommended)
1. Open your GitHub Pages URL in **Chrome** on your Android phone.
2. Tap the **three-dot menu (`⋮`)** in the top-right corner.
3. Tap **Add to Home screen** (or **Install app**).
4. Tap **Install** in the prompt to add **Return Visit** to your Home screen and app drawer as a standalone app.

### Samsung Internet / Firefox
- **Samsung Internet:** Tap the install/download icon in the address bar (or **Menu (`≡`) → Add page to → Home screen**).
- **Firefox:** Tap the **three-dot menu (`⋮`) → Install** (or **Add to Home screen**).

### Android Tips
- Allow **Location** permission when prompted so GPS auto-fill, distance sorting, and the proximity map work.
- Tapping **Share JSON** opens Android's Share Sheet (**Quick Share / Nearby Share**, Messages, WhatsApp, Google Drive, etc.). To import a received `.json` file, save it to **Downloads / Files**, then open **Data → Import JSON → Choose .json File**.
