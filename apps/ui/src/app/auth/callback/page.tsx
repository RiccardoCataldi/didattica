'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Container, Box, Typography, CircularProgress, Alert, Button } from '@mui/material';

const AuthCallbackContent = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const processAuth = async () => {
      const code = searchParams.get('code');

      if (code) {
        // Since reminders are deactivated, we'll just redirect to the main page
        // In the future, this could be used for other Google integrations
        router.push('/');
      } else {
        // No code found, maybe show an error or redirect
        console.error("No authorization code found in URL.");
        setIsProcessing(false);
        setError("No authorization code found in URL.");
      }
    };

    processAuth();
  }, [searchParams, router]);

  return (
    <Container>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '80vh'
        }}
      >
        {isProcessing ? (
          <>
            <CircularProgress sx={{ mb: 2 }} />
            <Typography variant="h6">
              Processing authorization...
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Please wait while we complete the process.
            </Typography>
          </>
        ) : (
          <Box sx={{ textAlign: 'center' }}>
            {error ? (
              <Alert severity="error" sx={{ mb: 2 }}>
                Authorization failed: {error}
              </Alert>
            ) : (
              <Alert severity="warning" sx={{ mb: 2 }}>
                Something went wrong during the authorization process.
              </Alert>
            )}
            <Button variant="contained" onClick={() => router.push('/')}>
              Back to Home
            </Button>
          </Box>
        )}
      </Box>
    </Container>
  );
};

const GoogleAuthCallbackPage = () => {
  return (
    <Suspense fallback={
      <Container>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '80vh'
          }}
        >
          <CircularProgress sx={{ mb: 2 }} />
          <Typography variant="h6">
            Loading...
          </Typography>
        </Box>
      </Container>
    }>
      <AuthCallbackContent />
    </Suspense>
  );
};

export default GoogleAuthCallbackPage;
