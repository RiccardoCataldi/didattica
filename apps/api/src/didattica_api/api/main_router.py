from fastapi import APIRouter

from .flashcards_router import create_flashcards_router
from .multiple_choice_router import create_multiple_choice_router
from .reminders_router import create_reminders_router
from .calendar_router import create_calendar_router


def create_didattica_router() -> APIRouter:
    """Create the main didattica router that includes all domain-specific routers"""
    router = APIRouter(prefix="/didattica", tags=["didattica"])

    # Include all domain-specific routers
    router.include_router(create_flashcards_router())
    router.include_router(create_multiple_choice_router())
    router.include_router(create_reminders_router())
    router.include_router(create_calendar_router())

    return router
