import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App, { calculateGrade } from './App';

describe('calculateGrade', () => {
  it('returns an A for a valid high score', () => {
    expect(calculateGrade(95)).toEqual({
      valid: true,
      letter: 'A',
      message: 'Excellent work!',
    });
  });

  it('returns a passing alternative outcome for a middle score', () => {
    expect(calculateGrade(72)).toEqual({
      valid: true,
      letter: 'C',
      message: 'Good work.',
    });
  });

  it('rejects an invalid score outside the accepted boundary', () => {
    expect(calculateGrade(101).valid).toBe(false);
    expect(calculateGrade(-1).letter).toBe('Invalid');
  });
});

describe('Grade Calculator UI', () => {
  it('calculates and displays a grade', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Score'), { target: { value: '85' } });
    fireEvent.click(screen.getByRole('button', { name: 'Calculate grade' }));
    expect(screen.getByText('B')).toBeInTheDocument();
  });
});
