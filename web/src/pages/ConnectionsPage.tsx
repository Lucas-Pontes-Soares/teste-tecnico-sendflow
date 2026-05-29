import React, { useState } from 'react';
import { 
  Container, 
  Typography, 
  Button, 
  Box, 
  Paper, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  IconButton, 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  TextField,
  CircularProgress,
  Alert
} from '@mui/material';
import { 
  Add as AddIcon, 
  Edit as EditIcon, 
  Delete as DeleteIcon
} from '@mui/icons-material';
import { useConnections } from '../hooks/useConnections';
import { useAuth } from '../hooks/useAuth';
import { createConnection, updateConnection, deleteConnection } from '../services/connectionService';
import type { Connection } from '../types';

const ConnectionsPage: React.FC = () => {
  const { user } = useAuth();
  const { connections, loading, error } = useConnections();
  
  const [open, setOpen] = useState(false);
  const [editingConnection, setEditingConnection] = useState<Connection | null>(null);
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const handleOpen = (connection?: Connection) => {
    if (connection) {
      setEditingConnection(connection);
      setName(connection.name);
    } else {
      setEditingConnection(null);
      setName('');
    }
    setFormError('');
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setName('');
    setEditingConnection(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (!name.trim()) {
      setFormError('O nome da conexão é obrigatório.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    
    try {
      if (editingConnection) {
        await updateConnection(editingConnection.id, name);
      } else {
        await createConnection(user.uid, name);
      }
      handleClose();
    } catch (err: any) {
      setFormError('Falha ao salvar conexão. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta conexão?')) {
      try {
        await deleteConnection(id);
      } catch (err) {
        alert('Falha ao excluir conexão.');
      }
    }
  };

  return (
    <Container maxWidth="lg" className="py-8">
      <Box className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <Typography variant="h4" component="h1">
          Conexões
        </Typography>
        <Button 
          variant="contained" 
          startIcon={<AddIcon />} 
          onClick={() => handleOpen()}
        >
          Nova Conexão
        </Button>
      </Box>

      {error && <Alert severity="error" className="mb-4">Erro ao carregar conexões.</Alert>}

      <TableContainer component={Paper} elevation={0} className="border border-gray-200">
        <Table sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow>
              <TableCell>Nome da Conexão</TableCell>
              <TableCell>Data de Criação</TableCell>
              <TableCell align="right">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={3} align="center" className="py-8">
                  <CircularProgress size={24} />
                </TableCell>
              </TableRow>
            ) : connections.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} align="center" className="py-8">
                  Nenhuma conexão encontrada.
                </TableCell>
              </TableRow>
            ) : (
              connections.map((conn) => (
                <TableRow key={conn.id}>
                  <TableCell>{conn.name}</TableCell>
                  <TableCell>
                    {conn.createdAt?.toDate ? conn.createdAt.toDate().toLocaleDateString() : 'Pendente...'}
                  </TableCell>
                  <TableCell align="right">
                    <IconButton onClick={() => handleOpen(conn)} color="primary" size="small">
                      <EditIcon />
                    </IconButton>
                    <IconButton onClick={() => handleDelete(conn.id)} color="error" size="small">
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog 
        open={open} 
        onClose={handleClose} 
        fullWidth 
        maxWidth="xs"
        disableEnforceFocus
      >
        <form onSubmit={handleSubmit}>
          <DialogTitle>
            {editingConnection ? 'Editar Conexão' : 'Nova Conexão'}
          </DialogTitle>
          <DialogContent>
            {formError && <Alert severity="error" className="mb-2">{formError}</Alert>}
            <TextField
              margin="dense"
              label="Nome da Conexão"
              type="text"
              fullWidth
              variant="outlined"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-2"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose} disabled={submitting}>Cancelar</Button>
            <Button type="submit" variant="contained" disabled={submitting}>
              {submitting ? 'Salvando...' : 'Salvar'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
};

export default ConnectionsPage;
