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
  Select,
  Checkbox,
  ListItemText,
  OutlinedInput,
  Chip,
  Tab,
  Tabs
} from '@mui/material';
import { 
  Add as AddIcon, 
  Delete as DeleteIcon,
  Send as SendIcon,
  Schedule as ScheduleIcon,
  DoneAll as SentIcon,
  Edit as EditIcon
} from '@mui/icons-material';
import { useMessages } from '../hooks/useMessages';
import { useContacts } from '../hooks/useContacts';
import { useConnections } from '../hooks/useConnections';
import { useAuth } from '../hooks/useAuth';
import { createMessage, deleteMessage, updateMessage } from '../services/messageService';
import type { Message } from '../types';

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  slotProps: {
    paper: {
      style: {
        maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
        width: 250,
      },
    },
  },
};

const MessagesPage: React.FC = () => {
  const { user } = useAuth();
  const { connections } = useConnections();
  const { contacts } = useContacts();
  
  const [tabValue, setTabValue] = useState(0);
  const { messages, loading, error } = useMessages(tabValue === 1);
  
  const [open, setOpen] = useState(false);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [connectionId, setConnectionId] = useState('');
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>([]);
  const [content, setContent] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const filteredContacts = contacts.filter(c => c.connectionId === connectionId);

  const handleOpen = (message?: Message) => {
    if (message) {
      setEditingMessage(message);
      setConnectionId(message.connectionId);
      setSelectedContactIds(message.receptorsIds);
      setContent(message.content);
      if (message.scheduledAt?.toDate) {
        const date = message.scheduledAt.toDate();
        const formattedDate = date.toISOString().slice(0, 16);
        setScheduledAt(formattedDate);
      } else {
        setScheduledAt('');
      }
    } else {
      setEditingMessage(null);
      setConnectionId('');
      setSelectedContactIds([]);
      setContent('');
      setScheduledAt('');
    }
    setFormError('');
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (!connectionId) {
      setFormError('Selecione uma conexão.');
      return;
    }

    if (selectedContactIds.length === 0) {
      setFormError('Selecione pelo menos um contato.');
      return;
    }

    if (!content.trim()) {
      setFormError('O conteúdo da mensagem é obrigatório.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    
    try {
      const scheduleDate = scheduledAt ? new Date(scheduledAt) : null;
      if (editingMessage) {
        await updateMessage(editingMessage.id, connectionId, selectedContactIds, content, scheduleDate);
      } else {
        await createMessage(user.uid, connectionId, selectedContactIds, content, scheduleDate);
      }
      handleClose();
    } catch (err: any) {
      setFormError('Falha ao processar mensagem.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Deseja excluir este registro de mensagem?')) {
      try {
        await deleteMessage(id);
      } catch (err) {
        alert('Falha ao excluir.');
      }
    }
  };

  const getContactNames = (ids: string[]) => {
    return ids.map(id => contacts.find(c => c.id === id)?.name || id).join(', ');
  };

  return (
    <Container maxWidth="lg" className="py-8">
      <Box className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <Typography variant="h4" component="h1">
          Mensagens
        </Typography>
        <Button 
          variant="contained" 
          startIcon={<AddIcon />} 
          onClick={() => handleOpen()}
          disabled={connections.length === 0 || contacts.length === 0}
        >
          Nova Mensagem
        </Button>
      </Box>

      {connections.length === 0 && (
        <Alert severity="warning" className="mb-4">
          Crie uma conexão e contatos antes de enviar mensagens.
        </Alert>
      )}

      <Box className="mb-6">
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)} textColor="primary" indicatorColor="primary">
          <Tab label="Enviadas" icon={<SentIcon />} iconPosition="start" />
          <Tab label="Agendadas" icon={<ScheduleIcon />} iconPosition="start" />
        </Tabs>
      </Box>

      {error && <Alert severity="error" className="mb-4">Erro ao carregar mensagens.</Alert>}

      <TableContainer component={Paper} elevation={0} className="border border-gray-200">
        <Table sx={{ minWidth: 800 }}>
          <TableHead>
            <TableRow>
              <TableCell>Conteúdo</TableCell>
              <TableCell>Destinatários</TableCell>
              <TableCell>Conexão</TableCell>
              <TableCell>{tabValue === 0 ? 'Enviado em' : 'Agendado para'}</TableCell>
              <TableCell align="right">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} align="center" className="py-8">
                  <CircularProgress size={24} />
                </TableCell>
              </TableRow>
            ) : messages.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center" className="py-8">
                  Nenhuma mensagem encontrada.
                </TableCell>
              </TableRow>
            ) : (
              messages.map((msg) => (
                <TableRow key={msg.id}>
                  <TableCell className="max-w-xs truncate">{msg.content}</TableCell>
                  <TableCell>{getContactNames(msg.receptorsIds)}</TableCell>
                  <TableCell>
                    {connections.find(c => c.id === msg.connectionId)?.name || 'Desconhecida'}
                  </TableCell>
                  <TableCell>
                    {tabValue === 0 
                      ? (msg.sentAt?.toDate ? msg.sentAt.toDate().toLocaleString() : 'Pendente')
                      : (msg.scheduledAt?.toDate ? msg.scheduledAt.toDate().toLocaleString() : 'Pendente')
                    }
                  </TableCell>
                  <TableCell align="right">
                    <IconButton onClick={() => handleOpen(msg)} color="primary" size="small">
                      <EditIcon />
                    </IconButton>
                    <IconButton onClick={() => handleDelete(msg.id)} color="error" size="small">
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
        maxWidth="sm"
        disableEnforceFocus
      >
        <form onSubmit={handleSubmit}>
          <DialogTitle>{editingMessage ? 'Editar Mensagem' : 'Enviar Mensagem'}</DialogTitle>
          <DialogContent>
            {formError && <Alert severity="error" className="mb-4">{formError}</Alert>}
            <Box className="flex flex-col gap-6 mt-2">
              <FormControl fullWidth variant="outlined" required>
                <InputLabel>Conexão</InputLabel>
                <Select
                  value={connectionId}
                  onChange={(e) => {
                    setConnectionId(e.target.value);
                    setSelectedContactIds([]);
                  }}
                  label="Conexão"
                >
                  {connections.map((conn) => (
                    <MenuItem key={conn.id} value={conn.id}>{conn.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth variant="outlined" required disabled={!connectionId}>
                <InputLabel>Destinatários</InputLabel>
                <Select
                  multiple
                  value={selectedContactIds}
                  onChange={(e) => setSelectedContactIds(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
                  input={<OutlinedInput label="Destinatários" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip key={value} label={contacts.find(c => c.id === value)?.name} size="small" />
                      ))}
                    </Box>
                  )}
                  MenuProps={MenuProps}
                >
                  {filteredContacts.map((contact) => (
                    <MenuItem key={contact.id} value={contact.id}>
                      <Checkbox checked={selectedContactIds.indexOf(contact.id) > -1} />
                      <ListItemText primary={contact.name} secondary={contact.phone} />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                label="Conteúdo da Mensagem"
                multiline
                rows={4}
                fullWidth
                variant="outlined"
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />

              <Box>
                <Typography variant="caption" color="textSecondary" sx={{ ml: 1, mb: 1, display: 'block' }}>
                  Agendar para (opcional)
                </Typography>
                <TextField
                  type="datetime-local"
                  fullWidth
                  variant="outlined"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  helperText="Deixe vazio para enviar agora"
                />
              </Box>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose} disabled={submitting}>Cancelar</Button>
            <Button 
              type="submit" 
              variant="contained" 
              disabled={submitting}
              startIcon={scheduledAt ? <ScheduleIcon /> : <SendIcon />}
            >
              {submitting ? 'Processando...' : (scheduledAt ? 'Agendar' : 'Enviar Agora')}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
};

export default MessagesPage;
