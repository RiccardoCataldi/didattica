import { useState, useEffect } from 'react';
import axios from 'axios';
import { getAuth, onAuthStateChanged, User } from 'firebase/auth';
import { v4 as uuidv4 } from 'uuid';
import { FlashCards, UseGenerateFlashcardsResult } from '@/types/Flashcards';
import { useConfig } from '@/config';

export const useGenerateFlashcards = (): UseGenerateFlashcardsResult => {
  const { publicRuntimeEnv } = useConfig();
  const [data, setData] = useState<FlashCards | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [generatedId, setGeneratedId] = useState<string | null>(null);

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);

  const generateFlashcards = async (file: File) => {
    if (!user) {
      setError('User not authenticated');
      return null;
    }

    const formData = new FormData();
    formData.append('file', file);

    // Generate a unique ID for the frontend
    const generatedFlashcardId = uuidv4();
    formData.append('flashcard_id', generatedFlashcardId);

    // We store the generated ID
    setGeneratedId(generatedFlashcardId);

    setLoading(true);
    setError(null);

    try {
      const idToken = await user.getIdToken();
      const response = await axios.post<FlashCards>(
        `${publicRuntimeEnv.DIDATTICA_API}/didattica/flashcards/generate/`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${idToken}`,
          },
        }
      );
      setData(response.data);

      // Return the ID generated to allow redirect
      return generatedFlashcardId;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response) {
        setError(`Error generating flashcards: ${err.response.data.detail || err.message}`);
      } else {
        setError('Error generating flashcards');
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  const generateFlashcardsFromText = async (text: string) => {
    if (!user) {
      setError('User not authenticated');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const idToken = await user.getIdToken();
      const response = await axios.post<{ flashcards: FlashCards['flashcards'], id: string }>(
        `${publicRuntimeEnv.DIDATTICA_API}/didattica/flashcards/generate-from-text/`,
        {
          text: text
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${idToken}`,
          },
        }
      );
      setData(response.data);
      setGeneratedId(response.data.id);

      // Return the ID from the API response
      return response.data.id;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response) {
        setError(`Error generating flashcards: ${err.response.data.detail || err.message}`);
      } else {
        setError('Error generating flashcards');
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { generateFlashcards, generateFlashcardsFromText, data, loading, error, generatedId };
};
