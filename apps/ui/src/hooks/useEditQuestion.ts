import { useState } from 'react';
import axios from 'axios';
import { getAuth } from 'firebase/auth';
import { useConfig } from '@/config';
import { Question } from '@/types/MultipleChoice';

export const useEditQuestion = () => {
  const { publicRuntimeEnv } = useConfig();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const editQuestion = async (
    quizId: string,
    questionIndex: number,
    editRequest: string
  ): Promise<Question | null> => {
    const auth = getAuth();
    const user = auth.currentUser;

    if (!user) {
      setError('User not authenticated');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const idToken = await user.getIdToken();
      const response = await axios.put<Question>(
        `${publicRuntimeEnv.DIDATTICA_API}/didattica/multiple-choice/edit/${quizId}/${questionIndex}`,
        editRequest,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${idToken}`,
          },
        }
      );
      return response.data;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response) {
        setError(`Error editing question: ${err.response.data.detail || err.message}`);
      } else {
        setError('Error editing question');
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  const addQuestion = async (
    quizId: string,
    regenerateRequest: string
  ): Promise<Question | null> => {
    const auth = getAuth();
    const user = auth.currentUser;

    if (!user) {
      setError('User not authenticated');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const idToken = await user.getIdToken();
      const response = await axios.post<Question>(
        `${publicRuntimeEnv.DIDATTICA_API}/didattica/multiple-choice/add/${quizId}`,
        regenerateRequest,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${idToken}`,
          },
        }
      );
      return response.data;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response) {
        setError(`Error adding question: ${err.response.data.detail || err.message}`);
      } else {
        setError('Error adding question');
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { editQuestion, addQuestion, loading, error };
};
