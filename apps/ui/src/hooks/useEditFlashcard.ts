import { useState } from 'react';
import axios from 'axios';
import { getAuth } from 'firebase/auth';
import { useConfig } from '@/config';
import { Flashcard } from '@/types/Flashcards';

export const useEditFlashcard = () => {
  const { publicRuntimeEnv } = useConfig();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const editFlashcard = async (
    flashcardId: string,
    cardIndex: number,
    editRequest: string
  ): Promise<Flashcard | null> => {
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
      const response = await axios.put<Flashcard>(
        `${publicRuntimeEnv.DIDATTICA_API}/didattica/flashcards/edit/${flashcardId}/${cardIndex}`,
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
        setError(`Error editing flashcard: ${err.response.data.detail || err.message}`);
      } else {
        setError('Error editing flashcard');
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  const addFlashcard = async (
    flashcardId: string,
    regenerateRequest: string
  ): Promise<Flashcard | null> => {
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
      const response = await axios.post<Flashcard>(
        `${publicRuntimeEnv.DIDATTICA_API}/didattica/flashcards/add/${flashcardId}`,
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
        setError(`Error adding flashcard: ${err.response.data.detail || err.message}`);
      } else {
        setError('Error adding flashcard');
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { editFlashcard, addFlashcard, loading, error };
};
