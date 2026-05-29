import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ConnectionsPage from './pages/ConnectionsPage';
import ContactsPage from './pages/ContactsPage';
import MessagesPage from './pages/MessagesPage';
import { 
  Button, 
  Typography, 
  Box, 
  List, 
  ListItem, 
  ListItemButton, 
  ListItemIcon, 
  ListItemText,
  Divider,
  createTheme,
  ThemeProvider,
  Drawer,
  IconButton,
  AppBar,
  Toolbar
} from '@mui/material';
import { 
  SettingsInputComponent as ConnectionsIcon, 
  People as ContactsIcon, 
  Message as MessageIcon,
  Logout as LogoutIcon,
  Menu as MenuIcon
} from '@mui/icons-material';
import { signOut } from './services/authService';
import { useEffect } from 'react';
import { collection, query, where, getDocs, writeBatch, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db } from './config/firebase';

const theme = createTheme({
  palette: {
    primary: {
      main: '#16a34a',
    },
    secondary: {
      main: '#15803d',
    },
  },
});

const useLocalScheduler = () => {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const checkScheduledMessages = async () => {
      try {
        const now = new Date();
        const q = query(
          collection(db, 'messages'),
          where('userId', '==', user.uid),
          where('isScheduled', '==', true),
          where('scheduledAt', '<=', Timestamp.fromDate(now))
        );

        const snapshot = await getDocs(q);
        if (snapshot.empty) return;

        const batch = writeBatch(db);
        snapshot.docs.forEach((doc) => {
          batch.update(doc.ref, {
            isScheduled: false,
            sentAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          });
        });

        await batch.commit();
        console.log(`[Scheduler] ${snapshot.size} mensagens processadas localmente.`);
      } catch (error) {
        console.error('[Scheduler Error]', error);
      }
    };

    checkScheduledMessages();
    const interval = setInterval(checkScheduledMessages, 30000);

    return () => clearInterval(interval);
  }, [user]);
};

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  useLocalScheduler();

  if (loading) return null;
  return user ? <>{children}</> : <Navigate to="/login" />;
};

const MessagesIconComponent = () => <MessageIcon />;

const drawerWidth = 256;

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };
  
  const menuItems = [
    { text: 'Conexões', icon: <ConnectionsIcon />, path: '/connections' },
    { text: 'Contatos', icon: <ContactsIcon />, path: '/contacts' },
    { text: 'Mensagens', icon: <MessagesIconComponent />, path: '/messages' },
  ];

  const drawer = (
    <Box className="flex flex-col h-full">
      <Box className="p-6">
        <Typography variant="h6" className="font-bold text-green-600">
          Sendflow
        </Typography>
      </Box>
      <Divider />
      <List className="flex-grow px-2 py-4">
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding className="mb-1">
            <ListItemButton 
              component={Link} 
              to={item.path}
              selected={location.pathname === item.path}
              onClick={() => setMobileOpen(false)}
              sx={{
                borderRadius: '8px',
                '&.Mui-selected': {
                  backgroundColor: '#f0fdf4',
                  color: '#15803d',
                  '& .MuiListItemIcon-root': {
                    color: '#16a34a',
                  },
                },
              }}
            >
              <ListItemIcon>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <Divider />
      <Box className="p-4">
        <Box className="flex items-center gap-3 mb-4 px-2">
          <Box className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold text-xs">
            {user?.name?.charAt(0).toUpperCase()}
          </Box>
          <Typography variant="body2" className="font-medium truncate flex-grow">
            {user?.name}
          </Typography>
        </Box>
        <Button 
          fullWidth 
          variant="outlined" 
          color="inherit" 
          startIcon={<LogoutIcon />}
          onClick={() => signOut()}
          sx={{ borderColor: '#e5e7eb' }}
        >
          Sair
        </Button>
      </Box>
    </Box>
  );

  return (
    <Box className="flex min-h-screen bg-gray-50">
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          display: { md: 'none' },
          backgroundColor: 'white',
          boxShadow: 'none',
          borderBottom: '1px solid #e5e7eb'
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: 'none' }, color: '#16a34a' }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" className="text-green-600 font-bold">
            Sendflow
          </Typography>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box 
        component="main" 
        sx={{ 
          flexGrow: 1, 
          p: { xs: 2, md: 8 }, 
          width: { md: `calc(100% - ${drawerWidth}px)` },
          mt: { xs: 7, md: 0 }
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

function App() {
  const { user } = useAuth();

  return (
    <ThemeProvider theme={theme}>
      <Router>
        <Routes>
          <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/connections" />} />
          <Route path="/register" element={!user ? <RegisterPage /> : <Navigate to="/connections" />} />
          
          <Route 
            path="/connections" 
            element={
              <PrivateRoute>
                <Layout>
                  <ConnectionsPage />
                </Layout>
              </PrivateRoute>
            } 
          />

          <Route 
            path="/contacts" 
            element={
              <PrivateRoute>
                <Layout>
                  <ContactsPage />
                </Layout>
              </PrivateRoute>
            } 
          />

          <Route 
            path="/messages" 
            element={
              <PrivateRoute>
                <Layout>
                  <MessagesPage />
                </Layout>
              </PrivateRoute>
            } 
          />
          
          <Route path="/" element={<Navigate to="/connections" />} />
          <Route path="*" element={<Navigate to="/connections" />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
