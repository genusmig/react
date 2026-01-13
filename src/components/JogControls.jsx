import * as React from 'react';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import ArrowUpwardIcon from '@mui/icons-material/KeyboardArrowUp';
import ArrowDownwardIcon from '@mui/icons-material/KeyboardArrowDown';
import ArrowBackIcon from '@mui/icons-material/KeyboardArrowLeft';
import ArrowForwardIcon from '@mui/icons-material/KeyboardArrowRight';
import HomeIcon from '@mui/icons-material/Home';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import StopCircleIcon from '@mui/icons-material/StopCircle';
import Slider from '@mui/material/Slider';

const stepSizes = [0.1, 1, 10, 50, 100];

const sendGCode = async (command) => {
  try {
    const response = await fetch('/api/gcode/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command }),
    });
    if (response.ok) {
      console.log(`Sent: ${command}`);
    } else {
      console.error('Failed to send G-code');
    }
  } catch (error) {
    console.error('Error sending G-code:', error);
  }
};

export default function JogControls() {
  const [step, setStep] = React.useState(10);
  const [speed, setSpeed] = React.useState(1000);

  const handleJog = (axis, direction) => {
    const distance = direction * step;
    const command = `G91\nG0 ${axis}${distance} F${speed}\nG90`;
    sendGCode(command);
  };

  const handleHome = () => sendGCode('$H');
  const handleZeroAll = () => sendGCode('G10 P0 L20 X0 Y0');
  const handleUnlock = () => sendGCode('$X');
  const handleReset = () => sendGCode('\x18'); // Ctrl+X
  const handleStop = () => sendGCode('!'); // Feed hold
  const handleHomeCenter = () => sendGCode('$H');

  return (
    <Paper sx={{ p: { xs: 2, sm: 3 }, mb: { xs: 1.2, sm: 2 }, borderRadius: 3, background: (theme) => theme.palette.background.card, border: '1.5px solid rgba(255,255,255,0.07)', boxShadow: 'none' }}>
      {/* Directional Pad */}
      <Box display="flex" justifyContent="center" alignItems="center" mb={3}>
        {/* XY Directional Pad */}
        <Box display="flex" flexDirection="column" alignItems="center" gap={1.5}>
          <IconButton onClick={() => handleJog('Y', 1)} sx={{ color: '#fff', bgcolor: '#23242b', border: '1.5px solid rgba(255,255,255,0.1)', borderRadius: 2, width: 48, height: 48, '&:hover': { bgcolor: '#2a2b35', borderColor: '#ffb300' } }}>
            <ArrowUpwardIcon fontSize="large" />
          </IconButton>
          <Box display="flex" gap={1.5} alignItems="center">
            <IconButton onClick={() => handleJog('X', -1)} sx={{ color: '#fff', bgcolor: '#23242b', border: '1.5px solid rgba(255,255,255,0.1)', borderRadius: 2, width: 48, height: 48, '&:hover': { bgcolor: '#2a2b35', borderColor: '#ffb300' } }}>
              <ArrowBackIcon fontSize="large" />
            </IconButton>
            <IconButton onClick={handleHomeCenter} sx={{ color: '#181a20', bgcolor: '#ffb300', border: '1.5px solid #ffb300', borderRadius: 2, width: 48, height: 48, '&:hover': { bgcolor: '#ffa500' } }}>
              <HomeIcon fontSize="medium" />
            </IconButton>
            <IconButton onClick={() => handleJog('X', 1)} sx={{ color: '#fff', bgcolor: '#23242b', border: '1.5px solid rgba(255,255,255,0.1)', borderRadius: 2, width: 48, height: 48, '&:hover': { bgcolor: '#2a2b35', borderColor: '#ffb300' } }}>
              <ArrowForwardIcon fontSize="large" />
            </IconButton>
          </Box>
          <IconButton onClick={() => handleJog('Y', -1)} sx={{ color: '#fff', bgcolor: '#23242b', border: '1.5px solid rgba(255,255,255,0.1)', borderRadius: 2, width: 48, height: 48, '&:hover': { bgcolor: '#2a2b35', borderColor: '#ffb300' } }}>
            <ArrowDownwardIcon fontSize="large" />
          </IconButton>
        </Box>
      </Box>

      {/* Action Buttons */}
      <Box display="flex" gap={1} mb={3} justifyContent="center" flexWrap="wrap">
        <Button onClick={handleZeroAll} variant="outlined" size="medium" startIcon={<RestartAltIcon />} sx={{ color: '#b0b3c0', borderColor: 'rgba(255,255,255,0.1)', fontWeight: 600, px: 2, '&:hover': { borderColor: '#a259ff', color: '#a259ff', bgcolor: 'rgba(162,89,255,0.08)' } }}>
          Zero All
        </Button>
        <Button onClick={handleHome} variant="outlined" size="medium" startIcon={<HomeIcon />} sx={{ color: '#b0b3c0', borderColor: 'rgba(255,255,255,0.1)', fontWeight: 600, px: 2, '&:hover': { borderColor: '#a259ff', color: '#a259ff', bgcolor: 'rgba(162,89,255,0.08)' } }}>
          Home
        </Button>
        <Button onClick={handleUnlock} variant="outlined" size="medium" startIcon={<LockOpenIcon />} sx={{ color: '#b0b3c0', borderColor: 'rgba(255,255,255,0.1)', fontWeight: 600, px: 2, '&:hover': { borderColor: '#a259ff', color: '#a259ff', bgcolor: 'rgba(162,89,255,0.08)' } }}>
          Unlock
        </Button>
        <Button onClick={handleReset} variant="outlined" size="medium" startIcon={<RestartAltIcon />} sx={{ color: '#00c48c', borderColor: 'rgba(0,196,140,0.3)', fontWeight: 600, px: 2, '&:hover': { borderColor: '#00c48c', color: '#00c48c', bgcolor: 'rgba(0,196,140,0.08)' } }}>
          Reset
        </Button>
        <Button onClick={handleStop} variant="outlined" size="medium" startIcon={<StopCircleIcon />} sx={{ color: '#ff4d4f', borderColor: 'rgba(255,77,79,0.3)', fontWeight: 600, px: 2, '&:hover': { borderColor: '#ff4d4f', bgcolor: 'rgba(255,77,79,0.08)' } }}>
          Stop
        </Button>
      </Box>

      {/* Step Size Label and Buttons */}
      <Typography variant="caption" color="#b0b3c0" fontWeight={600} mb={1} fontSize={11} display="block" textTransform="uppercase">
        Step Size (mm)
      </Typography>
      <Box display="flex" gap={1} mb={3} justifyContent="flex-start" flexWrap="wrap">
        {stepSizes.map((size) => (
          <Button
            key={size}
            variant={step === size ? 'contained' : 'outlined'}
            size="medium"
            onClick={() => setStep(size)}
            sx={{
              bgcolor: step === size ? '#ffb300' : 'transparent',
              color: step === size ? '#181a20' : '#b0b3c0',
              border: step === size ? 'none' : '1.5px solid rgba(255,255,255,0.1)',
              fontWeight: 700,
              minWidth: 64,
              fontSize: 15,
              boxShadow: 'none',
              '&:hover': { 
                bgcolor: step === size ? '#ffa500' : 'rgba(255,179,0,0.08)',
                borderColor: step === size ? 'none' : '#ffb300',
                color: step === size ? '#181a20' : '#ffb300'
              }
            }}
          >
            {size}
          </Button>
        ))}
      </Box>

      {/* Jog Feed Rate */}
      <Box mb={3}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="caption" color="#b0b3c0" fontWeight={600} fontSize={11} textTransform="uppercase">
            Jog Feed Rate
          </Typography>
          <Typography variant="body2" color="#ffb300" fontWeight={700} fontSize={14}>
            {speed} mm/min
          </Typography>
        </Box>
        <Slider
          value={speed}
          onChange={(_, v) => setSpeed(v)}
          min={100}
          max={5000}
          step={100}
          valueLabelDisplay="off"
          sx={{ 
            color: '#ffb300', 
            height: 6,
            '& .MuiSlider-thumb': {
              width: 18,
              height: 18,
              backgroundColor: '#23242b',
              border: '3px solid #ffb300'
            },
            '& .MuiSlider-track': {
              backgroundColor: '#ffb300'
            },
            '& .MuiSlider-rail': {
              backgroundColor: 'rgba(255,255,255,0.1)'
            }
          }}
        />
      </Box>

      {/* Large Action Buttons */}
      <Box display="flex" gap={2} flexDirection={{ xs: 'column', sm: 'row' }}>
        <Button 
          variant="contained" 
          size="large" 
          fullWidth
          sx={{ 
            bgcolor: '#ff4d4f', 
            color: '#fff', 
            fontWeight: 700, 
            py: 1.5,
            fontSize: 15,
            textTransform: 'uppercase',
            boxShadow: 'none',
            '&:hover': { bgcolor: '#d9363e' } 
          }}
        >
          Unlock ($X)
        </Button>
        <Button 
          variant="outlined" 
          size="large" 
          fullWidth
          sx={{ 
            color: '#ffb300', 
            borderColor: '#ffb300',
            border: '2px solid',
            fontWeight: 700, 
            py: 1.5,
            fontSize: 15,
            textTransform: 'uppercase',
            '&:hover': { 
              borderColor: '#ffb300',
              bgcolor: 'rgba(255,179,0,0.08)',
              border: '2px solid'
            } 
          }}
        >
          Home ($H)
        </Button>
      </Box>
    </Paper>
  );
}
