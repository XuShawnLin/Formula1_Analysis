# Formula 1 Analysis Hub

A professional-grade Formula 1 analytics platform — compare drivers, analyze telemetry, track race strategy, and explore championship data. Powered by the [OpenF1 API](https://openf1.org/) with intelligent mock-data fallbacks.

## Features

| Page | What you get |
|---|---|
| **Dashboard** | Championship standings, constructor standings, points progression chart, recent race results |
| **Driver Comparison** | Head-to-head stats table, normalized radar chart, career bar chart, per-driver highlight cards |
| **Telemetry Viewer** | Speed / Throttle / Brake / Gear traces with synchronized zoom (Brush), sector highlighting (S1/S2/S3) |
| **Race Analysis** | Lap time comparison, position tracker, tire strategy Gantt timeline, pit stop events |

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 19, Vite 8, MUI v7, Recharts, MUI X Data Grid |
| Backend | Node.js, Express, Axios |
| Data | OpenF1 REST API (live) + rich mock data fallbacks |

## Getting Started

### Prerequisites

- Node.js ≥ 18
- npm

### Installation & Running

```bash
# 1. Backend
cd backend
npm install
npm start          # starts on http://localhost:5000

# 2. Frontend (separate terminal)
cd frontend
npm install
npm run dev        # starts on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

> The app works even if the backend is offline — it falls back to realistic simulated telemetry and mock data for all views.

## Usage

1. **Select a year / Grand Prix / Session** from the top bar.
2. **Select drivers** by checking them in the sidebar — selected drivers are shared across all pages.
3. Navigate with the left sidebar:
   - **Dashboard** — season overview (no driver selection needed)
   - **Driver Comparison** — select 2+ drivers, then use the Autocomplete in the page to refine
   - **Telemetry Viewer** — select 1–2 drivers; toggle Speed / Throttle / Brake / Gear layers; drag the Brush handle on the Speed chart to zoom
   - **Race Analysis** — select 1+ drivers; tire strategy and position data load automatically

## Project Structure

```
Formula1_Analysis/
├── backend/
│   └── index.js              # Express proxy, in-memory cache, telemetry simulator
└── frontend/src/
    ├── App.jsx                # Layout, routing, global state
    ├── theme.js               # F1 dark theme (MUI)
    ├── index.css              # Global styles, scrollbars, recharts overrides
    ├── pages/
    │   ├── Dashboard.jsx
    │   ├── DriverComparison.jsx
    │   ├── TelemetryViewer.jsx
    │   └── RaceAnalysis.jsx
    ├── services/
    │   ├── apiService.js      # API calls with caching + mock fallbacks
    │   └── mockData.js        # 2024 season data, standings, lap generators
    └── utils/
        └── telemetryUtils.js  # Distance calc, interpolation, radar normalization
```

## Data Sources

- **Live data**: [OpenF1 API](https://openf1.org/) — meetings, sessions, drivers, laps, car telemetry, pit stops
- **Historical stats**: Curated mock data (career wins, poles, podiums, 2024 points)
- **Simulated telemetry**: Server-generated realistic circuit profile when live data is unavailable

## License

MIT — data provided by [OpenF1](https://openf1.org/).
