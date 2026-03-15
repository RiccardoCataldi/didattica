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
  IconButton,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  Paper,
  FormControlLabel,
  Radio,
  RadioGroup,
  } from '@mui/material';
import {
  Edit,
  Save,
  Cancel,
  SmartToy,
  Add,
  Delete
} from '@mui/icons-material';
import { useEditQuestion } from '@/hooks/useEditQuestion';

interface QuestionOption {
  text: string;
  is_correct: boolean;
}

interface Question {
  question: string;
  options: QuestionOption[];
}

interface DirectQuestionEditorProps {
  question: Question;
  quizId: string;
  questionIndex: number;
  open: boolean;
  onClose: () => void;
  onSave: (updatedQuestion: Question) => void;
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
      id={`question-tabpanel-${index}`}
      aria-labelledby={`question-tab-${index}`}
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

export const DirectQuestionEditor: React.FC<DirectQuestionEditorProps> = ({
  question,
  quizId,
  questionIndex,
  open,
  onClose,
  onSave,
  loading = false
}) => {
  const { editQuestion, loading: aiLoading, error: aiError } = useEditQuestion();
  const [editedQuestion, setEditedQuestion] = useState<Question>(question);
  const [tabValue, setTabValue] = useState(0);
  const [hasChanges, setHasChanges] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');

  // Reset form when question changes
  useEffect(() => {
    setEditedQuestion(question);
    setHasChanges(false);
    setError(null);
    setFeedback('');
  }, [question, open]);

  // Check for changes
  useEffect(() => {
    const changed =
      editedQuestion.question !== question.question ||
      JSON.stringify(editedQuestion.options) !== JSON.stringify(question.options);
    setHasChanges(changed);
  }, [editedQuestion, question]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleQuestionChange = (value: string) => {
    setEditedQuestion(prev => ({
      ...prev,
      question: value
    }));
  };

  const handleOptionChange = (index: number, value: string) => {
    setEditedQuestion(prev => ({
      ...prev,
      options: prev.options.map((option, i) =>
        i === index ? { ...option, text: value } : option
      )
    }));
  };

  const handleCorrectOptionChange = (index: number) => {
    setEditedQuestion(prev => ({
      ...prev,
      options: prev.options.map((option, i) => ({
        ...option,
        is_correct: i === index
      }))
    }));
  };

  const addOption = () => {
    if (editedQuestion.options.length < 6) {
      setEditedQuestion(prev => ({
        ...prev,
        options: [...prev.options, { text: '', is_correct: false }]
      }));
    }
  };

  const removeOption = (index: number) => {
    if (editedQuestion.options.length > 2) {
      const newOptions = editedQuestion.options.filter((_, i) => i !== index);
      // Ensure at least one option is correct
      if (!newOptions.some(opt => opt.is_correct)) {
        newOptions[0].is_correct = true;
      }
      setEditedQuestion(prev => ({
        ...prev,
        options: newOptions
      }));
    }
  };

  const handleSave = () => {
    if (!editedQuestion.question.trim()) {
      setError('Question cannot be empty');
      return;
    }

    if (editedQuestion.options.some(opt => !opt.text.trim())) {
      setError('All options must have text');
      return;
    }

    if (!editedQuestion.options.some(opt => opt.is_correct)) {
      setError('At least one option must be correct');
      return;
    }

    setError(null);
    onSave(editedQuestion);
  };

  const handleAISave = async () => {
    if (!feedback.trim()) {
      setError('Please provide feedback for AI improvement');
      return;
    }

    const result = await editQuestion(quizId, questionIndex, feedback.trim());

    if (result) {
      onSave({
        question: result.question,
        options: result.options
      });
      setFeedback('');
    }
  };

  const handleCancel = () => {
    setEditedQuestion(question);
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
          minHeight: { xs: 'auto', sm: '80vh' },
        }
      }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Edit Question</Typography>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ p: { xs: 1, sm: 2 } }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="question editing tabs">
            <Tab label="Manual Edit" icon={<Edit />} />
            <Tab label="AI Edit" icon={<SmartToy />} />
            <Tab label="Preview" />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.secondary' }}/>
          <TextField
            id="question-field"
            label="Question"
            multiline
            rows={4}
            fullWidth
            variant="outlined"
            value={editedQuestion.question}
            onChange={(e) => handleQuestionChange(e.target.value)}
            placeholder="Enter your question here..."
            error={!editedQuestion.question.trim()}
            helperText={!editedQuestion.question.trim() ? "Question cannot be empty" : ""}
            sx={{ mb: 3 }}
          />

          <Typography variant="h6" sx={{ mb: 2 }}>Options</Typography>

          {editedQuestion.options.map((option, index) => (
            <Box key={index} sx={{ mb: 2, p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <Radio
                  checked={option.is_correct}
                  onChange={() => handleCorrectOptionChange(index)}
                  color="primary"
                />
                <Typography variant="subtitle2" sx={{ minWidth: '60px' }}>
                  Option {index + 1}:
                </Typography>
                <TextField
                  size="small"
                  fullWidth
                  value={option.text}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                  placeholder={`Option ${index + 1} text...`}
                  error={!option.text.trim()}
                  helperText={!option.text.trim() ? "Option text cannot be empty" : ""}
                />
                {editedQuestion.options.length > 2 && (
                  <IconButton
                    size="small"
                    onClick={() => removeOption(index)}
                    color="error"
                  >
                    <Delete />
                  </IconButton>
                )}
              </Box>
            </Box>
          ))}

          {editedQuestion.options.length < 6 && (
            <Button
              startIcon={<Add />}
              onClick={addOption}
              variant="outlined"
              sx={{ mt: 1 }}
            >
              Add Option
            </Button>
          )}
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
            Tell the AI how you&apos;d like to improve this question. For example:
            <br />• &quot;Make the question more specific about the topic&quot;
            <br />• &quot;Add more challenging options&quot;
            <br />• &quot;Make the correct answer less obvious&quot;
            <br />• &quot;Focus on practical applications&quot;
            <br />• &quot;Make the language simpler and clearer&quot;
          </Typography>
          <TextField
            autoFocus
            margin="dense"
            label="How would you like to improve this question?"
            type="text"
            fullWidth
            variant="outlined"
            multiline
            rows={6}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Describe how you'd like to improve this question. Be specific about what changes you want..."
            sx={{ mb: 2 }}
          />
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Typography variant="h6" sx={{ mb: 2 }}>Preview</Typography>

          <Paper sx={{ p: 3, mb: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Question:
            </Typography>
            <Box
              sx={{
                p: 2,
                border: '1px solid #e0e0e0',
                borderRadius: 1,
                backgroundColor: '#fafafa',
                mb: 2
              }}
            >
              {editedQuestion.question || 'No question'}
            </Box>

            <Typography variant="h6" sx={{ mb: 2 }}>
              Options:
            </Typography>
            <RadioGroup>
              {editedQuestion.options.map((option, index) => (
                <Box key={index} sx={{ mb: 1, p: 1, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                  <FormControlLabel
                    value={`option-${index}`}
                    control={<Radio checked={option.is_correct} disabled />}
                    label={option.text || `Option ${index + 1}`}
                  />
                </Box>
              ))}
            </RadioGroup>
          </Paper>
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
            disabled={currentLoading || !hasChanges || !editedQuestion.question.trim() || editedQuestion.options.some(opt => !opt.text.trim()) || !editedQuestion.options.some(opt => opt.is_correct)}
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
