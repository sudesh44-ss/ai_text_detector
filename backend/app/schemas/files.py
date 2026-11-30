"""
Schemas for File Extraction, Health Checks, and Model Info.
"""
from typing import Optional
from pydantic import BaseModel, Field

class FileExtractResponse(BaseModel):
    filename: str
    file_type: str
    file_size_bytes: int
    word_count: int
    char_count: int
    text: str
    is_valid: bool
    error_message: Optional[str] = None

class HealthResponse(BaseModel):
    status: str = "healthy"
    version: str
    uptime_seconds: float
    device: str
    models_loaded: list[str] = Field(default_factory=list)

class CandidateModelInfo(BaseModel):
    name: str
    architecture: str
    parameters: str
    target_role: str
    status: str

class ModelsInfoResponse(BaseModel):
    active_model: str
    model_version: str
    chunk_size: int
    chunk_overlap: int
    device: str
    candidates: list[CandidateModelInfo]
