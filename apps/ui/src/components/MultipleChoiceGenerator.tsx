'use client';

import React, { useState, ChangeEvent, useEffect } from 'react';
import {
  Button,
  Typography,
  Box,
  CircularProgress,
  LinearProgress,
  Alert,
  Paper,
  TextField,
  Tabs,
  Tab,
  Chip,
  Avatar
} from '@mui/material';
import { CloudUpload, TextFields, Lightbulb, Rocket, Quiz } from '@mui/icons-material';
import { useGenerateMultipleChoice } from '@/hooks/useGenerateMultipleChoice';
import { getAuth, User } from 'firebase/auth';
import { useRouter } from 'next/navigation';

const MultipleChoiceGenerator: React.FC = () => {
  const { generateMultipleChoice, generateMultipleChoiceFromText, loading, error } = useGenerateMultipleChoice();
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState<string>('');
  const [user, setUser] = useState<User | null>(null);
  const [tabValue, setTabValue] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = auth.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (user) {
      let generatedId: string | null = null;

      if (tabValue === 0 && file) {
        // PDF upload mode
        generatedId = await generateMultipleChoice(file);
      } else if (tabValue === 1 && text.trim()) {
        // Text input mode - AI will generate title automatically
        generatedId = await generateMultipleChoiceFromText(text);
      }

      if (generatedId) {
        router.push(`/questions/${generatedId}`);
      }
    }
  };

  // If the user is not authenticated, we do not show anything
  if (!user) {
    return <></>;
  }

  return (
    <>
      <Box sx={{ my: 4, textAlign: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
          <Avatar sx={{
            width: 60,
            height: 60,
            background: 'linear-gradient(135deg, #4ECDC4 0%, #7DD8D2 100%)',
            mr: 2,
            display: { xs: 'none', sm: 'flex' },
          }}>
            <Quiz sx={{ fontSize: 30 }} />
          </Avatar>
          <Box>
            <Typography
              variant="h3"
              component="h1"
              gutterBottom
              sx={{
                fontWeight: 700,
                background: 'linear-gradient(135deg, #4ECDC4 0%, #FF6B6B 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 1
              }}
            >
              Quiz Creator
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 500 }}>
              Test your knowledge with AI-generated questions!
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mb: 4, flexWrap: 'wrap', maxWidth: '100%' }}>
          <Chip
            icon={<Lightbulb />}
            label="Smart Questions"
            color="secondary"
            variant="outlined"
          />
          <Chip
            icon={<Rocket />}
            label="Instant Quiz"
            color="primary"
            variant="outlined"
          />
          <Chip
            icon={<Quiz />}
            label="Learn & Test"
            sx={{
              background: 'linear-gradient(135deg, #3498DB 0%, #5DADE2 100%)',
              color: '#fff',
              fontWeight: 600
            }}
          />
        </Box>
      </Box>

      <Paper sx={{
        padding: 4,
        background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 249, 250, 0.9) 100%)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        borderRadius: 4,
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
      }}>
        <form onSubmit={handleSubmit}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
            <Tabs value={tabValue} onChange={handleTabChange} centered>
              <Tab
                icon={<CloudUpload />}
                label="Upload PDF"
                sx={{
                  '&.Mui-selected': {
                    color: '#4ECDC4',
                  },
                }}
              />
              <Tab
                icon={<TextFields />}
                label="Write Text"
                sx={{
                  '&.Mui-selected': {
                    color: '#FF6B6B',
                  },
                }}
              />
            </Tabs>
          </Box>

          {tabValue === 0 && (
            <Box sx={{ width: '100%', mb: 4, textAlign: 'center' }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: 'text.primary' }}>
                📄 Upload Your PDF
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Upload a PDF document and let AI create engaging quiz questions with a smart title!
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <input
                  accept=".pdf"
                  style={{ display: 'none' }}
                  id="pdf-file-input"
                  type="file"
                  onChange={handleFileChange}
                />
                <label htmlFor="pdf-file-input">
                  <Button
                    variant="outlined"
                    component="span"
                    startIcon={<CloudUpload />}
                    sx={{
                      borderRadius: 3,
                      py: 2,
                      px: 4,
                      borderWidth: 2,
                      borderColor: '#4ECDC4',
                      color: '#4ECDC4',
                      '&:hover': {
                        borderColor: '#26A69A',
                        backgroundColor: 'rgba(78, 205, 196, 0.04)',
                      },
                    }}
                  >
                    Choose PDF File
                  </Button>
                </label>
              </Box>

              {file && (
                <Box sx={{ mt: 2, p: 2, backgroundColor: 'rgba(46, 204, 113, 0.1)', borderRadius: 2, display: 'inline-block' }}>
                  <Typography variant="body2" sx={{ color: '#27AE60', fontWeight: 600 }}>
                    📎 Selected: {file.name}
                  </Typography>
                </Box>
              )}
            </Box>
          )}

          {tabValue === 1 && (
            <Box sx={{ width: '100%', mb: 4 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: 'text.primary' }}>
                ✍️ Write Your Content
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Type or paste any text and let AI create engaging quiz questions with a smart title!
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={8}
                label="📝 Enter your text here"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter the text you want to convert into multiple choice questions. For example: 'Quantum physics is a fundamental theory in physics that describes the behavior of matter and energy at the atomic and subatomic level...'"
                required
                InputProps={{
                  sx: { borderRadius: 3 }
                }}
              />
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                💡 Tip: The more detailed your text, the better your quiz questions will be! AI will generate a smart title based on your content.
              </Typography>
            </Box>
          )}

          {error && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: 3 }}>
              ❌ {error}
            </Alert>
          )}

          {loading && (
            <Box sx={{ width: '100%', mb: 3 }}>
              <LinearProgress sx={{ borderRadius: 2, height: 8 }} />
              <Typography variant="body2" sx={{ mt: 2, textAlign: 'center', fontWeight: 600 }}>
                🚀 AI is creating your quiz and generating a smart title... This might take a moment!
              </Typography>
            </Box>
          )}

          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Button
              type="submit"
              variant="contained"
              disabled={loading || (tabValue === 0 && !file) || (tabValue === 1 && !text.trim())}
              sx={{
                borderRadius: 3,
                py: 2,
                px: 6,
                fontSize: '1.1rem',
                fontWeight: 600,
                background: 'linear-gradient(135deg, #4ECDC4 0%, #FF6B6B 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #26A69A 0%, #FF5252 100%)',
                },
                '&:disabled': {
                  background: 'rgba(0, 0, 0, 0.12)',
                },
              }}
            >
              {loading ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CircularProgress size={20} sx={{ color: 'white' }} />
                  Creating Quiz...
                </Box>
              ) : (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Quiz />
                  Create Quiz
                </Box>
              )}
            </Button>
          </Box>
        </form>
      </Paper>
    </>
  );
};

export default MultipleChoiceGenerator;
