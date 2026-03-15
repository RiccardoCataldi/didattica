import os
from datetime import datetime, timedelta
from typing import Optional, Dict, Any
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from google.auth.transport.requests import Request
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
from firebase_admin import firestore

from didattica_api import conf

# If modifying these scopes, delete the file token.pickle.
SCOPES = ['https://www.googleapis.com/auth/calendar.events']

class GoogleCalendarService:
    def __init__(self):
        self.service = None
        self.db = firestore.client()

    def _get_credentials(self, user_id: str) -> Optional[Credentials]:
        """Get user's Google Calendar credentials from Firestore"""
        try:
            # Get user's credentials from Firestore
            creds_doc = self.db.collection('user_calendar_credentials').document(user_id).get()
            if not creds_doc.exists:
                return None

            creds_data = creds_doc.to_dict()
            if not creds_data:
                return None

            # Create credentials object
            creds = Credentials(
                token=creds_data.get('access_token'),
                refresh_token=creds_data.get('refresh_token'),
                token_uri=creds_data.get('token_uri', 'https://oauth2.googleapis.com/token'),
                client_id=creds_data.get('client_id'),
                client_secret=creds_data.get('client_secret'),
                scopes=creds_data.get('scopes', SCOPES)
            )

            # Refresh token if expired
            if creds and creds.expired and creds.refresh_token:
                creds.refresh(Request())
                # Update stored credentials
                self._save_credentials(user_id, creds)

            return creds
        except Exception as e:
            print(f"Error getting credentials: {e}")
            return None

    def _save_credentials(self, user_id: str, creds: Credentials):
        """Save user's Google Calendar credentials to Firestore"""
        try:
            creds_data = {
                'access_token': creds.token,
                'refresh_token': creds.refresh_token,
                'token_uri': creds.token_uri,
                'client_id': creds.client_id,
                'client_secret': creds.client_secret,
                'scopes': creds.scopes,
                'updated_at': datetime.now()
            }

            self.db.collection('user_calendar_credentials').document(user_id).set(creds_data)
        except Exception as e:
            print(f"Error saving credentials: {e}")

    def _get_calendar_service(self, user_id: str):
        """Get Google Calendar service for user"""
        if self.service:
            return self.service

        creds = self._get_credentials(user_id)
        if not creds:
            return None

        try:
            self.service = build('calendar', 'v3', credentials=creds)
            return self.service
        except Exception as e:
            print(f"Error building calendar service: {e}")
            return None

    def create_calendar_event(self, user_id: str, reminder_data: Dict[str, Any]) -> Optional[str]:
        """Create a Google Calendar event for a reminder"""
        try:
            service = self._get_calendar_service(user_id)
            if not service:
                return None

            # Calculate event time (30 minutes duration)
            start_time = reminder_data['scheduledDate']
            end_time = start_time + timedelta(minutes=30)

            description = reminder_data.get('description', '')
            if reminder_data.get('reminderType') == 'flashcard' and reminder_data.get('contentId'):
                link = f"{conf.FRONTEND_URL}/flashcards/{reminder_data['contentId']}"
                description += f"\n\nReview your flashcards here: {link}"
            elif reminder_data.get('reminderType') == 'quiz' and reminder_data.get('contentId'):
                link = f"{conf.FRONTEND_URL}/questions/{reminder_data['contentId']}"
                description += f"\n\nTake your quiz here: {link}"

            event = {
                'summary': reminder_data['title'],
                'description': description,
                'start': {
                    'dateTime': start_time.isoformat(),
                    'timeZone': 'UTC',
                },
                'end': {
                    'dateTime': end_time.isoformat(),
                    'timeZone': 'UTC',
                },
                'reminders': {
                    'useDefault': False,
                    'overrides': [
                        {'method': 'popup', 'minutes': 15},
                        {'method': 'email', 'minutes': 60},
                    ],
                },
            }

            event = service.events().insert(calendarId='primary', body=event).execute()
            return event.get('id')

        except HttpError as error:
            print(f'An error occurred: {error}')
            return None
        except Exception as e:
            print(f"Error creating calendar event: {e}")
            return None

    def update_calendar_event(self, user_id: str, event_id: str, reminder_data: Dict[str, Any]) -> bool:
        """Update an existing Google Calendar event"""
        try:
            service = self._get_calendar_service(user_id)
            if not service:
                return False

            # Get existing event
            event = service.events().get(calendarId='primary', eventId=event_id).execute()

            # Update event details
            start_time = reminder_data['scheduledDate']
            end_time = start_time + timedelta(minutes=30)

            event['summary'] = reminder_data['title']
            event['description'] = reminder_data['description']
            event['start']['dateTime'] = start_time.isoformat()
            event['end']['dateTime'] = end_time.isoformat()

            service.events().update(calendarId='primary', eventId=event_id, body=event).execute()
            return True

        except HttpError as error:
            print(f'An error occurred: {error}')
            return False
        except Exception as e:
            print(f"Error updating calendar event: {e}")
            return False

    def delete_calendar_event(self, user_id: str, event_id: str) -> bool:
        """Delete a Google Calendar event"""
        try:
            service = self._get_calendar_service(user_id)
            if not service:
                return False

            service.events().delete(calendarId='primary', eventId=event_id).execute()
            return True

        except HttpError as error:
            print(f'An error occurred: {error}')
            return False
        except Exception as e:
            print(f"Error deleting calendar event: {e}")
            return False

    def get_auth_url(self) -> str:
        """Get Google OAuth URL for calendar access"""
        try:
            # Load client secrets from environment or file
            client_secrets_file = os.environ.get('GOOGLE_CLIENT_SECRETS_FILE', 'client_secrets.json')

            flow = InstalledAppFlow.from_client_config(
                {
                    "web": {
                        "client_id": os.environ.get('GOOGLE_CLIENT_ID'),
                        "client_secret": os.environ.get('GOOGLE_CLIENT_SECRET'),
                        "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                        "token_uri": "https://oauth2.googleapis.com/token",
                        "redirect_uris": ["http://localhost:3000/auth/callback"],
                        "javascript_origins": ["http://localhost:3000"]
                    }
                },
                SCOPES
            )

            # Set the redirect_uri for this specific flow
            flow.redirect_uri = "http://localhost:3000/auth/callback"

            return flow.authorization_url(access_type='offline', prompt='consent')[0]
        except Exception as e:
            print(f"Error getting auth URL: {e}")
            return ""

    def exchange_code_for_tokens(self, authorization_code: str, user_id: str) -> bool:
        """Exchange authorization code for access tokens"""
        try:
            flow = InstalledAppFlow.from_client_config(
                {
                    "web": {
                        "client_id": os.environ.get('GOOGLE_CLIENT_ID'),
                        "client_secret": os.environ.get('GOOGLE_CLIENT_SECRET'),
                        "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                        "token_uri": "https://oauth2.googleapis.com/token",
                        "redirect_uris": ["http://localhost:3000/auth/callback"],
                        "javascript_origins": ["http://localhost:3000"]
                    }
                },
                SCOPES
            )

            # Set the redirect_uri for this specific flow
            flow.redirect_uri = "http://localhost:3000/auth/callback"

            flow.fetch_token(code=authorization_code)
            creds = flow.credentials

            # Save credentials to Firestore
            self._save_credentials(user_id, creds)
            return True

        except Exception as e:
            print(f"Error exchanging code for tokens: {e}")
            return False
