import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import WordCounter from '@/components/WordCounter';

describe('WordCounter Component', () => {
  it('renders normal word count format: 12,450 / 30,000 words', () => {
    render(<WordCounter currentWords={12450} maxWords={30000} />);
    expect(screen.getByText('12,450')).toBeInTheDocument();
    expect(screen.getByText(/30,000 words/i)).toBeInTheDocument();
  });

  it('renders limit exceeded error when word count > 30,000', () => {
    render(<WordCounter currentWords={31200} maxWords={30000} />);
    expect(screen.getByText(/Text exceeds the maximum allowed limit/i)).toBeInTheDocument();
  });
});
