'use client';

import React, { useState } from 'react';
import { SentenceResult, ParagraphResult, ScoreColor } from '@/types/detection';
import { HelpCircle, X, ChevronRight, AlertTriangle } from 'lucide-react';

interface TextHighlighterProps {
  rawText: string;
  sentences: SentenceResult[];
  paragraphs: ParagraphResult[];
}

export default function TextHighlighter({
  rawText,
  sentences,
  paragraphs,
}: TextHighlighterProps) {
  const [viewMode, setViewMode] = useState<'sentence' | 'paragraph'>('sentence');
  const [selectedItem, setSelectedItem] = useState<{
    type: 'sentence' | 'paragraph';
    item: SentenceResult | ParagraphResult;
  } | null>(null);

  const colorStyles: Record<ScoreColor, { bg: string; border: string; text: string }> = {
    red: { bg: 'var(--hl-red-bg)', border: 'var(--hl-red-border)', text: 'var(--color-red)' },
    orange: { bg: 'var(--hl-orange-bg)', border: 'var(--hl-orange-border)', text: 'var(--color-orange)' },
    yellow: { bg: 'var(--hl-yellow-bg)', border: 'var(--hl-yellow-border)', text: 'var(--color-yellow)' },
    lightblue: { bg: 'var(--hl-lightblue-bg)', border: 'var(--hl-lightblue-border)', text: 'var(--color-lightblue)' },
    green: { bg: 'var(--hl-green-bg)', border: 'var(--hl-green-border)', text: 'var(--color-green)' },
  };

  return (
    <div className="card" style={{ padding: '1.5rem', width: '100%' }}>
      {/* View Mode Toggle Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1.25rem',
        borderBottom: '1px solid var(--border-color)',
        paddingBottom: '0.75rem',
        flexWrap: 'wrap',
        gap: '0.75rem'
      }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            Exact Text Highlighting
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Click any sentence or paragraph to view underlying AI vs Human signals.
          </p>
        </div>

        <div style={{
          display: 'flex',
          backgroundColor: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-sm)',
          padding: '2px',
          border: '1px solid var(--border-color)'
        }}>
          <button
            type="button"
            onClick={() => setViewMode('sentence')}
            style={{
              padding: '0.35rem 0.85rem',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.82rem',
              fontWeight: 600,
              backgroundColor: viewMode === 'sentence' ? 'var(--bg-card-hover)' : 'transparent',
              color: viewMode === 'sentence' ? 'var(--color-lightblue)' : 'var(--text-muted)',
              transition: 'all var(--transition-fast)'
            }}
          >
            Sentence View ({sentences.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('paragraph')}
            style={{
              padding: '0.35rem 0.85rem',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.82rem',
              fontWeight: 600,
              backgroundColor: viewMode === 'paragraph' ? 'var(--bg-card-hover)' : 'transparent',
              color: viewMode === 'paragraph' ? 'var(--color-lightblue)' : 'var(--text-muted)',
              transition: 'all var(--transition-fast)'
            }}
          >
            Paragraph View ({paragraphs.length})
          </button>
        </div>
      </div>

      {/* Main Highlighting Reading Pane */}
      <div style={{
        lineHeight: 1.8,
        fontSize: '1.02rem',
        whiteSpace: 'pre-wrap',
        color: 'var(--text-primary)',
        maxHeight: '480px',
        overflowY: 'auto',
        padding: '1rem',
        backgroundColor: 'rgba(10, 14, 23, 0.5)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-color)',
      }}>
        {viewMode === 'sentence' ? (
          sentences.map((sent) => {
            const style = colorStyles[sent.color] || colorStyles.yellow;
            const isSelected = selectedItem?.item === sent;

            return (
              <span
                key={sent.sentence_id}
                onClick={() => setSelectedItem({ type: 'sentence', item: sent })}
                title={`Human Score: ${sent.human_score}% • Click for signals`}
                style={{
                  backgroundColor: style.bg,
                  borderBottom: `2px solid ${style.border}`,
                  padding: '2px 4px',
                  margin: '0 2px',
                  borderRadius: '3px',
                  cursor: 'pointer',
                  outline: isSelected ? '2px solid #ffffff' : 'none',
                  transition: 'background-color 0.15s ease',
                  position: 'relative'
                }}
              >
                {sent.text}{' '}
              </span>
            );
          })
        ) : (
          paragraphs.map((para) => {
            const style = colorStyles[para.color] || colorStyles.yellow;
            const isSelected = selectedItem?.item === para;

            return (
              <div
                key={para.paragraph_id}
                onClick={() => setSelectedItem({ type: 'paragraph', item: para })}
                style={{
                  backgroundColor: style.bg,
                  borderLeft: `4px solid ${style.border}`,
                  padding: '0.75rem 1rem',
                  marginBottom: '1rem',
                  borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer',
                  outline: isSelected ? '2px solid #ffffff' : 'none',
                  transition: 'background-color 0.15s ease'
                }}
              >
                {para.text}
              </div>
            );
          })
        )}
      </div>

      {/* Selected Item Inspector Panel */}
      {selectedItem && (
        <div style={{
          marginTop: '1.25rem',
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: '1rem 1.25rem',
          position: 'relative',
          animation: 'fadeIn 0.2s ease',
        }}>
          <button
            type="button"
            onClick={() => setSelectedItem(null)}
            style={{
              position: 'absolute',
              top: '12px',
              right: '12px',
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer'
            }}
          >
            <X size={18} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'var(--text-muted)'
            }}>
              {selectedItem.type.toUpperCase()} ANALYSIS
            </span>
            <span style={{
              fontSize: '0.78rem',
              color: colorStyles[selectedItem.item.color]?.text,
              backgroundColor: colorStyles[selectedItem.item.color]?.bg,
              padding: '2px 8px',
              borderRadius: 'var(--radius-full)',
              fontWeight: 600,
            }}>
              Human-Like: {selectedItem.item.human_score}%
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              ({selectedItem.item.classification})
            </span>
          </div>

          <p style={{
            fontStyle: 'italic',
            fontSize: '0.92rem',
            color: 'var(--text-secondary)',
            marginBottom: '0.75rem',
            borderLeft: '2px solid var(--border-color)',
            paddingLeft: '0.75rem'
          }}>
            &quot;{selectedItem.item.text}&quot;
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <strong style={{ fontSize: '0.82rem', color: 'var(--text-primary)' }}>Supporting Signals:</strong>
            {selectedItem.item.signals && selectedItem.item.signals.length > 0 ? (
              <ul style={{ paddingLeft: '1.25rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                {selectedItem.item.signals.map((sig, i) => (
                  <li key={i}>{sig}</li>
                ))}
              </ul>
            ) : (
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Consistent with broader document contextual distribution.
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
