import React from 'react';
import { Lock, ShieldCheck, Database, Trash2, EyeOff, Server } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="container" style={{ maxWidth: '900px', paddingBottom: '4rem' }}>
      <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1rem' }}>
        Privacy Architecture & Data Handling
      </h1>
      <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', marginBottom: '2.5rem', lineHeight: 1.6 }}>
        Privacy is not an afterthought in VeritasAI; it is an architectural invariant.
        Here is how we ensure that your intellectual property, research manuscripts, and essays remain strictly confidential.
      </p>

      {/* Zero Retention Guarantee */}
      <section className="card" style={{ marginBottom: '2rem', borderLeft: '4px solid var(--color-green)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
          <ShieldCheck size={28} style={{ color: 'var(--color-green)' }} />
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Zero Persistent Document Storage
          </h2>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
          Submitted text and uploaded documents are processed ephemerally in-memory (using memory buffers and non-persisted streams).
          No database records of your document contents exist. Once HTTP request processing concludes and the score payload is returned,
          all allocated memory buffers are immediately purged.
        </p>
      </section>

      {/* Technical Invariants Grid */}
      <section style={{ marginBottom: '3rem' }}>
        <div className="grid-2">
          <div className="card">
            <div style={{ color: 'var(--color-lightblue)', marginBottom: '0.75rem' }}><Database size={24} /></div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              No Training on User Data
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              We never use submitted text, documents, or extraction outputs to train, fine-tune, or calibrate future machine learning models.
            </p>
          </div>

          <div className="card">
            <div style={{ color: 'var(--color-lightblue)', marginBottom: '0.75rem' }}><EyeOff size={24} /></div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              No Text in Server Logs
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Application logging captures only operational telemetry (request duration, status code, word count).
              Document text is explicitly sanitized out of application logs.
            </p>
          </div>

          <div className="card">
            <div style={{ color: 'var(--color-lightblue)', marginBottom: '0.75rem' }}><Server size={24} /></div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              No Third-Party AI API Leaks
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Inference is executed locally by our backend pipeline. Your text is never forwarded to external third-party LLM providers
              (e.g., OpenAI, Anthropic, or cloud translation APIs).
            </p>
          </div>

          <div className="card">
            <div style={{ color: 'var(--color-lightblue)', marginBottom: '0.75rem' }}><Trash2 size={24} /></div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              Guaranteed Stream Cleanup
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              File uploads (PDF, DOCX, TXT) are read directly into Python <code>io.BytesIO</code> streams and closed in guaranteed
              <code>finally</code> blocks, ensuring that even upon unhandled exceptions, no residual files remain on disk.
            </p>
          </div>
        </div>
      </section>

      {/* Security Specifications */}
      <section className="card">
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem' }}>
          Application Security Protections
        </h2>
        <ul style={{ paddingLeft: '1.5rem', color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.8 }}>
          <li><strong>Magic Byte Validation:</strong> Prevents MIME-type spoofing by analyzing binary file signatures (e.g. <code>%PDF-</code> and <code>PK\x03\x04</code>).</li>
          <li><strong>Strict Size Caps:</strong> Enforces a maximum 25 MB file upload ceiling and a strict 30,000-word extraction ceiling.</li>
          <li><strong>Rate Limiting:</strong> Endpoints are throttled via SlowAPI to prevent automated denial-of-service and brute-force abuse.</li>
          <li><strong>Sanitized Errors:</strong> Server paths and internal stack traces are stripped before delivering HTTP responses to clients.</li>
        </ul>
      </section>
    </div>
  );
}
