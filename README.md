# VeritasAI — Production AI Text Detection Platform

VeritasAI is an empirical full-stack AI Text Detection platform built with **Next.js 15 (App Router, TypeScript, Custom CSS)** and a **FastAPI (Python 3.11, PyTorch CPU, Scikit-Learn)** backend. It analyzes written documents up to **30,000 words** or single uploaded files (**PDF**, **DOCX**, **TXT**) and estimates AI-like vs. human-like writing signals.

---

## Key Features

- **Empirical Detection Pipeline:** Combines neural contextual chunking (512 tokens / 64 overlap), sentence burstiness analysis, lexical diversity (TTR), and discourse transition profiling.
- **Calibrated Human-Like Score (0–100):** Platt-calibrated probability mapped to standard colors: Red (0–25), Orange (26–50), Yellow (51–75), Light Blue (76–99), Green (100).
- **Exact Coordinate Highlighting:** Tracks starting and ending character offsets `[start, end]` relative to original text, enabling pixel-perfect sentence and paragraph highlighting.
- **Animated Semicircular Speedometer:** SVG canvas with segmented multi-color arc and animated needle targeting the actual calculated score.
- **Academic False-Positive Safeguards:** Dampens false positives on scholarly literature containing formal citations (`et al.`, numerical references).
- **Guaranteed Zero Retention:** Ephemeral in-memory stream processing; no permanent databases, no user text logs, no training on user submissions.
- **Downloadable Reports:** Client-side formatted printable reports with analysis ID, timestamp, and full signal breakdowns.

---

## Technology Stack

- **Frontend:** Next.js 15 (App Router), TypeScript, Custom CSS (no Tailwind), Vitest, React Testing Library.
- **Backend:** Python 3.11, FastAPI, Uvicorn, Pydantic v2, SlowAPI rate limiting, Pytest.
- **NLP & Document Extractors:** PyTorch CPU, Hugging Face Transformers, Scikit-learn, PyMuPDF, python-docx.

---

## Quickstart (Windows PowerShell)

### 1. Start the FastAPI Backend
```powershell
Set-Location -Path "H:\ai_text_detector\backend"
& ".\.venv\Scripts\python.exe" -m uvicorn main:app --host 0.0.0.0 --port 8000
```
API Documentation will be accessible at: `http://localhost:8000/docs`

### 2. Start the Next.js Frontend
```powershell
Set-Location -Path "H:\ai_text_detector\frontend"
npm run dev
```
Open your browser at: `http://localhost:3000`

### 3. Run Automated Tests
```powershell
# Backend Pytest Suite (17 tests)
Set-Location -Path "H:\ai_text_detector\backend"
& ".\.venv\Scripts\python.exe" -m pytest tests -v

# Frontend Vitest Suite
Set-Location -Path "H:\ai_text_detector\frontend"
npm test
```
