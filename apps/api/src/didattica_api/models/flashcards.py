from typing import List, Optional
from pydantic import BaseModel


class FlashCard(BaseModel):
    front: str
    back: str


class FlashCards(BaseModel):
    flashcards: List[FlashCard]


class FlashCardsWithId(BaseModel):
    flashcards: List[FlashCard]
    id: str


class EditFlashcardRequest(BaseModel):
    feedback: str  # User's feedback/request for improvement
    context: Optional[str] = None
