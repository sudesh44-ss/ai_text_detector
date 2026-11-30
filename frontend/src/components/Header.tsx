'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldAlert, Cpu, Lock, Info, CheckCircle2 } from 'lucide-react';

export default function Header() {
  const pathname = usePathname();

  const navItems = [
    { label: 'Detector', href: '/detector', icon: Cpu },
    { label: 'Methodology', href: '/methodology', icon: Info },
    { label: 'Privacy & Security', href: '/privacy', icon: Lock },
    { label: 'About', href: '/about', icon: ShieldAlert },
  ];

  return (
    <header style={{
      borderBottom: '1px solid var(--border-color)',
      backgroundColor: 'rgba(10, 14, 23, 0.85)',
      backdropFilter: 'blur(12px)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '70px',
      }}>
        <Link href="/" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          color: 'var(--text-primary)',
          fontWeight: 700,
          fontSize: '1.25rem',
          letterSpacing: '-0.02em',
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
            width: '36px',
            height: '36px',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
          }}>
            <Cpu size={22} />
          </div>
          <span>Veritas<span style={{ color: 'var(--color-lightblue)' }}>AI</span></span>
          <span style={{
            fontSize: '0.7rem',
            backgroundColor: 'rgba(56, 189, 248, 0.12)',
            color: 'var(--color-lightblue)',
            padding: '2px 8px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            marginLeft: '4px'
          }}>v1.0 Production</span>
        </Link>

        <nav style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.92rem',
                  fontWeight: 500,
                  color: isActive ? 'var(--color-lightblue)' : 'var(--text-secondary)',
                  borderBottom: isActive ? '2px solid var(--color-lightblue)' : '2px solid transparent',
                  paddingBottom: '4px',
                  transition: 'color var(--transition-fast)',
                }}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div>
          <Link href="/detector" className="btn btn-primary" style={{ padding: '0.55rem 1.1rem', fontSize: '0.88rem' }}>
            Launch Detector
          </Link>
        </div>
      </div>
    </header>
  );
}
