import * as React from 'react';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Slider from '@mui/material/Slider';
import Stack from '@mui/material/Stack';
import BoltIcon from '@mui/icons-material/Bolt';
import TuneIcon from '@mui/icons-material/TuneRounded';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import Button from '@mui/material/Button';

const sendGCode = async (command) => {
  try {
    const response = await fetch('/api/gcode/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command }),
    });
    if (response.ok) {
      console.log(`Sent: ${command}`);
    }
  } catch (error) {
    console.error('Error sending G-code:', error);
  }
};


export default function MachineStatusPanel() {
  // Placeholder values for demonstration
  const status = 'Idle';
  const connected = false;
  const x = 0.00, y = 0.00;
  const [feedOverride, setFeedOverride] = React.useState(100);
  const [laserOverride, setLaserOverride] = React.useState(100);
  const [airOn, setAirOn] = React.useState(false);
  const buffer = 127;

  return (
    <Paper sx={{ p: { xs: 1.2, sm: 2 }, mb: { xs: 1.2, sm: 2 }, borderRadius: 3, background: (theme) => theme.palette.background.card, border: '1.5px solid #23242b', boxShadow: 'none' }}>
      <Box display="flex" alignItems="center" gap={1} mb={1.2}>
        <BoltIcon sx={{ color: '#ffb300', fontSize: 22 }} />
        <Typography variant="h6" fontWeight={700} color="#fff" fontSize={17} letterSpacing={-0.5}>
          Machine Status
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
      <Box display="flex" alignItems="center" gap={1.2} mb={1.2}>
        <TuneIcon sx={{ color: '#a259ff', fontSize: 20, mr: 0.5 }} />
        <Typography variant="caption" color="text.secondary" fontWeight={600} fontSize={13}>
          Machine State
        </Typography>
        <Typography variant="body2" fontWeight={700} color="#fff" fontSize={15} ml={1}>
          {status}
        </Typography>
      </Box>
      <Box display="flex" gap={1.2} mb={1.2}>
        <Box flex={1} sx={{ background: '#181a20', borderRadius: 2, p: 1, border: '1px solid #23242b' }}>
          <Typography variant="caption" color="#7ecbff" fontWeight={600} fontSize={12}>
            X Position
          </Typography>
          <Typography variant="h6" color="#3fa7ff" fontWeight={700} fontSize={16}>{x.toFixed(2)} <span style={{fontSize:11}}>mm</span></Typography>
        </Box>
        <Box flex={1} sx={{ background: '#181a20', borderRadius: 2, p: 1, border: '1px solid #23242b' }}>
          <Typography variant="caption" color="#7efcbe" fontWeight={600} fontSize={12}>
            Y Position
          </Typography>
          <Typography variant="h6" color="#00c48c" fontWeight={700} fontSize={16}>{y.toFixed(2)} <span style={{fontSize:11}}>mm</span></Typography>
        </Box>
      </Box>
      <Box mb={1.2}>
        <Typography variant="caption" color="#a259ff" fontWeight={700} fontSize={13} mb={0.5}>
          Feed Override
        </Typography>
        <Box display="flex" alignItems="center" gap={1}>
          <Slider
            value={feedOverride}
            onChange={(_, v) => setFeedOverride(v)}
            min={10}
            max={200}
            step={1}
            valueLabelDisplay="off"
            sx={{ flex: 1, color: '#a259ff', height: 4 }}
          />
          <Typography variant="body2" color="#a259ff" fontWeight={700} fontSize={16}>{feedOverride}%</Typography>
        </Box>
      </Box>
      <Box mb={1.2}>
        <Typography variant="caption" color="#ffb300" fontWeight={700} fontSize={13} mb={0.5}>
          Laser Override
        </Typography>
        <Box display="flex" alignItems="center" gap={1}>
          <Slider
            value={laserOverride}
            onChange={(_, v) => setLaserOverride(v)}
            min={0}
            max={200}
            step={1}
            valueLabelDisplay="off"
            sx={{ flex: 1, color: '#ffb300', height: 4 }}
          />
          <Typography variant="body2" color="#ffb300" fontWeight={700} fontSize={16}>{laserOverride}%</Typography>
        </Box>
      </Box>
      {/* Air Assist Status & Controls */}
      <Box mb={1.2}>
        <Box display="flex" alignItems="center" gap={1} mb={1}>
          <Typography variant="caption" color="#b0b3c0" fontWeight={700} fontSize={13}>
            Air Assist
          </Typography>
          <Chip
            icon={<FiberManualRecordIcon sx={{ color: airOn ? '#00c48c' : '#ff4d4f', fontSize: 14, ml: 0.5 }} />}
            label={airOn ? 'ON' : 'OFF'}
            size="small"
            sx={{
              ml: 'auto',
              fontWeight: 700,
              bgcolor: airOn ? 'rgba(0,196,140,0.12)' : 'rgba(255,77,79,0.12)',
              color: airOn ? '#00c48c' : '#ff4d4f',
              px: 1.2,
              fontSize: 12,
              border: 'none',
            }}
          />
        </Box>
        <Box display="flex" gap={1} flexDirection={{ xs: 'column', sm: 'row' }}>
          <Button
            variant="contained"
            onClick={() => { setAirOn(true); sendGCode('M8'); }}
            disabled={airOn}
            sx={{
              bgcolor: '#00c48c',
              color: '#fff',
              fontWeight: 700,
              px: 2,
              boxShadow: 'none',
              '&:hover': { bgcolor: '#00a97a' },
              fontSize: 15
            }}
          >
            Turn On Air Assist
          </Button>
          <Button
            variant="contained"
            onClick={() => { setAirOn(false); sendGCode('M9'); }}
            disabled={!airOn}
            sx={{
              bgcolor: '#ff4d4f',
              color: '#fff',
              fontWeight: 700,
              px: 2,
              boxShadow: 'none',
              '&:hover': { bgcolor: '#d9363e' },
              fontSize: 15
            }}
          >
            Turn Off Air Assist
          </Button>
        </Box>
      </Box>
      <Box sx={{ background: '#181a20', borderRadius: 2, p: 1, border: '1px solid #23242b' }}>
        <Typography variant="caption" color="#ff4d4f" fontWeight={600} fontSize={12}>
          Buffer
        </Typography>
        <Typography variant="body2" color="#ff4d4f" fontWeight={700} fontSize={15}>{buffer} <span style={{fontSize:11}}>free</span></Typography>
      </Box>
    </Paper>
  );
}
