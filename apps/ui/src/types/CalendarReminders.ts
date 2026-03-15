export enum ReminderType {
  FLASHCARD = "flashcard",
  QUIZ = "quiz"
}

export enum SpacedRepetitionInterval {
  DAILY = "daily",
  WEEKLY = "weekly",
  BIWEEKLY = "biweekly",
  MONTHLY = "monthly",
  CUSTOM = "custom"
}

export interface CalendarReminder {
  id: string;
  userId: string;
  title: string;
  description: string;
  reminderType: ReminderType;
  contentId: string;
  contentTitle: string;
  scheduledDate: string; // ISO string
  interval: SpacedRepetitionInterval;
  customIntervalDays?: number;
  isActive: boolean;
  createdAt: string; // ISO string
  lastCompleted?: string; // ISO string
  nextReminder?: string; // ISO string
  googleCalendarEventId?: string;
}

export interface CreateReminderRequest {
  title: string;
  description: string;
  reminderType: ReminderType;
  contentId: string;
  contentTitle: string;
  scheduledDate: string; // ISO string
  interval: SpacedRepetitionInterval;
  customIntervalDays?: number;
}

export interface UpdateReminderRequest {
  title?: string;
  description?: string;
  scheduledDate?: string; // ISO string
  interval?: SpacedRepetitionInterval;
  customIntervalDays?: number;
  isActive?: boolean;
}

export interface CompleteReminderRequest {
  completedDate?: string; // ISO string
}

export interface ReminderListResponse {
  reminders: CalendarReminder[];
  total: number;
}

export interface CalendarAuthResponse {
  auth_url: string;
}

export interface CalendarAuthCallbackRequest {
  authorization_code: string;
}
