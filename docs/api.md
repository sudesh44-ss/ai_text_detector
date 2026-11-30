# VeritasAI — REST API Documentation

Base URL: `http://localhost:8000/api/v1`

## Endpoints

### 1. `POST /api/v1/detect`
Main detection endpoint. Analyzes raw text and returns comprehensive document, sentence, and paragraph analyses with exact character offsets.

**Request Body:**
```json
{
  "text": "Furthermore, it is important to consider the multifaceted nature of automated systems..."
}
```

**Response (200 OK):**
```json
{
  "id": "cd2dcaf1-ee24-45e6-b5b2-2ba59e2056d0",
  "timestamp": "2026-11-28T08:14:28.410306+00:00",
  "human_score": 21.7,
  "ai_score": 78.3,
  "classification": "Strong AI-like signals",
  "color": "red",
  "reliability": "MEDIUM",
  "reliability_reasons": ["Short text (under 60 words) has reduced detection confidence."],
  "word_count": 57,
  "sentence_count": 5,
  "paragraph_count": 2,
  "language": "en",
  "model_version": "1.0.0-deberta-v3-hybrid",
  "processing_time_ms": 1.45,
  "sentences": [
    {
      "sentence_id": 0,
      "paragraph_id": 0,
      "text": "Furthermore, it is important to consider the multifaceted nature of automated systems.",
      "start_char": 0,
      "end_char": 86,
      "word_count": 11,
      "human_score": 18.5,
      "ai_score": 81.5,
      "classification": "Strong AI-like signals",
      "color": "red",
      "signals": ["Contains characteristic transition 'furthermore'"],
      "reliability": "MEDIUM"
    }
  ],
  "paragraphs": [...],
  "statistics": {
    "word_count": 57,
    "unique_words": 42,
    "vocabulary_diversity": 0.7368,
    "avg_sentence_length": 11.4,
    "burstiness_score": 0.35,
    "repeated_bigrams_count": 0,
    "repeated_trigrams_count": 0,
    "function_word_ratio": 0.298,
    "content_word_ratio": 0.702
  },
  "linguistic": {
    "transition_word_density": 5.26,
    "clause_complexity_score": 0.0,
    "passive_voice_ratio": 0.0,
    "syntax_repetition_index": 0.0
  },
  "limitations_disclaimer": "Notice: Detection scores represent an empirical statistical and neural estimate of AI-like vs. human-like writing signals..."
}
```

### 2. `POST /api/v1/files/extract`
Upload a single file (PDF, DOCX, or TXT) to extract text and validate against limits without writing to disk.

**Form Data:**
- `file`: Multipart binary document (Max 25 MB)

**Response (200 OK):**
```json
{
  "filename": "manuscript.pdf",
  "file_type": "PDF",
  "file_size_bytes": 145020,
  "word_count": 4280,
  "char_count": 29810,
  "text": "Full extracted document text...",
  "is_valid": true,
  "error_message": null
}
```

### 3. `GET /api/v1/health`
System status, uptime, device hardware, and loaded model versions.

### 4. `GET /api/v1/models`
Active architecture and candidate benchmarks (DeBERTa-v3, ModernBERT, DistilRoBERTa, XGBoost).
