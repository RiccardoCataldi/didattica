# src/didattica_api/api/api.py
from fastapi import APIRouter, Depends

from didattica_api.auth.dependencies import get_current_user
from .main_router import create_didattica_router


def create_api_router() -> APIRouter:
    router = APIRouter(dependencies=[Depends(get_current_user)])
    didattica_router = create_didattica_router()
    router.include_router(didattica_router)

    return router
