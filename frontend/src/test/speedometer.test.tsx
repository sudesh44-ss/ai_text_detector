import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Speedometer from '@/components/Speedometer';

describe('Speedometer Component', () => {
  it('renders numerical score and classification label', () => {
    render(
      <Speedometer
        score={85.5}
        color="lightblue"
        classification="Moderate human-like signals"
        reliability="HIGH"
        reducedMotion={true}
      />
    );

    expect(screen.getByText('85.5')).toBeInTheDocument();
    expect(screen.getByText('/100')).toBeInTheDocument();
    expect(screen.getByText('Moderate human-like signals')).toBeInTheDocument();
    expect(screen.getByText('HIGH')).toBeInTheDocument();
  });
});
