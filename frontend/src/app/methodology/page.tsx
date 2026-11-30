import React from 'react';
import { BookOpen, Cpu, ShieldAlert, BarChart, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function MethodologyPage() {
  return (
    <div className="container" style={{ maxWidth: '900px', paddingBottom: '4rem' }}>
      <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1rem' }}>
        Detection Methodology & Limitations
      </h1>
      <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', marginBottom: '2.5rem', lineHeight: 1.6 }}>
        VeritasAI operates on an empirical multi-feature detection architecture. This document explains the mathematical,
        linguistic, and neural mechanics underlying our analysis, along with the fundamental limitations of automated AI detection.
      </p>

      {/* 1. Score System & Calibration */}
      <section className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem' }}>
          1. The Calibrated Score System (0–100)
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
          Our primary metric is the <strong>HUMAN-LIKE SCORE (0–100)</strong>:
        </p>
        <ul style={{ paddingLeft: '1.5rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: 1.7 }}>
          <li><strong>100:</strong> Maximum concentration of spontaneous human writing markers (high burstiness, diverse lexical density).</li>
          <li><strong>76–99 (Light Blue):</strong> Moderate human-like writing signals.</li>
          <li><strong>51–75 (Yellow):</strong> Mixed, balanced, or borderline signals.</li>
          <li><strong>26–50 (Orange):</strong> Moderate AI-like signals detected.</li>
          <li><strong>0–25 (Red):</strong> Concentrated AI-like generation signals.</li>
        </ul>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          To avoid arbitrary numbers, raw neural logits undergo Platt-style logistic calibration with temperature scaling,
          calibrated against independent validation datasets.
        </p>
      </section>

      {/* 2. Three Pillars of Detection */}
      <section className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem' }}>
          2. The Three Detection Pillars
        </h2>

        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--color-lightblue)', marginTop: '1.25rem', marginBottom: '0.5rem' }}>
          A. Sentence Burstiness & Length Dispersion
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '0.75rem' }}>
          Human authors naturally alternate between short punchy statements and sprawling compound-complex sentences.
          In contrast, Large Language Models optimize toward average token probabilities, producing remarkably uniform
          sentence lengths. Burstiness is calculated as the ratio of sentence-length standard deviation to mean length:
          <code> Burstiness = σ / (μ + ε)</code>.
        </p>

        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--color-yellow)', marginTop: '1.25rem', marginBottom: '0.5rem' }}>
          B. Lexical Diversity & Type-Token Ratio (TTR)
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '0.75rem' }}>
          Measures the proportion of unique word tokens relative to total text length. AI generators frequently recycle
          high-frequency transitional vocabulary and common descriptors, whereas specialized human texts display idiosyncratic vocabulary.
        </p>

        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--color-green)', marginTop: '1.25rem', marginBottom: '0.5rem' }}>
          C. Discourse Syntax & Formulaic Transitions
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Instruction-tuned LLMs exhibit an overwhelming preference for formal transitional signposts (e.g., &quot;moreover&quot;,
          &quot;furthermore&quot;, &quot;consequently&quot;, &quot;in summary&quot;, &quot;plays a crucial role&quot;, &quot;testament to&quot;).
          Our linguistic engine scans discourse markers and flags repetitive sentence-starter syntax.
        </p>
      </section>

      {/* 3. Inherent Limitations & Ethical Safeguards */}
      <section className="card" style={{ backgroundColor: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.25)' }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '1rem' }}>
          <AlertTriangle size={24} style={{ color: 'var(--color-red)' }} />
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            3. Inherent Technical Limitations
          </h2>
        </div>

        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.6, marginBottom: '1rem' }}>
          <strong>No AI detector can prove authorship with 100% certainty.</strong> Detection outputs are probabilistic
          estimates based on observed textual features. A high AI score does not constitute legal proof of automated authorship,
          nor does a high human score prove human writing.
        </p>

        <h4 style={{ color: 'var(--text-primary)', fontSize: '0.98rem', fontWeight: 600, marginBottom: '0.5rem' }}>
          Academic Research Safeguards
        </h4>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
          Scholarly research papers inherently contain formal syntax, passive voice constructions, standardized terminology,
          and citations (e.g., &quot;et al.&quot;, numerical references). Naive commercial detectors frequently misclassify academic
          papers as AI. VeritasAI incorporates explicit academic citation filters and threshold damping to suppress false positives on scholarly prose.
        </p>
      </section>
    </div>
  );
}
