export interface Flashcard {
    front: string;
    back: string;
  }

export interface FlashCards {
    flashcards: Flashcard[];
  }

export interface UseGenerateFlashcardsResult {
  generateFlashcards: (file: File) => Promise<string | null>;
  generateFlashcardsFromText: (text: string) => Promise<string | null>;
  data: FlashCards | null;
  loading: boolean;
  error: string | null;
  generatedId?: string | null;
}
