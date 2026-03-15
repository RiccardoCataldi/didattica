import { useState } from 'react';
import axios from 'axios';
import { getAuth } from 'firebase/auth';
import { useConfig } from '@/config';

interface Question {
  question: string;
  options: Option[];
}

interface Option {
  text: string;
  is_correct: boolean;
}

export const useDirectQuestionEdit = () => {
  const { publicRuntimeEnv } = useConfig();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateQuestion = async (
    quizId: string,
    questionIndex: number,
    updatedQuestion: Question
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
      // Convert the question object to a JSON string
      const updateData = JSON.stringify({
        question: updatedQuestion.question,
        options: updatedQuestion.options
      });

      // Update the specific question in the array
      const response = await axios.put(
        `${publicRuntimeEnv.DIDATTICA_API}/didattica/multiple-choice/update/${quizId}/${questionIndex}`,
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
        setError(`Error updating question: ${err.response.data.detail || err.message}`);
      } else {
        setError('Error updating question');
      }
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { updateQuestion, loading, error };
};
