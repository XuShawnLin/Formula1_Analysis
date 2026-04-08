import React, { useState, useEffect } from 'react';
import apiService from './services/apiService';
import {
    Box, Container, Typography, Select, MenuItem, FormControl,
    AppBar, Toolbar, Drawer, List, ListItem, ListItemButton,
    ListItemIcon, ListItemText, Divider, CircularProgress, Chip,
    Skeleton,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { LayoutDashboard, Users, Activity, Flag, ChevronRight } from 'lucide-react';

import Dashboard        from './pages/Dashboard';
import DriverComparison from './pages/DriverComparison';
import TelemetryViewer  from './pages/TelemetryViewer';
import RaceAnalysis     from './pages/RaceAnalysis';

const DRAWER_WIDTH = 264;

const NAV_ITEMS = [
    { id: 'dashboard',  label: 'Dashboard',        icon: <LayoutDashboard size={18} /> },
    { id: 'comparison', label: 'Driver Comparison', icon: <Users size={18} />           },
    { id: 'telemetry',  label: 'Telemetry Viewer',  icon: <Activity size={18} />        },
    { id: 'race',       label: 'Race Analysis',      icon: <Flag size={18} />            },
];

function App() {
    const [meetings,        setMeetings]        = useState([]);
    const [selectedMeeting, setSelectedMeeting] = useState(null);
    const [sessions,        setSessions]        = useState([]);
    const [selectedSession, setSelectedSession] = useState(null);
    const [drivers,         setDrivers]         = useState([]);
    const [selectedDrivers, setSelectedDrivers] = useState([]);
    const [activePage,      setActivePage]      = useState('dashboard');
    const [loadingInit,     setLoadingInit]     = useState(true);
    const [year,            setYear]            = useState(2024);

    // Load meetings when year changes
    useEffect(() => {
        setLoadingInit(true);
        apiService.getMeetings(year).then(data => {
            const sorted = [...(data || [])].reverse();
            setMeetings(sorted);
            if (sorted.length > 0) setSelectedMeeting(sorted[0]);
        }).finally(() => setLoadingInit(false));
    }, [year]);

    // Load sessions when meeting changes
    useEffect(() => {
        if (!selectedMeeting) return;
        setSessions([]);
        setSelectedSession(null);
        apiService.getSessions(selectedMeeting.meeting_key).then(data => {
            const list = data || [];
            setSessions(list);
            const race = list.find(s => s.session_name === 'Race') || list[0] || null;
            setSelectedSession(race);
        });
    }, [selectedMeeting]);

    // Load drivers when session changes
    useEffect(() => {
        if (!selectedSession) return;
        apiService.getDrivers(selectedSession.session_key).then(data => {
            setDrivers(data || []);
            setSelectedDrivers([]);
        });
    }, [selectedSession]);

    const renderPage = () => {
        const props = {
            sessionKey:      selectedSession?.session_key,
            selectedDrivers,
            drivers,
            sessions,
            onDriversChange: setSelectedDrivers,
        };
        switch (activePage) {
            case 'comparison': return <DriverComparison {...props} />;
            case 'telemetry':  return <TelemetryViewer  {...props} />;
            case 'race':       return <RaceAnalysis      {...props} />;
            default:           return <Dashboard        {...props} />;
        }
    };

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
            {/* ── AppBar ──────────────────────────────────────────────────── */}
            <AppBar position="fixed" elevation={0} sx={{ zIndex: t => t.zIndex.drawer + 1 }}>
                <Toolbar sx={{ justifyContent: 'space-between', minHeight: 56, px: 2 }}>
                    {/* Logo */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box sx={{
                            width: 30, height: 30,
                            background: 'linear-gradient(135deg, #E8002D 0%, #B8001F 100%)',
                            borderRadius: 1,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontWeight: 900, fontStyle: 'italic', fontSize: '0.85rem', color: '#fff',
                            letterSpacing: '-0.02em', flexShrink: 0,
                            userSelect: 'none',
                        }}>F1</Box>
                        <Box>
                            <Typography sx={{ fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase', fontSize: '0.95rem', lineHeight: 1, color: '#F0F4FF' }}>
                                Analysis&nbsp;<Box component="span" sx={{ color: 'primary.main' }}>Hub</Box>
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1, fontSize: '0.62rem', fontWeight: 600 }}>
                                Powered by OpenF1
                            </Typography>
                        </Box>
                    </Box>

                    {/* Selectors */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                        {/* Year */}
                        <FormControl size="small">
                            <Select value={year} onChange={e => setYear(e.target.value)} sx={{ minWidth: 80, fontSize: '0.85rem' }}>
                                {[2025, 2024, 2023, 2022].map(y => (
                                    <MenuItem key={y} value={y} sx={{ fontSize: '0.85rem' }}>{y}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {/* Meeting */}
                        <FormControl size="small">
                            <Select
                                value={selectedMeeting?.meeting_key ?? ''}
                                onChange={e => setSelectedMeeting(meetings.find(m => m.meeting_key === e.target.value))}
                                sx={{ minWidth: 210, fontSize: '0.85rem' }}
                                displayEmpty
                                renderValue={v => {
                                    if (!v) return <Typography variant="body2" color="text.secondary">Select Race</Typography>;
                                    return meetings.find(m => m.meeting_key === v)?.meeting_name ?? '';
                                }}
                            >
                                {meetings.map(m => (
                                    <MenuItem key={m.meeting_key} value={m.meeting_key} sx={{ fontSize: '0.85rem' }}>
                                        {m.meeting_name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {/* Session */}
                        <FormControl size="small">
                            <Select
                                value={selectedSession?.session_key ?? ''}
                                onChange={e => setSelectedSession(sessions.find(s => s.session_key === e.target.value))}
                                sx={{ minWidth: 130, fontSize: '0.85rem' }}
                                displayEmpty
                                renderValue={v => {
                                    if (!v) return <Typography variant="body2" color="text.secondary">Session</Typography>;
                                    return sessions.find(s => s.session_key === v)?.session_name ?? '';
                                }}
                            >
                                {sessions.map(s => (
                                    <MenuItem key={s.session_key} value={s.session_key} sx={{ fontSize: '0.85rem' }}>
                                        {s.session_name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {loadingInit && <CircularProgress size={18} thickness={4} />}
                    </Box>
                </Toolbar>
            </AppBar>

            {/* ── Sidebar ─────────────────────────────────────────────────── */}
            <Drawer
                variant="permanent"
                sx={{
                    width: DRAWER_WIDTH,
                    flexShrink: 0,
                    [`& .MuiDrawer-paper`]: { width: DRAWER_WIDTH, boxSizing: 'border-box' },
                }}
            >
                <Toolbar sx={{ minHeight: 56 }} />
                <Box sx={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 56px)', overflow: 'hidden' }}>
                    {/* Navigation links */}
                    <Box sx={{ p: 1.5 }}>
                        <Typography variant="overline" sx={{ px: 1.5, color: 'text.disabled', fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.12em' }}>
                            Navigation
                        </Typography>
                        <List dense disablePadding sx={{ mt: 0.5 }}>
                            {NAV_ITEMS.map(item => (
                                <ListItem key={item.id} disablePadding sx={{ mb: 0.25 }}>
                                    <ListItemButton
                                        selected={activePage === item.id}
                                        onClick={() => setActivePage(item.id)}
                                        sx={{ borderRadius: 1.5, py: 0.8 }}
                                    >
                                        <ListItemIcon sx={{ minWidth: 34, color: activePage === item.id ? '#fff' : 'text.secondary' }}>
                                            {item.icon}
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={item.label}
                                            primaryTypographyProps={{ fontWeight: 600, fontSize: '0.875rem' }}
                                        />
                                        {activePage === item.id && <ChevronRight size={14} style={{ opacity: 0.5 }} />}
                                    </ListItemButton>
                                </ListItem>
                            ))}
                        </List>
                    </Box>

                    <Divider />

                    {/* Driver selector */}
                    <Box sx={{ flex: 1, p: 1.5, overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 1, mb: 0.5 }}>
                            <Typography variant="overline" sx={{ color: 'text.disabled', fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.12em' }}>
                                Select Drivers
                            </Typography>
                            {selectedDrivers.length > 0 && (
                                <Chip
                                    label={selectedDrivers.length}
                                    size="small"
                                    sx={{ bgcolor: 'rgba(232,0,45,0.2)', color: '#E8002D', fontWeight: 800, height: 18, fontSize: '0.7rem', '& .MuiChip-label': { px: 0.8 } }}
                                />
                            )}
                        </Box>
                        <Box sx={{ flex: 1, mt: 0.5, overflow: 'hidden', minHeight: 0 }}>
                            {drivers.length === 0 ? (
                                <Box sx={{ px: 1 }}>
                                    {Array.from({ length: 8 }).map((_, i) => (
                                        <Skeleton key={i} height={32} sx={{ mb: 0.25, borderRadius: 1, transform: 'none' }} />
                                    ))}
                                </Box>
                            ) : (
                                <DataGrid
                                    rows={drivers.map(d => ({ ...d, id: d.driver_number }))}
                                    columns={[
                                        {
                                            field: 'full_name',
                                            headerName: 'Driver',
                                            flex: 1,
                                            renderCell: params => (
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, height: '100%' }}>
                                                    <Box sx={{ width: 3, height: 20, bgcolor: `#${params.row.team_colour || '666666'}`, borderRadius: 1, flexShrink: 0 }} />
                                                    <Box>
                                                        <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.2, fontSize: '0.8rem' }}>
                                                            {params.row.last_name}
                                                        </Typography>
                                                        <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.6rem', lineHeight: 1 }}>
                                                            #{params.row.driver_number}
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                            ),
                                        },
                                    ]}
                                    checkboxSelection
                                    onRowSelectionModelChange={ids => {
                                        setSelectedDrivers(drivers.filter(d => ids.includes(d.driver_number)));
                                    }}
                                    rowSelectionModel={selectedDrivers.map(d => d.driver_number)}
                                    density="compact"
                                    hideFooter
                                    disableColumnMenu
                                    sx={{
                                        border: 'none',
                                        height: '100%',
                                        '& .MuiDataGrid-columnHeaders': { display: 'none' },
                                        '& .MuiDataGrid-virtualScroller': { marginTop: '0 !important' },
                                        '& .MuiDataGrid-cell':           { border: 'none', px: 0.5, py: 0 },
                                        '& .MuiDataGrid-row':            { border: 'none' },
                                        '& .MuiCheckbox-root':           { padding: '4px' },
                                    }}
                                />
                            )}
                        </Box>
                    </Box>
                </Box>
            </Drawer>

            {/* ── Main ────────────────────────────────────────────────────── */}
            <Box component="main" sx={{ flexGrow: 1, minWidth: 0 }}>
                <Toolbar sx={{ minHeight: 56 }} />
                <Container maxWidth="xl" sx={{ py: 3 }}>
                    {renderPage()}
                </Container>
            </Box>
        </Box>
    );
}

export default App;
