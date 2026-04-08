import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
    Box, Grid, Paper, Typography, CircularProgress,
    FormControlLabel, Checkbox, Stack, Tooltip as MuiTooltip,
    IconButton, Button, Chip,
} from '@mui/material';
import {
    ComposedChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Brush, ReferenceArea, Legend,
} from 'recharts';
import { Info, RefreshCw, Activity } from 'lucide-react';
import apiService from '../services/apiService';
import { buildTelemetryDataset } from '../utils/telemetryUtils';

// ─── Sector definitions ──────────────────────────────────────────────────────
const SECTORS = [
    { name: 'S1', start: 0,    end: 1950, fill: 'rgba(59,130,246,0.06)',  label: 'S1' },
    { name: 'S2', start: 1950, end: 4000, fill: 'rgba(251,191,36,0.06)',  label: 'S2' },
    { name: 'S3', start: 4000, end: 5800, fill: 'rgba(168,85,247,0.06)', label: 'S3' },
];

// ─── Custom Tooltip ──────────────────────────────────────────────────────────
const TelemetryTooltip = ({ active, payload, label, unit }) => {
    if (!active || !payload?.length) return null;
    return (
        <Box sx={{ bgcolor: '#1A243A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 2, p: 1.5, minWidth: 160 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5, fontWeight: 700 }}>
                {label} m
            </Typography>
            {payload.map(entry => (
                <Box key={entry.dataKey} sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.4 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: entry.color, flexShrink: 0 }} />
                    <Typography variant="body2" sx={{ fontWeight: 700, color: entry.color }}>
                        {entry.name.replace(/_\w+$/, '')}: {Number(entry.value).toFixed(1)}{unit}
                    </Typography>
                </Box>
            ))}
        </Box>
    );
};

// ─── Single telemetry chart ──────────────────────────────────────────────────
const TelemetryChart = ({
    data, drivers, dataKey, title, yUnit, yDomain, stepLine = false,
    brushRange, onBrushChange, showBrush = false, height = 200,
}) => (
    <Paper sx={{ p: 3 }}>
        <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.08em', fontSize: '0.72rem' }}>
            {title}
        </Typography>
        <ResponsiveContainer width="100%" height={height}>
            <ComposedChart data={data} margin={{ top: 4, right: 8, bottom: showBrush ? 32 : 4, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                {SECTORS.map(s => (
                    <ReferenceArea key={s.name} x1={s.start} x2={s.end} fill={s.fill}
                        label={{ value: s.label, position: 'insideTopLeft', fontSize: 10, fill: '#7B8AB0' }} />
                ))}
                <XAxis
                    dataKey="distance"
                    tick={{ fill: '#7B8AB0', fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    type="number"
                    domain={['dataMin', 'dataMax']}
                    tickFormatter={v => `${v}m`}
                    interval="preserveStartEnd"
                />
                <YAxis
                    domain={yDomain}
                    tick={{ fill: '#7B8AB0', fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    width={38}
                    tickFormatter={v => `${v}${yUnit}`}
                />
                <Tooltip
                    content={<TelemetryTooltip unit={yUnit} />}
                    isAnimationActive={false}
                />
                {drivers.map(d => (
                    <Line
                        key={d.driver_number}
                        type={stepLine ? 'stepAfter' : 'linear'}
                        dataKey={`${d.last_name}_${dataKey}`}
                        name={`${d.last_name}`}
                        stroke={`#${d.team_colour || '888888'}`}
                        strokeWidth={2}
                        dot={false}
                        isAnimationActive={false}
                    />
                ))}
                {showBrush && (
                    <Brush
                        dataKey="distance"
                        height={18}
                        stroke="rgba(255,255,255,0.15)"
                        fill="#0D1829"
                        travellerWidth={6}
                        startIndex={brushRange.startIndex}
                        endIndex={brushRange.endIndex}
                        onChange={onBrushChange}
                    />
                )}
                {!showBrush && brushRange && (
                    <Brush
                        dataKey="distance"
                        height={0}
                        startIndex={brushRange.startIndex}
                        endIndex={brushRange.endIndex}
                        travellerWidth={0}
                        onChange={onBrushChange}
                    />
                )}
                <Legend
                    wrapperStyle={{ fontSize: '0.75rem', paddingTop: 4 }}
                    formatter={name => name.replace(/_\w+$/, '')}
                />
            </ComposedChart>
        </ResponsiveContainer>
    </Paper>
);

// ─── Main Component ─────────────────────────────────────────────────────────
const TelemetryViewer = ({ sessionKey, selectedDrivers }) => {
    const [chartData, setChartData] = useState([]);
    const [loading, setLoading]     = useState(false);
    const [brushRange, setBrushRange] = useState({ startIndex: 0, endIndex: 299 });
    const [layers, setLayers] = useState({ speed: true, throttle: true, brake: true, gear: true });

    const driversToShow = selectedDrivers.slice(0, 2);

    useEffect(() => {
        if (!driversToShow.length) return;
        if (!sessionKey && driversToShow.length === 0) return;

        const load = async () => {
            setLoading(true);
            try {
                const telMap = {};
                await Promise.all(driversToShow.map(async d => {
                    const tel = await apiService.getTelemetry(sessionKey, d.driver_number);
                    telMap[d.last_name] = tel;
                }));
                const dataset = buildTelemetryDataset(telMap, 300);
                setChartData(dataset);
                setBrushRange({ startIndex: 0, endIndex: dataset.length - 1 });
            } catch (err) {
                console.error('[TelemetryViewer]', err);
            } finally {
                setLoading(false);
            }
        };
        load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sessionKey, JSON.stringify(driversToShow.map(d => d.driver_number))]);

    const handleBrushChange = useCallback(range => {
        if (range.startIndex !== undefined) setBrushRange(range);
    }, []);

    const resetZoom = () => setBrushRange({ startIndex: 0, endIndex: chartData.length - 1 });

    const toggleLayer = key => setLayers(prev => ({ ...prev, [key]: !prev[key] }));

    const sharedProps = {
        data: chartData,
        drivers: driversToShow,
        brushRange,
        onBrushChange: handleBrushChange,
    };

    if (selectedDrivers.length === 0) {
        return (
            <Paper sx={{ p: 8, textAlign: 'center', border: '2px dashed', borderColor: 'divider', bgcolor: 'transparent' }}>
                <Activity size={48} style={{ color: '#3D4B66', marginBottom: 16 }} />
                <Typography variant="h6" color="text.disabled" sx={{ fontWeight: 700 }}>
                    Select a driver to view telemetry
                </Typography>
                <Typography variant="body2" color="text.disabled" sx={{ mt: 1 }}>
                    Pick drivers from the sidebar, then switch to this tab
                </Typography>
            </Paper>
        );
    }

    return (
        <Box className="page-enter">
            {/* ── Header ────────────────────────── */}
            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
                <Box>
                    <Typography variant="overline" color="text.secondary">Fastest Lap</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase' }}>
                        Telemetry&nbsp;<Box component="span" sx={{ color: 'primary.main' }}>Viewer</Box>
                    </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                    {/* Layer toggles */}
                    <Stack direction="row" spacing={0.5}>
                        {Object.keys(layers).map(key => (
                            <Chip
                                key={key}
                                label={key.toUpperCase()}
                                size="small"
                                onClick={() => toggleLayer(key)}
                                sx={{
                                    fontWeight: 700,
                                    fontSize: '0.68rem',
                                    cursor: 'pointer',
                                    bgcolor: layers[key] ? 'rgba(232,0,45,0.15)' : 'rgba(255,255,255,0.05)',
                                    color:  layers[key] ? '#E8002D' : 'text.disabled',
                                    border: '1px solid',
                                    borderColor: layers[key] ? 'rgba(232,0,45,0.3)' : 'transparent',
                                }}
                            />
                        ))}
                    </Stack>

                    <MuiTooltip title="Reset zoom">
                        <IconButton size="small" onClick={resetZoom} sx={{ color: 'text.secondary' }}>
                            <RefreshCw size={16} />
                        </IconButton>
                    </MuiTooltip>
                </Box>
            </Box>

            {/* ── Driver chips ──────────────────── */}
            <Box sx={{ mb: 2, display: 'flex', gap: 1 }}>
                {driversToShow.map(d => (
                    <Chip
                        key={d.driver_number}
                        label={`${d.full_name} — ${d.team_name}`}
                        size="small"
                        sx={{ bgcolor: `#${d.team_colour}22`, color: `#${d.team_colour}`, fontWeight: 700, border: `1px solid #${d.team_colour}44` }}
                    />
                ))}
                {driversToShow.length > 0 && (
                    <Chip
                        label="Simulated telemetry · Generic circuit · 5.8 km"
                        size="small"
                        sx={{ bgcolor: 'rgba(255,255,255,0.04)', color: 'text.secondary', fontSize: '0.7rem' }}
                    />
                )}
            </Box>

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
                    <CircularProgress size={40} />
                </Box>
            ) : (
                <Grid container spacing={2}>
                    {/* Sector legend */}
                    <Grid item xs={12}>
                        <Box sx={{ display: 'flex', gap: 2, mb: 0.5 }}>
                            {SECTORS.map(s => (
                                <Box key={s.name} sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                                    <Box sx={{ width: 12, height: 12, borderRadius: 0.5, bgcolor: s.fill.replace('0.06', '0.4') }} />
                                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                                        Sector {s.name.replace('S', '')}
                                    </Typography>
                                </Box>
                            ))}
                            <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                                Drag handles below speed chart to zoom
                            </Typography>
                        </Box>
                    </Grid>

                    {/* Speed */}
                    {layers.speed && (
                        <Grid item xs={12}>
                            <TelemetryChart
                                {...sharedProps}
                                dataKey="speed"
                                title="Speed (km/h)"
                                yUnit=" km/h"
                                yDomain={[0, 360]}
                                height={220}
                                showBrush
                            />
                        </Grid>
                    )}

                    {/* Throttle */}
                    {layers.throttle && (
                        <Grid item xs={12} md={6}>
                            <TelemetryChart
                                {...sharedProps}
                                dataKey="throttle"
                                title="Throttle (%)"
                                yUnit="%"
                                yDomain={[0, 100]}
                                height={180}
                            />
                        </Grid>
                    )}

                    {/* Brake */}
                    {layers.brake && (
                        <Grid item xs={12} md={6}>
                            <TelemetryChart
                                {...sharedProps}
                                dataKey="brake"
                                title="Brake (%)"
                                yUnit="%"
                                yDomain={[0, 100]}
                                height={180}
                                stepLine
                            />
                        </Grid>
                    )}

                    {/* Gear */}
                    {layers.gear && (
                        <Grid item xs={12}>
                            <TelemetryChart
                                {...sharedProps}
                                dataKey="gear"
                                title="Gear Selection"
                                yUnit=""
                                yDomain={[1, 8]}
                                height={160}
                                stepLine
                            />
                        </Grid>
                    )}
                </Grid>
            )}
        </Box>
    );
};

export default TelemetryViewer;
