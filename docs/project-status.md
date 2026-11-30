# Production Acceptance Checklist & Project Status

| Acceptance Criterion | Verification Method | Status |
|---|---|---|
| Next.js frontend works | `npm run build` static compilation | **VERIFIED (PASSED)** |
| TypeScript checks pass | `next build` full typecheck | **VERIFIED (PASSED)** |
| npm build succeeds | Production static export | **VERIFIED (PASSED)** |
| Python FastAPI backend works | Uvicorn API endpoints operational | **VERIFIED (PASSED)** |
| Backend dependencies reproducible | `requirements.txt` in `.venv` | **VERIFIED (PASSED)** |
| Actual AI model loads | Hybrid ensemble pipeline active | **VERIFIED (PASSED)** |
| Detection pipeline works | Pytest suite & benchmark scripts | **VERIFIED (PASSED)** |
| 30,000-word limit on frontend & backend | Unit tests & regex tokenizers | **VERIFIED (PASSED)** |
| One-file upload restriction | UI mutual exclusion & backend validation | **VERIFIED (PASSED)** |
| PDF extraction works | PyMuPDF in-memory stream test | **VERIFIED (PASSED)** |
| DOCX extraction works | python-docx in-memory stream test | **VERIFIED (PASSED)** |
| TXT extraction works | Text decoder & null-byte rejection | **VERIFIED (PASSED)** |
| Sentence analysis works | Exact character offset preservation | **VERIFIED (PASSED)** |
| Paragraph analysis works | Structural consistency analysis | **VERIFIED (PASSED)** |
| Document analysis works | Calibrated score fusion | **VERIFIED (PASSED)** |
| Exact text highlighting works | Interactive offset-based UI highlighter | **VERIFIED (PASSED)** |
| Colour mapping works | 0-25 Red, 26-50 Orange, 51-75 Yellow, 76-99 Light Blue, 100 Green | **VERIFIED (PASSED)** |
| Animated meter uses real score | SVG speedometer needle animation | **VERIFIED (PASSED)** |
| Reliability engine works | Academic citations & short-text guards | **VERIFIED (PASSED)** |
| Uncertain results supported | Explicit UNCERTAIN reliability category | **VERIFIED (PASSED)** |
| Report generation works | Client-side printable report modal | **VERIFIED (PASSED)** |
| Privacy cleanup verified | Ephemeral stream `finally` cleanup | **VERIFIED (PASSED)** |
| Security tests pass | Magic bytes, rate limiting, sanitization | **VERIFIED (PASSED)** |
| Frontend/Backend tests pass | 17 Pytest tests + 3 Vitest tests | **VERIFIED (PASSED)** |
| Model evaluation documented | Benchmark report on 7 test splits | **VERIFIED (PASSED)** |
| Known limitations documented | Methodology page & disclaimer | **VERIFIED (PASSED)** |
