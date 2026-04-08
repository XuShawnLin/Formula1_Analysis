import { createTheme } from '@mui/material/styles';

const theme = createTheme({
    palette: {
        mode: 'dark',
        primary:    { main: '#E8002D', dark: '#B8001F', light: '#FF3355' },
        secondary:  { main: '#3671C6', dark: '#2658A8', light: '#5890E0' },
        background: { default: '#080C14', paper: '#12192B' },
        divider: 'rgba(255,255,255,0.07)',
        text: {
            primary:   '#F0F4FF',
            secondary: '#7B8AB0',
            disabled:  '#3D4B66',
        },
        success: { main: '#22C55E' },
        warning: { main: '#F59E0B' },
        error:   { main: '#EF4444' },
        info:    { main: '#3B82F6' },
    },

    typography: {
        fontFamily: '"Inter", "Helvetica Neue", "Arial", sans-serif',
        h1: { fontWeight: 900, letterSpacing: '-0.04em', textTransform: 'uppercase', fontStyle: 'italic' },
        h2: { fontWeight: 800, letterSpacing: '-0.03em' },
        h3: { fontWeight: 700, letterSpacing: '-0.02em' },
        h4: { fontWeight: 700 },
        h5: { fontWeight: 700 },
        h6: { fontWeight: 700 },
        subtitle1: { fontWeight: 600 },
        subtitle2: { fontWeight: 600 },
        overline: { fontWeight: 700, letterSpacing: '0.12em' },
    },

    shape: { borderRadius: 8 },

    components: {
        MuiCssBaseline: {
            styleOverrides: `
                ::-webkit-scrollbar { width: 6px; height: 6px; }
                ::-webkit-scrollbar-track { background: #080C14; }
                ::-webkit-scrollbar-thumb { background: #1E2D4A; border-radius: 3px; }
                ::-webkit-scrollbar-thumb:hover { background: #2D4470; }
            `,
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 6,
                    textTransform: 'none',
                    fontWeight: 700,
                    letterSpacing: '0.02em',
                },
                containedPrimary: {
                    background: 'linear-gradient(135deg, #E8002D 0%, #B8001F 100%)',
                    '&:hover': { background: 'linear-gradient(135deg, #FF3355 0%, #E8002D 100%)' },
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                    backgroundColor: '#12192B',
                    border: '1px solid rgba(255,255,255,0.06)',
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                    backgroundColor: '#12192B',
                    border: '1px solid rgba(255,255,255,0.06)',
                },
            },
        },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    backgroundColor: '#0B1120',
                    border: 'none',
                    borderRight: '1px solid rgba(255,255,255,0.06)',
                },
            },
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundColor: '#0B1120',
                    borderBottom: '1px solid rgba(255,255,255,0.06)',
                },
            },
        },
        MuiListItemButton: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    '&.Mui-selected': {
                        backgroundColor: '#E8002D',
                        '&:hover': { backgroundColor: '#FF3355' },
                        '& .MuiListItemIcon-root': { color: '#fff' },
                        '& .MuiListItemText-primary': { color: '#fff' },
                    },
                    '&:hover': { backgroundColor: 'rgba(255,255,255,0.05)' },
                },
            },
        },
        MuiSelect: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(255,255,255,0.1)',
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(255,255,255,0.2)',
                    },
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: { fontWeight: 700, letterSpacing: '0.02em' },
            },
        },
        MuiDataGrid: {
            styleOverrides: {
                root: {
                    border: 'none',
                    '& .MuiDataGrid-columnHeaders': {
                        backgroundColor: 'rgba(255,255,255,0.03)',
                        borderBottom: '1px solid rgba(255,255,255,0.07)',
                    },
                    '& .MuiDataGrid-cell': {
                        borderBottom: '1px solid rgba(255,255,255,0.04)',
                        '&:focus': { outline: 'none' },
                    },
                    '& .MuiDataGrid-row:hover': {
                        backgroundColor: 'rgba(255,255,255,0.04)',
                    },
                    '& .MuiDataGrid-row.Mui-selected': {
                        backgroundColor: 'rgba(232,0,45,0.08)',
                    },
                },
            },
        },
        MuiTab: {
            styleOverrides: {
                root: {
                    textTransform: 'none',
                    fontWeight: 600,
                    '&.Mui-selected': { color: '#E8002D' },
                },
            },
        },
        MuiTabs: {
            styleOverrides: {
                indicator: { backgroundColor: '#E8002D' },
            },
        },
        MuiDivider: {
            styleOverrides: {
                root: { borderColor: 'rgba(255,255,255,0.07)' },
            },
        },
        MuiTooltip: {
            styleOverrides: {
                tooltip: {
                    backgroundColor: '#1E2D4A',
                    border: '1px solid rgba(255,255,255,0.1)',
                    fontSize: '0.75rem',
                },
            },
        },
    },
});

export default theme;
