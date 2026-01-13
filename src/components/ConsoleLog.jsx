import * as React from 'react';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import TerminalIcon from '@mui/icons-material/TerminalOutlined';
import SendIcon from '@mui/icons-material/SendOutlined';
import IconButton from '@mui/material/IconButton';
import DeleteIcon from '@mui/icons-material/DeleteOutline';

export default function ConsoleLog() {
  const [log, setLog] = React.useState([
    'Ready for commands...'
  ]);
  const [input, setInput] = React.useState('');
  const logEndRef = React.useRef(null);
  const wsRef = React.useRef(null);

  // WebSocket connection to machine - read from config.ini
  React.useEffect(() => {
    const connectWebSocket = async () => {
      try {
        // Load config from server
        const configResponse = await fetch('/api/config/load');
        if (!configResponse.ok) {
          setLog((prev) => [...prev, '[Error] Could not load config.ini']);
          return;
        }
        
        const { content } = await configResponse.json();
        
        // Parse config.ini
        let wsServer = 'localhost';
        let wsPort = '24';
        
        const lines = content.split('\n');
        lines.forEach(line => {
          const trimmed = line.trim();
          if (trimmed.includes('WebSocketServer=')) {
            wsServer = trimmed.split('=')[1].trim();
          }
          if (trimmed.includes('WebSocketPort=')) {
            wsPort = trimmed.split('=')[1].trim();
          }
        });
        
        const wsUrl = `ws://${wsServer}:${wsPort}`;
        console.log('Connecting to WebSocket:', wsUrl);
        setLog((prev) => [...prev, `[System] Connecting to ${wsUrl}...`]);
        
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          console.log('WebSocket connected:', wsUrl);
          setLog((prev) => [...prev, `[System] Connected to ${wsUrl}`]);
        };

        ws.onmessage = (event) => {
          const message = event.data;
          setLog((prev) => [...prev, `< ${message}`]);
        };

        ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          setLog((prev) => [...prev, `[Error] Connection failed to ${wsUrl}`]);
        };

        ws.onclose = () => {
          console.log('WebSocket disconnected');
          setLog((prev) => [...prev, '[System] Disconnected']);
        };
      } catch (error) {
        console.error('Failed to connect WebSocket:', error);
        setLog((prev) => [...prev, `[Error] ${error.message}`]);
      }
    };

    connectWebSocket();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  // Auto-scroll to bottom (only within console, not whole page)
  React.useEffect(() => {
    if (logEndRef.current) {
      const scrollContainer = logEndRef.current.parentElement;
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [log]);

  const handleSend = async () => {
    if (input.trim()) {
      setLog((prev) => [...prev, `> ${input}`]);
      
      // Send command via API
      try {
        await fetch('/api/gcode/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ command: input }),
        });
      } catch (error) {
        console.error('Error sending command:', error);
      }
      
      setInput('');
    }
  };

  const handleClear = () => {
    setLog([]);
  };

  return (
    <Paper sx={{
      p: { xs: 2, sm: 2.5 },
      height: { xs: 300, sm: 400 },
      display: 'flex',
      flexDirection: 'column',
      borderRadius: 3,
      background: (theme) => theme.palette.background.card,
      border: '1.5px solid rgba(255,255,255,0.07)',
      boxShadow: 'none',
      minWidth: 320,
      width: '100%'
    }}>
      <Box display="flex" alignItems="center" gap={1.5} mb={2}>
        <TerminalIcon sx={{ color: '#a259ff', fontSize: 24 }} />
        <Typography variant="h6" fontWeight={700} color="#fff" fontSize={18} letterSpacing={-0.5}>
          Console
        </Typography>
        <IconButton 
          onClick={handleClear}
          sx={{ 
            ml: 'auto', 
            color: '#b0b3c0',
            '&:hover': { 
              color: '#ff4d4f',
              bgcolor: 'rgba(255,77,79,0.08)' 
            }
          }} 
          size="small"
        >
          <DeleteIcon fontSize="small" />
        </IconButton>
      </Box>
      <Box 
        flex={1} 
        overflow="auto" 
        mb={2}
        sx={{
          bgcolor: 'rgba(0,0,0,0.2)',
          borderRadius: 2,
          p: 1.5,
          border: '1px solid rgba(255,255,255,0.05)',
          '&::-webkit-scrollbar': {
            width: '6px'
          },
          '&::-webkit-scrollbar-track': {
            background: 'transparent'
          },
          '&::-webkit-scrollbar-thumb': {
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '3px'
          }
        }}
      >
        {log.length === 0 ? (
          <Typography 
            fontSize={13} 
            fontFamily="'Courier New', monospace" 
            color="#666"
            fontStyle="italic"
          >
            Console cleared...
          </Typography>
        ) : (
          <Box>
            {log.map((line, idx) => (
              <Typography
                key={idx}
                fontSize={13}
                fontFamily="'Courier New', monospace"
                color={line.startsWith('>') ? '#a259ff' : '#b0b3c0'}
                sx={{ 
                  mb: 0.5,
                  wordBreak: 'break-all'
                }}
              >
                {line}
              </Typography>
            ))}
            <div ref={logEndRef} />
          </Box>
        )}
      </Box>
      <Box display="flex" gap={1.5}>
        <TextField
          size="small"
          fullWidth
          placeholder="Enter G-code command..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleSend(); }}
          inputProps={{ 
            style: { 
              fontFamily: "'Courier New', monospace", 
              fontSize: 13, 
              color: '#fff',
              padding: '10px 14px'
            } 
          }}
          sx={{
            bgcolor: 'rgba(0,0,0,0.3)',
            borderRadius: 2,
            '& .MuiOutlinedInput-root': {
              color: '#fff',
              '& fieldset': { 
                borderColor: 'rgba(255,255,255,0.1)',
                borderWidth: '1.5px'
              },
              '&:hover fieldset': { 
                borderColor: '#a259ff' 
              },
              '&.Mui-focused fieldset': { 
                borderColor: '#a259ff',
                borderWidth: '2px'
              }
            },
            '& .MuiInputBase-input::placeholder': {
              color: '#666',
              opacity: 1
            }
          }}
        />
        <Button
          variant="contained"
          onClick={handleSend}
          disabled={!input.trim()}
          endIcon={<SendIcon />}
          sx={{
            bgcolor: '#a259ff',
            color: '#fff',
            fontWeight: 700,
            px: 3,
            boxShadow: 'none',
            minWidth: 'auto',
            textTransform: 'none',
            '&:hover': { 
              bgcolor: '#8b4fd9',
              boxShadow: '0 0 12px rgba(162,89,255,0.4)'
            },
            '&:disabled': {
              bgcolor: 'rgba(162,89,255,0.2)',
              color: 'rgba(255,255,255,0.3)'
            },
            fontSize: 14
          }}
        >
          Send
        </Button>
      </Box>
    </Paper>
  );
}
