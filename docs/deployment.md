# VeritasAI — Production Deployment Guide

## 1. Architecture Separation

The frontend and backend are independently deployable:
- **Frontend:** Next.js App Router deployed on **Vercel**.
- **Backend:** FastAPI Uvicorn application deployed on **Render** (or Docker container).

## 2. Environment Variables

### Backend (`backend/.env`)
```ini
APP_NAME="AI Text Detector Production API"
APP_VERSION="1.0.0"
DEBUG=False
MAX_WORD_COUNT=30000
MAX_FILE_SIZE_BYTES=26214400
CORS_ORIGINS=["http://localhost:3000", "https://ai-text-detector.vercel.app"]
```

### Frontend (`frontend/.env.production`)
```ini
NEXT_PUBLIC_API_URL="https://ai-text-detector-api.onrender.com/api/v1"
```

## 3. Local Execution Commands (Windows PowerShell)

### Start Backend API:
```powershell
Set-Location -Path "H:\ai_text_detector\backend"
& ".\.venv\Scripts\python.exe" -m uvicorn main:app --host 0.0.0.0 --port 8000
```

### Start Frontend Next.js:
```powershell
Set-Location -Path "H:\ai_text_detector\frontend"
npm run dev
```
Open browser at `http://localhost:3000`.
