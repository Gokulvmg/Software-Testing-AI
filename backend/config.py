import os
from pydantic_settings import BaseSettings
from typing import Optional, List

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:////tmp/sta_database.db" if os.environ.get("VERCEL") else "sqlite:///./sta_database.db"
    SECRET_KEY: str = "your-secret-key-change-in-production-09876543210"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # OpenRouter LLM Configuration
    OPENROUTER_API_KEY: Optional[str] = None
    OPENROUTER_MODEL: str = "meta-llama/llama-3.3-70b-instruct:free"
    OPENROUTER_BASE_URL: str = "https://openrouter.ai/api/v1"
    
    # Supported Languages
    SUPPORTED_LANGUAGES: List[str] = [
        "python", "java", "c", "cpp", "javascript", 
        "typescript", "go", "rust", "php", "ruby"
    ]
    
    class Config:
        env_file = ".env"

settings = Settings()
