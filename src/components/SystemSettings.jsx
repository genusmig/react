import * as React from 'react';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Switch from '@mui/material/Switch';
import FormControl from '@mui/material/FormControl';
import SettingsIcon from '@mui/icons-material/Settings';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

export default function SystemSettings() {
  const [lightburnPort, setLightburnPort] = React.useState('23');
  const [webSocketPort, setWebSocketPort] = React.useState('24');
  const [webSocketServer, setWebSocketServer] = React.useState('localhost');
  const [gpioPin, setGpioPin] = React.useState('8');
  const [serialPort, setSerialPort] = React.useState('/dev/ttyUSB0');
  const [baudRate, setBaudRate] = React.useState('115200');
  const [autoHome, setAutoHome] = React.useState(false);
  const [availablePorts, setAvailablePorts] = React.useState([]);

  const baudRates = ['9600', '19200', '38400', '57600', '115200', '230400', '250000'];
  const [saving, setSaving] = React.useState(false);
  const [toastOpen, setToastOpen] = React.useState(false);
  const [toastMessage, setToastMessage] = React.useState('');
  const [toastSeverity, setToastSeverity] = React.useState('success');

  // Load config on component mount
  React.useEffect(() => {
    const loadConfig = async () => {
      try {
        const response = await fetch('/api/config/load');
        if (response.ok) {
          const { content } = await response.json();
          
          // Parse config.ini content
          const lines = content.split('\n');
          let currentSection = '';
          const devTTYPorts = [];
          
          lines.forEach(line => {
            const trimmed = line.trim();
            
            // Track current section
            if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
              currentSection = trimmed.slice(1, -1);
              return;
            }
            
            if (trimmed && trimmed.includes('=')) {
              const [key, value] = trimmed.split('=').map(s => s.trim());
              
              // Parse DevTTY section for available ports
              if (currentSection === 'DevTTY') {
                devTTYPorts.push(value);
              }
              
              switch(key) {
                case 'LightburnPort':
                  setLightburnPort(value);
                  break;
                case 'WebSocketPort':
                  setWebSocketPort(value);
                  break;
                case 'WebSocketServer':
                  setWebSocketServer(value);
                  break;
                case 'GPIOPin':
                  setGpioPin(value);
                  break;
                case 'Port':
                  setSerialPort(value);
                  break;
                case 'BaudRate':
                  setBaudRate(value);
                  break;
                case 'AutoHomeOnConnect':
                  setAutoHome(value === 'true');
                  break;
              }
            }
          });
          
          // Set available ports
          if (devTTYPorts.length > 0) {
            setAvailablePorts(devTTYPorts);
          }
          
          console.log('Config loaded successfully');
        }
      } catch {
        console.log('No existing config found, using defaults');
      }
    };
    
    loadConfig();
  }, []);

  const generateConfigIni = () => {
    return `[Connection]
LightburnPort=${lightburnPort}
WebSocketPort=${webSocketPort}
WebSocketServer=${webSocketServer}
GPIOPin=${gpioPin}

[Serial]
Port=${serialPort}
BaudRate=${baudRate}

[Settings]
AutoHomeOnConnect=${autoHome ? 'true' : 'false'}
`;
  };

  const handleSave = async () => {
    setSaving(true);
    const configContent = generateConfigIni();
    
    try {
      // Save config.ini to server
      const response = await fetch('/api/config/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: configContent,
          filename: 'config.ini'
        }),
      });
      
      if (response.ok) {
        console.log('Config saved successfully to server');
        setToastMessage('Configuration saved successfully!');
        setToastSeverity('success');
        setToastOpen(true);
      } else {
        console.error('Failed to save config:', await response.text());
        setToastMessage('Failed to save configuration');
        setToastSeverity('error');
        setToastOpen(true);
      }
    } catch (error) {
      console.error('Error saving config:', error);
      setToastMessage('Error saving configuration');
      setToastSeverity('error');
      setToastOpen(true);
    } finally {
      setSaving(false);
    }
  };

  const handleCloseToast = () => {
    setToastOpen(false);
  };

  return (
    <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3, background: (theme) => theme.palette.background.card, border: '1.5px solid #23242b', boxShadow: 'none' }}>
      <Box display="flex" alignItems="center" gap={1} mb={3}>
        <SettingsIcon sx={{ color: '#ffb300', fontSize: 22 }} />
        <Typography variant="h6" fontWeight={700} color="#fff" fontSize={17} letterSpacing={-0.5}>
          System Settings
        </Typography>
      </Box>

      {/* Lightburn, WebSocket, and GPIO PIN */}
      <Box display="flex" gap={2} mb={3} flexDirection={{ xs: 'column', sm: 'row' }}>
        <Box flex={1}>
          <Typography variant="body2" color="#b0b3c0" fontWeight={600} fontSize={14} mb={1}>
            Lightburn
          </Typography>
          <TextField
            fullWidth
            value={lightburnPort}
            onChange={(e) => setLightburnPort(e.target.value)}
            placeholder="23"
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: '#181a20',
                borderRadius: 2,
                '& fieldset': { borderColor: '#23242b' },
                '&:hover fieldset': { borderColor: '#ffb300' },
                '&.Mui-focused fieldset': { borderColor: '#ffb300' },
              },
              '& .MuiInputBase-input': { color: '#fff', fontWeight: 600 },
            }}
          />
        </Box>
        <Box flex={1}>
          <Typography variant="body2" color="#b0b3c0" fontWeight={600} fontSize={14} mb={1}>
            Web Socket
          </Typography>
          <TextField
            fullWidth
            value={webSocketPort}
            onChange={(e) => setWebSocketPort(e.target.value)}
            placeholder="24"
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: '#181a20',
                borderRadius: 2,
                '& fieldset': { borderColor: '#23242b' },
                '&:hover fieldset': { borderColor: '#ffb300' },
                '&.Mui-focused fieldset': { borderColor: '#ffb300' },
              },
              '& .MuiInputBase-input': { color: '#fff', fontWeight: 600 },
            }}
          />
        </Box>
        <Box flex={1}>
          <Typography variant="body2" color="#b0b3c0" fontWeight={600} fontSize={14} mb={1}>
            GPIO PIN
          </Typography>
          <TextField
            fullWidth
            value={gpioPin}
            onChange={(e) => setGpioPin(e.target.value)}
            placeholder="8"
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: '#181a20',
                borderRadius: 2,
                '& fieldset': { borderColor: '#23242b' },
                '&:hover fieldset': { borderColor: '#ffb300' },
                '&.Mui-focused fieldset': { borderColor: '#ffb300' },
              },
              '& .MuiInputBase-input': { color: '#fff', fontWeight: 600 },
            }}
          />
        </Box>
      </Box>

      {/* WebSocket Server */}
      <Box mb={3}>
        <Typography variant="body2" color="#b0b3c0" fontWeight={600} fontSize={14} mb={1}>
          WebSocket Server
        </Typography>
        <TextField
          fullWidth
          value={webSocketServer}
          onChange={(e) => setWebSocketServer(e.target.value)}
          placeholder="localhost"
          sx={{
            '& .MuiOutlinedInput-root': {
              bgcolor: '#181a20',
              borderRadius: 2,
              '& fieldset': { borderColor: '#23242b' },
              '&:hover fieldset': { borderColor: '#ffb300' },
              '&.Mui-focused fieldset': { borderColor: '#ffb300' },
            },
            '& .MuiInputBase-input': { color: '#fff', fontWeight: 600 },
          }}
        />
      </Box>

      {/* Serial Port and Baud Rate */}
      <Box display="flex" gap={2} mb={3} flexDirection={{ xs: 'column', sm: 'row' }}>
        <Box flex={1}>
          <Typography variant="body2" color="#b0b3c0" fontWeight={600} fontSize={14} mb={1}>
            Serial Port
          </Typography>
          {availablePorts.length > 0 ? (
            <FormControl fullWidth>
              <Select
                value={serialPort}
                onChange={(e) => setSerialPort(e.target.value)}
                sx={{
                  bgcolor: '#181a20',
                  borderRadius: 2,
                  color: '#fff',
                  fontWeight: 600,
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: '#23242b' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#ffb300' },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#ffb300' },
                  '& .MuiSvgIcon-root': { color: '#b0b3c0' },
                }}
              >
                {availablePorts.map((port) => (
                  <MenuItem key={port} value={port}>
                    {port}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          ) : (
            <TextField
              fullWidth
              value={serialPort}
              onChange={(e) => setSerialPort(e.target.value)}
              placeholder="/dev/ttyUSB0"
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: '#181a20',
                  borderRadius: 2,
                  '& fieldset': { borderColor: '#23242b' },
                  '&:hover fieldset': { borderColor: '#ffb300' },
                  '&.Mui-focused fieldset': { borderColor: '#ffb300' },
                },
                '& .MuiInputBase-input': { color: '#fff', fontWeight: 600 },
              }}
            />
          )}
        </Box>
        <Box flex={1}>
          <Typography variant="body2" color="#b0b3c0" fontWeight={600} fontSize={14} mb={1}>
            Baud Rate
          </Typography>
          <FormControl fullWidth>
            <Select
              value={baudRate}
              onChange={(e) => setBaudRate(e.target.value)}
              sx={{
                bgcolor: '#181a20',
                borderRadius: 2,
                color: '#fff',
                fontWeight: 600,
                '& .MuiOutlinedInput-notchedOutline': { borderColor: '#23242b' },
                '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#ffb300' },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#ffb300' },
                '& .MuiSvgIcon-root': { color: '#b0b3c0' },
              }}
            >
              {baudRates.map((rate) => (
                <MenuItem key={rate} value={rate}>
                  {rate}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Box>

      {/* Auto Home on Connect */}
      <Box 
        sx={{ 
          background: '#181a20', 
          borderRadius: 2, 
          p: 2, 
          mb: 3, 
          border: '1px solid #23242b',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <Box>
          <Typography variant="body1" color="#fff" fontWeight={700} fontSize={15} mb={0.5}>
            Auto Home on Connect
          </Typography>
          <Typography variant="caption" color="#b0b3c0" fontSize={13}>
            Automatically home machine when connected
          </Typography>
        </Box>
        <Switch
          checked={autoHome}
          onChange={(e) => setAutoHome(e.target.checked)}
          sx={{
            '& .MuiSwitch-switchBase.Mui-checked': {
              color: '#00c48c',
              '&:hover': { bgcolor: 'rgba(0,196,140,0.08)' },
            },
            '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
              bgcolor: '#00c48c',
            },
          }}
        />
      </Box>

      {/* Save Button */}
      <Button
        variant="contained"
        fullWidth
        onClick={handleSave}
        disabled={saving}
        sx={{
          bgcolor: '#00c48c',
          color: '#fff',
          fontWeight: 700,
          py: 1.5,
          fontSize: 15,
          '&:hover': { bgcolor: '#00a97a' },
          '&:disabled': { bgcolor: '#2a2b35', color: '#666' },
        }}
      >
        {saving ? 'Saving...' : 'Save Settings'}
      </Button>

      {/* Toast Notification */}
      <Snackbar 
        open={toastOpen} 
        autoHideDuration={3000} 
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseToast} 
          severity={toastSeverity}
          sx={{ 
            width: '100%',
            bgcolor: toastSeverity === 'success' ? '#00c48c' : '#ff4d4f',
            color: '#fff',
            fontWeight: 600,
            '& .MuiAlert-icon': { color: '#fff' }
          }}
        >
          {toastMessage}
        </Alert>
      </Snackbar>
    </Paper>
  );
}
