import React, { useState, useEffect, useMemo } from 'react';
import apiClient from './api';
import { 
  ThemeProvider, createTheme, CssBaseline, Box, Container, Typography, 
  Paper, Grid, Button, Select, MenuItem, FormControl, InputLabel, 
  Tabs, Tab, Chip, Stack, CircularProgress, useMediaQuery
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { BarChart, LineChart } from '@mui/x-charts';
import { Users, Timer, Activity, ChevronRight, BarChart3, RefreshCw } from 'lucide-react';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#3b82f6' },
    secondary: { main: '#ef4444' },
    background: { default: '#0b0f1a', paper: '#161d2f' },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 900, letterSpacing: '-0.05em', textTransform: 'uppercase', fontStyle: 'italic' },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 12, textTransform: 'none', fontWeight: 700 },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { borderRadius: 16, border: '1px solid rgba(255, 255, 255, 0.05)' },
      },
    },
  },
});

function App() {
  const [meetings, setMeetings] = useState([]);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [drivers, setDrivers] = useState([]);
  const [selectedDrivers, setSelectedDrivers] = useState([]);
  const [lapData, setLapData] = useState([]);
  const [telemetryData, setTelemetryData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [subTab, setSubTab] = useState(0);
  const [isLive, setIsLive] = useState(false);

  const isMobile = useMediaQuery(darkTheme.breakpoints.down('md'));

  // Load initial data
  useEffect(() => {
    const fetchInitial = async () => {
      try {
        const data = await apiClient.getLatestMeeting();
        setMeetings(data);
        if (data.length > 0) setSelectedMeeting(data[0]);
      } catch (err) {
        console.error(err);
      }
    };
    fetchInitial();
  }, []);

  // Load sessions when meeting changes
  useEffect(() => {
    if (selectedMeeting) {
      apiClient.getSessions(selectedMeeting.meeting_key).then(data => {
        setSessions(data);
        if (data.length > 0) setSelectedSession(data.find(s => s.session_name === 'Race') || data[0]);
      });
    }
  }, [selectedMeeting]);

  // Load drivers when session changes
  useEffect(() => {
    if (selectedSession) {
      apiClient.getDrivers(selectedSession.session_key).then(data => {
        setDrivers(data);
        setSelectedDrivers([]);
      });
    }
  }, [selectedSession]);

  // Polling for live updates
  useEffect(() => {
    let interval;
    if (isLive && selectedDrivers.length === 2 && selectedSession) {
      interval = setInterval(() => {
        compareDrivers(true);
      }, 10000);
    }
    return () => clearInterval(interval);
  }, [isLive, selectedDrivers, selectedSession]);

  const compareDrivers = async (isBackground = false) => {
    if (selectedDrivers.length < 2) return;
    if (!isBackground) setLoading(true);
    try {
      const [laps1, laps2, tel1, tel2] = await Promise.all([
        apiClient.getLaps(selectedSession.session_key, selectedDrivers[0].driver_number),
        apiClient.getLaps(selectedSession.session_key, selectedDrivers[1].driver_number),
        apiClient.getTelemetry(selectedSession.session_key, selectedDrivers[0].driver_number),
        apiClient.getTelemetry(selectedSession.session_key, selectedDrivers[1].driver_number)
      ]);

      const maxLaps = Math.min(laps1.length, laps2.length, 20);
      const processedLaps = [];
      for (let i = 0; i < maxLaps; i++) {
        processedLaps.push({
          id: i,
          lap: laps1[i].lap_number,
          driver1: laps1[i].lap_duration,
          driver2: laps2[i].lap_duration
        });
      }
      setLapData(processedLaps);

      const samples = 100;
      const step1 = Math.floor(tel1.length / samples) || 1;
      const step2 = Math.floor(tel2.length / samples) || 1;
      const processedTel = [];
      for (let i = 0; i < samples; i++) {
        processedTel.push({
          id: i,
          index: i,
          d1_speed: tel1[i * step1]?.speed,
          d2_speed: tel2[i * step2]?.speed,
          d1_throttle: tel1[i * step1]?.throttle,
          d2_throttle: tel2[i * step2]?.throttle,
          d1_rpm: tel1[i * step1]?.rpm,
          d2_rpm: tel2[i * step2]?.rpm,
          d1_gear: tel1[i * step1]?.n_gear,
          d2_gear: tel2[i * step2]?.n_gear,
        });
      }
      setTelemetryData(processedTel);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const driverColumns = [
    { field: 'driver_number', headerName: '#', width: 70 },
    { field: 'full_name', headerName: 'Driver', flex: 1 },
    { field: 'team_name', headerName: 'Team', flex: 1, renderCell: (params) => (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: `#${params.row.team_colour || '94a3b8'}` }} />
        {params.value}
      </Box>
    )},
  ];

  const handleSelectionModelChange = (newSelection) => {
    if (newSelection.length > 2) {
      return; // Handled by DataGrid's internal logic usually, but we want exactly 2
    }
    const selected = drivers.filter(d => newSelection.includes(d.driver_number));
    setSelectedDrivers(selected);
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 6, display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', lg: 'center' }, gap: 3 }}>
          <Box>
            <Stack direction="row" spacing={2} alignItems="center">
              <Paper sx={{ px: 1.5, py: 0.5, bgcolor: 'error.main', color: 'white', fontWeight: 900, fontStyle: 'italic', fontSize: '1.5rem' }}>F1</Paper>
              <Typography variant="h4" component="h1">Analysis <Box component="span" sx={{ color: 'error.main' }}>Hub</Box></Typography>
            </Stack>
            <Typography variant="overline" sx={{ color: 'text.secondary', fontWeight: 700, letterSpacing: 2 }}>Professional Telemetry & Strategy Insights</Typography>
          </Box>

          <Paper elevation={0} sx={{ p: 1, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', bgcolor: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(10px)' }}>
            <Button 
              variant={isLive ? "contained" : "outlined"} 
              color={isLive ? "error" : "primary"}
              onClick={() => setIsLive(!isLive)}
              startIcon={<RefreshCw size={16} className={isLive ? 'animate-spin' : ''} />}
              sx={{ px: 3 }}
            >
              {isLive ? 'LIVE' : 'CONNECT LIVE'}
            </Button>
            
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel>Meeting</InputLabel>
              <Select
                value={selectedMeeting?.meeting_key || ''}
                label="Meeting"
                onChange={(e) => setSelectedMeeting(meetings.find(m => m.meeting_key === e.target.value))}
              >
                {meetings.map(m => <MenuItem key={m.meeting_key} value={m.meeting_key}>{m.meeting_name}</MenuItem>)}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Session</InputLabel>
              <Select
                value={selectedSession?.session_key || ''}
                label="Session"
                onChange={(e) => setSelectedSession(sessions.find(s => s.session_key === e.target.value))}
              >
                {sessions.map(s => <MenuItem key={s.session_key} value={s.session_key}>{s.session_name}</MenuItem>)}
              </Select>
            </FormControl>
          </Paper>
        </Box>

        <Grid container spacing={4}>
          {/* Sidebar */}
          <Grid item xs={12} lg={3}>
            <Paper sx={{ p: 3, height: '100%' }}>
              <Typography variant="h6" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Users size={20} color={darkTheme.palette.primary.main} /> Select 2 Drivers
              </Typography>
              <Box sx={{ height: 500, width: '100%' }}>
                <DataGrid
                  rows={drivers}
                  columns={driverColumns}
                  getRowId={(row) => row.driver_number}
                  checkboxSelection
                  disableRowSelectionOnClick
                  onRowSelectionModelChange={handleSelectionModelChange}
                  rowSelectionModel={selectedDrivers.map(d => d.driver_number)}
                  density="compact"
                  hideFooter
                  sx={{ 
                    border: 'none',
                    '& .MuiDataGrid-row:hover': { bgcolor: 'rgba(255,255,255,0.05)' },
                    '& .MuiDataGrid-cell:focus': { outline: 'none' }
                  }}
                />
              </Box>
              <Button 
                fullWidth 
                variant="contained" 
                size="large"
                disabled={selectedDrivers.length < 2 || loading}
                onClick={() => compareDrivers()}
                sx={{ mt: 3, py: 1.5 }}
                endIcon={loading ? <CircularProgress size={20} color="inherit" /> : <ChevronRight size={20} />}
              >
                {loading ? 'Processing...' : 'Analyze Comparison'}
              </Button>
            </Paper>
          </Grid>

          {/* Main Content */}
          <Grid item xs={12} lg={9}>
            {selectedDrivers.length === 2 && lapData.length > 0 ? (
              <Stack spacing={3}>
                <Paper sx={{ bgcolor: 'transparent', border: 'none' }}>
                  <Tabs value={activeTab} onChange={(e, v) => { setActiveTab(v); setSubTab(0); }} sx={{ borderBottom: 1, borderColor: 'divider' }}>
                    <Tab icon={<BarChart3 size={18} />} label="Comparison" iconPosition="start" />
                    <Tab icon={<Timer size={18} />} label="Lap Times" iconPosition="start" />
                    <Tab icon={<Activity size={18} />} label="Telemetry" iconPosition="start" />
                  </Tabs>
                </Paper>

                {activeTab === 1 && (
                   <Stack direction="row" spacing={1}>
                     <Chip label="Pace Consistency" onClick={() => setSubTab(0)} color={subTab === 0 ? "primary" : "default"} />
                     <Chip label="Lap Trace" onClick={() => setSubTab(1)} color={subTab === 1 ? "primary" : "default"} />
                   </Stack>
                )}

                {activeTab === 2 && (
                   <Stack direction="row" spacing={1}>
                     <Chip label="Speed" onClick={() => setSubTab(0)} color={subTab === 0 ? "primary" : "default"} />
                     <Chip label="Throttle" onClick={() => setSubTab(1)} color={subTab === 1 ? "primary" : "default"} />
                     <Chip label="RPM & Gear" onClick={() => setSubTab(2)} color={subTab === 2 ? "primary" : "default"} />
                   </Stack>
                )}

                <Paper sx={{ p: 4, minHeight: 600 }}>
                  {activeTab === 0 && (
                    <Box>
                      <Grid container spacing={3}>
                        {selectedDrivers.map((d, idx) => (
                          <Grid item xs={12} md={6} key={d.driver_number}>
                            <Paper variant="outlined" sx={{ p: 3, position: 'relative', overflow: 'hidden', bgcolor: 'rgba(255,255,255,0.02)' }}>
                              <Typography variant="h1" sx={{ position: 'absolute', top: -10, right: 10, opacity: 0.05, fontSize: '6rem' }}>{d.driver_number}</Typography>
                              <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
                                <Box sx={{ width: 4, height: 40, bgcolor: `#${d.team_colour || (idx === 0 ? '3b82f6' : 'ef4444')}`, borderRadius: 2 }} />
                                <Box>
                                  <Typography variant="h5" fontWeight={800}>{d.full_name}</Typography>
                                  <Typography variant="caption" color="text.secondary" sx={{ letterSpacing: 1.5, textTransform: 'uppercase' }}>{d.team_name}</Typography>
                                </Box>
                              </Stack>
                              <Grid container spacing={2}>
                                <Grid item xs={6}>
                                   <Paper sx={{ p: 1.5, textAlign: 'center', bgcolor: 'background.default' }}>
                                      <Typography variant="caption" color="text.secondary">NO.</Typography>
                                      <Typography variant="h6" sx={{ fontFamily: 'monospace' }}>{d.driver_number}</Typography>
                                   </Paper>
                                </Grid>
                                <Grid item xs={6}>
                                   <Paper sx={{ p: 1.5, textAlign: 'center', bgcolor: 'background.default' }}>
                                      <Typography variant="caption" color="text.secondary">STATUS</Typography>
                                      <Typography variant="h6" color="success.main" fontWeight={700}>Active</Typography>
                                   </Paper>
                                </Grid>
                              </Grid>
                            </Paper>
                          </Grid>
                        ))}
                      </Grid>

                      <Box sx={{ mt: 6, height: 400 }}>
                        <Typography variant="h6" gutterBottom fontWeight={700}>Lap Time Stability</Typography>
                        <BarChart
                          dataset={lapData}
                          xAxis={[{ scaleType: 'band', dataKey: 'lap', label: 'Lap Number' }]}
                          series={[
                            { dataKey: 'driver1', label: selectedDrivers[0].last_name, color: `#${selectedDrivers[0].team_colour || '3b82f6'}` },
                            { dataKey: 'driver2', label: selectedDrivers[1].last_name, color: `#${selectedDrivers[1].team_colour || 'ef4444'}` },
                          ]}
                          slotProps={{ legend: { direction: 'row', position: { vertical: 'top', horizontal: 'right' } } }}
                        />
                      </Box>
                    </Box>
                  )}

                  {activeTab === 1 && (
                    <Box sx={{ height: 500 }}>
                      <Typography variant="h6" gutterBottom fontWeight={700}>
                        {subTab === 0 ? 'Pace Consistency' : 'Lap Time Trace'}
                      </Typography>
                      {subTab === 0 ? (
                        <BarChart
                          dataset={lapData}
                          xAxis={[{ scaleType: 'band', dataKey: 'lap' }]}
                          series={[
                            { dataKey: 'driver1', label: selectedDrivers[0].last_name, color: `#${selectedDrivers[0].team_colour || '3b82f6'}` },
                            { dataKey: 'driver2', label: selectedDrivers[1].last_name, color: `#${selectedDrivers[1].team_colour || 'ef4444'}` },
                          ]}
                        />
                      ) : (
                        <LineChart
                          dataset={lapData}
                          xAxis={[{ dataKey: 'lap' }]}
                          series={[
                            { dataKey: 'driver1', label: selectedDrivers[0].last_name, color: `#${selectedDrivers[0].team_colour || '3b82f6'}`, curve: 'monotoneX' },
                            { dataKey: 'driver2', label: selectedDrivers[1].last_name, color: `#${selectedDrivers[1].team_colour || 'ef4444'}`, curve: 'monotoneX' },
                          ]}
                        />
                      )}
                    </Box>
                  )}

                  {activeTab === 2 && (
                    <Box sx={{ height: 500 }}>
                      <Typography variant="h6" gutterBottom fontWeight={700}>
                        {subTab === 0 ? 'Speed Trace (KM/H)' : subTab === 1 ? 'Throttle Input (%)' : 'Engine Performance (RPM)'}
                      </Typography>
                      <LineChart
                        dataset={telemetryData}
                        xAxis={[{ dataKey: 'index', label: 'Session Sample' }]}
                        series={[
                          { 
                            dataKey: subTab === 0 ? 'd1_speed' : subTab === 1 ? 'd1_throttle' : 'd1_rpm', 
                            label: selectedDrivers[0].last_name, 
                            color: `#${selectedDrivers[0].team_colour || '3b82f6'}`,
                            curve: subTab === 1 ? 'stepAfter' : 'monotoneX'
                          },
                          { 
                            dataKey: subTab === 0 ? 'd2_speed' : subTab === 1 ? 'd2_throttle' : 'd2_rpm', 
                            label: selectedDrivers[1].last_name, 
                            color: `#${selectedDrivers[1].team_colour || 'ef4444'}`,
                            curve: subTab === 1 ? 'stepAfter' : 'monotoneX'
                          },
                        ]}
                      />
                    </Box>
                  )}
                </Paper>
              </Stack>
            ) : (
              <Paper sx={{ height: '100%', minHeight: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', bgcolor: 'rgba(255,255,255,0.01)', border: '2px dashed rgba(255,255,255,0.1)' }}>
                <Activity size={64} style={{ opacity: 0.2, marginBottom: 24 }} />
                <Typography variant="h5" color="text.secondary" fontWeight={700}>Ready to Analyze</Typography>
                <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 400, textAlign: 'center', mt: 1 }}>
                  Select two drivers from the sidebar and click "Analyze Comparison" to generate professional telemetry visualizations.
                </Typography>
              </Paper>
            )}
          </Grid>
        </Grid>
      </Container>
    </ThemeProvider>
  );
}

export default App;
