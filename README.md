# Stanley Cup Predictor

AI-powered NHL playoff prediction app using advanced hockey analytics. Built with Python (FastAPI) + Next.js (web) + Expo (mobile).

---

## What It Does

- **Full bracket predictions** — simulates all 4 playoff rounds using a statistical model
- **Toggleable metrics** — turn on/off Corsi, PDO, PP%, goalie quality, etc. and watch predictions shift in real time
- **Historical champion benchmarks** — 45+ years of Cup winner data baked into every comparison
- **Player decline modeling** — skaters peak at 27, goalies at 29; projected points adjust accordingly
- **Click-through series analysis** — each matchup shows win probability, predicted length, and top deciding factors

---

## Architecture

```
stanley-cup-predictor/
├── backend/          ← Python + FastAPI (NHL API, predictions)
├── web/              ← Next.js 14 (browser)
└── mobile/           ← Expo (iOS + Android)
```

---

## Quick Start

### 1. Backend (Python — works immediately)

```bash
cd backend
./start.sh
```

This creates a virtualenv, installs deps, and starts the API at **http://localhost:8000**.  
Interactive docs: http://localhost:8000/docs

### 2. Web (requires Node.js)

Install Node.js from https://nodejs.org (LTS version)

```bash
cd web
npm install
npm run dev
```

Open **http://localhost:3000**

### 3. Mobile (requires Node.js + Expo CLI)

```bash
npm install -g expo-cli
cd mobile
npm install
npx expo start
```

Scan the QR code with the **Expo Go** app on your phone.  
For physical device, update `API_BASE` in `mobile/lib/api.ts` to your machine's local IP (e.g. `http://192.168.1.X:8000`).

---

## Key Prediction Metrics

| Metric | Why It Matters |
|--------|----------------|
| **Save % (SV%)** | #1 predictor — elite goaltending wins playoff series |
| **Goal differential** | Winning teams score and limit efficiently |
| **Penalty Kill %** | Playoffs are lower-scoring; PKs are decisive |
| **Power Play %** | One PP goal can flip a series |
| **Corsi For %** | Shot share = sustained pressure = more chances |
| **PDO** | Unsustainable PDO (>102) signals regression coming |
| **Age / decline curve** | Skater peak: 27 · Goalie peak: 29 |

---

## Changing the Model

All prediction logic is in `backend/app/predictor.py`. Metric weights are fully configurable via the UI — POST a custom `MetricWeights` object to `/bracket/predict`.

---

## Data Source

Live data via the **free public NHL Stats API** (`api-web.nhle.com` + `api.nhle.com/stats/rest`). No API key required.
