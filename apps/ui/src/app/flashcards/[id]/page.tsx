'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';

import { Container, Typography, Box, Paper, CircularProgress, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Alert } from '@mui/material';
import { Add } from '@mui/icons-material';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import '@/app/styles/flashcards.css';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { db } from '@/firebaseSetup';
import { EditableFlashcard } from '@/components/EditableFlashcard';
import { useEditFlashcard } from '@/hooks/useEditFlashcard';

interface Flashcard {
  front: string;
  back: string;
}

interface FlashcardSet {
  userId: string;
  title: string;
  flashcards: Flashcard[];
  createdAt: unknown; // Firestore timestamp
  fileUrl: string;
}

export default function FlashcardPage() {
  const params = useParams();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { addFlashcard, loading: addLoading, error: addError } = useEditFlashcard();
  const [flashcardSet, setFlashcardSet] = useState<FlashcardSet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [flippedCards, setFlippedCards] = useState<boolean[]>([]);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [context, setContext] = useState('');

  // Get the ID from the Params
  const flashcardId = params?.id as string;

  useEffect(() => {
    if (authLoading) return;

    // Redirect if not authenticated
    if (!user) {
      router.push('/');
      return;
    }

    const fetchFlashcardSet = async () => {
      if (!flashcardId) {
        setError('No flashcard ID provided');
        setLoading(false);
        return;
      }

      try {
        const docRef = doc(db, 'flashcard_sets', flashcardId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data() as FlashcardSet;

          // Check that the authenticated user is the owner of the flashcards
          if (data.userId !== user.uid) {
            setError('You do not have permission to view these flashcards');
            setLoading(false);
            return;
          }

          setFlashcardSet(data);
          setFlippedCards(new Array(data.flashcards.length).fill(false));
        } else {
          setError('Flashcard set not found');
        }
      } catch (err) {
        console.error('Error fetching flashcard set:', err);
        setError('Failed to load flashcards');
      } finally {
        setLoading(false);
      }
    };

    fetchFlashcardSet();
  }, [flashcardId, user, router, authLoading]);

  const handleFlashcardClick = (index: number) => {
    setFlippedCards(prev => {
      const newFlippedCards = [...prev];
      newFlippedCards[index] = !newFlippedCards[index];
      return newFlippedCards;
    });
  };

  const handleFlashcardUpdate = (index: number, updatedFlashcard: Flashcard) => {
    if (flashcardSet) {
      const updatedFlashcards = [...flashcardSet.flashcards];
      updatedFlashcards[index] = updatedFlashcard;
      setFlashcardSet({
        ...flashcardSet,
        flashcards: updatedFlashcards
      });
    }
  };

  const handleAddFlashcard = async () => {
    if (!flashcardSet) return;

    const result = await addFlashcard(flashcardId, context);

    if (result) {
      // Add the new flashcard to the local state
      const newFlashcard: Flashcard = {
        front: result.front,
        back: result.back
      };

      setFlashcardSet({
        ...flashcardSet,
        flashcards: [...flashcardSet.flashcards, newFlashcard]
      });

      // Add a new flipped state for the new card
      setFlippedCards(prev => [...prev, false]);

      // Close dialog and reset form
      setAddDialogOpen(false);
      setContext('');
    }
  };

  const handleBackToFlashcardsGenerator = () => {
    router.push('/flashcards');
  };

  const settings = {
    dots: true,
    infinite: false,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    adaptiveHeight: true,
    centerMode: false,
    variableWidth: false
  };

  if (authLoading || loading) {
    return (
      <Container
        maxWidth="md"
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          overflow: 'hidden'
        }}
      >
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container
        maxWidth="md"
        sx={{ overflow: 'hidden' }}
      >
        <Paper sx={{ p: 4, mt: 4, textAlign: 'center' }}>
          <Typography variant="h5" color="error" gutterBottom>
            {error}
          </Typography>
          <Button
            variant="contained"
            color="primary"
            onClick={handleBackToFlashcardsGenerator}
            sx={{ mt: 2 }}
          >
            Back to Generator
          </Button>
        </Paper>
      </Container>
    );
  }

  return (
    <Container
      maxWidth="md"
      sx={{ overflow: 'hidden' }}
    >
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
            {flashcardSet?.title || 'Flashcards'}
          </Typography>
          <Box sx={{
            display: 'flex',
            gap: 1,
            flexDirection: { xs: 'column', sm: 'row' },
            width: { xs: '100%', sm: 'auto' }
          }}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<Add />}
              onClick={() => setAddDialogOpen(true)}
              size="small"
              sx={{
                fontSize: { xs: '0.75rem', sm: '0.875rem' },
                py: { xs: 1, sm: 1.5 },
                px: { xs: 1.5, sm: 2 }
              }}
            >
              Add Flashcard
            </Button>
          </Box>
        </Box>

        {flashcardSet && flashcardSet.flashcards.length > 0 ? (
          <Box sx={{ mt: 2, width: '100%' }}>
            <Slider {...settings}>
              {flashcardSet.flashcards.map((flashcard, index) => (
                <EditableFlashcard
                  key={index}
                  flashcard={flashcard}
                  flashcardId={flashcardId}
                  cardIndex={index}
                  isFlipped={flippedCards[index]}
                  onFlip={() => handleFlashcardClick(index)}
                  onUpdate={(updatedFlashcard) => handleFlashcardUpdate(index, updatedFlashcard)}
                />
              ))}
            </Slider>
          </Box>
        ) : (
          <Typography variant="h6" align="center">
            No flashcards found for this ID
          </Typography>
        )}
      </Box>

      {/* Add Flashcard Dialog */}
      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Flashcard</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
            Tell the AI what kind of flashcard you want to add. For example:
            <br />• &quot;Add a flashcard about World War II&quot;
            <br />• &quot;Create a flashcard covering mathematical formulas&quot;
            <br />• &quot;Generate a flashcard about programming concepts&quot;
          </Typography>
          <TextField
            label="What kind of flashcard would you like to add?"
            type="text"
            fullWidth
            variant="outlined"
            multiline
            rows={4}
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="Describe the type of flashcard you want to add to this set..."
          />
          {addError && <Alert severity="error" sx={{ mt: 2 }}>{addError}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialogOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleAddFlashcard}
            variant="contained"
            disabled={addLoading}
          >
            {addLoading ? <CircularProgress size={20} /> : 'Add Flashcard'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
