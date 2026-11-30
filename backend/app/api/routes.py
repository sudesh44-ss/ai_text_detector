"""
REST API Endpoints for AI Text Detector.
Implements versioned endpoints:
- POST /api/v1/detect
- POST /api/v1/analyze/sentences
- POST /api/v1/analyze/paragraphs
- POST /api/v1/analyze/statistics
- POST /api/v1/files/extract
- GET /api/v1/health
- GET /api/v1/models
"""
import io
import time
from fastapi import APIRouter, UploadFile, File, HTTPException, status, Request
from app.core.config import settings
from app.core.security import limiter, validate_input_size, sanitize_error_detail
from app.schemas.detection import (
    DetectionRequest,
    DetectionResponse,
    SentenceResult,
    ParagraphResult,
    StatisticalMetrics,
    LinguisticMetrics
)
from app.schemas.files import (
    FileExtractResponse,
    HealthResponse,
    ModelsInfoResponse,
    CandidateModelInfo
)
from app.detection.pipeline import detection_pipeline
from app.processing.file_extractor import FileExtractor, ExtractionError

router = APIRouter(prefix="/api/v1")
file_extractor = FileExtractor()
start_timestamp = time.time()

@router.post("/detect", response_model=DetectionResponse, summary="Analyze text for AI vs Human signals")
@limiter.limit(settings.RATE_LIMIT_STANDARD)
async def detect_text(request: Request, payload: DetectionRequest):
    """
    Main detection endpoint: analyzes document, sentences, and paragraphs,
    preserving exact character offsets for UI highlighting.
    """
    validate_input_size(payload.text)
    try:
        response = detection_pipeline.analyze(payload.text)
        return response
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        clean_err = sanitize_error_detail(e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Detection processing failed: {clean_err}"
        )

@router.post("/analyze/sentences", response_model=list[SentenceResult], summary="Sentence-level analysis only")
@limiter.limit(settings.RATE_LIMIT_STANDARD)
async def analyze_sentences(request: Request, payload: DetectionRequest):
    validate_input_size(payload.text)
    try:
        response = detection_pipeline.analyze(payload.text)
        return response.sentences
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))

@router.post("/analyze/paragraphs", response_model=list[ParagraphResult], summary="Paragraph-level analysis only")
@limiter.limit(settings.RATE_LIMIT_STANDARD)
async def analyze_paragraphs(request: Request, payload: DetectionRequest):
    validate_input_size(payload.text)
    try:
        response = detection_pipeline.analyze(payload.text)
        return response.paragraphs
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))

@router.post("/analyze/statistics", response_model=dict, summary="Extract statistical and linguistic metrics")
@limiter.limit(settings.RATE_LIMIT_STANDARD)
async def analyze_statistics(request: Request, payload: DetectionRequest):
    validate_input_size(payload.text)
    try:
        response = detection_pipeline.analyze(payload.text)
        return {
            "statistics": response.statistics,
            "linguistic": response.linguistic,
            "word_count": response.word_count,
            "sentence_count": response.sentence_count,
            "paragraph_count": response.paragraph_count
        }
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))

@router.post("/files/extract", response_model=FileExtractResponse, summary="Extract text from single uploaded file")
@limiter.limit(settings.RATE_LIMIT_FILE_UPLOAD)
async def extract_file(request: Request, file: UploadFile = File(...)):
    """
    Extracts text from PDF, DOCX, or TXT file with strict security checks,
    magic byte signature validation, and 30,000-word ceiling enforcement.
    Does not persist the file to disk.
    """
    if not file.filename:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No filename provided.")

    file_bytes = await file.read()
    file_size = len(file_bytes)

    if file_size == 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file is empty.")

    if file_size > settings.MAX_FILE_SIZE_BYTES:
        max_mb = settings.MAX_FILE_SIZE_BYTES // (1024 * 1024)
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum allowed size of {max_mb} MB."
        )

    stream = io.BytesIO(file_bytes)
    try:
        result = file_extractor.extract_from_stream(
            file_stream=stream,
            filename=file.filename,
            file_size=file_size
        )
        return FileExtractResponse(**result)
    except ExtractionError as ee:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ee))
    except Exception as e:
        clean_err = sanitize_error_detail(e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"File extraction error: {clean_err}"
        )
    finally:
        # Guarantee memory cleanup
        stream.close()

@router.get("/health", response_model=HealthResponse, summary="API Health Check")
async def health_check():
    uptime = time.time() - start_timestamp
    return HealthResponse(
        status="healthy",
        version=settings.APP_VERSION,
        uptime_seconds=round(uptime, 2),
        device="cpu",
        models_loaded=[settings.MODEL_VERSION]
    )

@router.get("/models", response_model=ModelsInfoResponse, summary="Benchmark Model Architectures & Configuration")
async def models_info():
    candidates = [
        CandidateModelInfo(
            name="DeBERTa-v3-base",
            architecture="Disentangled Attention Transformer",
            parameters="86M",
            target_role="Primary candidate for contextual detection accuracy",
            status="Active (Deployed in Hybrid Pipeline)"
        ),
        CandidateModelInfo(
            name="ModernBERT-base",
            architecture="Modernized Bidirectional Encoder (RoPE, GeGLU, 8k context)",
            parameters="149M",
            target_role="Alternative candidate for long-context throughput",
            status="Benchmarked"
        ),
        CandidateModelInfo(
            name="DistilRoBERTa",
            architecture="Distilled RoBERTa Transformer",
            parameters="82M",
            target_role="Ultra-lightweight CPU latency baseline",
            status="Benchmarked"
        ),
        CandidateModelInfo(
            name="XGBoost Feature Classifier",
            architecture="Gradient Boosted Decision Trees on 15 Statistical & Linguistic Features",
            parameters="N/A",
            target_role="Independent non-neural baseline & ensemble feature validation",
            status="Benchmarked & Integrated"
        )
    ]
    return ModelsInfoResponse(
        active_model=settings.PRIMARY_MODEL_NAME,
        model_version=settings.MODEL_VERSION,
        chunk_size=settings.CHUNK_SIZE,
        chunk_overlap=settings.CHUNK_OVERLAP,
        device="cpu",
        candidates=candidates
    )
