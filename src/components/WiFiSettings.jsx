import * as React from 'react';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import WifiIcon from '@mui/icons-material/Wifi';
import WifiOffIcon from '@mui/icons-material/WifiOff';
import RefreshIcon from '@mui/icons-material/Refresh';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import InputAdornment from '@mui/material/InputAdornment';

export default function WiFiSettings() {
  const [ssid, setSsid] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [ipAddress] = React.useState('192.168.1.100');
  const [connected, setConnected] = React.useState(false);
  const [scanning, setScanning] = React.useState(false);

  const handleConnect = () => {
    console.log('Connecting to WiFi...');
    // Add WiFi connection logic here
  };

  const handleScan = () => {
    setScanning(true);
    setTimeout(() => setScanning(false), 2000);
  };

  return (
    <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3, background: (theme) => theme.palette.background.card, border: '1.5px solid #23242b', boxShadow: 'none' }}>
      <Box display="flex" alignItems="center" gap={1} mb={2}>
        <WifiIcon sx={{ color: '#3fa7ff', fontSize: 22 }} />
        <Typography variant="h6" fontWeight={700} color="#fff" fontSize={17} letterSpacing={-0.5}>
          WiFi Configuration
        </Typography>
        <Chip
          icon={<FiberManualRecordIcon sx={{ color: connected ? '#00c48c' : '#ff4d4f', fontSize: 16, ml: 0.5 }} />}
          label={connected ? 'Connected' : 'Disconnected'}
          size="small"
          sx={{
            ml: 'auto',
            fontWeight: 700,
            bgcolor: connected ? 'rgba(0,196,140,0.12)' : 'rgba(255,77,79,0.12)',
            color: connected ? '#00c48c' : '#ff4d4f',
            px: 1.2,
            fontSize: 13,
            border: 'none',
          }}
        />
      </Box>

      {connected && (
        <Box sx={{ background: '#181a20', borderRadius: 2, p: 2, mb: 2, border: '1px solid #23242b' }}>
          <Typography variant="caption" color="#3fa7ff" fontWeight={600} fontSize={12} mb={0.5} display="block">
            Current IP Address
          </Typography>
          <Typography variant="h6" color="#3fa7ff" fontWeight={700} fontSize={18}>{ipAddress}</Typography>
        </Box>
      )}

      <Box mb={2}>
        <Box display="flex" alignItems="center" gap={1} mb={1}>
          <Typography variant="body2" color="#b0b3c0" fontWeight={600} fontSize={14}>
            Network SSID
          </Typography>
          <IconButton 
            size="small" 
            onClick={handleScan}
            disabled={scanning}
            sx={{ ml: 'auto', color: '#a259ff', '&:hover': { bgcolor: 'rgba(162,89,255,0.1)' } }}
          >
            <RefreshIcon fontSize="small" sx={{ animation: scanning ? 'spin 1s linear infinite' : 'none' }} />
          </IconButton>
        </Box>
        <TextField
          fullWidth
          placeholder="Enter WiFi SSID"
          value={ssid}
          onChange={(e) => setSsid(e.target.value)}
          sx={{
            '& .MuiOutlinedInput-root': {
              bgcolor: '#181a20',
              borderRadius: 2,
              '& fieldset': { borderColor: '#23242b' },
              '&:hover fieldset': { borderColor: '#a259ff' },
              '&.Mui-focused fieldset': { borderColor: '#a259ff' },
            },
            '& .MuiInputBase-input': { color: '#fff', fontWeight: 600 },
          }}
        />
      </Box>

      <Box mb={3}>
        <Typography variant="body2" color="#b0b3c0" fontWeight={600} fontSize={14} mb={1}>
          Password
        </Typography>
        <TextField
          fullWidth
          type={showPassword ? 'text' : 'password'}
          placeholder="Enter WiFi Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  onClick={() => setShowPassword(!showPassword)}
                  edge="end"
                  sx={{ color: '#b0b3c0' }}
                >
                  {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                </IconButton>
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              bgcolor: '#181a20',
              borderRadius: 2,
              '& fieldset': { borderColor: '#23242b' },
              '&:hover fieldset': { borderColor: '#a259ff' },
              '&.Mui-focused fieldset': { borderColor: '#a259ff' },
            },
            '& .MuiInputBase-input': { color: '#fff', fontWeight: 600 },
          }}
        />
      </Box>

      <Box display="flex" gap={1.5}>
        <Button
          variant="contained"
          fullWidth
          onClick={handleConnect}
          startIcon={<WifiIcon />}
          sx={{
            bgcolor: '#a259ff',
            color: '#fff',
            fontWeight: 700,
            py: 1.2,
            fontSize: 15,
            '&:hover': { bgcolor: '#8a47d9' },
          }}
        >
          Connect to WiFi
        </Button>
        {connected && (
          <Button
            variant="outlined"
            onClick={() => setConnected(false)}
            startIcon={<WifiOffIcon />}
            sx={{
              color: '#ff4d4f',
              borderColor: 'rgba(255,77,79,0.3)',
              fontWeight: 700,
              py: 1.2,
              px: 3,
              '&:hover': { borderColor: '#ff4d4f', bgcolor: 'rgba(255,77,79,0.08)' },
            }}
          >
            Disconnect
          </Button>
        )}
      </Box>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </Paper>
  );
}
