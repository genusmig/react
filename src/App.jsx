import JogControls from './components/JogControls';
import WiFiSettings from './components/WiFiSettings';
import SystemSettings from './components/SystemSettings';
import GCodeFileManager from './components/GCodeFileManager';

import * as React from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import '@fontsource/inter/index.css';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import { useTheme } from '@mui/material/styles';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import SettingsIcon from '@mui/icons-material/SettingsOutlined';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNewOutlined';
import WarningIcon from '@mui/icons-material/WarningAmberRounded';

import MachineStatusPanel from './components/MachineStatusPanel';
import GCodeStreamer from './components/GCodeStreamer';
import ConsoleLog from './components/ConsoleLog';
import SystemMonitor from './components/SystemMonitor';


const getTheme = (mode) => createTheme({
  palette: {
    mode,
    primary: { main: '#ffb300' },
    secondary: { main: '#a259ff' },
    error: { main: '#ff4d4f' },
    success: { main: '#00c48c' },
    warning: { main: '#ffb300' },
    info: { main: '#00bcd4' },
    background: {
      default: '#181a20',
      paper: '#23242b',
      sidebar: '#181a20',
      card: '#23242b',
    },
    text: {
      primary: '#fff',
      secondary: '#b0b3c0',
      disabled: '#666',
    },
    divider: 'rgba(255,255,255,0.08)'
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'Inter, Roboto, Arial, sans-serif',
    button: { fontWeight: 700, letterSpacing: 0.5, textTransform: 'none' },
    h6: { fontWeight: 700, fontSize: 18 },
    h5: { fontWeight: 700, fontSize: 20 },
    body2: { fontWeight: 500 },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          boxShadow: 'none',
          borderRadius: 12,
          border: '1.5px solid rgba(255,255,255,0.07)',
          backgroundImage: 'none',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 700,
          boxShadow: 'none',
          textTransform: 'none',
        },
        contained: {
          boxShadow: 'none',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 700,
        },
      },
    },
  },
});

function App() {
  const theme = React.useMemo(() => getTheme('dark'), []);
  const muiTheme = useTheme();

  const [tab, setTab] = React.useState(0);

  // Use useTheme for responsive grid
  const gridStyles = {
    px: { xs: 0.5, sm: 2 },
    maxWidth: { xs: '100vw', md: '66vw' },
    width: '100%',
    overflowX: 'hidden',
    display: 'grid',
    gridTemplateColumns: 'minmax(340px, 400px) minmax(340px, 1fr)',
    gridAutoRows: 'min-content',
    gap: 2,
    alignItems: 'start',
    [muiTheme.breakpoints.down(1100)]: {
      maxWidth: '100vw',
      gridTemplateColumns: '1fr',
    },
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', background: theme.palette.background.default }}>
        {/* Top Navigation Bar */}
        <Box sx={{ width: { xs: '100vw', md: '66vw' }, mx: 'auto' }}>
          <AppBar position="static" color="transparent" elevation={0} sx={{ borderBottom: '1.5px solid #23242b', background: 'rgba(24,26,32,0.98)', px: 0, width: '100%' }}>
            <Toolbar sx={{ minHeight: 64, px: { xs: 1, sm: 3 } }}>
              {/* Logo and Title */}
              <Avatar sx={{ bgcolor: '#ffb300', color: '#181a20', fontWeight: 900, mr: { xs: 1, sm: 2 }, width: 36, height: 36, fontSize: 20 }}>L</Avatar>
              <Typography variant="h6" fontWeight={800} color="#fff" sx={{ letterSpacing: -1, mr: { xs: 1, sm: 4 }, display: { xs: 'none', sm: 'block' } }}>
                LaserCNC
                <Typography component="span" variant="caption" color="#b0b3c0" sx={{ fontWeight: 500, ml: 1 }}>
                  Control Panel
                </Typography>
              </Typography>
              <Box sx={{ flexGrow: 1 }} />
              {/* Tabs on the right */}
              <Tabs value={tab} onChange={(_, v) => setTab(v)} textColor="inherit" TabIndicatorProps={{ style: { background: '#a259ff', height: 3, borderRadius: 2 } }} sx={{ minHeight: 40 }}>
                <Tab label={<span style={{ fontWeight: 700, fontSize: 15 }}>Control</span>} sx={{ color: '#fff', minHeight: 40, minWidth: 80 }} />
                <Tab label={<span style={{ fontWeight: 700, fontSize: 15 }}>Config</span>} sx={{ color: '#fff', minHeight: 40, minWidth: 80 }} />
              </Tabs>
            </Toolbar>
          </AppBar>
        </Box>
        {/* Center dashboard below AppBar */}
        <Box sx={{
          width: '100vw',
          minHeight: 'calc(100vh - 64px)', // 64px is AppBar height
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pt: 3,
        }}>
          {tab === 0 ? (
            // Control Tab
            <Box sx={gridStyles}>
              {/* Left column */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <JogControls />
                <MachineStatusPanel />
                <SystemMonitor />
              </Box>
              {/* Right column */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <GCodeStreamer />
                <GCodeFileManager />
                <ConsoleLog />
              </Box>
            </Box>
          ) : (
            // Config Tab
            <Box sx={gridStyles}>
              {/* Left column */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <WiFiSettings />
              </Box>
              {/* Right column */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <SystemSettings />
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    </ThemeProvider>
  );
}
export default App;
