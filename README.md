<div align="center">

# Taurgo AI Assist

### AI-Powered RICS Property Condition Report Generator

[![Built with](https://img.shields.io/badge/Built%20with-React%2018-61dafb?logo=react&logoColor=white)](https://react.dev)
[![AI](https://img.shields.io/badge/AI-Gemini%202.5%20Flash-4285f4?logo=google&logoColor=white)](https://ai.google.dev)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Status](https://img.shields.io/badge/Status-Active-brightgreen)]()

<br/>

**Upload property images. Get instant RICS-aligned defect assessments.**
**Per-image reports, combined analysis, and professional PDF export — all in your browser.**

<br/>

</div>

---

## Overview

Taurgo AI Assist analyses property photographs using Google Gemini AI and generates structured defect reports aligned with the **RICS Home Survey Standard**. It supports multi-image upload, automatic HEIC conversion, per-image severity grading, combined property scoring, and one-click PDF export — all running client-side with zero backend.

---

## Key Features

| | Feature | Description |
|---|---|---|
| 🖼️ | **Multi-Image Upload** | Drag-and-drop or browse — upload multiple property photos at once |
| 📱 | **HEIC Auto-Conversion** | iPhone HEIC photos are automatically detected and converted to JPEG |
| 🔍 | **AI Defect Analysis** | Each image gets a structured report: defect category, severity, observation, cause, and action |
| 📊 | **Combined Report** | When 2+ images are analysed, a combined property assessment with overall score is generated |
| 🎯 | **RICS Severity Grading** | Three-tier system — Score 1 (Monitor), Score 2 (Repair Needed), Score 3 (Urgent/Dangerous) |
| 📄 | **PDF Export** | Professional vector PDF reports generated with jsPDF — crisp text, embedded images, clean layout |
| 🎮 | **Demo Mode** | Test the full UI with mock data — no API key required |
| 🌙 | **Modern Dark UI** | Glassmorphism design with smooth animations and responsive layout |

---

## Quick Start

### Option 1: Open Directly (No Build)

```bash
# Clone the repo
git clone https://github.com/SooryaS2/taurgo-ai-assist.git
cd taurgo-ai-assist

# Serve locally (needed for module scripts)
python3 -m http.server 8765
# Then open http://localhost:8765/index.html
```

> **Tip:** Toggle **Demo Mode** (bottom-right) to preview the full UI without an API key.

### Option 2: Vite Dev Server

```bash
npm install
cp .env.example .env   # Add your Gemini API key
npm run dev
```

---

## API Key Setup

You need a **Google Gemini API key** to use live analysis.

1. Get a free key at [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)

2. **For standalone `index.html`** — open the file and replace the placeholder near the top:

   ```js
   const GEMINI_API_KEY = "YOUR_GEMINI_API_KEY_HERE";
   ```

3. **For Vite build** — copy `.env.example` to `.env`:

   ```
   VITE_GEMINI_API_KEY=your_key_here
   ```

> **Security:** Never commit real API keys. The `.gitignore` already excludes `.env` files.

---

## Project Structure

```
taurgo-ai-assist/
├── index.html            # Standalone self-contained app (open in browser)
├── vite-index.html       # Vite entry point HTML
├── .env.example          # Environment variable template
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.jsx          # React entry point (Vite)
    ├── App.jsx           # Main component (Vite)
    └── index.css         # Global styles
```

---

## How It Works

```
┌──────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  Upload       │────▶│  Gemini 2.5      │────▶│  Structured     │
│  Property     │     │  Flash API       │     │  JSON Report    │
│  Images       │     │  (per image)     │     │  per image      │
└──────────────┘     └──────────────────┘     └────────┬────────┘
                                                        │
                                                        ▼
┌──────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  PDF Export   │◀────│  Combined        │◀────│  Aggregate      │
│  (jsPDF)      │     │  Assessment      │     │  Findings       │
└──────────────┘     └──────────────────┘     └─────────────────┘
```

1. **Upload** — Images are read as base64. HEIC files are auto-detected via magic bytes and converted to JPEG using `heic2any`.
2. **Analyse** — Each image is sent to Gemini with an RICS-aligned prompt. Response is parsed as structured JSON.
3. **Combine** — If 2+ images succeed, all findings are sent back to Gemini for a combined property score and executive summary.
4. **Export** — The PDF is built with direct jsPDF vector drawing — no html2canvas. Produces sharp, selectable text.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18 (CDN UMD) + Babel Standalone |
| **Styling** | Tailwind CSS (CDN) + custom glassmorphism CSS |
| **AI Model** | Google Gemini 2.5 Flash |
| **Image Conversion** | heic2any v0.0.4 |
| **PDF Generation** | jsPDF 2.5.2 (direct vector drawing) |
| **Build Tool** | Vite (optional — app works standalone) |

---

## Demo Mode

Toggle the **DEMO MODE** switch in the bottom-right corner to:

- Skip all API calls
- Show a realistic loading animation
- Display mock results with sample defect data
- Test PDF generation without uploading real images

---

## License

MIT — see [LICENSE](LICENSE) for details.

---

<div align="center">

**Built by [SooryaS2](https://github.com/SooryaS2)**

</div>
