'use client'

import React, { useState, useRef } from 'react';
import { Box, Button, TextField, Typography, Container, Paper, Divider, Alert, Link, InputAdornment, IconButton, Avatar, Chip } from '@mui/material';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { School, Visibility, VisibilityOff, Google, Rocket, Lightbulb, Psychology } from '@mui/icons-material';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isResetMode, setIsResetMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  // Specify the correct type for the input element reference
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { signIn, resetPassword, signInWithGoogle } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const userCredential = await signIn(email, password);
      const user = userCredential.user;

      if (user.emailVerified) {
        router.push('/flashcards');
      } else {
        setError('Please verify your email before logging in. Check your inbox for the verification link.');
      }
    } catch (error) {
      console.error('Login failed:', error);
      setError('Login failed. Please check your credentials and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle();
      router.push('/flashcards');
    } catch (error) {
      console.error('Google sign-in failed:', error);
      setError('Google sign-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address');
      return;
    }

    setError('');
    setMessage('');
    setLoading(true);

    try {
      await resetPassword(email);
      setMessage('Password reset email sent! Check your inbox for instructions.');
      // We return to login mode after sending the email
      setIsResetMode(false);
    } catch (error) {
      console.error('Password reset failed:', error);
      setError('Failed to send password reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClickShowPassword = () => {
    // Save the current cursor position
    const cursorPosition = passwordInputRef.current?.selectionStart;

    setShowPassword(!showPassword);

    // Use setTimeout to restore cursor position after the state update
    setTimeout(() => {
      if (passwordInputRef.current) {
        passwordInputRef.current.selectionStart = cursorPosition ?? 0;
        passwordInputRef.current.selectionEnd = cursorPosition ?? 0;
      }
    }, 0);
  };

  const handleMouseDownPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

  return (
    <Container component="main" maxWidth="md">
      <Box sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        py: 4
      }}>
        <Paper elevation={0} sx={{
          p: { xs: 2, sm: 6 },
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 249, 250, 0.9) 100%)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          borderRadius: 4,
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
        }}>
          {/* Header Section */}
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
              <Avatar sx={{
                width: 80,
                height: 80,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                mr: 2
              }}>
                <School sx={{ fontSize: 40 }} />
              </Avatar>
              <Box>
                <Typography
                  component="h1"
                  variant="h3"
                  sx={{
                    fontWeight: 700,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    mb: 1
                  }}
                >
                  Didattica
                </Typography>
                <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 500 }}>
                  AI-Powered Learning Platform
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mb: 3, flexWrap: 'wrap', maxWidth: '100%' }}>
              <Chip
                icon={<Rocket />}
                label="Smart Learning"
                color="primary"
                variant="outlined"
              />
              <Chip
                icon={<Lightbulb />}
                label="AI-Powered"
                color="secondary"
                variant="outlined"
              />
              <Chip
                icon={<Psychology />}
                label="Memory Boost"
                sx={{
                  background: 'linear-gradient(135deg, #F39C12 0%, #F7DC6F 100%)',
                  color: '#fff',
                  fontWeight: 600
                }}
              />
            </Box>

            <Typography
              variant="body1"
              color="text.secondary"
              sx={{
                maxWidth: '100%',
                width: { xs: '100%', sm: 500 },
                textAlign: 'center',
                mx: 'auto',
                wordBreak: 'break-word',
              }}
            >
              Transform your study sessions with AI-generated flashcards and quizzes.
              Make learning fun, effective, and personalized!
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ width: '100%', mb: 3, borderRadius: 3 }}>
              ❌ {error}
            </Alert>
          )}

          {message && (
            <Alert severity="success" sx={{ width: '100%', mb: 3, borderRadius: 3 }}>
              ✅ {message}
            </Alert>
          )}

          {isResetMode ? (
            // Password recovery form
            (<Box component="form" onSubmit={handleResetPassword} noValidate sx={{ width: '100%', maxWidth: 400 }}>
              <Typography variant="h5" sx={{ mb: 2, fontWeight: 600, textAlign: 'center' }}>
                🔐 Reset Your Password
              </Typography>
              <Typography variant="body1" sx={{ mb: 3, textAlign: 'center', color: 'text.secondary' }}>
                Enter your email address and we&apos;ll send you instructions to reset your password.
              </Typography>
              <TextField
                margin="normal"
                required
                fullWidth
                id="reset-email"
                label="📧 Email Address"
                name="email"
                autoComplete="email"
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                InputProps={{
                  sx: { borderRadius: 3 }
                }}
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{
                  mt: 3,
                  mb: 2,
                  py: 1.5,
                  background: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #E55555 0%, #FF6B6B 100%)',
                  }
                }}
                disabled={loading}
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </Button>
              <Box sx={{ textAlign: 'center' }}>
                <Link
                  component="span"
                  variant="body2"
                  onClick={() => setIsResetMode(false)}
                  sx={{ cursor: 'pointer', fontWeight: 600 }}
                >
                  ← Back to login
                </Link>
              </Box>
            </Box>)
          ) : (
            // Login form
            (<>
              <Box component="form" onSubmit={handleSubmit} noValidate sx={{ width: '100%', maxWidth: 400 }}>
                <Typography variant="h5" sx={{ mb: 3, fontWeight: 600, textAlign: 'center' }}>
                  🎓 Welcome Back!
                </Typography>

                <TextField
                  margin="normal"
                  required
                  fullWidth
                  id="email"
                  label="Email Address"
                  name="email"
                  autoComplete="email"
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  InputProps={{
                    sx: { borderRadius: 3 }
                  }}
                />
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  name="password"
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  inputRef={passwordInputRef}
                  InputProps={{
                    sx: { borderRadius: 3 },
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={handleClickShowPassword}
                          onMouseDown={handleMouseDownPassword}
                          edge="end"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  sx={{
                    mt: 3,
                    mb: 2,
                    py: 1.5,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
                    }
                  }}
                  disabled={loading}
                >
                  {loading ? 'Signing in...' : 'Start Learning'}
                </Button>

                <Box sx={{ textAlign: 'center', mb: 3 }}>
                  <Link
                    component="span"
                    variant="body2"
                    onClick={() => setIsResetMode(true)}
                    sx={{ cursor: 'pointer', fontWeight: 600 }}
                  >
                    Forgot your password?
                  </Link>
                </Box>

                <Divider sx={{ my: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    or
                  </Typography>
                </Divider>

                <Button
                  fullWidth
                  variant="outlined"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  startIcon={<Google />}
                  sx={{
                    py: 1.5,
                    borderWidth: 2,
                    fontWeight: 600,
                    '&:hover': {
                      borderWidth: 2,
                    }
                  }}
                >
                  Continue with Google
                </Button>

                <Box sx={{ textAlign: 'center', mt: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    Don&apos;t have an account?{' '}
                    <Link href="/signup" sx={{ fontWeight: 600 }}>
                      Sign up here
                    </Link>
                  </Typography>
                </Box>
              </Box>
            </>)
          )}
        </Paper>
      </Box>
    </Container>
  );
};

export default LoginPage;
