'use client';

import React, { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  useMediaQuery,
  useTheme,
  Avatar,
  Chip
} from '@mui/material';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { Layers3, LogOut, History, Menu, Sparkles } from 'lucide-react';
import QuestionMarkIcon from '@mui/icons-material/QuestionMark';
import { School } from '@mui/icons-material';

interface LogOutButtonProps {
  onClick: () => Promise<void>;
}

const LogOutButton: React.FC<LogOutButtonProps> = ({ onClick }) => {
  return (
    <IconButton
      onClick={onClick}
      sx={{
        ml: 2,
        color: '#ffffff',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: '50%',
        padding: '8px',
        transition: 'all 0.3s ease',
        '&:hover': {
          backgroundColor: 'rgba(255, 255, 255, 0.2)',
          transform: 'scale(1.1)',
        },
      }}
    >
      <LogOut size={20} />
    </IconButton>
  );
};

const Navbar = () => {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Utilizziamo useEffect per assicurarci che il componente venga renderizzato solo lato client
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut();
      router.push('/');
      if (isMobile) {
        setDrawerOpen(false);
      }
    } catch (error) {
      console.error('Sign out failed:', error);
    }
  };

  const navigateTo = (path: string) => {
    router.push(path);
    if (isMobile) {
      setDrawerOpen(false);
    }
  };

  const navItems = [
    {
      label: 'Flashcards',
      path: '/flashcards',
      icon: <Layers3 size={20} />,
      color: '#FF6B6B',
      description: 'Create & Study'
    },
    {
      label: 'Questions',
      path: '/questions',
      icon: <QuestionMarkIcon sx={{ fontSize: 20 }} />,
      color: '#4ECDC4',
      description: 'Quiz Yourself'
    },
    {
      label: 'History',
      path: '/history',
      icon: <History size={20} />,
      color: '#F39C12',
      description: 'Your Progress'
    },
  ];

  if (!mounted) {
    return null;
  }

  const toggleDrawer = () => {
    setDrawerOpen(!drawerOpen);
  };

  const drawer = (
    <Box
      sx={{
        width: 280,
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        height: '100%',
        color: '#ffffff',
        padding: '20px 0'
      }}
      role="presentation"
    >
      <Box sx={{ textAlign: 'center', mb: 3, px: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
          <School sx={{ fontSize: 28, color: '#ffffff', mr: 1 }} />
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#ffffff' }}>
            Didattica
          </Typography>
        </Box>
        <Chip
          icon={<Sparkles size={16} />}
          label="AI Learning"
          size="small"
          sx={{
            backgroundColor: 'rgba(255, 255, 255, 0.2)',
            color: '#ffffff',
            fontWeight: 600
          }}
        />
      </Box>

      <List sx={{ px: 2 }}>
        {navItems.map((item) => (
          <ListItem
            key={item.path}
            onClick={() => navigateTo(item.path)}
            sx={{
              mb: 1,
              borderRadius: 3,
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                transform: 'translateX(8px)',
              },
            }}
          >
            <ListItemIcon sx={{ color: item.color, minWidth: 40 }}>
              {item.icon}
            </ListItemIcon>
            <Box>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{ fontWeight: 600 }}
              />
              <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                {item.description}
              </Typography>
            </Box>
          </ListItem>
        ))}
        {user && (
          <ListItem
            onClick={handleSignOut}
            sx={{
              mt: 2,
              borderRadius: 3,
              backgroundColor: 'rgba(231, 76, 60, 0.2)',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              '&:hover': {
                backgroundColor: 'rgba(231, 76, 60, 0.3)',
                transform: 'translateX(8px)',
              },
            }}
          >
            <ListItemIcon sx={{ color: '#E74C3C', minWidth: 40 }}>
              <LogOut size={20} />
            </ListItemIcon>
            <ListItemText primary="Logout" primaryTypographyProps={{ fontWeight: 600 }} />
          </ListItem>
        )}
      </List>
    </Box>
  );

  return (
    <AppBar position="static" elevation={0}>
      <Toolbar sx={{ justifyContent: 'space-between', py: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            '&:hover': { transform: 'scale(1.05)' }
          }}>
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.2)',
              mr: 1
            }}>
              <School sx={{ fontSize: 24, color: '#ffffff' }} />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: '#ffffff', mr: 1 }}>
              Didattica
            </Typography>
            <Chip
              icon={<Sparkles size={14} />}
              label="AI"
              size="small"
              sx={{
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                color: '#ffffff',
                fontWeight: 600,
                height: 24
              }}
            />
          </Box>
        </Box>

        {isMobile ? (
          <>
            <IconButton
              edge="end"
              color="inherit"
              aria-label="menu"
              onClick={toggleDrawer}
              sx={{
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '50%',
                padding: '8px',
                transition: 'all 0.3s ease',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  transform: 'scale(1.1)',
                },
              }}
            >
              <Menu size={24} />
            </IconButton>
            <Drawer
              anchor="right"
              open={drawerOpen}
              onClose={toggleDrawer}
              sx={{
                '& .MuiDrawer-paper': {
                  boxSizing: 'border-box',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                },
              }}
            >
              {drawer}
            </Drawer>
          </>
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {navItems.map((item) => (
              <Button
                key={item.path}
                color="inherit"
                onClick={() => navigateTo(item.path)}
                sx={{
                  mx: 0.5,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '12px 16px',
                  borderRadius: 3,
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.2)',
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                <Box sx={{ color: item.color, mb: 0.5 }}>
                  {item.icon}
                </Box>
                <Typography variant="caption" sx={{ fontWeight: 600, color: '#ffffff' }}>
                  {item.label}
                </Typography>
              </Button>
            ))}
            {user && (
              <Box sx={{ display: 'flex', alignItems: 'center', ml: 2 }}>
                <Avatar
                  sx={{
                    width: 32,
                    height: 32,
                    backgroundColor: 'rgba(255, 255, 255, 0.2)',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    mr: 1
                  }}
                >
                  {user.email?.charAt(0).toUpperCase()}
                </Avatar>
                <LogOutButton onClick={handleSignOut} />
              </Box>
            )}
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
