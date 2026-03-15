import { useState } from 'react';
import axios from 'axios';
import { getAuth } from 'firebase/auth';
import { useConfig } from '@/config';

interface Flashcard {
  front: string;
  back: string;
}

export const useDirectFlashcardEdit = () => {
  const { publicRuntimeEnv } = useConfig();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateFlashcard = async (
    flashcardId: string,
    cardIndex: number,
    updatedFlashcard: Flashcard
  ): Promise<boolean> => {
    const auth = getAuth();
    const user = auth.currentUser;

    if (!user) {
      setError('User not authenticated');
      return false;
    }

    setLoading(true);
    setError(null);

    try {
      // Convert the flashcard object to a JSON string
      const updateData = JSON.stringify({
        front: updatedFlashcard.front,
        back: updatedFlashcard.back
      });

      // Update the specific flashcard in the array
      const response = await axios.put(
        `${publicRuntimeEnv.DIDATTICA_API}/didattica/flashcards/update/${flashcardId}/${cardIndex}`,
        updateData,
        {
          headers: {
            'Content-Type': 'text/plain',
            'Authorization': `Bearer ${await user.getIdToken()}`,
          },
        }
      );

      return response.status === 200;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response) {
        setError(`Error updating flashcard: ${err.response.data.detail || err.message}`);
      } else {
        setError('Error updating flashcard');
      }
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { updateFlashcard, loading, error };
};
