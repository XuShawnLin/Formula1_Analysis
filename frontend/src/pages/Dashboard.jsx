import React, { useMemo } from 'react';
import {
    Box, Grid, Typography, Paper, Skeleton,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Chip, Divider,
} from '@mui/material';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, LineChart, Line, Legend, Cell,
} from 'recharts';
import { Trophy, Flag, Users, Zap } from 'lucide-react';
import {
    mockChampionshipStandings,
    mockConstructorStandings,
    mockPointsProgression,
    mockRecentResults,
} from '../services/mockData';

// ─── Subcomponents ──────────────────────────────────────────────────────────

const StatCard = ({ icon, label, value, accent = '#E8002D' }) => (
    <Paper className="stat-card" sx={{ p: 2.5, height: '100%', position: 'relative', overflow: 'hidden' }}>
        <Box sx={{
            position: 'absolute', top: 0, left: 0, width: 3, height: '100%',
            bgcolor: accent, borderRadius: '4px 0 0 4px',
        }} />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, pl: 1 }}>
            <Box sx={{ p: 1.2, borderRadius: 2, bgcolor: `${accent}18`, color: accent, flexShrink: 0 }}>
                {icon}
            </Box>
            <Box>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', display: 'block' }}>
                    {label}
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 900, lineHeight: 1.2, mt: 0.3 }}>
                    {value}
                </Typography>
            </Box>
        </Box>
    </Paper>
);

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <Box sx={{ bgcolor: '#1A243A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 2, p: 1.5, minWidth: 160 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5, fontWeight: 700 }}>
                {label}
            </Typography>
            {payload.map(entry => (
                <Box key={entry.name} sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.4 }}>
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: entry.color, flexShrink: 0 }} />
                    <Typography variant="body2" sx={{ fontWeight: 700, color: entry.color }}>
                        {entry.name}:&nbsp;{entry.value}
                    </Typography>
                </Box>
            ))}
        </Box>
    );
};

// ─── Main Component ─────────────────────────────────────────────────────────
const Dashboard = ({ drivers, sessions }) => {
    const topStanding = mockChampionshipStandings[0];

    const standingsBarData = useMemo(
        () => mockChampionshipStandings.map(d => ({ name: d.driver, points: d.points, colour: `#${d.teamColour}` })),
        []
    );

    const constructorBarData = useMemo(
        () => mockConstructorStandings.map(c => ({ name: c.team, points: c.points, colour: `#${c.colour}` })),
        []
    );

    const progressionLines = ['Verstappen', 'Norris', 'Leclerc', 'Piastri', 'Sainz'];
    const progressionColors = {
        Verstappen: '#3671C6',
        Norris:     '#FF8000',
        Leclerc:    '#E80020',
        Piastri:    '#FF8000',
        Sainz:      '#E80020',
    };
    const progressionDash = {
        Piastri: '4 2',
        Sainz:   '4 2',
    };

    const latestRace = mockRecentResults[0];

    return (
        <Box className="page-enter">
            {/* ── Page Header ──────────────────────────── */}
            <Box sx={{ mb: 4 }}>
                <Typography variant="overline" color="text.secondary">2024 Season</Typography>
                <Typography variant="h4" sx={{ fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase' }}>
                    Formula 1&nbsp;<Box component="span" sx={{ color: 'primary.main' }}>Analytics</Box>
                </Typography>
            </Box>

            {/* ── Stat Cards ───────────────────────────── */}
            <Grid container spacing={2} sx={{ mb: 4 }}>
                <Grid item xs={6} md={3}>
                    <StatCard icon={<Flag size={20} />}  label="Rounds"          value="23" accent="#E8002D" />
                </Grid>
                <Grid item xs={6} md={3}>
                    <StatCard icon={<Trophy size={20} />} label="Championship Leader" value={topStanding.driver} accent="#F59E0B" />
                </Grid>
                <Grid item xs={6} md={3}>
                    <StatCard icon={<Users size={20} />} label="Active Drivers"  value={drivers.length || 20} accent="#3671C6" />
                </Grid>
                <Grid item xs={6} md={3}>
                    <StatCard icon={<Zap size={20} />}   label="Constructors"    value="10" accent="#22C55E" />
                </Grid>
            </Grid>

            <Grid container spacing={3}>
                {/* ── Points Progression ───────────────── */}
                <Grid item xs={12} lg={8}>
                    <Paper sx={{ p: 3, height: 380 }}>
                        <Typography variant="subtitle1" sx={{ mb: 2.5, fontWeight: 700 }}>
                            Championship Points Progression
                        </Typography>
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={mockPointsProgression} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="round" tick={{ fill: '#7B8AB0', fontSize: 11 }} tickLine={false} axisLine={false} label={{ value: 'Round', position: 'insideBottomRight', offset: -4 }} />
                                <YAxis tick={{ fill: '#7B8AB0', fontSize: 11 }} tickLine={false} axisLine={false} width={36} />
                                <Tooltip content={<CustomTooltip />} />
                                <Legend wrapperStyle={{ fontSize: '0.78rem', paddingTop: 8 }} />
                                {progressionLines.map(name => (
                                    <Line
                                        key={name}
                                        type="monotone"
                                        dataKey={name}
                                        stroke={progressionColors[name]}
                                        strokeWidth={name === 'Verstappen' || name === 'Norris' ? 2.5 : 1.5}
                                        strokeDasharray={progressionDash[name]}
                                        dot={false}
                                        activeDot={{ r: 4, strokeWidth: 0 }}
                                    />
                                ))}
                            </LineChart>
                        </ResponsiveContainer>
                    </Paper>
                </Grid>

                {/* ── Latest Race Result ───────────────── */}
                <Grid item xs={12} lg={4}>
                    <Paper sx={{ p: 3, height: 380, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                            <Box>
                                <Typography variant="overline" color="text.secondary">Round {latestRace.round}</Typography>
                                <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                                    {latestRace.race}
                                </Typography>
                            </Box>
                            <Chip label={latestRace.date} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.06)', color: 'text.secondary', fontSize: '0.7rem' }} />
                        </Box>
                        <Divider sx={{ mb: 1.5 }} />
                        <Box sx={{ overflowY: 'auto', flex: 1 }}>
                            {latestRace.results.slice(0, 8).map(r => (
                                <Box key={r.pos} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.75 }}>
                                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, width: 18, textAlign: 'right', flexShrink: 0 }}>
                                        {r.pos}
                                    </Typography>
                                    <Box sx={{ width: 3, height: 18, bgcolor: `#${r.colour}`, borderRadius: 1, flexShrink: 0 }} />
                                    <Typography variant="body2" sx={{ fontWeight: 600, flex: 1 }}>{r.driver}</Typography>
                                    <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>{r.time}</Typography>
                                    <Typography variant="caption" sx={{ color: '#F59E0B', fontWeight: 700, width: 22, textAlign: 'right' }}>+{r.points}</Typography>
                                </Box>
                            ))}
                        </Box>
                    </Paper>
                </Grid>

                {/* ── Driver Championship Standings ─────── */}
                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 3, height: 360 }}>
                        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 700 }}>Driver Standings</Typography>
                        <ResponsiveContainer width="100%" height={290}>
                            <BarChart data={standingsBarData} layout="vertical" margin={{ top: 0, right: 50, left: 60, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                <XAxis type="number" tick={{ fill: '#7B8AB0', fontSize: 10 }} tickLine={false} axisLine={false} />
                                <YAxis type="category" dataKey="name" tick={{ fill: '#F0F4FF', fontSize: 11, fontWeight: 600 }} tickLine={false} axisLine={false} width={58} />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                                <Bar dataKey="points" radius={[0, 4, 4, 0]} maxBarSize={18}>
                                    {standingsBarData.map((entry, i) => (
                                        <Cell key={i} fill={entry.colour} opacity={i === 0 ? 1 : 0.75} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </Paper>
                </Grid>

                {/* ── Constructor Standings ─────────────── */}
                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 3, height: 360 }}>
                        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 700 }}>Constructor Standings</Typography>
                        <ResponsiveContainer width="100%" height={290}>
                            <BarChart data={constructorBarData} layout="vertical" margin={{ top: 0, right: 50, left: 70, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                <XAxis type="number" tick={{ fill: '#7B8AB0', fontSize: 10 }} tickLine={false} axisLine={false} />
                                <YAxis type="category" dataKey="name" tick={{ fill: '#F0F4FF', fontSize: 11, fontWeight: 600 }} tickLine={false} axisLine={false} width={68} />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                                <Bar dataKey="points" radius={[0, 4, 4, 0]} maxBarSize={18}>
                                    {constructorBarData.map((entry, i) => (
                                        <Cell key={i} fill={entry.colour} opacity={i === 0 ? 1 : 0.75} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </Paper>
                </Grid>

                {/* ── Recent Results Table ──────────────── */}
                <Grid item xs={12}>
                    <Paper sx={{ p: 3 }}>
                        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 700 }}>Recent Race Results</Typography>
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        {['Rnd', 'Grand Prix', 'Circuit', 'Winner', 'Team', 'Fastest Lap', 'Pole'].map(h => (
                                            <TableCell key={h} sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.72rem', letterSpacing: '0.06em', textTransform: 'uppercase', border: 'none', pb: 1 }}>{h}</TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {mockRecentResults.map(r => (
                                        <TableRow key={r.round} sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.03)' } }}>
                                            <TableCell sx={{ color: 'text.secondary', fontWeight: 700, border: 'none', py: 1 }}>{r.round}</TableCell>
                                            <TableCell sx={{ fontWeight: 600, border: 'none', py: 1 }}>{r.race}</TableCell>
                                            <TableCell sx={{ color: 'text.secondary', border: 'none', py: 1, fontSize: '0.8rem' }}>{r.circuit}</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: '#F59E0B', border: 'none', py: 1 }}>{r.winner}</TableCell>
                                            <TableCell sx={{ color: 'text.secondary', border: 'none', py: 1, fontSize: '0.8rem' }}>{r.winnerTeam}</TableCell>
                                            <TableCell sx={{ border: 'none', py: 1 }}>
                                                <Chip label={r.fastestLap} size="small" sx={{ bgcolor: 'rgba(59,130,246,0.15)', color: '#60A5FA', fontWeight: 700, fontSize: '0.7rem', height: 20 }} />
                                            </TableCell>
                                            <TableCell sx={{ border: 'none', py: 1 }}>
                                                <Chip label={r.polePosition} size="small" sx={{ bgcolor: 'rgba(168,85,247,0.15)', color: '#C084FC', fontWeight: 700, fontSize: '0.7rem', height: 20 }} />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default Dashboard;
