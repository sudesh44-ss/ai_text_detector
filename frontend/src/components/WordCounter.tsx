'use client';

import React from 'react';

interface WordCounterProps {
  currentWords: number;
  maxWords?: number;
}

export default function WordCounter({
  currentWords,
  maxWords = 30000,
}: WordCounterProps) {
  const percentage = Math.min(100, (currentWords / maxWords) * 100);
  const isOverLimit = currentWords > maxWords;
  const isNearLimit = currentWords > maxWords * 0.9;

  let barColor = 'var(--color-lightblue)';
  if (isOverLimit) {
    barColor = 'var(--color-red)';
  } else if (isNearLimit) {
    barColor = 'var(--color-orange)';
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', width: '100%' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '0.85rem',
        color: isOverLimit ? 'var(--color-red)' : 'var(--text-secondary)',
      }}>
        <span style={{ fontWeight: 600 }}>
          {isOverLimit ? 'Limit Exceeded: ' : 'Input Size: '}
          <strong style={{ color: isOverLimit ? 'var(--color-red)' : 'var(--text-primary)' }}>
            {currentWords.toLocaleString()}
          </strong>{' '}
          / {maxWords.toLocaleString()} words
        </span>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          {percentage.toFixed(1)}%
        </span>
      </div>

      {/* Progress Bar Track */}
      <div style={{
        width: '100%',
        height: '5px',
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderRadius: 'var(--radius-full)',
        overflow: 'hidden'
      }}>
        <div
          style={{
            width: `${percentage}%`,
            height: '100%',
            backgroundColor: barColor,
            transition: 'width 0.2s ease, background-color 0.2s ease',
          }}
        />
      </div>

      {isOverLimit && (
        <div style={{
          color: 'var(--color-red)',
          fontSize: '0.8rem',
          fontWeight: 600,
          marginTop: '2px'
        }}>
          Text exceeds the maximum allowed limit of {maxWords.toLocaleString()} words. Please trim your content before submitting.
        </div>
      )}
    </div>
  );
}
