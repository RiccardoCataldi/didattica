'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';

import {
  Container,
  Typography,
  Box,
  Paper,
  CircularProgress,
  Button,
  Card,
  CardContent,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert
} from '@mui/material';
import { Add } from '@mui/icons-material';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { db } from '@/firebaseSetup';
import { EditableQuestion } from '@/components/EditableQuestion';
import { useEditQuestion } from '@/hooks/useEditQuestion';

interface Option {
  text: string;
  is_correct: boolean;
}

interface Question {
  question: string;
  options: Option[];
}

interface MultipleChoiceSet {
  userId: string;
  title: string;
  questions: Question[];
  createdAt: unknown; // Firestore timestamp
  fileUrl: string;
}

// Here's how to fix the entire component:

export default function MultipleChoicePage() {
  const params = useParams();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { addQuestion, loading: addLoading, error: addError } = useEditQuestion();
  const [multipleChoiceSet, setMultipleChoiceSet] = useState<MultipleChoiceSet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize with null values to ensure the component is controlled from the start
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number | null>>({});
  const [showResults, setShowResults] = useState<boolean>(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [context, setContext] = useState('');

  // Get the ID from params
  const quizId = params?.id as string;

  useEffect(() => {
    if (authLoading) return;

    // Redirect if not authenticated
    if (!user) {
      router.push('/');
      return;
    }

    const fetchMultipleChoiceSet = async () => {
      if (!quizId) {
        setError('No quiz ID provided');
        setLoading(false);
        return;
      }

      try {
        const docRef = doc(db, 'multiple_choice_sets', quizId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data() as MultipleChoiceSet;

          // Verify that the authenticated user is the owner of the quiz
          if (data.userId !== user.uid) {
            setError('You do not have permission to view this quiz');
            setLoading(false);
            return;
          }

          setMultipleChoiceSet(data);

          // Initialize selectedAnswers with null for each question
          if (data.questions && data.questions.length > 0) {
            const initialAnswers: Record<number, number | null> = {};
            data.questions.forEach((_, index) => {
              initialAnswers[index] = null;
            });
            setSelectedAnswers(initialAnswers);
          }
        } else {
          setError('Quiz not found');
        }
      } catch (err) {
        console.error('Error fetching quiz:', err);
        setError('Failed to load quiz');
      } finally {
        setLoading(false);
      }
    };

    fetchMultipleChoiceSet();
  }, [quizId, user, router, authLoading]);

  const handleAnswerSelect = (questionIndex: number, optionIndex: number) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionIndex]: optionIndex
    }));
  };

  const handleQuestionUpdate = (questionIndex: number, updatedQuestion: Question) => {
    if (multipleChoiceSet) {
      const updatedQuestions = [...multipleChoiceSet.questions];
      updatedQuestions[questionIndex] = updatedQuestion;
      setMultipleChoiceSet({
        ...multipleChoiceSet,
        questions: updatedQuestions
      });
    }
  };

  const handleAddQuestion = async () => {
    if (!multipleChoiceSet) return;

    const result = await addQuestion(quizId, context);

    if (result) {
      // Add the new question to the local state
      const newQuestion: Question = {
        question: result.question,
        options: result.options
      };

      setMultipleChoiceSet({
        ...multipleChoiceSet,
        questions: [...multipleChoiceSet.questions, newQuestion]
      });

      // Add a new selected answer state for the new question
      setSelectedAnswers(prev => ({
        ...prev,
        [multipleChoiceSet.questions.length]: null
      }));

      // Close dialog and reset form
      setAddDialogOpen(false);
      setContext('');
    }
  };

  const handleSubmit = () => {
    setShowResults(true);
  };

  const handleBackToQuizGenerator = () => {
    router.push('/multiple-choice');
  };

  const calculateScore = (): number => {
    if (!multipleChoiceSet) return 0;
    return multipleChoiceSet.questions.reduce((score: number, question: Question, index: number) => {
      const selectedAnswer = selectedAnswers[index];
      // Check if an answer was selected and if the option exists
      if (selectedAnswer !== null &&
          selectedAnswer >= 0 &&
          question.options &&
          question.options[selectedAnswer] &&
          question.options[selectedAnswer].is_correct) {
        return score + 1;
      }
      return score;
    }, 0);
  };

  if (authLoading || loading) {
    return (
      <Container
        maxWidth="md"
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh'
        }}
      >
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md">
        <Paper sx={{ p: 4, mt: 4, textAlign: 'center' }}>
          <Typography variant="h5" color="error" gutterBottom>
            {error}
          </Typography>
          <Button
            variant="contained"
            color="primary"
            onClick={handleBackToQuizGenerator}
            sx={{ mt: 2 }}
          >
            Back to Quiz Generator
          </Button>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="md">
      <Box sx={{ my: { xs: 2, sm: 4 } }}>
        <Box sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
          mb: 2,
          gap: { xs: 2, sm: 0 }
        }}>
          <Typography
            variant="h5"
            component="h1"
            sx={{
              wordBreak: 'break-word',
              fontSize: { xs: '1.25rem', sm: '1.5rem' },
              lineHeight: { xs: 1.4, sm: 1.2 }
            }}
          >
            {multipleChoiceSet?.title || 'Multiple Choice Quiz'}
          </Typography>
          <Button
            variant="contained"
            color="primary"
            startIcon={<Add />}
            onClick={() => setAddDialogOpen(true)}
            size="small"
            sx={{
              fontSize: { xs: '0.75rem', sm: '0.875rem' },
              py: { xs: 1, sm: 1.5 },
              px: { xs: 1.5, sm: 2 },
              width: { xs: '100%', sm: 'auto' }
            }}
          >
            Add Question
          </Button>
        </Box>

        {multipleChoiceSet && multipleChoiceSet.questions.length > 0 ? (
          <Box>
            {multipleChoiceSet.questions.map((question, questionIndex) => (
              <EditableQuestion
                key={questionIndex}
                question={question}
                quizId={quizId}
                questionIndex={questionIndex}
                selectedAnswer={selectedAnswers[questionIndex]}
                showResults={showResults}
                onAnswerSelect={(optionIndex) => handleAnswerSelect(questionIndex, optionIndex)}
                onUpdate={(updatedQuestion) => handleQuestionUpdate(questionIndex, updatedQuestion)}
              />
            ))}

            <Button
              variant="contained"
              color="primary"
              onClick={handleSubmit}
              disabled={showResults}
              sx={{ mb: 3 }}
              fullWidth
            >
              Submit Answers
            </Button>

            {showResults && (
              <Card sx={{ mb: 3 }}>
                <CardContent>
                  <Typography variant="h5" gutterBottom>
                    Quiz Results
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    Score: {calculateScore()} / {multipleChoiceSet.questions.length}
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={(calculateScore() / multipleChoiceSet.questions.length) * 100}
                    sx={{ height: 10, borderRadius: 5 }}
                  />
                </CardContent>
              </Card>
            )}
          </Box>
        ) : (
          <Typography variant="h6" align="center">
            No questions found for this quiz
          </Typography>
        )}
      </Box>

      {/* Add Question Dialog */}
      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Question</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
            Tell the AI what kind of question you want to add. For example:
            <br />• &quot;Add a question about World War II&quot;
            <br />• &quot;Create a question covering mathematical formulas&quot;
            <br />• &quot;Generate a question about programming concepts&quot;
          </Typography>
          <TextField
            label="What kind of question would you like to add?"
            type="text"
            fullWidth
            variant="outlined"
            multiline
            rows={4}
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="Describe the type of question you want to add to this quiz..."
          />
          {addError && <Alert severity="error" sx={{ mt: 2 }}>{addError}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialogOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleAddQuestion}
            variant="contained"
            disabled={addLoading}
          >
            {addLoading ? <CircularProgress size={20} /> : 'Add Question'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
