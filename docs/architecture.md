# VeritasAI — System Architecture Specification

## 1. High-Level Overview

VeritasAI is a production-grade AI Text Detection platform architected with an independent **FastAPI backend** and a decoupled **Next.js 15 App Router frontend**. The platform processes textual content up to 30,000 words or single document uploads (PDF, DOCX, TXT) and outputs a calibrated **HUMAN-LIKE SCORE (0–100)** backed by multi-signal empirical evidence.

```
+-------------------------------------------------------------------------+
|                       Next.js App Router Frontend                       |
|  - Speedometer (SVG Arc & Needle)       - Live 30k Word Counter         |
|  - Exact Offset Text Highlighter         - Single File Upload Ingestion |
|  - Real-time Processing Stages           - Client-side Report Generator |
+------------------------------------+------------------------------------+
                                     | REST API (JSON)
+------------------------------------v------------------------------------+
|                         FastAPI Production Backend                      |
|  - REST Router (/api/v1/detect, /api/v1/files/extract, /api/v1/health)  |
|  - Rate Limiter (SlowAPI)               - Input & Magic Byte Validation |
+------------------+----------------------------------+-------------------+
                   |                                  |
+------------------v---------------+  +---------------v-------------------+
|     Document Processing Engine   |  |     Empirical Detection Engine    |
| - Text Normalization (NFKC)      |  | - Neural Chunking (512 / 64)      |
| - Exact Coordinate Tracker       |  | - Statistical Burstiness & TTR    |
| - Paragraph & Sentence Splitter  |  | - Linguistic Syntax & Transitions |
| - PyMuPDF / docx Stream Extractor|  | - Reliability & Academic Guard    |
+----------------------------------+  | - Calibrated Logistic Fusion      |
                                      +-----------------------------------+
```

## 2. Core Subsystems

### 2.1 Coordinate Offset Preservation
The `TextProcessor` identifies sentence boundaries while strictly preserving starting and ending character index coordinates relative to the original raw text string:
- Slicing `raw_text[sentence.start_char : sentence.end_char]` is guaranteed to yield the exact text.
- Trailing whitespaces and newlines are respected, enabling pixel-perfect UI highlighting without text drift.

### 2.2 Neural Contextual Chunking
Transformer inputs are tokenized into controlled chunks (512 tokens with 64-token overlap). Predictions are pooled via trimmed mean to eliminate single-sentence outlier bias.

### 2.3 Statistical Engine
Extracts empirical language metrics:
- **Burstiness Index**: `std_dev(sentence_lengths) / (mean(sentence_lengths) + 1e-5)`
- **Lexical Diversity**: Type-Token Ratio (TTR)
- **Repetitive n-grams**: Bigram and trigram frequency counters

### 2.4 Linguistic Engine
Extracts syntax and discourse features:
- Formal AI transition marker density (`furthermore`, `moreover`, `consequently`, `testament to`, `tapestry`)
- Syntactic opening repetition index
- Clause complexity and passive voice frequency

### 2.5 Score Fusion & Logistic Calibration
- Fuses neural probabilities with statistical burstiness and linguistic transition density.
- Applies Platt-style logistic calibration with temperature scaling.
- Incorporates an **Academic False-Positive Guard** that dampens false positives on scholarly literature containing formal citations (`et al.`, numerical brackets).
