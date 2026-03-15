export interface Option {
  text: string;
  is_correct: boolean;
}

export interface Question {
  question: string;
  options: Option[];
}

// Basic structure of a multiple choice questions set
export interface MultipleChoiceQuestions {
  id: string;
  timestamp?: string;
  questions: Question[];
}

// Hook for generating multiple choice questions
export interface UseGenerateMultipleChoiceHook {
  generateMultipleChoice: (file: File) => Promise<string | null>;
  generateMultipleChoiceFromText: (text: string) => Promise<string | null>;
  loading: boolean;
  result: MultipleChoiceQuestions | null;
  error: string | null;
  generatedId: string | null;
}
