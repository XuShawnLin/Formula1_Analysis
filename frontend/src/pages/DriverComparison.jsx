import React, { useMemo } from 'react';
import {
    Box, Grid, Paper, Typography, Autocomplete, TextField, Chip,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    ResponsiveContainer, RadarChart, Radar, PolarGrid,
    PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';
import { Trophy, Target, Zap, Clock, TrendingUp, Users } from 'lucide-react';
import { buildRadarData } from '../utils/telemetryUtils';

// ─── Custom tooltip ─────────────────────────────────────────────────────────
const ChartTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <Box sx={{ bgcolor: '#1A243A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 2, p: 1.5 }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: 'block', mb: 0.5 }}>
                {label}
            </Typography>
            {payload.map(entry => (
                <Box key={entry.name} sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.4 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: entry.color }} />
                    <Typography variant="body2" sx={{ fontWeight: 700, color: entry.color }}>
                        {entry.name}: {entry.value}
                    </Typography>
                </Box>
            ))}
        </Box>
    );
};

// ─── Metric definitions ──────────────────────────────────────────────────────
const METRICS = [
    { key: 'wins',         label: 'Career Wins',      icon: <Trophy size={14} />,     lowerIsBetter: false },
    { key: 'podiums',      label: 'Podiums',           icon: <TrendingUp size={14} />, lowerIsBetter: false },
    { key: 'poles',        label: 'Pole Positions',    icon: <Target size={14} />,     lowerIsBetter: false },
    { key: 'fastest_laps', label: 'Fastest Laps',      icon: <Zap size={14} />,        lowerIsBetter: false },
    { key: 'avg_finish',   label: 'Avg. Finish Pos.',  icon: <Clock size={14} />,      lowerIsBetter: true  },
    { key: 'points_2024',  label: '2024 Points',       icon: <TrendingUp size={14} />, lowerIsBetter: false },
];

// ─── Main ────────────────────────────────────────────────────────────────────
const DriverComparison = ({ selectedDrivers, drivers, onDriversChange }) => {
    const bestPerformers = useMemo(() => {
        const best = {};
        METRICS.forEach(m => {
            if (!selectedDrivers.length) return;
            best[m.key] = [...selectedDrivers].sort((a, b) =>
                m.lowerIsBetter
                    ? (a[m.key] ?? 99) - (b[m.key] ?? 99)
                    : (b[m.key] ?? 0)  - (a[m.key] ?? 0)
            )[0]?.driver_number;
        });
        return best;
    }, [selectedDrivers]);

    const rows = useMemo(() =>
        METRICS.map(m => {
            const row = { id: m.key, key: m.key, label: m.label, icon: m.icon };
            selectedDrivers.forEach(d => { row[String(d.driver_number)] = d[m.key] ?? 0; });
            return row;
        }),
    [selectedDrivers]);

    const barData = useMemo(() =>
        METRICS.filter(m => m.key !== 'avg_finish').map(m => {
            const point = { metric: m.label.replace('Career ', '').replace('Positions', 'Pos.') };
            selectedDrivers.forEach(d => { point[d.last_name] = d[m.key] ?? 0; });
            return point;
        }),
    [selectedDrivers]);

    const { subjects, series } = useMemo(() => buildRadarData(selectedDrivers), [selectedDrivers]);
    const radarData = useMemo(() =>
        subjects.map(s => {
            const point = { subject: s.label };
            series.forEach(ser => { point[ser.driver] = ser.data[s.key]; });
            return point;
        }),
    [subjects, series]);

    const columns = [
        {
            field: 'label', headerName: 'Metric', flex: 1.4,
            renderCell: params => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, height: '100%' }}>
                    <Box sx={{ color: 'text.secondary' }}>{params.row.icon}</Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{params.value}</Typography>
                </Box>
            ),
        },
        ...selectedDrivers.map(d => ({
            field: String(d.driver_number),
            headerName: d.last_name,
            flex: 1,
            align: 'center',
            headerAlign: 'center',
            renderHeader: () => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: `#${d.team_colour || '888'}` }} />
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>{d.last_name}</Typography>
                </Box>
            ),
            renderCell: params => {
                const isBest = bestPerformers[params.row.key] === d.driver_number;
                return (
                    <Box sx={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        height: '100%', width: '100%', borderRadius: 1,
                        bgcolor: isBest ? `#${d.team_colour}22` : 'transparent',
                        color:  isBest ? `#${d.team_colour}` : 'text.primary',
                        fontWeight: isBest ? 800 : 500,
                        fontSize: '0.875rem',
                    }}>
                        {params.value}
                    </Box>
                );
            },
        })),
    ];

    return (
        <Box className="page-enter">
            {/* Header */}
            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
                <Box>
                    <Typography variant="overline" color="text.secondary">Analytics</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase' }}>
                        Driver&nbsp;<Box component="span" sx={{ color: 'primary.main' }}>Comparison</Box>
                    </Typography>
                </Box>

                <Autocomplete
                    multiple
                    limitTags={3}
                    options={drivers}
                    getOptionLabel={o => o.full_name}
                    value={selectedDrivers}
                    onChange={(_, v) => onDriversChange(v)}
                    isOptionEqualToValue={(o, v) => o.driver_number === v.driver_number}
                    renderInput={params => (
                        <TextField {...params} label="Select Drivers to Compare" size="small" sx={{ minWidth: 320 }} />
                    )}
                    renderTags={(value, getTagProps) =>
                        value.map((option, index) => (
                            <Chip
                                key={option.driver_number}
                                label={option.last_name}
                                {...getTagProps({ index })}
                                size="small"
                                sx={{ bgcolor: `#${option.team_colour}`, color: '#fff', fontWeight: 700 }}
                            />
                        ))
                    }
                />
            </Box>

            {selectedDrivers.length < 2 ? (
                <Paper sx={{ p: 8, textAlign: 'center', border: '2px dashed', borderColor: 'divider', bgcolor: 'transparent' }}>
                    <Users size={48} style={{ color: '#3D4B66', marginBottom: 16 }} />
                    <Typography variant="h6" color="text.disabled" sx={{ fontWeight: 700 }}>
                        Select at least two drivers to compare
                    </Typography>
                    <Typography variant="body2" color="text.disabled" sx={{ mt: 1 }}>
                        Use the selector above to pick drivers from the 2024 grid
                    </Typography>
                </Paper>
            ) : (
                <Grid container spacing={3}>
                    {/* Stats table */}
                    <Grid item xs={12} lg={6}>
                        <Paper sx={{ height: 400, overflow: 'hidden' }}>
                            <DataGrid
                                rows={rows}
                                columns={columns}
                                hideFooter
                                density="comfortable"
                                disableColumnMenu
                                sx={{ border: 'none', height: '100%' }}
                            />
                        </Paper>
                    </Grid>

                    {/* Radar chart */}
                    <Grid item xs={12} lg={6}>
                        <Paper sx={{ p: 3, height: 400, display: 'flex', flexDirection: 'column' }}>
                            <Box sx={{ mb: 1 }}>
                                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Normalized Performance Radar</Typography>
                                <Typography variant="caption" color="text.secondary">
                                    Values scaled 0–100 against all-time records
                                </Typography>
                            </Box>
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart data={radarData} margin={{ top: 8, right: 32, bottom: 8, left: 32 }}>
                                    <PolarGrid stroke="rgba(255,255,255,0.1)" />
                                    <PolarAngleAxis
                                        dataKey="subject"
                                        tick={{ fill: '#7B8AB0', fontSize: 11, fontWeight: 600 }}
                                    />
                                    <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                                    {series.map(ser => (
                                        <Radar
                                            key={ser.driver}
                                            name={ser.driver}
                                            dataKey={ser.driver}
                                            stroke={ser.colour}
                                            fill={ser.colour}
                                            fillOpacity={0.15}
                                            strokeWidth={2}
                                            dot={{ r: 3, fill: ser.colour, strokeWidth: 0 }}
                                        />
                                    ))}
                                    <Legend wrapperStyle={{ fontSize: '0.78rem', paddingTop: 4 }} />
                                    <Tooltip content={<ChartTooltip />} />
                                </RadarChart>
                            </ResponsiveContainer>
                        </Paper>
                    </Grid>

                    {/* Bar chart */}
                    <Grid item xs={12}>
                        <Paper sx={{ p: 3, height: 340 }}>
                            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 700 }}>Career Statistics Head-to-Head</Typography>
                            <ResponsiveContainer width="100%" height={260}>
                                <BarChart data={barData} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="metric" tick={{ fill: '#7B8AB0', fontSize: 11 }} tickLine={false} axisLine={false} />
                                    <YAxis tick={{ fill: '#7B8AB0', fontSize: 11 }} tickLine={false} axisLine={false} width={40} />
                                    <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                                    <Legend wrapperStyle={{ fontSize: '0.78rem' }} />
                                    {selectedDrivers.map(d => (
                                        <Bar
                                            key={d.driver_number}
                                            dataKey={d.last_name}
                                            fill={`#${d.team_colour || '888888'}`}
                                            radius={[4, 4, 0, 0]}
                                            maxBarSize={40}
                                        />
                                    ))}
                                </BarChart>
                            </ResponsiveContainer>
                        </Paper>
                    </Grid>

                    {/* Driver summary cards */}
                    <Grid item xs={12}>
                        <Grid container spacing={2}>
                            {selectedDrivers.map(d => (
                                <Grid item xs={12} sm={6} md={4} lg={3} key={d.driver_number}>
                                    <Paper className="stat-card" sx={{ p: 2.5, borderLeft: `4px solid #${d.team_colour || '888'}` }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                                            <Box>
                                                <Typography variant="subtitle1" sx={{ fontWeight: 900, lineHeight: 1.2 }}>{d.full_name}</Typography>
                                                <Typography variant="caption" color="text.secondary">{d.team_name}</Typography>
                                            </Box>
                                            <Typography variant="h4" sx={{ fontWeight: 900, color: 'text.disabled', opacity: 0.25 }}>
                                                {d.driver_number}
                                            </Typography>
                                        </Box>
                                        <Grid container spacing={1}>
                                            {[
                                                { label: 'Wins',     value: d.wins },
                                                { label: 'Podiums',  value: d.podiums },
                                                { label: 'Poles',    value: d.poles },
                                                { label: 'F. Laps',  value: d.fastest_laps },
                                            ].map(stat => (
                                                <Grid item xs={6} key={stat.label}>
                                                    <Box sx={{ bgcolor: 'rgba(255,255,255,0.04)', borderRadius: 1.5, p: 1, textAlign: 'center' }}>
                                                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 700, fontSize: '0.65rem', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                                                            {stat.label}
                                                        </Typography>
                                                        <Typography variant="body1" sx={{ fontWeight: 900, color: `#${d.team_colour || '888'}` }}>
                                                            {stat.value ?? 0}
                                                        </Typography>
                                                    </Box>
                                                </Grid>
                                            ))}
                                        </Grid>
                                        <Box sx={{ mt: 1.5, pt: 1.5, borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="caption" color="text.secondary">2024 Points</Typography>
                                            <Typography variant="body2" sx={{ fontWeight: 800, color: '#F59E0B' }}>
                                                {d.points_2024 ?? 0}
                                            </Typography>
                                        </Box>
                                    </Paper>
                                </Grid>
                            ))}
                        </Grid>
                    </Grid>
                </Grid>
            )}
        </Box>
    );
};

export default DriverComparison;
