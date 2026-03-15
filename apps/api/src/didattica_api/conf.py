from starlette.config import Config

config = Config(".env")

# API Configuration
API_PREFIX: str = config("API_PREFIX", cast=str, default="/api")
API_PORT: int = config("API_PORT", cast=int, default=8000)
DEBUG: bool = config("DEBUG", cast=bool, default=False)

# UI Configuration
ALLOWED_ORIGINS: str = config(
    "ALLOWED_ORIGINS", cast=str, default="http://localhost:3000"
)
FRONTEND_URL: str = config("FRONTEND_URL", cast=str, default="http://localhost:3000")

# Logging Configuration
LOG_PATH: str = config("LOG_PATH", cast=str, default="./logs/api.log")
LOG_LEVEL: str = config("LOG_LEVEL", cast=str, default="debug")
LOG_ROTATION: str = config("LOG_ROTATION", cast=str, default="30 days")
LOG_RETENTION: str = config("LOG_RETENTION", cast=str, default="3 months")
LOG_SERIALIZATION: bool = config("LOG_SERIALIZATION", cast=bool, default=False)

# Google Calendar Configuration
GOOGLE_CLIENT_ID: str = config("GOOGLE_CLIENT_ID", cast=str)
GOOGLE_CLIENT_SECRET: str = config("GOOGLE_CLIENT_SECRET", cast=str)

# OPENAI
OPENAI_API_KEY: str = config("OPENAI_API_KEY", cast=str)
