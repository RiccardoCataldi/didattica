import { useState, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from './useAuth';
import {
  CalendarReminder,
  CreateReminderRequest,
  UpdateReminderRequest,
  CompleteReminderRequest,
  ReminderListResponse,
  CalendarAuthResponse
} from '@/types/CalendarReminders';

const publicRuntimeEnv = {
  DIDATTICA_API: process.env.NEXT_PUBLIC_DIDATTICA_API || 'https://didattica-api.onrender.com/api'
};

export const useCalendarReminders = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createReminder = useCallback(async (request: CreateReminderRequest): Promise<CalendarReminder | null> => {
    if (!user) {
      setError('User not authenticated');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const idToken = await user.getIdToken();
      const response = await axios.post<CalendarReminder>(
        `${publicRuntimeEnv.DIDATTICA_API}/api/didattica/reminders/`,
        request,
        {
          headers: {
            'Authorization': `Bearer ${idToken}`,
          },
        }
      );
      return response.data;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response) {
        setError(`Error creating reminder: ${err.response.data.detail || err.message}`);
      } else {
        setError('Error creating reminder');
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const getReminders = useCallback(async (activeOnly: boolean = true): Promise<ReminderListResponse | null> => {
    if (!user) {
      setError('User not authenticated');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const idToken = await user.getIdToken();
      const response = await axios.get<ReminderListResponse>(
        `${publicRuntimeEnv.DIDATTICA_API}/api/didattica/reminders/`,
        {
          headers: {
            'Authorization': `Bearer ${idToken}`,
          },
          params: { active_only: activeOnly },
        }
      );
      return response.data;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response) {
        setError(`Error fetching reminders: ${err.response.data.detail || err.message}`);
      } else {
        setError('Error fetching reminders');
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const getReminder = useCallback(async (reminderId: string): Promise<CalendarReminder | null> => {
    if (!user) {
      setError('User not authenticated');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const idToken = await user.getIdToken();
      const response = await axios.get<CalendarReminder>(
        `${publicRuntimeEnv.DIDATTICA_API}/api/didattica/reminders/${reminderId}`,
        {
          headers: {
            'Authorization': `Bearer ${idToken}`,
          },
        }
      );
      return response.data;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response) {
        setError(`Error fetching reminder: ${err.response.data.detail || err.message}`);
      } else {
        setError('Error fetching reminder');
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const updateReminder = useCallback(async (reminderId: string, request: UpdateReminderRequest): Promise<CalendarReminder | null> => {
    if (!user) {
      setError('User not authenticated');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const idToken = await user.getIdToken();
      const response = await axios.put<CalendarReminder>(
        `${publicRuntimeEnv.DIDATTICA_API}/api/didattica/reminders/${reminderId}`,
        request,
        {
          headers: {
            'Authorization': `Bearer ${idToken}`,
          },
        }
      );
      return response.data;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response) {
        setError(`Error updating reminder: ${err.response.data.detail || err.message}`);
      } else {
        setError('Error updating reminder');
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const deleteReminder = useCallback(async (reminderId: string): Promise<boolean> => {
    if (!user) {
      setError('User not authenticated');
      return false;
    }

    setLoading(true);
    setError(null);

    try {
      const idToken = await user.getIdToken();
      await axios.delete(
        `${publicRuntimeEnv.DIDATTICA_API}/api/didattica/reminders/${reminderId}`,
        {
          headers: {
            'Authorization': `Bearer ${idToken}`,
          },
        }
      );
      return true;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response) {
        setError(`Error deleting reminder: ${err.response.data.detail || err.message}`);
      } else {
        setError('Error deleting reminder');
      }
      return false;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const completeReminder = useCallback(async (reminderId: string, request: CompleteReminderRequest = {}): Promise<CalendarReminder | null> => {
    if (!user) {
      setError('User not authenticated');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const idToken = await user.getIdToken();
      const response = await axios.post<CalendarReminder>(
        `${publicRuntimeEnv.DIDATTICA_API}/api/didattica/reminders/${reminderId}/complete`,
        request,
        {
          headers: {
            'Authorization': `Bearer ${idToken}`,
          },
        }
      );
      return response.data;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response) {
        setError(`Error completing reminder: ${err.response.data.detail || err.message}`);
      } else {
        setError('Error completing reminder');
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const getDueReminders = useCallback(async (): Promise<CalendarReminder[]> => {
    if (!user) {
      setError('User not authenticated');
      return [];
    }

    setLoading(true);
    setError(null);

    try {
      const idToken = await user.getIdToken();
      const response = await axios.get<CalendarReminder[]>(
        `${publicRuntimeEnv.DIDATTICA_API}/api/didattica/reminders/due/`,
        {
          headers: {
            'Authorization': `Bearer ${idToken}`,
          },
        }
      );
      return response.data;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response) {
        setError(`Error fetching due reminders: ${err.response.data.detail || err.message}`);
      } else {
        setError('Error fetching due reminders');
      }
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);

  const getUpcomingReminders = useCallback(async (days: number = 7): Promise<CalendarReminder[]> => {
    if (!user) {
      setError('User not authenticated');
      return [];
    }

    setLoading(true);
    setError(null);

    try {
      const idToken = await user.getIdToken();
      const response = await axios.get<CalendarReminder[]>(
        `${publicRuntimeEnv.DIDATTICA_API}/api/didattica/reminders/upcoming/`,
        {
          headers: {
            'Authorization': `Bearer ${idToken}`,
          },
          params: { days },
        }
      );
      return response.data;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response) {
        setError(`Error fetching upcoming reminders: ${err.response.data.detail || err.message}`);
      } else {
        setError('Error fetching upcoming reminders');
      }
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);

  const getCalendarAuthUrl = useCallback(async (): Promise<string | null> => {
    if (!user) {
      setError('User not authenticated');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const idToken = await user.getIdToken();
      const response = await axios.get<CalendarAuthResponse>(
        `${publicRuntimeEnv.DIDATTICA_API}/api/didattica/calendar/auth-url`,
        {
          headers: {
            'Authorization': `Bearer ${idToken}`,
          },
        }
      );
      return response.data.auth_url;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response) {
        setError(`Error getting auth URL: ${err.response.data.detail || err.message}`);
      } else {
        setError('Error getting auth URL');
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const handleCalendarAuthCallback = useCallback(async (authorizationCode: string): Promise<boolean> => {
    if (!user) {
      setError('User not authenticated');
      return false;
    }

    setLoading(true);
    setError(null);

    try {
      const idToken = await user.getIdToken();
      await axios.post(
        `${publicRuntimeEnv.DIDATTICA_API}/api/didattica/calendar/auth-callback`,
        { authorization_code: authorizationCode },
        {
          headers: {
            'Authorization': `Bearer ${idToken}`,
          },
        }
      );
      return true;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response) {
        setError(`Error handling auth callback: ${err.response.data.detail || err.message}`);
      } else {
        setError('Error handling auth callback');
      }
      return false;
    } finally {
      setLoading(false);
    }
  }, [user]);

  return {
    createReminder,
    getReminders,
    getReminder,
    updateReminder,
    deleteReminder,
    completeReminder,
    getDueReminders,
    getUpcomingReminders,
    getCalendarAuthUrl,
    handleCalendarAuthCallback,
    loading,
    error,
  };
};
