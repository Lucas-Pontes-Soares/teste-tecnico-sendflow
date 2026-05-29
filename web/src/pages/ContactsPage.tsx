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
  Alert,
  MenuItem,
  FormControl,
  InputLabel,
  Select
} from '@mui/material';
import { 
  Add as AddIcon, 
  Edit as EditIcon, 
  Delete as DeleteIcon
} from '@mui/icons-material';
import { useContacts } from '../hooks/useContacts';
import { useConnections } from '../hooks/useConnections';
import { useAuth } from '../hooks/useAuth';
import { createContact, updateContact, deleteContact } from '../services/contactService';
import type { Contact } from '../types';

const ContactsPage: React.FC = () => {
  const { user } = useAuth();
  const { connections } = useConnections();
  const [selectedConnectionFilter, setSelectedConnectionFilter] = useState<string>('');
  const { contacts, loading, error } = useContacts(selectedConnectionFilter || undefined);
  
  const [open, setOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [connectionId, setConnectionId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const handleOpen = (contact?: Contact) => {
    if (contact) {
      setEditingContact(contact);
      setName(contact.name);
      setPhone(contact.phone);
      setConnectionId(contact.connectionId);
    } else {
      setEditingContact(null);
      setName('');
      setPhone('');
      setConnectionId(selectedConnectionFilter || '');
    }
    setFormError('');
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setName('');
    setPhone('');
    setConnectionId('');
    setEditingContact(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (!name.trim()) {
      setFormError('O nome do contato é obrigatório.');
      return;
    }

    if (!phone.trim()) {
      setFormError('O telefone do contato é obrigatório.');
      return;
    }

    if (!editingContact && !connectionId) {
      setFormError('Selecione uma conexão para o contato.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    
    try {
      if (editingContact) {
        await updateContact(editingContact.id, name, phone);
      } else {
        await createContact(user.uid, connectionId, name, phone);
      }
      handleClose();
    } catch (err: any) {
      setFormError('Falha ao salvar contato. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este contato?')) {
      try {
        await deleteContact(id);
      } catch (err) {
        alert('Falha ao excluir contato.');
      }
    }
  };

  return (
    <Container maxWidth="lg" className="py-8">
      <Box className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <Typography variant="h4" component="h1">
          Contatos
        </Typography>
        <Box className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center w-full lg:w-auto">
          <FormControl variant="outlined" size="small" sx={{ minWidth: { xs: '100%', sm: 280 } }}>
            <InputLabel id="connection-filter-label">Filtrar por Conexão</InputLabel>
            <Select
              labelId="connection-filter-label"
              value={selectedConnectionFilter}
              onChange={(e) => setSelectedConnectionFilter(e.target.value)}
              label="Filtrar por Conexão"
            >
              <MenuItem value="">Todos os Contatos</MenuItem>
              {connections.map((conn) => (
                <MenuItem key={conn.id} value={conn.id}>{conn.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button 
            variant="contained" 
            startIcon={<AddIcon />} 
            onClick={() => handleOpen()}
            disabled={connections.length === 0}
            className="whitespace-nowrap"
          >
            Novo Contato
          </Button>
        </Box>
      </Box>

      {connections.length === 0 && !loading && (
        <Alert severity="info" className="mb-4">
          Você precisa criar uma <strong>Conexão</strong> antes de adicionar contatos.
        </Alert>
      )}

      {error && <Alert severity="error" className="mb-4">Erro ao carregar contatos.</Alert>}

      <TableContainer component={Paper} elevation={0} className="border border-gray-200">
        <Table sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow>
              <TableCell>Nome</TableCell>
              <TableCell>Telefone</TableCell>
              <TableCell>Conexão</TableCell>
              <TableCell align="right">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} align="center" className="py-8">
                  <CircularProgress size={24} />
                </TableCell>
              </TableRow>
            ) : contacts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center" className="py-8">
                  Nenhum contato encontrado.
                </TableCell>
              </TableRow>
            ) : (
              contacts.map((contact) => (
                <TableRow key={contact.id}>
                  <TableCell>{contact.name}</TableCell>
                  <TableCell>{contact.phone}</TableCell>
                  <TableCell>
                    {connections.find(c => c.id === contact.connectionId)?.name || 'Desconhecida'}
                  </TableCell>
                  <TableCell align="right">
                    <IconButton onClick={() => handleOpen(contact)} color="primary" size="small">
                      <EditIcon />
                    </IconButton>
                    <IconButton onClick={() => handleDelete(contact.id)} color="error" size="small">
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
            {editingContact ? 'Editar Contato' : 'Novo Contato'}
          </DialogTitle>
          <DialogContent>
            {formError && <Alert severity="error" className="mb-2">{formError}</Alert>}
            <Box className="flex flex-col gap-4 mt-2">
              <TextField
                label="Nome do Contato"
                type="text"
                fullWidth
                variant="outlined"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <TextField
                label="Telefone"
                type="text"
                fullWidth
                variant="outlined"
                required
                placeholder="Ex: 5511999999999"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              {!editingContact && (
                <FormControl fullWidth variant="outlined" required>
                  <InputLabel id="connection-select-label">Conexão</InputLabel>
                  <Select
                    labelId="connection-select-label"
                    value={connectionId}
                    onChange={(e) => setConnectionId(e.target.value)}
                    label="Conexão"
                  >
                    {connections.map((conn) => (
                      <MenuItem key={conn.id} value={conn.id}>{conn.name}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            </Box>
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

export default ContactsPage;
