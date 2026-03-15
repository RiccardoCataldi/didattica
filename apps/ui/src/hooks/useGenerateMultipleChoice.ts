import { useEffect, useState } from 'react';
import axios from 'axios';
import { getAuth, onAuthStateChanged, User } from 'firebase/auth';
import { v4 as uuidv4 } from 'uuid';
import { MultipleChoiceQuestions, UseGenerateMultipleChoiceHook } from '@/types/MultipleChoice';
import { useConfig } from '@/config';

export const useGenerateMultipleChoice = (): UseGenerateMultipleChoiceHook => {
  const { publicRuntimeEnv } = useConfig();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MultipleChoiceQuestions | null>(null);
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

  const generateMultipleChoice = async (file: File): Promise<string | null> => {
    if (!user) {
      setError('User not authenticated');
      return null;
    }

    const formData = new FormData();
    formData.append('file', file);

    // Generate a unique ID for the frontend
    const generatedQuizId = uuidv4();
    formData.append('quiz_id', generatedQuizId);

    // We store the generated ID
    setGeneratedId(generatedQuizId);

    setLoading(true);
    setError(null);

    try {
      const idToken = await user.getIdToken();
      const response = await axios.post<MultipleChoiceQuestions>(
        `${publicRuntimeEnv.DIDATTICA_API}/didattica/multiple-choice/generate/`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${idToken}`,
          },
        }
      );

      if (response.data && response.data.questions) {
        // We manually assign the ID generated to the answer
        const resultWithId: MultipleChoiceQuestions = {
          ...response.data,
          id: generatedQuizId,
          timestamp: new Date().toISOString()
        };

        setResult(resultWithId);
      } else {
        throw new Error('Invalid response from the server');
      }

      // Return the ID generated to allow redirect
      return generatedQuizId;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response) {
        setError(`Error generating quiz: ${err.response.data.detail || err.message}`);
      } else {
        setError('Error generating quiz');
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  const generateMultipleChoiceFromText = async (text: string): Promise<string | null> => {
    if (!user) {
      setError('User not authenticated');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const idToken = await user.getIdToken();
      const response = await axios.post<{ questions: MultipleChoiceQuestions['questions'], id: string }>(
        `${publicRuntimeEnv.DIDATTICA_API}/didattica/multiple-choice/generate-from-text/`,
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

      if (response.data && response.data.questions) {
        // We manually assign the ID from the API response
        const resultWithId: MultipleChoiceQuestions = {
          ...response.data,
          id: response.data.id,
          timestamp: new Date().toISOString()
        };

        setResult(resultWithId);
        setGeneratedId(response.data.id);
      } else {
        throw new Error('Invalid response from the server');
      }

      // Return the ID from the API response
      return response.data.id;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response) {
        setError(`Error generating quiz: ${err.response.data.detail || err.message}`);
      } else {
        setError('Error generating quiz');
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { generateMultipleChoice, generateMultipleChoiceFromText, loading, result, error, generatedId };
};
