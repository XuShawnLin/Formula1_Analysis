/**
 * Calculate cumulative distance from time-series telemetry (speed in km/h, date as ISO string).
 * Returns the original array with a `distance` field added (metres).
 */
export function calculateDistance(telemetry) {
    if (!telemetry || telemetry.length === 0) return [];

    let distance = 0;
    return telemetry.map((point, i) => {
        if (i > 0) {
            const prev    = telemetry[i - 1];
            const dtSec   = (new Date(point.date) - new Date(prev.date)) / 1000;
            const avgSpd  = ((point.speed + prev.speed) / 2) / 3.6; // m/s
            distance     += avgSpd * dtSec;
        }
        return { ...point, distance: Math.round(distance) };
    });
}

/**
 * Resample telemetry to evenly-spaced distance intervals.
 * `steps` controls how many output points to generate.
 */
export function interpolateTelemetry(telemetry, steps = 300) {
    if (!telemetry || telemetry.length < 2) return [];

    const maxDist = telemetry[telemetry.length - 1]?.distance ?? 0;
    if (maxDist === 0) return telemetry;

    const result = [];
    for (let i = 0; i <= steps; i++) {
        const targetDist = (maxDist / steps) * i;
        const closest = telemetry.reduce((prev, curr) =>
            Math.abs(curr.distance - targetDist) < Math.abs(prev.distance - targetDist) ? curr : prev
        );
        result.push({ ...closest, distance: Math.round(targetDist) });
    }
    return result;
}

/**
 * Build a combined dataset suitable for recharts: one row per distance sample,
 * with keys like `Verstappen_speed`, `Verstappen_throttle`, etc.
 */
export function buildTelemetryDataset(telemetryMap, steps = 300) {
    const allDistances = Object.values(telemetryMap).map(d => d[d.length - 1]?.distance ?? 0);
    const maxDist = Math.max(...allDistances, 1000);
    const dataset = [];

    for (let i = 0; i <= steps; i++) {
        const targetDist = Math.round((maxDist / steps) * i);
        const row = { distance: targetDist };

        for (const [name, driverTel] of Object.entries(telemetryMap)) {
            if (!driverTel.length) continue;
            const closest = driverTel.reduce((prev, curr) =>
                Math.abs(curr.distance - targetDist) < Math.abs(prev.distance - targetDist) ? curr : prev
            );
            row[`${name}_speed`]    = closest.speed    ?? 0;
            row[`${name}_throttle`] = closest.throttle ?? 0;
            row[`${name}_brake`]    = closest.brake    ?? 0;
            row[`${name}_gear`]     = closest.n_gear   ?? 1;
        }
        dataset.push(row);
    }
    return dataset;
}

/**
 * Format lap time from seconds to "M:SS.mmm"
 */
export function formatLapTime(seconds) {
    if (!seconds || isNaN(seconds)) return '—';
    const m  = Math.floor(seconds / 60);
    const s  = (seconds % 60).toFixed(3);
    return `${m}:${s.padStart(6, '0')}`;
}

/**
 * Format delta (positive = behind) as "+0.000" / "-0.000"
 */
export function formatDelta(delta) {
    if (delta === null || delta === undefined) return '—';
    const sign = delta >= 0 ? '+' : '';
    return `${sign}${delta.toFixed(3)}s`;
}

/**
 * Normalize a stat value to 0–100 scale given a reference maximum.
 */
export function normalizeStat(value, max) {
    if (!max) return 0;
    return Math.min(100, Math.round((value / max) * 100));
}

/**
 * Build radar chart data for recharts RadarChart from an array of drivers.
 * Returns { subjects, series } where:
 *   subjects = [{ key, label }]
 *   series   = [{ driver, data: { key: normalizedValue } }]
 */
export function buildRadarData(drivers) {
    const maxStats = {
        wins:         105,
        podiums:      201,
        poles:        104,
        fastest_laps:  67,
        consistency:  100, // inverse of avg_finish, scaled
    };

    const subjects = [
        { key: 'wins',         label: 'Wins'       },
        { key: 'podiums',      label: 'Podiums'    },
        { key: 'poles',        label: 'Pole Pos.'  },
        { key: 'fastest_laps', label: 'Fast Laps'  },
        { key: 'consistency',  label: 'Consistency'},
    ];

    const series = drivers.map(d => {
        const consistencyRaw = Math.max(0, 20 - (d.avg_finish ?? 20));
        return {
            driver: d.last_name,
            colour: `#${d.team_colour || '888888'}`,
            data: {
                wins:         normalizeStat(d.wins         ?? 0, maxStats.wins),
                podiums:      normalizeStat(d.podiums      ?? 0, maxStats.podiums),
                poles:        normalizeStat(d.poles        ?? 0, maxStats.poles),
                fastest_laps: normalizeStat(d.fastest_laps ?? 0, maxStats.fastest_laps),
                consistency:  normalizeStat(consistencyRaw,      maxStats.consistency),
            },
        };
    });

    return { subjects, series };
}
