'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { collection, query, where, getDocs, orderBy, limit, startAfter, QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import {
  Container,
  Typography,
  Box,
  Paper,
  CircularProgress,
  Button,
  Tabs,
  Tab,
  Chip,
  Grid,
  Card,
  CardContent,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
} from '@mui/material';
import { QuizOutlined, StyleOutlined, CalendarToday, Delete } from '@mui/icons-material';
import { useAuth } from '@/hooks/useAuth';
import { useDeleteFlashcard } from '@/hooks/useDeleteFlashcard';
import { useDeleteQuestion } from '@/hooks/useDeleteQuestion';
import { db } from '@/firebaseSetup';

// Define a type that represents a Firestore timestamp
interface FirestoreTimestamp {
  toDate: () => Date;
  toMillis: () => number;
}

// Type guard to check if a value is a Firestore timestamp
function isFirestoreTimestamp(value: unknown): value is FirestoreTimestamp {
  return (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    'toMillis' in value &&
    typeof (value as FirestoreTimestamp).toDate === 'function' &&
    typeof (value as FirestoreTimestamp).toMillis === 'function'
  );
}

interface HistoryItem {
  id: string;
  title: string;
  type: 'quiz' | 'flashcard';
  createdAt: unknown; // Firestore timestamp
}

const ITEMS_PER_PAGE = 10; // Number of items to load per page

export default function HistoryPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { deleteFlashcardSet, loading: deleteFlashcardLoading, error: deleteFlashcardError } = useDeleteFlashcard();
  const { deleteQuizSet, loading: deleteQuizLoading, error: deleteQuizError } = useDeleteQuestion();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<HistoryItem | null>(null);

  // Pagination state
  const [hasMoreQuiz, setHasMoreQuiz] = useState(true);
  const [hasMoreFlashcard, setHasMoreFlashcard] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Use refs to track pagination state without causing re-renders
  const hasMoreQuizRef = useRef(true);
  const hasMoreFlashcardRef = useRef(true);
  const lastQuizDocRef = useRef<QueryDocumentSnapshot<DocumentData> | null>(null);
  const lastFlashcardDocRef = useRef<QueryDocumentSnapshot<DocumentData> | null>(null);

  const fetchHistory = useCallback(async (isLoadMore = false) => {
    if (!user) return;

    try {
      if (isLoadMore) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        // Reset pagination state on initial load
        lastQuizDocRef.current = null;
        lastFlashcardDocRef.current = null;
        hasMoreQuizRef.current = true;
        hasMoreFlashcardRef.current = true;
        setHasMoreQuiz(true);
        setHasMoreFlashcard(true);
      }

      const historyItems: HistoryItem[] = [];

      // Fetch quiz items
      if (hasMoreQuizRef.current) {
        let quizQuery = query(
          collection(db, 'multiple_choice_sets'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc'),
          limit(ITEMS_PER_PAGE)
        );

        if (isLoadMore && lastQuizDocRef.current) {
          quizQuery = query(
            collection(db, 'multiple_choice_sets'),
            where('userId', '==', user.uid),
            orderBy('createdAt', 'desc'),
            startAfter(lastQuizDocRef.current),
            limit(ITEMS_PER_PAGE)
          );
        }

        const quizSnapshot = await getDocs(quizQuery);
        const quizDocs = quizSnapshot.docs;

        if (quizDocs.length > 0) {
          lastQuizDocRef.current = quizDocs[quizDocs.length - 1];
          hasMoreQuizRef.current = quizDocs.length === ITEMS_PER_PAGE;
          setHasMoreQuiz(quizDocs.length === ITEMS_PER_PAGE);
        } else {
          hasMoreQuizRef.current = false;
          setHasMoreQuiz(false);
        }

        quizDocs.forEach((doc) => {
          const data = doc.data();
          historyItems.push({
            id: doc.id,
            title: data.title || 'Untitled Quiz',
            type: 'quiz',
            createdAt: data.createdAt
          });
        });
      }

      // Fetch flashcard items
      if (hasMoreFlashcardRef.current) {
        let flashcardQuery = query(
          collection(db, 'flashcard_sets'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc'),
          limit(ITEMS_PER_PAGE)
        );

        if (isLoadMore && lastFlashcardDocRef.current) {
          flashcardQuery = query(
            collection(db, 'flashcard_sets'),
            where('userId', '==', user.uid),
            orderBy('createdAt', 'desc'),
            startAfter(lastFlashcardDocRef.current),
            limit(ITEMS_PER_PAGE)
          );
        }

        const flashcardSnapshot = await getDocs(flashcardQuery);
        const flashcardDocs = flashcardSnapshot.docs;

        if (flashcardDocs.length > 0) {
          lastFlashcardDocRef.current = flashcardDocs[flashcardDocs.length - 1];
          hasMoreFlashcardRef.current = flashcardDocs.length === ITEMS_PER_PAGE;
          setHasMoreFlashcard(flashcardDocs.length === ITEMS_PER_PAGE);
        } else {
          hasMoreFlashcardRef.current = false;
          setHasMoreFlashcard(false);
        }

        flashcardDocs.forEach((doc) => {
          const data = doc.data();
          historyItems.push({
            id: doc.id,
            title: data.title || 'Untitled Flashcard Set',
            type: 'flashcard',
            createdAt: data.createdAt
          });
        });
      }

      // Sort by most recent date
      historyItems.sort((a, b) => {
        if (isFirestoreTimestamp(a.createdAt) && isFirestoreTimestamp(b.createdAt)) {
          return b.createdAt.toMillis() - a.createdAt.toMillis();
        }
        return 0;
      });

      if (isLoadMore) {
        setItems(prevItems => [...prevItems, ...historyItems]);
      } else {
        setItems(historyItems);
      }

    } catch (err) {
      console.error('Error fetching history:', err);
      setError('Failed to load history');
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setIsInitialLoad(false);
    }
  }, [user]);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.push('/auth/callback');
      return;
    }

    setLoading(true);

    fetchHistory();
  }, [user, router, authLoading, fetchHistory]);

  const handleLoadMore = () => {
    if (loadingMore) return; // Prevent multiple simultaneous requests
    fetchHistory(true);
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    // Reset pagination state when switching tabs
    lastQuizDocRef.current = null;
    lastFlashcardDocRef.current = null;
    hasMoreQuizRef.current = true;
    hasMoreFlashcardRef.current = true;
    setHasMoreQuiz(true);
    setHasMoreFlashcard(true);
  };

  const handleItemClick = (item: HistoryItem) => {
    if (item.type === 'quiz') {
      router.push(`/questions/${item.id}`);
    } else {
      router.push(`/flashcards/${item.id}`);
    }
  };

  const handleDeleteClick = (event: React.MouseEvent, item: HistoryItem) => {
    event.stopPropagation(); // Prevent card click
    setItemToDelete(item);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;

    let success = false;
    if (itemToDelete.type === 'quiz') {
      success = await deleteQuizSet(itemToDelete.id);
    } else {
      success = await deleteFlashcardSet(itemToDelete.id);
    }

    if (success) {
      // Remove the item from the local state
      setItems(prevItems => prevItems.filter(item => item.id !== itemToDelete.id));
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setItemToDelete(null);
  };

  const formatDate = (timestamp: unknown) => {
    if (!timestamp) return '';

    // Use type guard to safely access timestamp methods
    if (isFirestoreTimestamp(timestamp)) {
      const date = timestamp.toDate();
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    }

    return '';
  };

  const filteredItems = tabValue === 0
    ? items
    : tabValue === 1
      ? items.filter(item => item.type === 'quiz')
      : items.filter(item => item.type === 'flashcard');

  const hasMoreItems = tabValue === 0
    ? (hasMoreQuiz || hasMoreFlashcard)
    : tabValue === 1
      ? hasMoreQuiz
      : hasMoreFlashcard;

  if (authLoading || (loading && isInitialLoad)) {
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
            onClick={() => router.push('/')}
            sx={{ mt: 2 }}
          >
            Return to Home
          </Button>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="md">
      <Box sx={{ my: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom align="center">
          History
        </Typography>

        {/* Error alerts */}
        {(deleteFlashcardError || deleteQuizError) && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {deleteFlashcardError || deleteQuizError}
          </Alert>
        )}

        <Paper sx={{ width: '100%', mb: 4 }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            indicatorColor="primary"
            textColor="primary"
            centered
          >
            <Tab label="All" />
            <Tab label="Quiz" />
            <Tab label="Flashcards" />
          </Tabs>
        </Paper>

        {loading && !isInitialLoad && (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
            <CircularProgress size={24} />
          </Box>
        )}

        {filteredItems.length === 0 && !loading ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h6">
              {tabValue === 0
                ? 'No items found'
                : tabValue === 1
                  ? 'No quiz found'
                  : 'No flashcard sets found'}
            </Typography>
          </Paper>
        ) : (
          <>
            <Grid container spacing={3}>
              {filteredItems.map((item) => (
                <Grid
                  key={item.id}
                  size={{
                    xs: 12,
                    md: 6
                  }}>
                  <Card
                    elevation={3}
                    sx={{
                      cursor: 'pointer',
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      '&:hover': {
                        transform: 'translateY(-5px)',
                        boxShadow: 6
                      }
                    }}
                    onClick={() => handleItemClick(item)}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                        <Typography variant="h6" noWrap sx={{ maxWidth: '60%' }}>
                          {item.title}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip
                            icon={item.type === 'quiz' ? <QuizOutlined /> : <StyleOutlined />}
                            label={item.type === 'quiz' ? 'Quiz' : 'Flashcard'}
                            color={item.type === 'quiz' ? 'primary' : 'secondary'}
                            size="small"
                          />
                          <IconButton
                            size="small"
                            color="error"
                            onClick={(e) => handleDeleteClick(e, item)}
                            sx={{
                              opacity: 0.7,
                              '&:hover': {
                                opacity: 1,
                                backgroundColor: 'error.light',
                                color: 'white'
                              }
                            }}
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary' }}>
                        <CalendarToday fontSize="small" sx={{ mr: 1 }} />
                        <Typography variant="body2">
                          {formatDate(item.createdAt)}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Load More Button */}
            {hasMoreItems && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Button
                  variant="outlined"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  startIcon={loadingMore ? <CircularProgress size={16} /> : null}
                >
                  {loadingMore ? 'Loading...' : 'Load More'}
                </Button>
              </Box>
            )}
          </>
        )}

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel}>
          <DialogTitle>Confirm Delete</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete &quot;{itemToDelete?.title}&quot;? This action cannot be undone.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleDeleteCancel} disabled={deleteFlashcardLoading || deleteQuizLoading}>
              Cancel
            </Button>
            <Button
              onClick={handleDeleteConfirm}
              color="error"
              variant="contained"
              disabled={deleteFlashcardLoading || deleteQuizLoading}
            >
              {deleteFlashcardLoading || deleteQuizLoading ? <CircularProgress size={20} /> : 'Delete'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Container>
  );
}
