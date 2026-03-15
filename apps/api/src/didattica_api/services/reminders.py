from datetime import datetime, timedelta
from typing import List, Optional
from firebase_admin import firestore
import uuid
from ..models.calendar_reminders import (
    CreateReminderRequest, UpdateReminderRequest,
    ReminderResponse, ReminderListResponse, SpacedRepetitionInterval
)
from .google_calendar import GoogleCalendarService


class ReminderService:
    def __init__(self):
        self.db = firestore.client()
        self.calendar_service = GoogleCalendarService()

    def _calculate_next_reminder(self, current_date: datetime, interval: SpacedRepetitionInterval, custom_days: Optional[int] = None) -> datetime:
        """Calculate the next reminder date based on spaced repetition interval"""
        if interval == SpacedRepetitionInterval.DAILY:
            return current_date + timedelta(days=1)
        elif interval == SpacedRepetitionInterval.WEEKLY:
            return current_date + timedelta(weeks=1)
        elif interval == SpacedRepetitionInterval.BIWEEKLY:
            return current_date + timedelta(weeks=2)
        elif interval == SpacedRepetitionInterval.MONTHLY:
            # Approximate month as 30 days
            return current_date + timedelta(days=30)
        elif interval == SpacedRepetitionInterval.CUSTOM and custom_days:
            return current_date + timedelta(days=custom_days)
        else:
            # Default to daily
            return current_date + timedelta(days=1)

    def create_reminder(self, user_id: str, request: CreateReminderRequest) -> Optional[ReminderResponse]:
        """Create a new calendar reminder"""
        try:
            reminder_id = str(uuid.uuid4())
            now = datetime.now()

            # Calculate next reminder date
            next_reminder = self._calculate_next_reminder(
                request.scheduledDate,
                request.interval,
                request.customIntervalDays
            )

            # Create reminder data
            reminder_data = {
                'id': reminder_id,
                'userId': user_id,
                'title': request.title,
                'description': request.description,
                'reminderType': request.reminderType.value,
                'contentId': request.contentId,
                'contentTitle': request.contentTitle,
                'scheduledDate': request.scheduledDate,
                'interval': request.interval.value,
                'customIntervalDays': request.customIntervalDays,
                'isActive': True,
                'createdAt': now,
                'lastCompleted': None,
                'nextReminder': next_reminder,
                'googleCalendarEventId': None
            }

            # Create Google Calendar event
            calendar_event_id = self.calendar_service.create_calendar_event(user_id, reminder_data)
            if calendar_event_id:
                reminder_data['googleCalendarEventId'] = calendar_event_id

            # Save to Firestore
            self.db.collection('calendar_reminders').document(reminder_id).set(reminder_data)

            return ReminderResponse(**reminder_data)

        except Exception as e:
            print(f"Error creating reminder: {e}")
            return None

    def get_user_reminders(self, user_id: str, active_only: bool = True) -> ReminderListResponse:
        """Get all reminders for a user"""
        try:
            query = self.db.collection('calendar_reminders').where('userId', '==', user_id)

            if active_only:
                query = query.where('isActive', '==', True)

            # The order_by clause requires a composite index in Firestore.
            # Removing it for now to ensure the endpoint works.
            # For long-term solution, create the index: (userId, scheduledDate DESC)
            docs = query.stream()

            reminders = []
            for doc in docs:
                data = doc.to_dict()
                reminders.append(ReminderResponse(**data))

            return ReminderListResponse(reminders=reminders, total=len(reminders))

        except Exception as e:
            print(f"Error getting user reminders: {e}")
            return ReminderListResponse(reminders=[], total=0)

    def get_reminder(self, reminder_id: str, user_id: str) -> Optional[ReminderResponse]:
        """Get a specific reminder by ID"""
        try:
            doc = self.db.collection('calendar_reminders').document(reminder_id).get()

            if not doc.exists:
                return None

            data = doc.to_dict()

            # Ensure user owns this reminder
            if data.get('userId') != user_id:
                return None

            return ReminderResponse(**data)

        except Exception as e:
            print(f"Error getting reminder: {e}")
            return None

    def update_reminder(self, reminder_id: str, user_id: str, request: UpdateReminderRequest) -> Optional[ReminderResponse]:
        """Update an existing reminder"""
        try:
            # Get existing reminder
            existing_reminder = self.get_reminder(reminder_id, user_id)
            if not existing_reminder:
                return None

            # Prepare update data
            update_data = {}

            if request.title is not None:
                update_data['title'] = request.title

            if request.description is not None:
                update_data['description'] = request.description

            if request.scheduledDate is not None:
                update_data['scheduledDate'] = request.scheduledDate

            if request.interval is not None:
                update_data['interval'] = request.interval.value

            if request.customIntervalDays is not None:
                update_data['customIntervalDays'] = request.customIntervalDays

            if request.isActive is not None:
                update_data['isActive'] = request.isActive

            # Update Google Calendar event if scheduled date changed
            if request.scheduledDate is not None and existing_reminder.googleCalendarEventId:
                calendar_data = {
                    'title': request.title or existing_reminder.title,
                    'description': request.description or existing_reminder.description,
                    'scheduledDate': request.scheduledDate
                }
                self.calendar_service.update_calendar_event(user_id, existing_reminder.googleCalendarEventId, calendar_data)

            # Update in Firestore
            self.db.collection('calendar_reminders').document(reminder_id).update(update_data)

            # Return updated reminder
            return self.get_reminder(reminder_id, user_id)

        except Exception as e:
            print(f"Error updating reminder: {e}")
            return None

    def delete_reminder(self, reminder_id: str, user_id: str) -> bool:
        """Delete a reminder"""
        try:
            # Get existing reminder
            existing_reminder = self.get_reminder(reminder_id, user_id)
            if not existing_reminder:
                return False

            # Delete from Google Calendar
            if existing_reminder.googleCalendarEventId:
                self.calendar_service.delete_calendar_event(user_id, existing_reminder.googleCalendarEventId)

            # Delete from Firestore
            self.db.collection('calendar_reminders').document(reminder_id).delete()

            return True

        except Exception as e:
            print(f"Error deleting reminder: {e}")
            return False

    def complete_reminder(self, reminder_id: str, user_id: str, completed_date: Optional[datetime] = None) -> Optional[ReminderResponse]:
        """Mark a reminder as completed and schedule the next one"""
        try:
            # Get existing reminder
            existing_reminder = self.get_reminder(reminder_id, user_id)
            if not existing_reminder:
                return None

            now = completed_date or datetime.now()

            # Calculate next reminder date
            next_reminder = self._calculate_next_reminder(
                now,
                SpacedRepetitionInterval(existing_reminder.interval),
                existing_reminder.customIntervalDays
            )

            # Update reminder
            update_data = {
                'lastCompleted': now,
                'nextReminder': next_reminder,
                'scheduledDate': next_reminder
            }

            # Update Google Calendar event
            if existing_reminder.googleCalendarEventId:
                calendar_data = {
                    'title': existing_reminder.title,
                    'description': existing_reminder.description,
                    'scheduledDate': next_reminder
                }
                self.calendar_service.update_calendar_event(user_id, existing_reminder.googleCalendarEventId, calendar_data)

            # Update in Firestore
            self.db.collection('calendar_reminders').document(reminder_id).update(update_data)

            # Return updated reminder
            return self.get_reminder(reminder_id, user_id)

        except Exception as e:
            print(f"Error completing reminder: {e}")
            return None

    def get_due_reminders(self, user_id: str) -> List[ReminderResponse]:
        """Get reminders that are due (scheduled date is in the past)"""
        try:
            now = datetime.now()

            # Get active reminders that are due
            docs = self.db.collection('calendar_reminders').where('userId', '==', user_id)\
                .where('isActive', '==', True)\
                .where('scheduledDate', '<=', now)\
                .stream()

            reminders = []
            for doc in docs:
                data = doc.to_dict()
                reminders.append(ReminderResponse(**data))

            return reminders

        except Exception as e:
            print(f"Error getting due reminders: {e}")
            return []

    def get_upcoming_reminders(self, user_id: str, days: int = 7) -> List[ReminderResponse]:
        """Get reminders scheduled in the next N days"""
        try:
            now = datetime.now()
            future_date = now + timedelta(days=days)

            # Get active reminders in the next N days
            docs = self.db.collection('calendar_reminders').where('userId', '==', user_id)\
                .where('isActive', '==', True)\
                .where('scheduledDate', '>=', now)\
                .where('scheduledDate', '<=', future_date)\
                .order_by('scheduledDate')\
                .stream()

            reminders = []
            for doc in docs:
                data = doc.to_dict()
                reminders.append(ReminderResponse(**data))

            return reminders

        except Exception as e:
            print(f"Error getting upcoming reminders: {e}")
            return []
