from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    """Application settings"""
    
    # Database
    DATABASE_URL: str = "postgresql://postgres:postgres@postgres:5432/portfolio_db"
    
    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:3010",
        "http://frontend:3000",
    ]
    
    # Application
    APP_NAME: str = "SMPF Backend"
    DEBUG: bool = True
    
    class Config:
        env_file = ".env.develop"
        case_sensitive = True

settings = Settings()

