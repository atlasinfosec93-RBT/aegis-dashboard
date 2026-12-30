from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List, Optional
import os


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # Application
    APP_NAME: str = "AEGIS"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    ENVIRONMENT: str = "development"

    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    RELOAD: bool = True

    # CORS
    ALLOWED_ORIGINS: List[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]
    ALLOWED_HOSTS: List[str] = ["*"]

    # Security
    API_KEY: Optional[str] = None
    WS_AUTH_REQUIRED: bool = True
    RATE_LIMIT: int = 100

    # Monitoring
    METRICS_REFRESH_INTERVAL: int = 2
    HISTORY_RETENTION_DAYS: int = 30
    CPU_THRESHOLD: float = 80.0
    MEMORY_THRESHOLD: float = 85.0
    DISK_THRESHOLD: float = 90.0
    BATTERY_THRESHOLD: float = 20.0

    # Paths
    DATA_DIR: str = "/var/lib/aegis"
    LOG_DIR: str = "/var/log/aegis"


settings = Settings()