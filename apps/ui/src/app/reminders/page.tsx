'use client'
import React from 'react';
import { Container, Box, Typography, Paper, Alert } from '@mui/material';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { Construction } from '@mui/icons-material';

function RemindersPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (!loading && !user) {
      router.push('/');
    }
  }, [user, loading, router]);

  if (loading) {
    return <></>;
  }

  if (!user) {
    return <></>;
  }

  return (
    <Box className="App">
      <Container sx={{ mt: 4 }}>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Construction sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h4" component="h1" gutterBottom>
            Reminders Feature
          </Typography>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Temporarily Disabled
          </Typography>
          <Alert severity="info" sx={{ mt: 2, mb: 3 }}>
            The calendar reminders feature is currently under development and has been temporarily disabled.
            We&apos;re working hard to bring you an improved spaced repetition system soon!
          </Alert>
          <Typography variant="body1" color="text.secondary">
            In the meantime, you can continue using flashcards and questions to enhance your learning experience.
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
}

export default RemindersPage;
