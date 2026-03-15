'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  IconButton,
  Tooltip
} from '@mui/material';
import { Edit } from '@mui/icons-material';
import { DirectQuestionEditor } from './DirectQuestionEditor';
import { useDirectQuestionEdit } from '@/hooks/useDirectQuestionEdit';

interface Option {
  text: string;
  is_correct: boolean;
}

interface Question {
  question: string;
  options: Option[];
}

interface EditableQuestionProps {
  question: Question;
  quizId: string;
  questionIndex: number;
  selectedAnswer: number | null;
  showResults: boolean;
  onAnswerSelect: (optionIndex: number) => void;
  onUpdate: (updatedQuestion: Question) => void;
}

export const EditableQuestion: React.FC<EditableQuestionProps> = ({
  question,
  quizId,
  questionIndex,
  selectedAnswer,
  showResults,
  onAnswerSelect,
  onUpdate
}) => {
  const { updateQuestion, loading } = useDirectQuestionEdit();
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  const handleEdit = () => {
    setEditDialogOpen(true);
  };

  const handleSave = async (updatedQuestion: Question) => {
    const success = await updateQuestion(quizId, questionIndex, updatedQuestion);
    if (success) {
      onUpdate(updatedQuestion);
      setEditDialogOpen(false);
    }
  };

  return (
    <>
      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <FormControl component="fieldset" fullWidth>
            <FormLabel component="legend">
              <Typography variant="h6" gutterBottom>
                Question {questionIndex + 1}: {question.question}
              </Typography>
            </FormLabel>
            <RadioGroup
              value={selectedAnswer}
              onChange={(e) => onAnswerSelect(parseInt(e.target.value))}
            >
              {question.options.map((option, optionIndex) => (
                <FormControlLabel
                  key={optionIndex}
                  value={optionIndex}
                  control={<Radio color="primary" />}
                  label={
                    <Typography color={showResults && option.is_correct ? 'primary' : 'textPrimary'}>
                      {option.text}
                    </Typography>
                  }
                />
              ))}
            </RadioGroup>
          </FormControl>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Tooltip title="Edit Question">
              <IconButton
                size="small"
                onClick={handleEdit}
                sx={{ color: 'primary.main' }}
              >
                <Edit />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Paper>

      {/* Combined Edit Dialog */}
      <DirectQuestionEditor
        question={question}
        quizId={quizId}
        questionIndex={questionIndex}
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        onSave={handleSave}
        loading={loading}
      />
    </>
  );
};
