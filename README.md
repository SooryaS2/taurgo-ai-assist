# Taurgo AI Assist

**RICS-aligned Property Condition Report Generator — powered by Gemini 1.5 Flash**

---

## Quick Start (No Build Required)

**Just open `index.html` directly in any modern browser.** No install, no build step — fully self-contained.

> The API key is already embedded. Enable **Demo Mode** (bottom-right toggle) to test the full UI flow without a network call.

---

## Vite + React Project Setup

For a full local dev environment with hot-reload:

### 1. Rename entry HTML

```bash
cp vite-index.html index_vite.html
# Vite expects index.html in root — rename vite-index.html → index.html if you prefer the Vite setup
```

Or simply run with the existing `vite-index.html`:

```bash
# update vite.config.js to point to vite-index.html
```

### 2. Install dependencies

```bash
npm install
# or
pnpm install
```

### 3. Run dev server

```bash
npm run dev
```

### 4. Build for production

```bash
npm run build
```

---

## Project Structure

```
Taurgo_AI_Assist/
├── index.html          ← Standalone self-contained app (open directly in browser)
├── vite-index.html     ← Vite entry point HTML
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.jsx        ← React entry point
    ├── App.jsx         ← Main component (all logic + UI)
    └── index.css       ← Global styles + keyframe animations
```

---

## Features

| Feature | Detail |
|---|---|
| **AI Engine** | Google Gemini 1.5 Flash |
| **Upload** | Drag-and-drop or click-to-browse image upload |
| **Analysis** | RICS-compliant structured JSON output |
| **Severity Badges** | Color-coded: Monitor / Repair Needed / Urgent |
| **Scanning Animation** | Futuristic scan-line overlay during processing |
| **Demo Mode** | Bypasses API — instant hardcoded mock results |
| **Design** | Glassmorphism, dark theme, Apple-inspired UI |

---

## API Configuration

**Standalone `index.html`** — replace `YOUR_GEMINI_API_KEY_HERE` near the top of the `<script>` block:

```js
const GEMINI_API_KEY = "YOUR_GEMINI_API_KEY_HERE";
```

**Vite build (`src/`)** — copy `.env.example` to `.env` and add your key:

```
VITE_GEMINI_API_KEY=your_key_here
```

Get a free key at [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey). **Never commit a real key to a public repository.**

---

## Demo Mode

Toggle the **DEMO MODE** switch (bottom-right corner) to:
- Bypass all API calls
- Show a 2.5-second loading animation
- Transition to a results dashboard using built-in mock data

This is ideal for presentations or when CORS restrictions block the live API.
