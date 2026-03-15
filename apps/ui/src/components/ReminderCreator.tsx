'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  Alert,
  CircularProgress
} from '@mui/material';
import { ReminderType, SpacedRepetitionInterval, CreateReminderRequest } from '@/types/CalendarReminders';
import { useCalendarReminders } from '@/hooks/useCalendarReminders';

interface ReminderCreatorProps {
  open: boolean;
  onClose: () => void;
  reminderType: ReminderType;
  contentId: string;
  contentTitle: string;
  onSuccess?: () => void;
}

export const ReminderCreator: React.FC<ReminderCreatorProps> = ({
  open,
  onClose,
  reminderType,
  contentId,
  contentTitle,
  onSuccess
}) => {
  const { createReminder, loading, error } = useCalendarReminders();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [interval, setInterval] = useState<SpacedRepetitionInterval>(SpacedRepetitionInterval.DAILY);
  const [customIntervalDays, setCustomIntervalDays] = useState<number>(1);

  const handleSubmit = async () => {
    if (!scheduledDate) {
      return;
    }

    const request: CreateReminderRequest = {
      title: title || `Review ${contentTitle}`,
      description: description || `Time to review your ${reminderType === ReminderType.FLASHCARD ? 'flashcards' : 'quiz'}: ${contentTitle}`,
      reminderType,
      contentId,
      contentTitle,
      scheduledDate: new Date(scheduledDate).toISOString(),
      interval,
      customIntervalDays: interval === SpacedRepetitionInterval.CUSTOM ? customIntervalDays : undefined
    };

    const result = await createReminder(request);
    if (result) {
      onSuccess?.();
      onClose();
      // Reset form
      setTitle('');
      setDescription('');
      setScheduledDate('');
      setInterval(SpacedRepetitionInterval.DAILY);
      setCustomIntervalDays(1);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Create Calendar Reminder</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <TextField
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={`Review ${contentTitle}`}
            fullWidth
          />

          <TextField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={`Time to review your ${reminderType === ReminderType.FLASHCARD ? 'flashcards' : 'quiz'}: ${contentTitle}`}
            multiline
            rows={3}
            fullWidth
          />

          <TextField
            label="Scheduled Date & Time"
            type="datetime-local"
            value={scheduledDate}
            onChange={(e) => setScheduledDate(e.target.value)}
            InputLabelProps={{
              shrink: true,
            }}
            fullWidth
          />

          <FormControl fullWidth>
            <InputLabel>Repetition Interval</InputLabel>
            <Select
              value={interval}
              label="Repetition Interval"
              onChange={(e) => setInterval(e.target.value as SpacedRepetitionInterval)}
            >
              <MenuItem value={SpacedRepetitionInterval.DAILY}>Daily</MenuItem>
              <MenuItem value={SpacedRepetitionInterval.WEEKLY}>Weekly</MenuItem>
              <MenuItem value={SpacedRepetitionInterval.BIWEEKLY}>Bi-weekly</MenuItem>
              <MenuItem value={SpacedRepetitionInterval.MONTHLY}>Monthly</MenuItem>
              <MenuItem value={SpacedRepetitionInterval.CUSTOM}>Custom</MenuItem>
            </Select>
          </FormControl>

          {interval === SpacedRepetitionInterval.CUSTOM && (
            <TextField
              label="Custom Interval (days)"
              type="number"
              value={customIntervalDays}
              onChange={(e) => setCustomIntervalDays(parseInt(e.target.value) || 1)}
              inputProps={{ min: 1, max: 365 }}
              fullWidth
            />
          )}

          <Typography variant="body2" color="text.secondary">
            This will create a Google Calendar event with reminders for spaced repetition learning.
            The reminder will automatically schedule the next review based on your chosen interval.
          </Typography>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={loading || !scheduledDate}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          Create Reminder
        </Button>
      </DialogActions>
    </Dialog>
  );
};
