import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Cpu, FileText, Zap, BarChart, CheckCircle2, AlertTriangle, ArrowRight, Lock } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="container">
      {/* Hero Section */}
      <section style={{ textAlign: 'center', padding: '3.5rem 1rem 4rem 1rem' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          backgroundColor: 'rgba(56, 189, 248, 0.1)',
          color: 'var(--color-lightblue)',
          padding: '0.4rem 1rem',
          borderRadius: 'var(--radius-full)',
          fontSize: '0.85rem',
          fontWeight: 600,
          marginBottom: '1.5rem',
          border: '1px solid rgba(56, 189, 248, 0.25)'
        }}>
          <ShieldCheck size={16} /> Empirical AI Detection • Up to 30,000 Words
        </div>

        <h1 style={{
          fontSize: '3.2rem',
          fontWeight: 800,
          letterSpacing: '-0.03em',
          lineHeight: 1.15,
          marginBottom: '1.25rem',
          maxWidth: '850px',
          margin: '0 auto 1.25rem auto'
        }}>
          Calibrated Detection of <br />
          <span style={{
            background: 'linear-gradient(135deg, #38bdf8, #818cf8)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            AI-Like vs. Human-Like
          </span>{' '}
          Writing Signals
        </h1>

        <p style={{
          fontSize: '1.15rem',
          color: 'var(--text-secondary)',
          maxWidth: '680px',
          margin: '0 auto 2.5rem auto',
          lineHeight: 1.6
        }}>
          Powered by neural token chunking, sentence burstiness analysis, and syntax discourse profiling.
          Engineered for transparency, academic false-positive prevention, and strict zero-data retention.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <Link href="/detector" className="btn btn-primary" style={{ padding: '0.9rem 2rem', fontSize: '1rem' }}>
            Open Detector <ArrowRight size={18} />
          </Link>
          <Link href="/methodology" className="btn btn-secondary" style={{ padding: '0.9rem 1.8rem', fontSize: '1rem' }}>
            Read Methodology
          </Link>
        </div>
      </section>

      {/* Core Limits & Capabilities Grid */}
      <section style={{ marginBottom: '4rem' }}>
        <div className="grid-3">
          <div className="card">
            <div style={{ color: 'var(--color-lightblue)', marginBottom: '0.75rem' }}><FileText size={28} /></div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
              30,000-Word Capacity
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Analyze full research manuscripts, academic papers, and multi-chapter essays.
              Includes real-time word counting and strict length validation.
            </p>
          </div>

          <div className="card">
            <div style={{ color: 'var(--color-lightblue)', marginBottom: '0.75rem' }}><Cpu size={28} /></div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
              Multi-Format Ingestion
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Supports direct text pasting as well as one-click uploads for <strong>PDF</strong>, <strong>DOCX</strong>, and <strong>TXT</strong>.
              Magic byte verification ensures file integrity.
            </p>
          </div>

          <div className="card">
            <div style={{ color: 'var(--color-green)', marginBottom: '0.75rem' }}><Lock size={28} /></div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
              Guaranteed Zero Retention
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Submitted text is analyzed entirely in-memory and immediately discarded.
              No permanent document databases, no logging of text, and no training on user content.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section style={{ marginBottom: '4rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            Empirical Multi-Engine Architecture
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
            We reject black-box guesswork. Our pipeline scores text across three verifiable linguistic and statistical pillars:
          </p>
        </div>

        <div className="grid-3">
          <div className="card" style={{ borderTop: '3px solid var(--color-lightblue)' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-lightblue)' }}>PILLAR 1</span>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 600, margin: '0.5rem 0', color: 'var(--text-primary)' }}>
              Contextual Chunking & Transformers
            </h4>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Long documents are partitioned into controlled 512-token windows with 64-token overlap, preserving sentence integrity
              and measuring cross-chunk perplexity patterns.
            </p>
          </div>

          <div className="card" style={{ borderTop: '3px solid var(--color-yellow)' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-yellow)' }}>PILLAR 2</span>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 600, margin: '0.5rem 0', color: 'var(--text-primary)' }}>
              Sentence Burstiness & Dispersion
            </h4>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Human writers naturally vary sentence pacing and clause lengths. Large Language Models tend to produce
              monotonous pacing with low burstiness.
            </p>
          </div>

          <div className="card" style={{ borderTop: '3px solid var(--color-green)' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-green)' }}>PILLAR 3</span>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 600, margin: '0.5rem 0', color: 'var(--text-primary)' }}>
              Discourse & Transition Profiling
            </h4>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Analyzes formal transitional rhetoric (&quot;moreover&quot;, &quot;furthermore&quot;, &quot;testament to&quot;),
              syntactic opening repetitions, and parts-of-speech densities.
            </p>
          </div>
        </div>
      </section>

      {/* Limitations & Ethical Use Notice */}
      <section className="card" style={{
        backgroundColor: 'rgba(234, 179, 8, 0.05)',
        border: '1px solid rgba(234, 179, 8, 0.25)',
        padding: '2rem',
        marginBottom: '4rem'
      }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
          <AlertTriangle size={32} style={{ color: 'var(--color-yellow)', flexShrink: 0 }} />
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              Responsible AI Detection & False Positive Safeguards
            </h3>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              No AI detection technology can prove authorship with 100% certainty. Scholarly writing, ESL prose,
              and standardized technical documentation naturally possess formal syntax that naive classifiers falsely flag.
              VeritasAI includes calibrated uncertainty thresholds and explicit academic paper safeguards to avoid false positives.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section style={{ marginBottom: '4rem' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', textAlign: 'center' }}>
          Frequently Asked Questions
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '800px', margin: '0 auto' }}>
          <div className="card">
            <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>What does the Human-Like Score (0–100) mean?</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              A score of 100 signifies the strongest presence of natural human writing signals (high sentence burstiness, organic lexical diversity).
              A score of 0 represents concentrated AI-like markers (repetitive syntax, uniform sentence lengths, formulaic transitions).
            </p>
          </div>

          <div className="card">
            <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>What file formats can I upload?</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              You may upload single PDF (.pdf), Microsoft Word (.docx), or plain text (.txt) files up to 25 MB in size.
              Text input and file upload are mutually exclusive per analysis.
            </p>
          </div>

          <div className="card">
            <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Do you store or train on my uploaded documents?</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Absolutely not. All documents are processed ephemerally in-memory and deleted immediately once extraction and inference finish.
              We do not maintain document logs or user databases.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
