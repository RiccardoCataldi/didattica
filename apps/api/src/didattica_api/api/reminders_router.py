from fastapi import APIRouter, Depends, HTTPException

from didattica_api.auth.dependencies import get_current_user
from didattica_api.models.calendar_reminders import (
    CreateReminderRequest, UpdateReminderRequest, ReminderResponse,
    ReminderListResponse, CompleteReminderRequest
)
from didattica_api.services.reminders import ReminderService


def create_reminders_router() -> APIRouter:
    router = APIRouter(prefix="/reminders", tags=["reminders"])
    reminder_service = ReminderService()

    @router.post("/", response_model=ReminderResponse)
    async def create_reminder(
        request: CreateReminderRequest,
        current_user: str = Depends(get_current_user),
    ) -> ReminderResponse:
        """Create a new calendar reminder for spaced repetition"""
        try:
            reminder = reminder_service.create_reminder(current_user, request)
            if not reminder:
                raise HTTPException(status_code=500, detail="Failed to create reminder")
            return reminder
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    @router.get("/", response_model=ReminderListResponse)
    async def get_reminders(
        active_only: bool = True,
        current_user: str = Depends(get_current_user),
    ) -> ReminderListResponse:
        """Get all reminders for the current user"""
        try:
            return reminder_service.get_user_reminders(current_user, active_only)
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    @router.get("/{reminder_id}", response_model=ReminderResponse)
    async def get_reminder(
        reminder_id: str,
        current_user: str = Depends(get_current_user),
    ) -> ReminderResponse:
        """Get a specific reminder by ID"""
        try:
            reminder = reminder_service.get_reminder(reminder_id, current_user)
            if not reminder:
                raise HTTPException(status_code=404, detail="Reminder not found")
            return reminder
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    @router.put("/{reminder_id}", response_model=ReminderResponse)
    async def update_reminder(
        reminder_id: str,
        request: UpdateReminderRequest,
        current_user: str = Depends(get_current_user),
    ) -> ReminderResponse:
        """Update an existing reminder"""
        try:
            reminder = reminder_service.update_reminder(reminder_id, current_user, request)
            if not reminder:
                raise HTTPException(status_code=404, detail="Reminder not found")
            return reminder
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    @router.delete("/{reminder_id}")
    async def delete_reminder(
        reminder_id: str,
        current_user: str = Depends(get_current_user),
    ):
        """Delete a reminder"""
        try:
            success = reminder_service.delete_reminder(reminder_id, current_user)
            if not success:
                raise HTTPException(status_code=404, detail="Reminder not found")
            return {"message": "Reminder deleted successfully"}
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    @router.post("/{reminder_id}/complete", response_model=ReminderResponse)
    async def complete_reminder(
        reminder_id: str,
        request: CompleteReminderRequest,
        current_user: str = Depends(get_current_user),
    ) -> ReminderResponse:
        """Mark a reminder as completed and schedule the next one"""
        try:
            reminder = reminder_service.complete_reminder(
                reminder_id, current_user, request.completedDate
            )
            if not reminder:
                raise HTTPException(status_code=404, detail="Reminder not found")
            return reminder
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    @router.get("/due/", response_model=list[ReminderResponse])
    async def get_due_reminders(
        current_user: str = Depends(get_current_user),
    ) -> list[ReminderResponse]:
        """Get reminders that are due (scheduled date is in the past)"""
        try:
            return reminder_service.get_due_reminders(current_user)
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    @router.get("/upcoming/", response_model=list[ReminderResponse])
    async def get_upcoming_reminders(
        days: int = 7,
        current_user: str = Depends(get_current_user),
    ) -> list[ReminderResponse]:
        """Get reminders scheduled in the next N days"""
        try:
            return reminder_service.get_upcoming_reminders(current_user, days)
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    return router
