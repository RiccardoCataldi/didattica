import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()  # Load environment variables from .env file

from didattica_api.services.firebase import initialize_firebase
from .api.api import create_api_router
from .conf import (
    ALLOWED_ORIGINS,
    API_PORT,
    API_PREFIX,
    DEBUG,
)


def get_application() -> FastAPI:
    _ = initialize_firebase()

    app = FastAPI(
        title="Didattica API",
        debug=DEBUG,
        version="0.0.1",
        docs_url=f"{API_PREFIX}/docs",
        openapi_url=f"{API_PREFIX}/openapi.json",
    )

    # Health check endpoint for Render
    @app.get("/health")
    async def health_check():
        return {"status": "healthy", "message": "Didattica API is running"}

    app.include_router(create_api_router(), prefix=API_PREFIX)

    # CORS settings
    app.add_middleware(
        CORSMiddleware,
        allow_origins=ALLOWED_ORIGINS.split(","),
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    return app


app = get_application()

if __name__ == "__main__":
    uvicorn.run(
        "src.didattica_api.main_api:app",
        host="0.0.0.0",
        port=API_PORT,
        reload=True,
    )
