'use client';

import React, { useState } from 'react';
import { DetectionResponse } from '@/types/detection';
import Speedometer from './Speedometer';
import TextHighlighter from './TextHighlighter';
import { Download, CheckCircle2, AlertTriangle, ShieldCheck, BarChart2, Layers } from 'lucide-react';

interface ResultsDashboardProps {
  result: DetectionResponse;
  rawText: string;
}

export default function ResultsDashboard({ result, rawText }: ResultsDashboardProps) {
  const [activeTab, setActiveTab] = useState<'text' | 'stats' | 'linguistic'>('text');

  const handleDownloadReport = () => {
    // Generate formatted printable HTML report without storing anything permanently
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const reportHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>AI Detection Report - VeritasAI</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 40px; color: #1e293b; line-height: 1.6; }
          .header { border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 30px; }
          .badge { display: inline-block; padding: 4px 12px; border-radius: 9999px; font-weight: bold; background: #e0f2fe; color: #0369a1; }
          .score-box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 20px; border-radius: 8px; margin-bottom: 25px; }
          .metric-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f1f5f9; }
          .disclaimer { font-size: 0.8rem; color: #64748b; margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 15px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>VeritasAI Text Detection Report</h1>
          <p>Analysis ID: ${result.id} | Timestamp: ${result.timestamp}</p>
          <p>Model Version: ${result.model_version}</p>
        </div>

        <div class="score-box">
          <h2>HUMAN-LIKE SCORE: ${result.human_score} / 100</h2>
          <p><strong>Classification:</strong> ${result.classification}</p>
          <p><strong>Reliability Assessment:</strong> ${result.reliability}</p>
          <p><strong>Reasons:</strong> ${result.reliability_reasons.join(', ')}</p>
        </div>

        <h3>Document Overview</h3>
        <div class="metric-row"><span>Total Words:</span><strong>${result.word_count.toLocaleString()}</strong></div>
        <div class="metric-row"><span>Total Sentences:</span><strong>${result.sentence_count}</strong></div>
        <div class="metric-row"><span>Total Paragraphs:</span><strong>${result.paragraph_count}</strong></div>
        <div class="metric-row"><span>Lexical Diversity (TTR):</span><strong>${result.statistics.vocabulary_diversity}</strong></div>
        <div class="metric-row"><span>Burstiness Score:</span><strong>${result.statistics.burstiness_score}</strong></div>
        <div class="metric-row"><span>Transition Word Density:</span><strong>${result.linguistic.transition_word_density}%</strong></div>

        <h3 style="margin-top: 30px;">Analyzed Text Snippet</h3>
        <p style="background: #f1f5f9; padding: 15px; border-radius: 6px; font-size: 0.9rem;">
          ${rawText.slice(0, 1000)}${rawText.length > 1000 ? '... [Content truncated in summary]' : ''}
        </p>

        <div class="disclaimer">
          ${result.limitations_disclaimer}
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(reportHtml);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', width: '100%', marginTop: '2rem' }}>
      {/* Top Banner: Score & Document Overview */}
      <div className="grid-2">
        {/* Speedometer Card */}
        <div className="card" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Speedometer
            score={result.human_score}
            color={result.color}
            classification={result.classification}
            reliability={result.reliability}
          />
        </div>

        {/* Document Metadata Card */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                Analysis Summary
              </h3>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleDownloadReport}
                style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}
              >
                <Download size={14} /> Download Report
              </button>
            </div>

            <div className="grid-3" style={{ marginBottom: '1.5rem', gap: '0.75rem' }}>
              <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>TOTAL WORDS</span>
                <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {result.word_count.toLocaleString()}
                </div>
              </div>
              <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>SENTENCES</span>
                <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {result.sentence_count}
                </div>
              </div>
              <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PARAGRAPHS</span>
                <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {result.paragraph_count}
                </div>
              </div>
            </div>

            {/* Reliability Context */}
            <div style={{
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.85rem',
              border: '1px solid var(--border-color)',
              marginBottom: '1rem'
            }}>
              <strong style={{ fontSize: '0.82rem', color: 'var(--text-primary)', display: 'block', marginBottom: '0.35rem' }}>
                Reliability Assessment Notes:
              </strong>
              <ul style={{ paddingLeft: '1.25rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {result.reliability_reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          </div>

          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Processing Latency: <strong>{result.processing_time_ms} ms</strong> • Model: {result.model_version}
          </div>
        </div>
      </div>

      {/* Tabs Navigation: Text Highlighting vs Statistical Breakdown vs Linguistic Signals */}
      <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
        <button
          type="button"
          onClick={() => setActiveTab('text')}
          style={{
            background: 'none',
            border: 'none',
            color: activeTab === 'text' ? 'var(--color-lightblue)' : 'var(--text-muted)',
            fontWeight: 600,
            fontSize: '0.95rem',
            cursor: 'pointer',
            paddingBottom: '0.5rem',
            borderBottom: activeTab === 'text' ? '2px solid var(--color-lightblue)' : '2px solid transparent'
          }}
        >
          Exact Text Highlights
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('stats')}
          style={{
            background: 'none',
            border: 'none',
            color: activeTab === 'stats' ? 'var(--color-lightblue)' : 'var(--text-muted)',
            fontWeight: 600,
            fontSize: '0.95rem',
            cursor: 'pointer',
            paddingBottom: '0.5rem',
            borderBottom: activeTab === 'stats' ? '2px solid var(--color-lightblue)' : '2px solid transparent'
          }}
        >
          Statistical Analysis
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('linguistic')}
          style={{
            background: 'none',
            border: 'none',
            color: activeTab === 'linguistic' ? 'var(--color-lightblue)' : 'var(--text-muted)',
            fontWeight: 600,
            fontSize: '0.95rem',
            cursor: 'pointer',
            paddingBottom: '0.5rem',
            borderBottom: activeTab === 'linguistic' ? '2px solid var(--color-lightblue)' : '2px solid transparent'
          }}
        >
          Linguistic Analysis
        </button>
      </div>

      {/* Tab 1: Exact Text Highlighting */}
      {activeTab === 'text' && (
        <TextHighlighter
          rawText={rawText}
          sentences={result.sentences}
          paragraphs={result.paragraphs}
        />
      )}

      {/* Tab 2: Statistical Features */}
      {activeTab === 'stats' && (
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--text-primary)' }}>
            Empirical Statistical Profile
          </h3>
          <div className="grid-3">
            <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Vocabulary Diversity (TTR)</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {result.statistics.vocabulary_diversity}
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Unique words / Total words. Higher in spontaneous human prose.
              </p>
            </div>

            <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Sentence Burstiness</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {result.statistics.burstiness_score}
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Sentence length variance. Low burstiness reflects uniform AI generation.
              </p>
            </div>

            <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Average Sentence Length</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {result.statistics.avg_sentence_length} words
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Median: {result.statistics.median_sentence_length} • StdDev: {result.statistics.sentence_length_std_dev}
              </p>
            </div>

            <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Function Word Ratio</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {(result.statistics.function_word_ratio * 100).toFixed(1)}%
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Content word ratio: {(result.statistics.content_word_ratio * 100).toFixed(1)}%
              </p>
            </div>

            <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Repeated Trigrams</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {result.statistics.repeated_trigrams_count}
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Repeated bigrams: {result.statistics.repeated_bigrams_count}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Linguistic Features */}
      {activeTab === 'linguistic' && (
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--text-primary)' }}>
            Linguistic Syntax & Discourse Profile
          </h3>
          <div className="grid-3">
            <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Formal Transition Density</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {result.linguistic.transition_word_density}%
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Density of phrases like &quot;furthermore&quot;, &quot;moreover&quot;, &quot;consequently&quot;.
              </p>
            </div>

            <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Clause Complexity Score</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {result.linguistic.clause_complexity_score}
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Subordinating conjunctions per sentence.
              </p>
            </div>

            <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Passive Voice Ratio</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {result.linguistic.passive_voice_ratio}
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Passive syntactic constructions per sentence.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
