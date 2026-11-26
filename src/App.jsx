import { useState } from 'react';

export function calculateGrade(score) {
  if (!Number.isFinite(score) || score < 0 || score > 100) {
    return { valid: false, letter: 'Invalid', message: 'Enter a score from 0 to 100.' };
  }

  if (score >= 90) return { valid: true, letter: 'A', message: 'Excellent work!' };
  if (score >= 80) return { valid: true, letter: 'B', message: 'Great job!' };
  if (score >= 70) return { valid: true, letter: 'C', message: 'Good work.' };
  if (score >= 60) return { valid: true, letter: 'D', message: 'You passed.' };
  return { valid: true, letter: 'F', message: 'Keep practicing.' };
}

export default function App() {
  const [score, setScore] = useState('');
  const [result, setResult] = useState(null);

  function handleSubmit(event) {
    event.preventDefault();
    setResult(calculateGrade(score === '' ? Number.NaN : Number(score)));
  }

  return (
    <main>
      <section className="card" aria-labelledby="title">
        <p className="eyebrow">Student tools</p>
        <h1 id="title">Grade Calculator</h1>
        <p>Enter a numeric score to calculate its letter grade.</p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="score">Score</label>
          <input
            id="score"
            name="score"
            type="number"
            min="0"
            max="100"
            value={score}
            onChange={(event) => setScore(event.target.value)}
            placeholder="85"
          />
          <button type="submit">Calculate grade</button>
        </form>
        {result && (
          <output aria-live="polite" className={result.valid ? 'result' : 'result invalid'}>
            <strong>{result.letter}</strong>
            <span>{result.message}</span>
          </output>
        )}
      </section>
    </main>
  );
}
