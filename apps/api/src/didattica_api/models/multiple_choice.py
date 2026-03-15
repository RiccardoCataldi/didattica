from typing import List, Optional
from pydantic import BaseModel


class QuestionOption(BaseModel):
    text: str
    is_correct: bool


class MultipleChoiceQuestion(BaseModel):
    question: str
    options: List[QuestionOption]


class MultipleChoiceQuestions(BaseModel):
    questions: List[MultipleChoiceQuestion]


class MultipleChoiceQuestionsWithId(BaseModel):
    questions: List[MultipleChoiceQuestion]
    id: str


class EditQuestionRequest(BaseModel):
    feedback: str  # User's feedback/request for improvement
    context: Optional[str] = None


class RegenerateQuestionRequest(BaseModel):
    difficulty: str  # "easier", "harder", "same"
    context: Optional[str] = None


class RegenerateQuestionResponse(BaseModel):
    question: str
    options: List[QuestionOption]


class UpdateQuestionRequest(BaseModel):
    question: str
    options: List[QuestionOption]
