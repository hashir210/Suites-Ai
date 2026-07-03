import os
from dotenv import load_dotenv
load_dotenv()

from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "Suites Case Management System"
    
    # JWT Auth
    SECRET_KEY: str = os.getenv("SECRET_KEY", "supersecretkeychangeinproduction1234567890!")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 1 day for easier dev testing
    REFRESH_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://postgres:password@localhost:5432/suites")
    
    # AI Integration
    OPENROUTER_API_KEY: str = os.getenv("OPENROUTER_API_KEY", "")
    OPENROUTER_URL: str = "https://openrouter.ai/api/v1/chat/completions"
    
    # Admin Bootstrapping
    ADMIN_EMAIL: str = os.getenv("ADMIN_EMAIL", "admin@legalai.com")
    ADMIN_PASSWORD: str = os.getenv("ADMIN_PASSWORD", "securepassword123")
    
    # CORS
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3007",
        "http://127.0.0.1:3007",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
        "http://localhost:3002",
        "http://127.0.0.1:3002",
        "http://localhost:4000",
    ]
    
    # Local Storage Uploads
    UPLOAD_DIR: str = "uploads"
    PROFILE_UPLOAD_DIR: str = "uploads/profiles"

    class Config:
        case_sensitive = True

settings = Settings()
