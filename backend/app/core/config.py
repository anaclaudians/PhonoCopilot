from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    PROJECT_NAME: str = "PhonoCopilot API"
    DATABASE_URL: str = "postgresql://phonocopilot:phonocopilot_secret@db:5432/phonocopilot"
    REDIS_URL: str = "redis://redis:6379/0"
    AUDIO_ENCRYPTION_KEY: str = "0123456789abcdef0123456789abcdef"  # 32 bytes for AES-256
    ENVIRONMENT: str = "development"

    class Config:
        env_file = ".env"


settings = Settings()
