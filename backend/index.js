const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const OPENF1_BASE_URL = 'https://api.openf1.org/v1';

// ─── In-Memory Cache ────────────────────────────────────────────────────────
const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function getCached(key) {
    const entry = cache.get(key);
    if (entry && Date.now() - entry.timestamp < CACHE_TTL) return entry.data;
    return null;
}

function setCached(key, data) {
    cache.set(key, { data, timestamp: Date.now() });
}

async function fetchOpenF1(endpoint, params = {}) {
    const cacheKey = `${endpoint}_${JSON.stringify(params)}`;
    const cached = getCached(cacheKey);
    if (cached) return cached;

    const response = await axios.get(`${OPENF1_BASE_URL}/${endpoint}`, {
        params,
        timeout: 10000,
    });
    setCached(cacheKey, response.data);
    return response.data;
}

// ─── Telemetry Simulation ────────────────────────────────────────────────────
// Realistic circuit profile: [distance_m, speed_kmh, throttle_pct, brake_pct, gear]
const CIRCUIT_PROFILE = [
    [0,    120, 100,  0, 4],
    [200,  220, 100,  0, 6],
    [500,  290, 100,  0, 8],
    [900,  325, 100,  0, 8],
    // Turn 1 heavy braking
    [1000, 325,  60,  0, 8],
    [1060, 240,   0, 95, 6],
    [1110,  95,   0,100, 3],
    [1160, 105,  80,  0, 3],
    [1250, 145, 100,  0, 5],
    // Turn 2
    [1400, 220,  70, 20, 6],
    [1460, 160,  10, 75, 5],
    [1510, 135,  85,  0, 4],
    [1600, 195, 100,  0, 6],
    // Medium-speed complex
    [1800, 250, 100,  0, 7],
    [1900, 210,  40, 45, 6],
    [1950, 175,  95,  0, 5],
    [2050, 220, 100,  0, 6],
    // DRS straight
    [2200, 270, 100,  0, 7],
    [2500, 305, 100,  0, 8],
    [2800, 330, 100,  0, 8],
    [3100, 335, 100,  0, 8],
    // Chicane
    [3200, 335,  45,  0, 8],
    [3250, 210,   0,100, 5],
    [3300,  85,  65,  0, 3],
    [3350,  70,   0, 80, 2],
    [3400,  90, 100,  0, 3],
    [3450, 130, 100,  0, 4],
    // Hairpin
    [3600, 200, 100,  0, 6],
    [3650, 200,  20, 70, 6],
    [3700,  80,   0,100, 2],
    [3750,  70, 100,  0, 2],
    [3820, 130, 100,  0, 4],
    // Back sector
    [4000, 210, 100,  0, 6],
    [4100, 175,  30, 60, 5],
    [4150, 145,  90,  0, 4],
    [4250, 195, 100,  0, 6],
    [4400, 240, 100,  0, 7],
    // Final complex
    [4500, 240,  55, 35, 7],
    [4560, 170,   0, 90, 5],
    [4610, 130,  80,  0, 4],
    [4680, 115,   0, 70, 3],
    [4720,  95, 100,  0, 3],
    [4800, 155, 100,  0, 5],
    // Final straight
    [5000, 230, 100,  0, 6],
    [5200, 280, 100,  0, 7],
    [5500, 315, 100,  0, 8],
    [5750, 320, 100,  0, 8],
    [5800, 320, 100,  0, 8],
];

function lerp(a, b, t) {
    return a + (b - a) * t;
}

function generateSimulatedTelemetry(driverNum) {
    const seed = (parseInt(driverNum) || 1) % 20;
    const speedBias = (seed - 10) * 1.5;   // ±15 km/h variance on straights
    const startDate = new Date('2024-03-02T14:00:00.000Z');
    let timeMs = 0;
    const result = [];

    for (let i = 0; i < CIRCUIT_PROFILE.length - 1; i++) {
        const [d1, s1, t1, b1, g1] = CIRCUIT_PROFILE[i];
        const [d2, s2, t2, b2, g2] = CIRCUIT_PROFILE[i + 1];
        const segLen = d2 - d1;
        const numPts = Math.max(2, Math.floor(segLen / 20));

        for (let j = 0; j < numPts; j++) {
            const t   = j / numPts;
            const baseSpeed    = lerp(s1, s2, t);
            const baseThrottle = lerp(t1, t2, t);
            const baseBrake    = lerp(b1, b2, t);
            const baseGear     = lerp(g1, g2, t);

            const onStraight = baseThrottle > 60 && baseBrake < 20;
            const speed    = Math.min(340, Math.max(40, baseSpeed + (onStraight ? speedBias : 0)));
            const throttle = Math.min(100, Math.max(0, Math.round(baseThrottle)));
            const brake    = Math.min(100, Math.max(0, Math.round(baseBrake)));
            const gear     = Math.min(8,   Math.max(1, Math.round(baseGear)));
            const rpm      = Math.round(5500 + (speed / 340) * 9500);
            const dist     = Math.round(d1 + segLen * t);

            const speedMs  = Math.max(8, speed) / 3.6;
            const segPitch = segLen / numPts;
            timeMs += (segPitch / speedMs) * 1000;

            result.push({
                date:     new Date(startDate.getTime() + timeMs).toISOString(),
                speed,
                throttle,
                brake:    brake > 8 ? brake : 0,
                n_gear:   gear,
                rpm,
                distance: dist,
            });
        }
    }
    return result;
}

// ─── Routes ──────────────────────────────────────────────────────────────────
app.get('/api/telemetry/simulated', (req, res) => {
    const { driver_number = 1 } = req.query;
    res.json(generateSimulatedTelemetry(driver_number));
});

// Generic OpenF1 proxy with caching + rate-limit handling
app.get('/api/:endpoint', async (req, res) => {
    try {
        const data = await fetchOpenF1(req.params.endpoint, req.query);
        res.json(data);
    } catch (error) {
        const status = error.response?.status || 500;
        if (status === 429) {
            return res.status(429).json({ error: 'Rate limited by OpenF1. Retry in 60 s.', retryAfter: 60 });
        }
        console.error(`[${req.params.endpoint}]`, error.message);
        res.status(status).json({ error: error.message });
    }
});

app.listen(PORT, () => console.log(`F1 Analysis API running on port ${PORT}`));
