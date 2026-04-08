import React, { useState, useEffect, useMemo } from 'react';
import {
    Box, Grid, Paper, Typography, CircularProgress,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Tooltip, Stack, Chip,
} from '@mui/material';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip,
    Legend, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { Timer, TrendingUp, Flag, Activity } from 'lucide-react';
import apiService from '../services/apiService';
import { mockTireStrategy } from '../services/mockData';
import { formatLapTime } from '../utils/telemetryUtils';

// ─── Tire colours ────────────────────────────────────────────────────────────
const TIRE_COLOR = { S: '#E8002D', M: '#F59E0B', H: '#E2E8F0', I: '#22C55E', W: '#3B82F6' };
const TIRE_LABEL = { S: 'Soft', M: 'Medium', H: 'Hard', I: 'Intermediate', W: 'Wet' };

// ─── Custom tooltip ──────────────────────────────────────────────────────────
const LapTooltip = ({ active, payload, label, isLapTime }) => {
    if (!active || !payload?.length) return null;
    return (
        <Box sx={{ bgcolor: '#1A243A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 2, p: 1.5 }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: 'block', mb: 0.5 }}>
                Lap {label}
            </Typography>
            {payload.map(entry => (
                <Box key={entry.name} sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.4 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: entry.color }} />
                    <Typography variant="body2" sx={{ fontWeight: 700, color: entry.color }}>
                        {entry.name}: {isLapTime ? formatLapTime(entry.value) : `P${entry.value}`}
                    </Typography>
                </Box>
            ))}
        </Box>
    );
};

// ─── Stat card ───────────────────────────────────────────────────────────────
const StatCard = ({ icon, label, value, accent }) => (
    <Paper className="stat-card" sx={{ p: 2.5, position: 'relative', overflow: 'hidden' }}>
        <Box sx={{ position: 'absolute', top: 0, left: 0, width: 3, height: '100%', bgcolor: accent }} />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, pl: 1 }}>
            <Box sx={{ p: 1.2, borderRadius: 2, bgcolor: `${accent}18`, color: accent }}>{icon}</Box>
            <Box>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block' }}>
                    {label}
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 900 }}>{value}</Typography>
            </Box>
        </Box>
    </Paper>
);

// ─── Tire strategy timeline ───────────────────────────────────────────────────
const TireTimeline = ({ driverName, strategy, totalLaps }) => {
    const stints = strategy?.[driverName] ?? [];
    if (!stints.length) return (
        <Typography variant="body2" color="text.disabled" sx={{ fontStyle: 'italic' }}>No strategy data</Typography>
    );
    return (
        <Box sx={{ display: 'flex', height: 34, borderRadius: 1.5, overflow: 'hidden', bgcolor: 'rgba(255,255,255,0.04)' }}>
            {stints.map((s, i) => (
                <Tooltip key={i} title={`${TIRE_LABEL[s.tire] ?? s.tire} — ${s.laps} laps (L${s.lapStart}–L${s.lapStart + s.laps - 1})`} placement="top">
                    <Box
                        sx={{
                            flex: s.laps / totalLaps,
                            bgcolor: TIRE_COLOR[s.tire] ?? '#888',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRight: i < stints.length - 1 ? '2px solid rgba(0,0,0,0.4)' : 'none',
                            cursor: 'default',
                            '&:hover': { filter: 'brightness(1.2)' },
                            transition: 'filter 0.15s ease',
                        }}
                    >
                        <Typography sx={{ fontSize: '0.65rem', fontWeight: 900, color: s.tire === 'H' ? '#000' : s.tire === 'M' ? '#000' : '#fff' }}>
                            {s.tire}
                        </Typography>
                    </Box>
                </Tooltip>
            ))}
        </Box>
    );
};

// ─── Main Component ──────────────────────────────────────────────────────────
const TOTAL_LAPS = 57;

const RaceAnalysis = ({ sessionKey, selectedDrivers }) => {
    const [laps, setLaps]       = useState({});
    const [positions, setPositions] = useState({});
    const [loading, setLoading] = useState(false);
    const [pitStops, setPitStops] = useState([]);

    useEffect(() => {
        if (!selectedDrivers.length) return;

        const fetch = async () => {
            setLoading(true);
            try {
                const lapsData = {};
                const posData  = {};
                await Promise.all(selectedDrivers.map(async (d, i) => {
                    const [lapResult, posResult, ] = await Promise.all([
                        apiService.getLaps(sessionKey, d.driver_number),
                        apiService.getPositions(sessionKey, d.driver_number, i + 1),
                    ]);
                    lapsData[d.last_name] = lapResult;
                    posData[d.last_name]  = posResult;
                }));
                setLaps(lapsData);
                setPositions(posData);

                const pits = await apiService.getPitStops(sessionKey);
                setPitStops(pits);
            } catch (err) {
                console.error('[RaceAnalysis]', err);
            } finally {
                setLoading(false);
            }
        };
        fetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sessionKey, JSON.stringify(selectedDrivers.map(d => d.driver_number))]);

    // Build lap time chart data
    const lapTimesData = useMemo(() => {
        const maxLaps = Math.max(...Object.values(laps).map(l => l.length), 0);
        return Array.from({ length: Math.min(maxLaps, TOTAL_LAPS) }, (_, i) => {
            const point = { lap: i + 1 };
            Object.entries(laps).forEach(([name, driverLaps]) => {
                const lap = driverLaps.find(l => l.lap_number === i + 1);
                if (lap?.lap_duration) point[name] = parseFloat(lap.lap_duration.toFixed(3));
            });
            return point;
        });
    }, [laps]);

    // Build position chart data
    const positionData = useMemo(() => {
        const maxLaps = Math.max(...Object.values(positions).map(p => p.length), 0);
        return Array.from({ length: Math.min(maxLaps, TOTAL_LAPS) }, (_, i) => {
            const point = { lap: i + 1 };
            Object.entries(positions).forEach(([name, driverPos]) => {
                const entry = driverPos[i];
                if (entry) point[name] = entry.position ?? entry.Position ?? null;
            });
            return point;
        });
    }, [positions]);

    // Fastest laps per driver
    const fastestLaps = useMemo(() => {
        const result = {};
        Object.entries(laps).forEach(([name, driverLaps]) => {
            const valid = driverLaps.filter(l => l.lap_duration && l.lap_duration < 200);
            if (valid.length) result[name] = Math.min(...valid.map(l => l.lap_duration));
        });
        return result;
    }, [laps]);

    if (selectedDrivers.length === 0) {
        return (
            <Paper sx={{ p: 8, textAlign: 'center', border: '2px dashed', borderColor: 'divider', bgcolor: 'transparent' }}>
                <Flag size={48} style={{ color: '#3D4B66', marginBottom: 16 }} />
                <Typography variant="h6" color="text.disabled" sx={{ fontWeight: 700 }}>Select at least one driver to view race analysis</Typography>
            </Paper>
        );
    }

    const fastestDriver = Object.entries(fastestLaps).sort((a, b) => a[1] - b[1])[0];

    return (
        <Box className="page-enter">
            {/* Header */}
            <Box sx={{ mb: 3 }}>
                <Typography variant="overline" color="text.secondary">Session Overview</Typography>
                <Typography variant="h4" sx={{ fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase' }}>
                    Race&nbsp;<Box component="span" sx={{ color: 'primary.main' }}>Analysis</Box>
                </Typography>
            </Box>

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
                    <CircularProgress size={40} />
                </Box>
            ) : (
                <Grid container spacing={3}>
                    {/* Stat cards */}
                    <Grid item xs={6} md={3}>
                        <StatCard icon={<Timer size={20} />} label="Fastest Lap"
                            value={fastestDriver ? formatLapTime(fastestDriver[1]) : '—'}
                            accent="#E8002D" />
                    </Grid>
                    <Grid item xs={6} md={3}>
                        <StatCard icon={<Flag size={20} />} label="Fastest Driver"
                            value={fastestDriver?.[0] ?? '—'}
                            accent="#F59E0B" />
                    </Grid>
                    <Grid item xs={6} md={3}>
                        <StatCard icon={<Activity size={20} />} label="Pit Stops"
                            value={pitStops.filter(p => selectedDrivers.some(d => d.driver_number === p.driver_number)).length || '—'}
                            accent="#3B82F6" />
                    </Grid>
                    <Grid item xs={6} md={3}>
                        <StatCard icon={<TrendingUp size={20} />} label="Laps Analysed"
                            value={Math.max(...Object.values(laps).map(l => l.length), 0) || '—'}
                            accent="#22C55E" />
                    </Grid>

                    {/* Lap times */}
                    <Grid item xs={12} lg={7}>
                        <Paper sx={{ p: 3, height: 360 }}>
                            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 700 }}>Lap Time Comparison</Typography>
                            <ResponsiveContainer width="100%" height={290}>
                                <LineChart data={lapTimesData} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="lap" tick={{ fill: '#7B8AB0', fontSize: 11 }} tickLine={false} axisLine={false} label={{ value: 'Lap', position: 'insideBottomRight', offset: -4 }} />
                                    <YAxis tick={{ fill: '#7B8AB0', fontSize: 11 }} tickLine={false} axisLine={false} width={52}
                                        tickFormatter={v => formatLapTime(v)} domain={['auto', 'auto']} />
                                    <ReTooltip content={<LapTooltip isLapTime />} />
                                    <Legend wrapperStyle={{ fontSize: '0.78rem' }} />
                                    {selectedDrivers.map(d => (
                                        <Line key={d.driver_number} type="monotone" dataKey={d.last_name}
                                            stroke={`#${d.team_colour || '888888'}`} strokeWidth={2} dot={false}
                                            connectNulls activeDot={{ r: 4, strokeWidth: 0 }}
                                        />
                                    ))}
                                </LineChart>
                            </ResponsiveContainer>
                        </Paper>
                    </Grid>

                    {/* Position tracker */}
                    <Grid item xs={12} lg={5}>
                        <Paper sx={{ p: 3, height: 360 }}>
                            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 700 }}>Position Tracker</Typography>
                            <ResponsiveContainer width="100%" height={290}>
                                <LineChart data={positionData} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="lap" tick={{ fill: '#7B8AB0', fontSize: 11 }} tickLine={false} axisLine={false} />
                                    <YAxis reversed domain={[1, 20]} ticks={[1,5,10,15,20]}
                                        tick={{ fill: '#7B8AB0', fontSize: 11 }} tickLine={false} axisLine={false} width={28}
                                        tickFormatter={v => `P${v}`} />
                                    <ReTooltip content={<LapTooltip isLapTime={false} />} />
                                    <Legend wrapperStyle={{ fontSize: '0.78rem' }} />
                                    {selectedDrivers.map(d => (
                                        <Line key={d.driver_number} type="monotone" dataKey={d.last_name}
                                            stroke={`#${d.team_colour || '888888'}`} strokeWidth={2} dot={false}
                                            connectNulls activeDot={{ r: 4, strokeWidth: 0 }}
                                        />
                                    ))}
                                </LineChart>
                            </ResponsiveContainer>
                        </Paper>
                    </Grid>

                    {/* Tire strategy */}
                    <Grid item xs={12} md={7}>
                        <Paper sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Tire Strategy</Typography>
                                <Box sx={{ display: 'flex', gap: 1 }}>
                                    {['S','M','H'].map(t => (
                                        <Box key={t} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                            <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: TIRE_COLOR[t] }} />
                                            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>{TIRE_LABEL[t]}</Typography>
                                        </Box>
                                    ))}
                                </Box>
                            </Box>
                            <Stack spacing={2.5}>
                                {selectedDrivers.map(d => (
                                    <Box key={d.driver_number}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: `#${d.team_colour}` }} />
                                                <Typography variant="body2" sx={{ fontWeight: 700 }}>{d.full_name}</Typography>
                                            </Box>
                                            <Typography variant="caption" color="text.secondary">
                                                {(mockTireStrategy[d.last_name] ?? []).length} stints
                                            </Typography>
                                        </Box>
                                        <TireTimeline
                                            driverName={d.last_name}
                                            strategy={mockTireStrategy}
                                            totalLaps={TOTAL_LAPS}
                                        />
                                        {/* Lap number ruler */}
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                                            {[1, 15, 30, 45, 57].map(l => (
                                                <Typography key={l} variant="caption" color="text.disabled" sx={{ fontSize: '0.6rem' }}>L{l}</Typography>
                                            ))}
                                        </Box>
                                    </Box>
                                ))}
                            </Stack>
                        </Paper>
                    </Grid>

                    {/* Pit stops table */}
                    <Grid item xs={12} md={5}>
                        <Paper sx={{ p: 3, height: '100%' }}>
                            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 700 }}>Pit Stop Events</Typography>
                            {pitStops.filter(p => selectedDrivers.some(d => d.driver_number === p.driver_number)).length === 0 ? (
                                <Box sx={{ py: 4, textAlign: 'center' }}>
                                    <Typography variant="body2" color="text.disabled">
                                        No pit stop data available for this session
                                    </Typography>
                                    <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 0.5 }}>
                                        Pit events appear for live/archived race sessions
                                    </Typography>
                                </Box>
                            ) : (
                                <TableContainer>
                                    <Table size="small">
                                        <TableHead>
                                            <TableRow>
                                                {['Driver', 'Lap', 'Duration'].map(h => (
                                                    <TableCell key={h} sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.7rem', letterSpacing: '0.06em', textTransform: 'uppercase', border: 'none', pb: 1 }}>{h}</TableCell>
                                                ))}
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {pitStops
                                                .filter(p => selectedDrivers.some(d => d.driver_number === p.driver_number))
                                                .map((p, i) => {
                                                    const d = selectedDrivers.find(d => d.driver_number === p.driver_number);
                                                    const dur = parseFloat(p.pit_duration ?? p.duration ?? 2.5);
                                                    return (
                                                        <TableRow key={i} sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.03)' } }}>
                                                            <TableCell sx={{ border: 'none', py: 0.75, fontWeight: 600 }}>
                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: `#${d?.team_colour}` }} />
                                                                    {d?.last_name}
                                                                </Box>
                                                            </TableCell>
                                                            <TableCell sx={{ border: 'none', py: 0.75, color: 'text.secondary' }}>{p.lap_number}</TableCell>
                                                            <TableCell sx={{ border: 'none', py: 0.75 }}>
                                                                <Typography sx={{ fontWeight: 700, color: dur < 2.5 ? '#22C55E' : dur > 4 ? '#EF4444' : '#F59E0B', fontFamily: 'monospace' }}>
                                                                    {dur.toFixed(3)}s
                                                                </Typography>
                                                            </TableCell>
                                                        </TableRow>
                                                    );
                                                })}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            )}
                        </Paper>
                    </Grid>
                </Grid>
            )}
        </Box>
    );
};

export default RaceAnalysis;
