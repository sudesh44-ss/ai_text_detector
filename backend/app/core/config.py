"""
Application Configuration and Constants.
Enforces limits, model settings, and security parameters.
"""
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    # Application Info
    APP_NAME: str = "AI Text Detector Production API"
    APP_VERSION: str = "1.0.0"
    API_V1_PREFIX: str = "/api/v1"
    DEBUG: bool = False
    
    # Input Limits (Strictly Enforced)
    MAX_WORD_COUNT: int = 30000
    MIN_WORD_COUNT_FOR_DETECTION: int = 15
    MAX_FILE_SIZE_BYTES: int = 25 * 1024 * 1024  # 25 MB
    ALLOWED_EXTENSIONS: tuple[str, ...] = (".pdf", ".docx", ".txt")
    ALLOWED_MIME_TYPES: tuple[str, ...] = (
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "text/plain",
        "application/octet-stream"  # Checked with magic bytes
    )
    
    # Model Configuration & Versioning
    MODEL_VERSION: str = "3.0.0-calibrated-hybrid"
    PRIMARY_MODEL_NAME: str = "roberta-base-openai-detector"
    FAST_MODEL_NAME: str = "distilbert/distilroberta-base"
    MODERNBERT_MODEL_NAME: str = "answerdotai/ModernBERT-base"
    
    # Token Chunking Strategy (Preserves Contextual Sentence Integrity)
    CHUNK_SIZE: int = 512
    CHUNK_OVERLAP: int = 64
    BATCH_SIZE: int = 4
    
    # Paths
    BASE_DIR: Path = Path(__file__).resolve().parent.parent.parent
    TEMP_DIR: Path = BASE_DIR / "temp_processing"
    MODEL_CACHE_DIR: Path = BASE_DIR / "models_cache"
    
    # Rate Limiting
    RATE_LIMIT_STANDARD: str = "60/minute"
    RATE_LIMIT_FILE_UPLOAD: str = "20/minute"
    
    # CORS
    CORS_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://ai-text-detector.vercel.app"
    ]



settings = Settings()
