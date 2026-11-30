import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Lock, ExternalLink } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{
      borderTop: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-secondary)',
      padding: '3rem 0 2rem 0',
      marginTop: 'auto',
      color: 'var(--text-secondary)',
      fontSize: '0.88rem',
    }}>
      <div className="container">
        <div className="grid-3" style={{ marginBottom: '2.5rem' }}>
          <div>
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.75rem', fontSize: '1rem', fontWeight: 600 }}>
              VeritasAI Text Detector
            </h3>
            <p style={{ lineHeight: 1.6, marginBottom: '1rem' }}>
              Empirical AI text detection engine combining neural transformer inference,
              sentence burstiness modeling, and linguistic syntax profiling.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-green)' }}>
              <ShieldCheck size={18} />
              <span style={{ fontSize: '0.82rem', fontWeight: 500 }}>Zero Persistent Document Storage Verified</span>
            </div>
          </div>

          <div>
            <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.75rem', fontSize: '0.95rem' }}>
              Navigation & Transparency
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li><Link href="/detector">AI Text Detector</Link></li>
              <li><Link href="/methodology">Detection Methodology & Limitations</Link></li>
              <li><Link href="/privacy">Privacy Policy & Security Architecture</Link></li>
              <li><Link href="/about">About & System Benchmark</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.75rem', fontSize: '0.95rem' }}>
              Ethical AI & Legal Disclaimer
            </h4>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
              Notice: Detection scores represent empirical statistical approximations. AI authorship cannot
              be established with 100% mathematical certainty. Scores should never be utilized as the sole basis
              for adverse academic or employment determinations.
            </p>
          </div>
        </div>

        <div style={{
          borderTop: '1px solid var(--border-color)',
          paddingTop: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          fontSize: '0.8rem',
          color: 'var(--text-muted)'
        }}>
          <div>© {new Date().getFullYear()} VeritasAI Text Detection Platform. All rights reserved.</div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <span>FastAPI 0.115</span>
            <span>PyTorch 2.15 CPU</span>
            <span>Next.js 15 App Router</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
