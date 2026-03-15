'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  Paper,
} from '@mui/material';
import {
  Edit,
  Save,
  Cancel,
  SmartToy
} from '@mui/icons-material';
import { useEditFlashcard } from '@/hooks/useEditFlashcard';

interface Flashcard {
  front: string;
  back: string;
}

interface DirectFlashcardEditorProps {
  flashcard: Flashcard;
  flashcardId: string;
  cardIndex: number;
  open: boolean;
  onClose: () => void;
  onSave: (updatedFlashcard: Flashcard, isAIEdit?: boolean) => void;
  loading?: boolean;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`flashcard-tabpanel-${index}`}
      aria-labelledby={`flashcard-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 2 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

export const DirectFlashcardEditor: React.FC<DirectFlashcardEditorProps> = ({
  flashcard,
  flashcardId,
  cardIndex,
  open,
  onClose,
  onSave,
  loading = false
}) => {
  const { editFlashcard, loading: aiLoading, error: aiError } = useEditFlashcard();
  const [editedFlashcard, setEditedFlashcard] = useState<Flashcard>(flashcard);
  const [tabValue, setTabValue] = useState(0);
  const [hasChanges, setHasChanges] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');

  // Reset form when flashcard changes
  useEffect(() => {
    setEditedFlashcard(flashcard);
    setHasChanges(false);
    setError(null);
    setFeedback('');
  }, [flashcard, open]);

  // Check for changes
  useEffect(() => {
    const changed =
      editedFlashcard.front !== flashcard.front ||
      editedFlashcard.back !== flashcard.back;
    setHasChanges(changed);
  }, [editedFlashcard, flashcard]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleTextChange = (field: 'front' | 'back', value: string) => {
    setEditedFlashcard(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = () => {
    if (!editedFlashcard.front.trim() || !editedFlashcard.back.trim()) {
      setError('Both front and back must not be empty');
      return;
    }
    setError(null);
    onSave(editedFlashcard, false);
  };

  const handleAISave = async () => {
    if (!feedback.trim()) {
      setError('Please provide feedback for AI improvement');
      return;
    }

    const result = await editFlashcard(flashcardId, cardIndex, feedback);

    if (result) {
      // The AI edit already updates the database, so we just need to update the UI
      onSave(result, true);
      setFeedback('');
    }
  };

  const handleCancel = () => {
    setEditedFlashcard(flashcard);
    setHasChanges(false);
    setError(null);
    setFeedback('');
    onClose();
  };

  const handleClose = () => {
    if (hasChanges) {
      // Could show a confirmation dialog here
      handleCancel();
    } else {
      onClose();
    }
  };



  const currentLoading = loading || aiLoading;
  const currentError = error || aiError;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          maxWidth: '100vw',
          m: 1,
          minHeight: { xs: 'auto', sm: '70vh' },
        }
      }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Edit Flashcard</Typography>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ p: { xs: 1, sm: 2 } }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="flashcard editing tabs">
            <Tab label="Manual Edit" icon={<Edit />} />
            <Tab label="AI Edit" icon={<SmartToy />} />
            <Tab label="Preview" />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <Box sx={{ mt: 2 }}>
          </Box>
          <TextField
            id="front-field"
            label="Question (Front)"
            multiline
            rows={8}
            fullWidth
            variant="outlined"
            value={editedFlashcard.front}
            onChange={(e) => handleTextChange('front', e.target.value)}
            placeholder="Enter your question here..."
            error={!editedFlashcard.front.trim()}
            helperText={!editedFlashcard.front.trim() ? "Question cannot be empty" : ""}
            sx={{ mb: 2 }}
          />
          <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.secondary' }}></Typography>
          <TextField
            id="back-field"
            label="Answer (Back)"
            multiline
            rows={12}
            fullWidth
            variant="outlined"
            value={editedFlashcard.back}
            onChange={(e) => handleTextChange('back', e.target.value)}
            placeholder="Enter your answer here..."
            error={!editedFlashcard.back.trim()}
            helperText={!editedFlashcard.back.trim() ? "Answer cannot be empty" : ""}
          />
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
            Tell the AI how you&apos;d like to improve this flashcard. For example:
            <br />• &quot;Add more mathematical formulas and proofs&quot;
            <br />• &quot;Make it more specific about WWII events&quot;
            <br />• &quot;Include more examples and practical applications&quot;
            <br />• &quot;Make the language simpler and easier to understand&quot;
            <br />• &quot;Focus on the historical context and timeline&quot;
          </Typography>
          <TextField
            autoFocus
            margin="dense"
            label="How would you like to improve this flashcard?"
            type="text"
            fullWidth
            variant="outlined"
            multiline
            rows={6}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Describe how you'd like to improve this flashcard. Be specific about what changes you want..."
            sx={{ mb: 2 }}
          />
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Typography variant="h6" sx={{ mb: 2 }}>Preview</Typography>

          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
            {/* Front Preview */}
            <Paper sx={{ p: 2, flex: 1, minHeight: '200px' }}>
              <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.secondary' }}>
                Front (Question):
              </Typography>
              <Box
                sx={{
                  p: 2,
                  border: '1px solid #e0e0e0',
                  borderRadius: 1,
                  minHeight: '150px',
                  backgroundColor: '#fafafa'
                }}
              >
                {editedFlashcard.front || 'No content'}
              </Box>
            </Paper>

            {/* Back Preview */}
            <Paper sx={{ p: 2, flex: 1, minHeight: '200px' }}>
              <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.secondary' }}>
                Back (Answer):
              </Typography>
              <Box
                sx={{
                  p: 2,
                  border: '1px solid #e0e0e0',
                  borderRadius: 1,
                  minHeight: '150px',
                  backgroundColor: '#fafafa'
                }}
              >
                {editedFlashcard.back || 'No content'}
              </Box>
            </Paper>
          </Box>
        </TabPanel>

        {currentError && (
          <Box sx={{ px: 2, pb: 1 }}>
            <Alert severity="error">{currentError}</Alert>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2, flexDirection: { xs: 'column', sm: 'row' }, gap: 1 }}>
        <Button
          onClick={handleCancel}
          startIcon={<Cancel />}
          disabled={currentLoading}
        >
          Cancel
        </Button>
        {tabValue === 0 && (
          <Button
            onClick={handleSave}
            variant="contained"
            startIcon={currentLoading ? <CircularProgress size={20} /> : <Save />}
            disabled={currentLoading || !hasChanges || !editedFlashcard.front.trim() || !editedFlashcard.back.trim()}
          >
            {currentLoading ? 'Saving...' : 'Save Changes'}
          </Button>
        )}
        {tabValue === 1 && (
          <Button
            onClick={handleAISave}
            variant="contained"
            startIcon={currentLoading ? <CircularProgress size={20} /> : <SmartToy />}
            disabled={currentLoading || !feedback.trim()}
          >
            {currentLoading ? 'Improving...' : 'Improve with AI'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};
