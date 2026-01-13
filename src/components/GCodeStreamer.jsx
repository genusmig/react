import * as React from 'react';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import IconButton from '@mui/material/IconButton';
import Collapse from '@mui/material/Collapse';
import DescriptionIcon from '@mui/icons-material/Description';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import StopIcon from '@mui/icons-material/Stop';
import PauseIcon from '@mui/icons-material/Pause';
import LayersIcon from '@mui/icons-material/Layers';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import CodeIcon from '@mui/icons-material/Code';
import DeleteIcon from '@mui/icons-material/Delete';

const sampleGCode = `; LeftBurn Core 2.0.05
; GRBL device profile, absolute coords
; Bounds: x10 y14 to x87 y47
G00 G17 G40 G21 G54
G90
M4
; Cut @ 1000 mm/min, 85 power
M8
G0 X87Y14
G1 X87Y47 F1000
; Layer c00`.split('\n');

export default function GCodeStreamer() {
  const [progress, setProgress] = React.useState(0);
  const [fileName, setFileName] = React.useState('');
  const [fileSize, setFileSize] = React.useState('');
  const [isStreaming, setIsStreaming] = React.useState(false);
  const [isPaused, setIsPaused] = React.useState(false);
  const [sentLines, setSentLines] = React.useState(0);
  const [totalLines, setTotalLines] = React.useState(0);
  const [gCodeLines, setGCodeLines] = React.useState([]);
  const [showGCode, setShowGCode] = React.useState(false);
  const [toolpath, setToolpath] = React.useState([]);
  const intervalRef = React.useRef(null);
  const canvasRef = React.useRef(null);

  // Parse G-code to extract movements
  const parseGCode = (lines) => {
    const movements = [];
    let x = 0, y = 0;
    
    lines.forEach(line => {
      const trimmed = line.trim().toUpperCase();
      if (trimmed.startsWith('G0') || trimmed.startsWith('G1') || trimmed.startsWith('G00') || trimmed.startsWith('G01')) {
        const isRapid = trimmed.startsWith('G0') || trimmed.startsWith('G00');
        const xMatch = trimmed.match(/X([-\d.]+)/);
        const yMatch = trimmed.match(/Y([-\d.]+)/);
        
        if (xMatch || yMatch) {
          const newX = xMatch ? parseFloat(xMatch[1]) : x;
          const newY = yMatch ? parseFloat(yMatch[1]) : y;
          
          movements.push({
            type: isRapid ? 'rapid' : 'cut',
            from: { x, y },
            to: { x: newX, y: newY }
          });
          
          x = newX;
          y = newY;
        }
      }
    });
    
    return movements;
  };

  // Load saved gcode from localStorage on mount
  React.useEffect(() => {
    const loadGCode = () => {
      try {
        const savedData = localStorage.getItem('savedGCode');
        if (savedData) {
          const { fileName, fileSize, gCodeLines, totalLines } = JSON.parse(savedData);
          if (gCodeLines && gCodeLines.length > 0) {
            setFileName(fileName || 'Loaded File');
            setFileSize(fileSize || '');
            setGCodeLines(gCodeLines);
            setTotalLines(totalLines || gCodeLines.length);
            
            // Parse and extract toolpath
            const movements = parseGCode(gCodeLines);
            setToolpath(movements);
          }
        }
      } catch (error) {
        console.error('Error loading saved G-code:', error);
      }
    };

    loadGCode();

    // Listen for custom event from GCodeFileManager
    const handleGCodeLoaded = () => {
      loadGCode();
    };

    window.addEventListener('gcodeLoaded', handleGCodeLoaded);

    return () => {
      window.removeEventListener('gcodeLoaded', handleGCodeLoaded);
    };
  }, []);

  // Draw toolpath on canvas
  const drawToolpath = React.useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || toolpath.length === 0) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Find bounds
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    toolpath.forEach(move => {
      minX = Math.min(minX, move.from.x, move.to.x);
      maxX = Math.max(maxX, move.from.x, move.to.x);
      minY = Math.min(minY, move.from.y, move.to.y);
      maxY = Math.max(maxY, move.from.y, move.to.y);
    });
    
    const rangeX = maxX - minX || 1;
    const rangeY = maxY - minY || 1;
    const padding = 20;
    const scale = Math.min((width - 2 * padding) / rangeX, (height - 2 * padding) / rangeY);
    
    const toCanvasX = (x) => (x - minX) * scale + padding;
    const toCanvasY = (y) => height - ((y - minY) * scale + padding);
    
    // Draw grid
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 10; i++) {
      const x = padding + (width - 2 * padding) * i / 10;
      const y = padding + (height - 2 * padding) * i / 10;
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, height - padding);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
    }
    
    // Draw toolpath
    const completedLines = Math.floor((sentLines / totalLines) * toolpath.length);
    
    toolpath.forEach((move, idx) => {
      ctx.beginPath();
      ctx.moveTo(toCanvasX(move.from.x), toCanvasY(move.from.y));
      ctx.lineTo(toCanvasX(move.to.x), toCanvasY(move.to.y));
      
      if (idx < completedLines) {
        ctx.strokeStyle = '#00c48c'; // Completed - green
        ctx.lineWidth = 2;
      } else if (idx === completedLines) {
        ctx.strokeStyle = '#ff6b35'; // Current - orange
        ctx.lineWidth = 3;
      } else if (move.type === 'rapid') {
        ctx.strokeStyle = '#4db8ff'; // Rapid - blue
        ctx.lineWidth = 1;
      } else {
        ctx.strokeStyle = '#666'; // Pending - gray
        ctx.lineWidth = 1.5;
      }
      
      ctx.stroke();
    });
  }, [toolpath, sentLines, totalLines]);

  React.useEffect(() => {
    drawToolpath();
  }, [drawToolpath]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const fName = file.name;
      const fSize = `${(file.size / 1024).toFixed(1)}kb`;
      setFileName(fName);
      setFileSize(fSize);
      setProgress(0);
      setIsStreaming(false);
      setSentLines(0);
      
      // Read file and parse G-code
      const reader = new FileReader();
      reader.onload = (event) => {
        const lines = event.target.result.split('\n').filter(line => line.trim());
        setGCodeLines(lines);
        setTotalLines(lines.length);
        
        // Parse and extract toolpath
        const movements = parseGCode(lines);
        setToolpath(movements);
        
        // Save to localStorage
        try {
          localStorage.setItem('savedGCode', JSON.stringify({
            fileName: fName,
            fileSize: fSize,
            gCodeLines: lines,
            totalLines: lines.length
          }));
        } catch (error) {
          console.error('Error saving G-code to localStorage:', error);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleStart = () => {
    // Reset if job was completed
    if (progress >= 100) {
      setProgress(0);
      setSentLines(0);
    }
    
    setIsStreaming(true);
    setIsPaused(false);
    let val = progress >= 100 ? 0 : progress;
    let sent = progress >= 100 ? 0 : sentLines;
    intervalRef.current = setInterval(() => {
      val += 5;
      sent = Math.floor((val / 100) * totalLines);
      setSentLines(sent);
      setProgress(val);
      if (val >= 100) {
        clearInterval(intervalRef.current);
        setIsStreaming(false);
        setSentLines(totalLines);
      }
    }, 200);
  };

  const handlePause = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    setIsPaused(true);
    setIsStreaming(false);
  };

  const handleStop = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    setIsStreaming(false);
    setIsPaused(false);
    setProgress(0);
    setSentLines(0);
  };

  const handleClear = () => {
    // Stop any streaming
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    // Clear all state
    setFileName('');
    setFileSize('');
    setGCodeLines([]);
    setTotalLines(0);
    setToolpath([]);
    setProgress(0);
    setSentLines(0);
    setIsStreaming(false);
    setIsPaused(false);
    
    // Clear from localStorage
    try {
      localStorage.removeItem('savedGCode');
    } catch (error) {
      console.error('Error clearing G-code from localStorage:', error);
    }
  };

  return (
    <Paper sx={{ 
      p: { xs: 2, sm: 2.5 }, 
      mb: { xs: 1.2, sm: 2 }, 
      borderRadius: 3, 
      background: (theme) => theme.palette.background.card, 
      border: '1.5px solid rgba(255,255,255,0.07)', 
      boxShadow: 'none',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Header */}
      <Box display="flex" alignItems="center" gap={1.5} mb={2}>
        <DescriptionIcon sx={{ color: '#ffb300', fontSize: 24 }} />
        <Box flex={1}>
          <Typography variant="h6" fontWeight={700} color="#fff" fontSize={18} letterSpacing={-0.5}>
            G-Code Streamer
          </Typography>
          {fileName && (
            <Typography variant="caption" color="#b0b3c0" fontSize={12}>
              {fileName} • {fileSize}
            </Typography>
          )}
        </Box>
        <Box display="flex" gap={1}>
          {fileName && (
            <IconButton
              onClick={handleClear}
              size="small"
              sx={{
                color: '#ff4d4f',
                '&:hover': {
                  bgcolor: 'rgba(255,77,79,0.1)',
                }
              }}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          )}
          <Button
            variant="outlined"
            component="label"
            startIcon={<CloudUploadIcon />}
            size="medium"
            sx={{
              color: '#ffb300',
              borderColor: '#ffb300',
              border: '1.5px solid',
              fontWeight: 700,
              px: 2.5,
              boxShadow: 'none',
              textTransform: 'none',
              '&:hover': { 
                bgcolor: 'rgba(255,179,0,0.08)',
                borderColor: '#ffb300',
                border: '1.5px solid'
              },
              fontSize: 14
            }}
          >
            Load File
            <input type="file" accept=".gcode,.nc,.gc" hidden onChange={handleFileChange} />
          </Button>
        </Box>
      </Box>

      {/* Toolpath Preview */}
      <Box 
        mb={2}
        sx={{
          bgcolor: 'rgba(0,0,0,0.3)',
          borderRadius: 2,
          p: 2,
          border: '1px solid rgba(255,255,255,0.05)',
          minHeight: '280px'
        }}
      >
        <Box display="flex" alignItems="center" gap={1.5} mb={2}>
          <VisibilityIcon sx={{ color: '#4db8ff', fontSize: 20 }} />
          <Typography variant="subtitle2" fontWeight={700} color="#fff" fontSize={15}>
            Toolpath Preview
          </Typography>
          <Typography variant="caption" color="#666" fontSize={12}>
            {totalLines || 0} movements
          </Typography>
        </Box>
        
        {/* Canvas Area */}
        <Box 
          sx={{
            bgcolor: 'rgba(0,0,0,0.4)',
            borderRadius: 2,
            height: '200px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid rgba(255,255,255,0.05)',
            position: 'relative'
          }}
        >
          <canvas
            ref={canvasRef}
            width={600}
            height={200}
            style={{
              width: '100%',
              height: '100%',
              borderRadius: '8px'
            }}
          />
          
          {!fileName && (
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'none'
              }}
            >
              <Typography color="#666" fontSize={13} textAlign="center">
                Load a file to preview
              </Typography>
            </Box>
          )}
          
          {/* Legend */}
          <Box 
            sx={{
              position: 'absolute',
              bottom: 8,
              left: 8,
              display: 'flex',
              gap: 1.5,
              bgcolor: 'rgba(0,0,0,0.6)',
              p: 1,
              borderRadius: 1,
              border: '1px solid rgba(255,255,255,0.1)'
            }}
          >
            <Box display="flex" alignItems="center" gap={0.5}>
              <Box sx={{ width: 12, height: 2, bgcolor: '#00c48c', borderRadius: 1 }} />
              <Typography fontSize={10} color="#b0b3c0">Completed</Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={0.5}>
              <Box sx={{ width: 12, height: 2, bgcolor: '#ff6b35', borderRadius: 1 }} />
              <Typography fontSize={10} color="#b0b3c0">Current</Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={0.5}>
              <Box sx={{ width: 12, height: 2, bgcolor: '#666', borderRadius: 1 }} />
              <Typography fontSize={10} color="#b0b3c0">Pending</Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={0.5}>
              <Box sx={{ width: 12, height: 2, bgcolor: '#4db8ff', borderRadius: 1 }} />
              <Typography fontSize={10} color="#b0b3c0">Rapid</Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Stats */}
      <Box display="flex" gap={2} mb={2}>
        <Box 
          flex={1} 
          sx={{ 
            bgcolor: 'rgba(0,0,0,0.2)', 
            borderRadius: 2, 
            p: 1.5,
            border: '1px solid rgba(255,255,255,0.05)'
          }}
        >
          <Box display="flex" alignItems="center" gap={1} mb={0.5}>
            <LayersIcon sx={{ color: '#4db8ff', fontSize: 18 }} />
            <Typography variant="caption" color="#b0b3c0" fontSize={11} textTransform="uppercase">
              Sent
            </Typography>
          </Box>
          <Typography variant="h5" fontWeight={700} color="#4db8ff">
            {sentLines}
          </Typography>
        </Box>
        <Box 
          flex={1} 
          sx={{ 
            bgcolor: 'rgba(0,0,0,0.2)', 
            borderRadius: 2, 
            p: 1.5,
            border: '1px solid rgba(255,255,255,0.05)'
          }}
        >
          <Box display="flex" alignItems="center" gap={1} mb={0.5}>
            <AccessTimeIcon sx={{ color: '#a259ff', fontSize: 18 }} />
            <Typography variant="caption" color="#b0b3c0" fontSize={11} textTransform="uppercase">
              Queue
            </Typography>
          </Box>
          <Typography variant="h5" fontWeight={700} color="#a259ff">
            {sentLines} / {totalLines || 0}
          </Typography>
        </Box>
      </Box>

      {/* Progress */}
      <Box mb={2}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
          <Typography variant="caption" color="#b0b3c0" fontWeight={600} fontSize={11} textTransform="uppercase">
            Progress
          </Typography>
          <Typography variant="caption" color="#00c48c" fontWeight={700} fontSize={13}>
            {progress.toFixed(1)}%
          </Typography>
        </Box>
        <LinearProgress 
          variant="determinate" 
          value={progress} 
          sx={{ 
            height: 8, 
            borderRadius: 2, 
            bgcolor: 'rgba(0,0,0,0.2)',
            border: '1px solid rgba(255,255,255,0.05)',
            '& .MuiLinearProgress-bar': { 
              bgcolor: '#00c48c',
              borderRadius: 2
            } 
          }} 
        />
      </Box>

      {/* Start/Pause/Stop Buttons */}
      <Box display="flex" gap={1.5} mb={2}>
        <Button
          variant="contained"
          fullWidth
          startIcon={isPaused ? <PlayArrowIcon /> : isStreaming ? <PauseIcon /> : <PlayArrowIcon />}
          onClick={isPaused || !isStreaming ? handleStart : handlePause}
          disabled={!fileName}
          sx={{
            bgcolor: isPaused ? '#ffb300' : isStreaming ? '#ff9800' : '#00c48c',
            color: '#fff',
            fontWeight: 700,
            py: 1.5,
            boxShadow: 'none',
            textTransform: 'none',
            fontSize: 15,
            '&:hover': { 
              bgcolor: isPaused ? '#ffa500' : isStreaming ? '#f57c00' : '#00a97a',
              boxShadow: isPaused ? '0 0 12px rgba(255,179,0,0.4)' : isStreaming ? '0 0 12px rgba(255,152,0,0.4)' : '0 0 12px rgba(0,196,140,0.4)'
            },
            '&:disabled': {
              bgcolor: 'rgba(0,196,140,0.2)',
              color: 'rgba(255,255,255,0.3)'
            }
          }}
        >
          {isPaused ? 'Resume' : isStreaming ? 'Pause' : 'Start'}
        </Button>
        <Button
          variant="outlined"
          startIcon={<StopIcon />}
          onClick={handleStop}
          disabled={!fileName || (!isStreaming && !isPaused)}
          sx={{
            color: '#ff4d4f',
            borderColor: '#ff4d4f',
            border: '1.5px solid',
            fontWeight: 700,
            py: 1.5,
            px: 3,
            boxShadow: 'none',
            textTransform: 'none',
            fontSize: 15,
            minWidth: '120px',
            '&:hover': { 
              bgcolor: 'rgba(255,77,79,0.08)',
              borderColor: '#ff4d4f',
              border: '1.5px solid'
            },
            '&:disabled': {
              borderColor: 'rgba(255,77,79,0.2)',
              color: 'rgba(255,255,255,0.3)'
            }
          }}
        >
          Stop
        </Button>
      </Box>

      {/* G-Code Viewer */}
      <Box mb={2}>
        <Button
          fullWidth
          onClick={() => setShowGCode(!showGCode)}
          startIcon={<CodeIcon />}
          endIcon={showGCode ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          sx={{
            color: '#b0b3c0',
            borderColor: 'rgba(255,255,255,0.1)',
            border: '1.5px solid',
            fontWeight: 600,
            py: 1,
            textTransform: 'none',
            justifyContent: 'space-between',
            '&:hover': {
              borderColor: '#a259ff',
              color: '#a259ff',
              bgcolor: 'rgba(162,89,255,0.05)'
            }
          }}
        >
          G-Code Viewer
        </Button>
      </Box>
      
      <Collapse in={showGCode}>
        <Box 
          sx={{
            bgcolor: 'rgba(0,0,0,0.3)',
            borderRadius: 2,
            p: 2,
            border: '1px solid rgba(255,255,255,0.05)',
            overflow: 'auto',
            maxHeight: '300px',
            mb: 2,
            '&::-webkit-scrollbar': {
              width: '8px'
            },
            '&::-webkit-scrollbar-track': {
              background: 'rgba(0,0,0,0.2)',
              borderRadius: '4px'
            },
            '&::-webkit-scrollbar-thumb': {
              background: 'rgba(255,255,255,0.15)',
              borderRadius: '4px',
              '&:hover': {
                background: 'rgba(255,255,255,0.25)'
              }
            }
          }}
        >
          {(gCodeLines.length > 0 ? gCodeLines : sampleGCode).map((line, idx) => (
            <Box 
              key={idx} 
              display="flex" 
              gap={2}
              sx={{
                mb: 0.3,
                opacity: isStreaming && idx < sentLines ? 0.5 : 1
              }}
            >
              <Typography
                fontSize={12}
                fontFamily="'Courier New', monospace"
                color="#666"
                sx={{ minWidth: '30px', textAlign: 'right', userSelect: 'none' }}
              >
                {idx + 1}
              </Typography>
              <Typography
                fontSize={12}
                fontFamily="'Courier New', monospace"
                color={line.trim().startsWith(';') ? '#888' : '#b0b3c0'}
                sx={{ wordBreak: 'break-all' }}
              >
                {line || ' '}
              </Typography>
            </Box>
          ))}
        </Box>
      </Collapse>
    </Paper>
  );
}
