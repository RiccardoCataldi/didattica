'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Box,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Grid
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  CalendarToday as CalendarIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';
import { CalendarReminder, ReminderType, SpacedRepetitionInterval } from '@/types/CalendarReminders';
import { useCalendarReminders } from '@/hooks/useCalendarReminders';
import { ReminderCreator } from './ReminderCreator';

interface ReminderListProps {
  activeOnly?: boolean;
}

export const ReminderList: React.FC<ReminderListProps> = ({ activeOnly = true }) => {
  const { getReminders, deleteReminder, completeReminder, loading, error } = useCalendarReminders();
  const [reminders, setReminders] = useState<CalendarReminder[]>([]);
  const [editingReminder, setEditingReminder] = useState<CalendarReminder | null>(null);
  const [showCreator, setShowCreator] = useState(false);

  const loadReminders = useCallback(async () => {
    const result = await getReminders(activeOnly);
    if (result) {
      setReminders(result.reminders);
    }
  }, [getReminders, activeOnly]);

  useEffect(() => {
    loadReminders();
  }, [activeOnly, loadReminders]);

  const handleDelete = async (reminderId: string) => {
    const success = await deleteReminder(reminderId);
    if (success) {
      await loadReminders();
    }
  };

  const handleComplete = async (reminderId: string) => {
    const result = await completeReminder(reminderId);
    if (result) {
      await loadReminders();
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getIntervalLabel = (interval: SpacedRepetitionInterval) => {
    switch (interval) {
      case SpacedRepetitionInterval.DAILY:
        return 'Daily';
      case SpacedRepetitionInterval.WEEKLY:
        return 'Weekly';
      case SpacedRepetitionInterval.BIWEEKLY:
        return 'Bi-weekly';
      case SpacedRepetitionInterval.MONTHLY:
        return 'Monthly';
      case SpacedRepetitionInterval.CUSTOM:
        return 'Custom';
      default:
        return interval;
    }
  };

  const getReminderTypeLabel = (type: ReminderType) => {
    return type === ReminderType.FLASHCARD ? 'Flashcards' : 'Quiz';
  };

  const getReminderTypeColor = (type: ReminderType) => {
    return type === ReminderType.FLASHCARD ? 'primary' : 'secondary';
  };

  const isOverdue = (scheduledDate: string) => {
    return new Date(scheduledDate) < new Date();
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h6">
          Calendar Reminders ({reminders.length})
        </Typography>
        <Button
          variant="contained"
          startIcon={<CalendarIcon />}
          onClick={() => setShowCreator(true)}
        >
          Create Reminder
        </Button>
      </Box>
      {reminders.length === 0 ? (
        <Card>
          <CardContent>
            <Typography variant="body1" color="text.secondary" align="center">
              No reminders found. Create your first calendar reminder to get started with spaced repetition!
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={2}>
          {reminders.map((reminder) => (
            <Grid
              key={reminder.id}
              size={{
                xs: 12,
                md: 6,
                lg: 4
              }}>
              <Card
                sx={{
                  height: '100%',
                  border: isOverdue(reminder.scheduledDate) ? '2px solid #f44336' : '1px solid #e0e0e0'
                }}
              >
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
                    <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                      {reminder.title}
                    </Typography>
                    <Chip
                      label={getReminderTypeLabel(reminder.reminderType)}
                      color={getReminderTypeColor(reminder.reminderType)}
                      size="small"
                    />
                  </Box>

                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {reminder.description}
                  </Typography>

                  <Box display="flex" alignItems="center" mb={1}>
                    <ScheduleIcon sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      {formatDate(reminder.scheduledDate)}
                    </Typography>
                  </Box>

                  <Box display="flex" alignItems="center" mb={2}>
                    <CalendarIcon sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      {getIntervalLabel(reminder.interval)}
                      {reminder.interval === SpacedRepetitionInterval.CUSTOM && reminder.customIntervalDays &&
                        ` (${reminder.customIntervalDays} days)`
                      }
                    </Typography>
                  </Box>

                  {reminder.lastCompleted && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Last completed: {formatDate(reminder.lastCompleted)}
                    </Typography>
                  )}

                  {isOverdue(reminder.scheduledDate) && (
                    <Alert severity="warning" sx={{ mb: 1 }}>
                      This reminder is overdue!
                    </Alert>
                  )}

                  <Typography variant="body2" color="text.secondary">
                    Content: {reminder.contentTitle}
                  </Typography>
                </CardContent>

                <CardActions>
                  <Button
                    size="small"
                    startIcon={<CheckCircleIcon />}
                    onClick={() => handleComplete(reminder.id)}
                    color="success"
                  >
                    Complete
                  </Button>
                  <IconButton
                    size="small"
                    onClick={() => setEditingReminder(reminder)}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleDelete(reminder.id)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
      {/* Reminder Creator Dialog */}
      <ReminderCreator
        open={showCreator}
        onClose={() => setShowCreator(false)}
        reminderType={ReminderType.FLASHCARD}
        contentId=""
        contentTitle=""
        onSuccess={loadReminders}
      />
      {/* Edit Reminder Dialog - Placeholder for now */}
      {editingReminder && (
        <Dialog open={!!editingReminder} onClose={() => setEditingReminder(null)} maxWidth="sm" fullWidth>
          <DialogTitle>Edit Reminder</DialogTitle>
          <DialogContent>
            <Typography>
              Edit functionality will be implemented here. For now, you can delete and recreate the reminder.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditingReminder(null)}>Close</Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
};
