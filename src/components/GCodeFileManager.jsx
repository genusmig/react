import * as React from 'react';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Collapse from '@mui/material/Collapse';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DescriptionIcon from '@mui/icons-material/Description';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import GetAppIcon from '@mui/icons-material/GetApp';
import DeleteIcon from '@mui/icons-material/Delete';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';

export default function GCodeFileManager() {
  const [files, setFiles] = React.useState([]);
  const [uploading, setUploading] = React.useState(false);
  const [toastOpen, setToastOpen] = React.useState(false);
  const [toastMessage, setToastMessage] = React.useState('');
  const [toastSeverity, setToastSeverity] = React.useState('success');
  const [expanded, setExpanded] = React.useState(false);
  const fileInputRef = React.useRef(null);

  // Load list of files from server
  const loadFiles = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/gcode/files');
      if (response.ok) {
        const data = await response.json();
        setFiles(data.files || []);
      }
    } catch (error) {
      console.error('Error loading files:', error);
    }
  };

  React.useEffect(() => {
    loadFiles();
  }, []);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://localhost:3001/api/gcode/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setToastMessage(`File "${data.fileName}" uploaded successfully!`);
        setToastSeverity('success');
        setToastOpen(true);
        loadFiles(); // Reload file list
      } else {
        const error = await response.json();
        setToastMessage(`Upload failed: ${error.error}`);
        setToastSeverity('error');
        setToastOpen(true);
      }
    } catch (error) {
      console.error('Error uploading file:', error);
      setToastMessage('Error uploading file');
      setToastSeverity('error');
      setToastOpen(true);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleLoad = async (filename) => {
    try {
      const response = await fetch(`http://localhost:3001/api/gcode/load/${encodeURIComponent(filename)}`);
      if (response.ok) {
        const data = await response.json();
        
        // Save to localStorage for GCodeStreamer
        localStorage.setItem('savedGCode', JSON.stringify({
          fileName: data.fileName,
          fileSize: data.fileSize,
          gCodeLines: data.gCodeLines,
          totalLines: data.totalLines
        }));
        
        setToastMessage(`File "${filename}" loaded to streamer!`);
        setToastSeverity('success');
        setToastOpen(true);
        
        // Trigger a custom event to notify GCodeStreamer
        window.dispatchEvent(new Event('gcodeLoaded'));
      } else {
        setToastMessage('Failed to load file');
        setToastSeverity('error');
        setToastOpen(true);
      }
    } catch (error) {
      console.error('Error loading file:', error);
      setToastMessage('Error loading file');
      setToastSeverity('error');
      setToastOpen(true);
    }
  };

  const handleDownload = (filename) => {
    const link = document.createElement('a');
    link.href = `http://localhost:3001/api/gcode/download/${encodeURIComponent(filename)}`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = async (filename) => {
    if (!confirm(`Delete "${filename}"?`)) return;

    try {
      const response = await fetch(`http://localhost:3001/api/gcode/delete/${encodeURIComponent(filename)}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setToastMessage(`File "${filename}" deleted`);
        setToastSeverity('success');
        setToastOpen(true);
        loadFiles(); // Reload file list
      } else {
        setToastMessage('Failed to delete file');
        setToastSeverity('error');
        setToastOpen(true);
      }
    } catch (error) {
      console.error('Error deleting file:', error);
      setToastMessage('Error deleting file');
      setToastSeverity('error');
      setToastOpen(true);
    }
  };

  const handleCloseToast = () => {
    setToastOpen(false);
  };

  return (
    <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3, background: (theme) => theme.palette.background.card, border: '1.5px solid #23242b', boxShadow: 'none' }}>
      <Box display="flex" alignItems="center" gap={1} mb={expanded ? 3 : 0}>
        <FolderOpenIcon sx={{ color: '#4db8ff', fontSize: 22 }} />
        <Typography variant="h6" fontWeight={700} color="#fff" fontSize={17} letterSpacing={-0.5}>
          G-code Files
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
        <IconButton
          size="small"
          onClick={() => setExpanded(!expanded)}
          sx={{
            color: '#4db8ff',
            '&:hover': { bgcolor: 'rgba(77,184,255,0.1)' }
          }}
        >
          {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </IconButton>
      </Box>

      <Collapse in={expanded}>
        {/* Upload Section */}
        <Box mb={3}>
        <input
          ref={fileInputRef}
          type="file"
          accept=".gcode,.nc,.txt,.g,.gc"
          style={{ display: 'none' }}
          onChange={handleFileUpload}
        />
        
        <Button
          variant="contained"
          fullWidth
          startIcon={<CloudUploadIcon />}
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          sx={{
            bgcolor: '#4db8ff',
            color: '#fff',
            fontWeight: 700,
            py: 1.5,
            fontSize: 15,
            '&:hover': { bgcolor: '#3da3e8' },
            '&:disabled': { bgcolor: '#2a2b35', color: '#666' },
          }}
        >
          {uploading ? 'Uploading...' : 'Upload G-code File'}
        </Button>
      </Box>

      {/* File List */}
      <Box 
        sx={{
          maxHeight: 300,
          overflowY: 'auto',
          '&::-webkit-scrollbar': {
            width: '6px',
          },
          '&::-webkit-scrollbar-track': {
            background: '#181a20',
            borderRadius: '3px',
          },
          '&::-webkit-scrollbar-thumb': {
            background: '#4db8ff',
            borderRadius: '3px',
            '&:hover': {
              background: '#3da3e8',
            },
          },
        }}
      >
        {files.length === 0 ? (
          <Box 
            sx={{ 
              p: 3, 
              textAlign: 'center', 
              bgcolor: '#181a20', 
              borderRadius: 2,
              border: '1px solid #23242b'
            }}
          >
            <Typography variant="body2" color="#666" fontSize={14}>
              No files uploaded yet
            </Typography>
          </Box>
        ) : (
          <List sx={{ p: 0 }}>
            {files.map((file, index) => {
              const displayName = file.name.length > 10 
                ? file.name.substring(0, 10) + '...' 
                : file.name;
              
              return (
                <ListItem
                  key={index}
                  sx={{
                    bgcolor: '#181a20',
                    borderRadius: 2,
                    mb: 1.5,
                    border: '1px solid #23242b',
                    p: 1.5,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    '&:last-child': { mb: 0 }
                  }}
                >
                  <DescriptionIcon sx={{ color: '#4db8ff', fontSize: 20 }} />
                  <Box flex={1} sx={{ minWidth: 0 }}>
                    <Typography 
                      variant="body2" 
                      color="#fff" 
                      fontWeight={600} 
                      fontSize={14}
                      title={file.name}
                      sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {displayName}
                    </Typography>
                    <Typography variant="caption" color="#666" fontSize={12}>
                      {file.size}
                    </Typography>
                  </Box>
                
                <Box display="flex" gap={0.5}>
                  <IconButton
                    size="small"
                    onClick={() => handleLoad(file.name)}
                    sx={{
                      color: '#00c48c',
                      '&:hover': { bgcolor: 'rgba(0,196,140,0.1)' }
                    }}
                    title="Load to Streamer"
                  >
                    <FolderOpenIcon fontSize="small" />
                  </IconButton>
                  
                  <IconButton
                    size="small"
                    onClick={() => handleDownload(file.name)}
                    sx={{
                      color: '#4db8ff',
                      '&:hover': { bgcolor: 'rgba(77,184,255,0.1)' }
                    }}
                    title="Download"
                  >
                    <GetAppIcon fontSize="small" />
                  </IconButton>
                  
                  <IconButton
                    size="small"
                    onClick={() => handleDelete(file.name)}
                    sx={{
                      color: '#ff4d4f',
                      '&:hover': { bgcolor: 'rgba(255,77,79,0.1)' }
                    }}
                    title="Delete"
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
              </ListItem>
              );
            })}
          </List>
        )}
      </Box>
      </Collapse>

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
