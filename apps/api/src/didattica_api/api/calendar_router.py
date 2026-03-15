from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from didattica_api.auth.dependencies import get_current_user
from didattica_api.services.google_calendar import GoogleCalendarService


class AuthCodeRequest(BaseModel):
    authorization_code: str


def create_calendar_router() -> APIRouter:
    router = APIRouter(prefix="/calendar", tags=["calendar"])
    calendar_service = GoogleCalendarService()

    @router.get("/auth-url")
    async def get_calendar_auth_url(
        current_user: str = Depends(get_current_user),
    ):
        """Get Google Calendar OAuth URL"""
        try:
            auth_url = calendar_service.get_auth_url()
            if not auth_url:
                raise HTTPException(status_code=500, detail="Failed to generate auth URL")
            return {"auth_url": auth_url}
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    @router.post("/auth-callback")
    async def handle_calendar_auth_callback(
        request: AuthCodeRequest,
        current_user: str = Depends(get_current_user),
    ):
        """Handle Google Calendar OAuth callback"""
        try:
            success = calendar_service.exchange_code_for_tokens(request.authorization_code, current_user)
            if not success:
                raise HTTPException(status_code=500, detail="Failed to exchange authorization code")
            return {"message": "Calendar access granted successfully"}
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    return router
