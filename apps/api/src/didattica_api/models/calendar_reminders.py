from typing import List, Optional
from datetime import datetime
from enum import Enum
from pydantic import BaseModel, Field


class ReminderType(str, Enum):
    FLASHCARD = "flashcard"
    QUIZ = "quiz"


class SpacedRepetitionInterval(str, Enum):
    DAILY = "daily"
    WEEKLY = "weekly"
    BIWEEKLY = "biweekly"
    MONTHLY = "monthly"
    CUSTOM = "custom"


class CalendarReminder(BaseModel):
    id: str
    userId: str
    title: str
    description: str
    reminderType: ReminderType
    contentId: str  # ID of flashcard set or quiz
    contentTitle: str  # Title of the flashcard set or quiz
    scheduledDate: datetime
    interval: SpacedRepetitionInterval
    customIntervalDays: Optional[int] = None
    isActive: bool = True
    createdAt: datetime
    lastCompleted: Optional[datetime] = None
    nextReminder: Optional[datetime] = None
    googleCalendarEventId: Optional[str] = None


class CreateReminderRequest(BaseModel):
    title: str
    description: str
    reminderType: ReminderType
    contentId: str
    contentTitle: str
    scheduledDate: datetime
    interval: SpacedRepetitionInterval
    customIntervalDays: Optional[int] = Field(None, ge=1, le=365)


class UpdateReminderRequest(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    scheduledDate: Optional[datetime] = None
    interval: Optional[SpacedRepetitionInterval] = None
    customIntervalDays: Optional[int] = Field(None, ge=1, le=365)
    isActive: Optional[bool] = None


class ReminderResponse(BaseModel):
    id: str
    title: str
    description: str
    reminderType: ReminderType
    contentId: str
    contentTitle: str
    scheduledDate: datetime
    interval: SpacedRepetitionInterval
    customIntervalDays: Optional[int] = None
    isActive: bool
    createdAt: datetime
    lastCompleted: Optional[datetime] = None
    nextReminder: Optional[datetime] = None
    googleCalendarEventId: Optional[str] = None


class ReminderListResponse(BaseModel):
    reminders: List[ReminderResponse]
    total: int


class CompleteReminderRequest(BaseModel):
    completedDate: Optional[datetime] = None


class GoogleCalendarCredentials(BaseModel):
    access_token: str
    refresh_token: str
    token_uri: str
    client_id: str
    client_secret: str
    scopes: List[str]
