import axios from 'axios';
import { mockDriverStats, generateMockLapTimes, generateMockPositions } from './mockData';
import { calculateDistance } from '../utils/telemetryUtils';

const API_BASE_URL = 'http://localhost:5000/api';

// ─── Request-level cache to avoid duplicate calls ───────────────────────────
const responseCache = new Map();
const CACHE_TTL     = 3 * 60 * 1000; // 3 min

async function cachedGet(url, params = {}) {
    const key = `${url}?${new URLSearchParams(params).toString()}`;
    const hit = responseCache.get(key);
    if (hit && Date.now() - hit.ts < CACHE_TTL) return hit.data;

    const { data } = await axios.get(url, { params, timeout: 8000 });
    responseCache.set(key, { data, ts: Date.now() });
    return data;
}

// ─── API Service ─────────────────────────────────────────────────────────────
const apiService = {
    getMeetings: async (year = 2024) => {
        try {
            return await cachedGet(`${API_BASE_URL}/meetings`, { year });
        } catch {
            return [];
        }
    },

    getSessions: async (meetingKey) => {
        try {
            return await cachedGet(`${API_BASE_URL}/sessions`, { meeting_key: meetingKey });
        } catch {
            return [];
        }
    },

    getDrivers: async (sessionKey) => {
        try {
            const raw = await cachedGet(`${API_BASE_URL}/drivers`, { session_key: sessionKey });
            return raw.map(driver => {
                const stats = mockDriverStats.find(s => s.driver_number === driver.driver_number) || {};
                return {
                    ...driver,
                    ...stats,
                    last_name: driver.last_name || stats.last_name || driver.full_name?.split(' ').pop() || 'Unknown',
                };
            });
        } catch {
            // If backend is offline, serve mock drivers directly
            return mockDriverStats;
        }
    },

    getLaps: async (sessionKey, driverNumber) => {
        try {
            const data = await cachedGet(`${API_BASE_URL}/laps`, {
                session_key: sessionKey,
                driver_number: driverNumber,
            });
            if (!data || data.length === 0) throw new Error('empty');
            return data;
        } catch {
            return generateMockLapTimes(driverNumber);
        }
    },

    getTelemetry: async (sessionKey, driverNumber) => {
        try {
            const raw = await cachedGet(`${API_BASE_URL}/car_data`, {
                session_key: sessionKey,
                driver_number: driverNumber,
            });
            if (!raw || raw.length < 10) throw new Error('insufficient data');
            return calculateDistance(raw.slice(0, 600));
        } catch {
            try {
                // Fall back to server-generated simulation
                return await cachedGet(`${API_BASE_URL}/telemetry/simulated`, {
                    driver_number: driverNumber,
                });
            } catch {
                return [];
            }
        }
    },

    getPitStops: async (sessionKey) => {
        try {
            const data = await cachedGet(`${API_BASE_URL}/pit`, { session_key: sessionKey });
            return data || [];
        } catch {
            return [];
        }
    },

    getPositions: async (sessionKey, driverNumber, startPos = 5) => {
        try {
            const data = await cachedGet(`${API_BASE_URL}/position`, {
                session_key: sessionKey,
                driver_number: driverNumber,
            });
            if (!data || data.length === 0) throw new Error('empty');
            return data;
        } catch {
            return generateMockPositions(driverNumber, startPos);
        }
    },
};

export default apiService;
