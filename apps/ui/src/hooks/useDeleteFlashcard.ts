import { useState } from 'react';
import axios from 'axios';
import { getAuth } from 'firebase/auth';
import { useConfig } from '@/config';

export const useDeleteFlashcard = () => {
  const { publicRuntimeEnv } = useConfig();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deleteFlashcardSet = async (flashcardId: string): Promise<boolean> => {
    const auth = getAuth();
    const user = auth.currentUser;

    if (!user) {
      setError('User not authenticated');
      return false;
    }

    setLoading(true);
    setError(null);

    try {
      const idToken = await user.getIdToken();
      await axios.delete(
        `${publicRuntimeEnv.DIDATTICA_API}/didattica/flashcards/${flashcardId}`,
        {
          headers: {
            'Authorization': `Bearer ${idToken}`,
          },
        }
      );
      return true;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response) {
        setError(`Error deleting flashcard set: ${err.response.data.detail || err.message}`);
      } else {
        setError('Error deleting flashcard set');
      }
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { deleteFlashcardSet, loading, error };
};
