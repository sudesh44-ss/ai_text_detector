# VeritasAI — Application Security Specification

## 1. Threat Protections

| Threat | Mitigation Mechanism |
|---|---|
| **MIME-Type Spoofing** | Validates binary magic byte signatures (`%PDF` for PDF, `PK\x03\x04` for DOCX, binary null-byte scan for TXT). Extensions alone are never trusted. |
| **Denial of Service (DoS)** | Enforces hard 25 MB file upload ceiling and 30,000-word extraction ceiling before starting detection. |
| **API Abuse & Brute-Force** | SlowAPI IP rate limiter throttles traffic to 60 requests/minute for text detection and 20 requests/minute for file uploads. |
| **Information Disclosure** | Internal stack traces and Windows filesystem paths (`C:\`, `H:\`) are sanitized before returning HTTP error payloads. |
| **Cross-Origin Attacks** | CORS middleware configured with explicit whitelist (`http://localhost:3000`, `https://ai-text-detector.vercel.app`). |
