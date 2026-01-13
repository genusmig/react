import * as React from 'react';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNewOutlined';
import AirIcon from '@mui/icons-material/AirOutlined';

export default function AirAssistControls() {
  const [airOn, setAirOn] = React.useState(false);

  const handleTurnOn = () => setAirOn(true);
  const handleTurnOff = () => setAirOn(false);

  return (
    <Paper sx={{ p: { xs: 1.2, sm: 2 }, borderRadius: 3, background: (theme) => theme.palette.background.card, border: '1.5px solid #23242b', boxShadow: 'none' }}>
      <Box display="flex" alignItems="center" gap={1} mb={1.2}>
        <AirIcon sx={{ color: '#00bcd4', fontSize: 22 }} />
        <Typography variant="h6" fontWeight={700} color="#fff" fontSize={17} letterSpacing={-0.5}>
          Air Assist
        </Typography>
      </Box>
      <Typography variant="caption" color="#b0b3c0" fontWeight={600} fontSize={13} mb={1.2}>
        Cooling & debris removal
      </Typography>
      <Box display="flex" alignItems="center" gap={2} mb={2}>
        <PowerSettingsNewIcon sx={{ color: airOn ? '#00c48c' : '#666', fontSize: 36 }} />
        <Typography variant="h5" color={airOn ? '#00c48c' : '#b0b3c0'} fontWeight={700} fontFamily="InterVariable, Inter, Roboto, Arial, sans-serif" fontSize={22}>
          {airOn ? 'ON' : 'OFF'}
        </Typography>
      </Box>
      {/* Air Assist buttons moved to MachineStatusPanel */}
    </Paper>
  );
}
