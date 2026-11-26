import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App, { calculateGrade } from './App';

describe('calculateGrade', () => {
  it.each([
    [95, 'A', 'Excellent work!'],
    [80, 'B', 'Great job!'],
    [72, 'C', 'Good work.'],
    [60, 'D', 'You passed.'],
    [42, 'F', 'Keep practicing.'],
  ])('returns %s as grade %s', (score, letter, message) => {
    expect(calculateGrade(score)).toEqual({ valid: true, letter, message });
  });

  it.each([101, -1, Number.NaN, '85'])(
    'rejects invalid or non-numeric score %s',
    (score) => {
      expect(calculateGrade(score)).toEqual({
        valid: false,
        letter: 'Invalid',
        message: 'Enter a score from 0 to 100.',
      });
    },
  );
});

describe('Grade Calculator UI', () => {
  it('calculates and displays a grade', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Score'), { target: { value: '85' } });
    fireEvent.click(screen.getByRole('button', { name: 'Calculate grade' }));
    expect(screen.getByText('B')).toBeInTheDocument();
  });
});
