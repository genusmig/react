import * as React from 'react';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Chip from '@mui/material/Chip';
import InfoIcon from '@mui/icons-material/InfoOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorIcon from '@mui/icons-material/ErrorOutline';

export default function SystemMonitor() {
  // Placeholder events
  const [events] = React.useState([
    { time: '11:32:10 PM', message: 'Machine disconnected', type: 'error' },
    { time: '11:30:00 PM', message: 'System check passed', type: 'success' },
    { time: '11:29:00 PM', message: 'Power on', type: 'info' },
  ]);

  return (
    <Paper sx={{ p: { xs: 1.2, sm: 2 }, borderRadius: 3, background: (theme) => theme.palette.background.card, border: '1.5px solid #23242b', boxShadow: 'none' }}>
      <Box display="flex" alignItems="center" gap={1} mb={1.2}>
        <InfoIcon sx={{ color: '#00bcd4', fontSize: 22 }} />
        <Typography variant="h6" fontWeight={700} color="#fff" fontSize={17} letterSpacing={-0.5}>
          System Monitor
        </Typography>
      </Box>
      <Typography variant="caption" color="#b0b3c0" fontWeight={600} fontSize={13} mb={1.2}>
        Real-time diagnostics
      </Typography>
      <Box mt={1}>
        <Typography variant="caption" color="#b0b3c0" fontWeight={600} fontSize={12} mb={0.5}>
          Recent Events
        </Typography>
        <List dense>
          {events.map((evt, idx) => (
            <ListItem key={idx} disablePadding sx={{ mb: 0.5, alignItems: 'flex-start' }}>
              {evt.type === 'error' && <ErrorIcon sx={{ color: '#ff4d4f', mr: 1, mt: 0.5 }} />}
              {evt.type === 'success' && <CheckCircleIcon sx={{ color: '#00c48c', mr: 1, mt: 0.5 }} />}
              {evt.type === 'info' && <InfoIcon sx={{ color: '#00bcd4', mr: 1, mt: 0.5 }} />}
              <Box flex={1}>
                <Typography variant="body2" fontWeight={700} color={evt.type === 'error' ? '#ff4d4f' : evt.type === 'success' ? '#00c48c' : '#00bcd4'} fontSize={15}>
                  {evt.message}
                </Typography>
                <Typography variant="caption" color="#b0b3c0" fontWeight={500} fontSize={11}>
                  {evt.time}
                </Typography>
              </Box>
              <Chip
                label={evt.type.charAt(0).toUpperCase() + evt.type.slice(1)}
                size="small"
                sx={{
                  ml: 1,
                  fontWeight: 700,
                  bgcolor: evt.type === 'error' ? 'rgba(255,77,79,0.12)' : evt.type === 'success' ? 'rgba(0,196,140,0.12)' : 'rgba(0,188,212,0.12)',
                  color: evt.type === 'error' ? '#ff4d4f' : evt.type === 'success' ? '#00c48c' : '#00bcd4',
                  px: 1.2,
                  fontSize: 12,
                  border: 'none',
                }}
              />
            </ListItem>
          ))}
        </List>
      </Box>
    </Paper>
  );
}
