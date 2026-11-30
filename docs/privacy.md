# VeritasAI — Privacy Architecture & Audit

## 1. Zero-Retention Verification

VeritasAI enforces ephemeral stream processing:
- **No Database Storage:** No database connection or document persistence exists in the detection pipeline.
- **In-Memory Buffer Processing:** Uploaded files (PDF, DOCX, TXT) are read directly into Python `io.BytesIO` memory buffers.
- **Guaranteed Resource Cleanup:** Streams are closed and released within `finally` blocks, guaranteeing that memory is recycled immediately after HTTP transmission.
- **No Text in Server Logs:** Operational logging is restricted to request timing, HTTP status codes, and aggregate word count. Raw text content is never logged.
- **No Third-Party Transmission:** User content is analyzed locally by the application backend and is never forwarded to external third-party AI APIs.
- **No Model Training on User Data:** Content submitted for detection is never saved, aggregated, or utilized for training or fine-tuning.
