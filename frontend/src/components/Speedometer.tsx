'use client';

import React, { useEffect, useState } from 'react';
import { ScoreColor, ReliabilityLevel } from '@/types/detection';

interface SpeedometerProps {
  score: number; // 0 to 100 (Human-like score)
  color: ScoreColor;
  classification: string;
  reliability: ReliabilityLevel;
  reducedMotion?: boolean;
}

export default function Speedometer({
  score,
  color,
  classification,
  reliability,
  reducedMotion = false,
}: SpeedometerProps) {
  const [animatedAngle, setAnimatedAngle] = useState(-90);

  // Map score (0 to 100) to angle in degrees (-90 to +90 deg across semicircle)
  const targetAngle = -90 + (score / 100) * 180;

  useEffect(() => {
    if (reducedMotion) {
      setAnimatedAngle(targetAngle);
      return;
    }

    // Smooth animation on score change
    const timeout = setTimeout(() => {
      setAnimatedAngle(targetAngle);
    }, 150);

    return () => clearTimeout(timeout);
  }, [targetAngle, reducedMotion]);

  // Color hex mapping matching specification
  const colorMap: Record<ScoreColor, string> = {
    red: 'var(--color-red)',
    orange: 'var(--color-orange)',
    yellow: 'var(--color-yellow)',
    lightblue: 'var(--color-lightblue)',
    green: 'var(--color-green)',
  };

  const currentColorHex = colorMap[color] || '#3b82f6';

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem',
      position: 'relative'
    }}>
      {/* Semicircular SVG Meter */}
      <svg
        viewBox="0 0 320 180"
        style={{ width: '100%', maxWidth: '340px', overflow: 'visible' }}
        role="img"
        aria-label={`Human-like score meter displaying ${score} out of 100`}
      >
        <defs>
          <linearGradient id="needleGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>
          <filter id="needleShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.4" />
          </filter>
        </defs>

        {/* Outer Background Track */}
        <path
          d="M 30 160 A 130 130 0 0 1 290 160"
          fill="none"
          stroke="rgba(255, 255, 255, 0.08)"
          strokeWidth="24"
          strokeLinecap="round"
        />

        {/* Segmented Color Arcs (Red, Orange, Yellow, Light Blue, Green) */}
        {/* Segment 1: Red (0–25%) -> 0 to 45 deg */}
        <path
          d="M 30 160 A 130 130 0 0 1 68.08 68.08"
          fill="none"
          stroke="#ef4444"
          strokeWidth="22"
          strokeOpacity="0.9"
        />
        {/* Segment 2: Orange (26–50%) -> 45 to 90 deg */}
        <path
          d="M 68.08 68.08 A 130 130 0 0 1 160 30"
          fill="none"
          stroke="#f97316"
          strokeWidth="22"
          strokeOpacity="0.9"
        />
        {/* Segment 3: Yellow (51–75%) -> 90 to 135 deg */}
        <path
          d="M 160 30 A 130 130 0 0 1 251.92 68.08"
          fill="none"
          stroke="#eab308"
          strokeWidth="22"
          strokeOpacity="0.9"
        />
        {/* Segment 4: Light Blue (76–99%) -> 135 to 175 deg */}
        <path
          d="M 251.92 68.08 A 130 130 0 0 1 289.47 150.36"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="22"
          strokeOpacity="0.9"
        />
        {/* Segment 5: Green (100%) -> 175 to 180 deg */}
        <path
          d="M 289.47 150.36 A 130 130 0 0 1 290 160"
          fill="none"
          stroke="#22c55e"
          strokeWidth="22"
          strokeOpacity="1"
        />

        {/* Tick Labels */}
        <text x="22" y="175" fill="#64748b" fontSize="11" fontWeight="600" textAnchor="middle">0</text>
        <text x="60" y="55" fill="#64748b" fontSize="11" fontWeight="600" textAnchor="middle">25</text>
        <text x="160" y="20" fill="#64748b" fontSize="11" fontWeight="600" textAnchor="middle">50</text>
        <text x="260" y="55" fill="#64748b" fontSize="11" fontWeight="600" textAnchor="middle">75</text>
        <text x="298" y="175" fill="#64748b" fontSize="11" fontWeight="600" textAnchor="middle">100</text>

        {/* Animated Needle */}
        <g
          transform={`translate(160, 160) rotate(${animatedAngle})`}
          style={{
            transition: reducedMotion ? 'none' : 'transform 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
            filter: 'url(#needleShadow)',
          }}
        >
          {/* Needle Pointer */}
          <polygon
            points="-3,0 0,-120 3,0"
            fill="url(#needleGradient)"
          />
          {/* Needle Center Pin */}
          <circle cx="0" cy="0" r="10" fill="#3b82f6" stroke="#ffffff" strokeWidth="2.5" />
          <circle cx="0" cy="0" r="4" fill="#ffffff" />
        </g>
      </svg>

      {/* Prominent Score Typography */}
      <div style={{ textAlign: 'center', marginTop: '-0.5rem' }}>
        <div style={{
          fontSize: '0.85rem',
          fontWeight: 700,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--text-muted)'
        }}>
          HUMAN-LIKE SCORE
        </div>

        <div style={{
          fontSize: '3.2rem',
          fontWeight: 800,
          lineHeight: 1.1,
          color: currentColorHex,
          textShadow: `0 0 24px ${currentColorHex}40`
        }}>
          {score}
          <span style={{ fontSize: '1.4rem', fontWeight: 600, color: 'var(--text-muted)', marginLeft: '4px' }}>
            /100
          </span>
        </div>

        {/* Classification Badge */}
        <div style={{
          display: 'inline-block',
          backgroundColor: `${currentColorHex}18`,
          color: currentColorHex,
          border: `1px solid ${currentColorHex}44`,
          padding: '0.35rem 1rem',
          borderRadius: 'var(--radius-full)',
          fontWeight: 600,
          fontSize: '0.95rem',
          marginTop: '0.5rem',
        }}>
          {classification}
        </div>

        {/* Reliability Indicator */}
        <div style={{ marginTop: '0.5rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          Reliability:{' '}
          <span style={{
            fontWeight: 700,
            color: reliability === 'HIGH' ? 'var(--color-green)' :
                   reliability === 'MEDIUM' ? 'var(--color-yellow)' :
                   'var(--color-orange)'
          }}>
            {reliability}
          </span>
        </div>
      </div>
    </div>
  );
}
