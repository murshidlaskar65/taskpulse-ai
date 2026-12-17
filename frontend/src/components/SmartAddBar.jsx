import { useState } from 'react';
import { Sparkles, Wand2, Loader2 } from 'lucide-react';
import { aiApi } from '../api/client';

const SAMPLE_PROMPTS = [
  'Submit ML assignment tomorrow urgent 45 mins #Study',
  'Prepare final year viva slides Friday high #Project',
  'Evening 30 min workout today #Health',
];

export default function SmartAddBar({ onCreateTask }) {
  const [input, setInput] = useState('');
  const [withSubtasks, setWithSubtasks] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSmartSubmit(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    setLoading(true);
    setError('');

    try {
      const { parsed } = await aiApi.parseTask(text);
      let subtasks = [];
      if (withSubtasks) {
        const breakdown = await aiApi.breakdown({
          title: parsed.title,
          description: parsed.description,
          category: parsed.category,
        });
        subtasks = breakdown.subtasks || [];
      }

      await onCreateTask({
        title: parsed.title,
        description: parsed.description,
        priority: parsed.priority,
        category: parsed.category,
        due_date: parsed.due_date,
        estimated_minutes: parsed.estimated_minutes,
        ai_generated: true,
        subtasks,
      });
      setInput('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="smart-add-card">
      <form onSubmit={handleSmartSubmit} className="smart-add-row">
        <Sparkles size={19} color="#818cf8" style={{ flexShrink: 0 }} />
        <input
          className="input"
          placeholder='AI Smart Add: e.g. "Finish React testing report tomorrow urgent 1 hour #Project"'
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
        />
        <button className="btn btn-ai" type="submit" disabled={loading || !input.trim()} style={{ whiteSpace: 'nowrap' }}>
          {loading ? <Loader2 size={16} /> : <Wand2 size={16} />}
          {loading ? 'Parsing...' : 'AI Add'}
        </button>
      </form>

      <div className="smart-hint">
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer', color: 'var(--text)' }}>
          <input
            type="checkbox"
            checked={withSubtasks}
            onChange={(e) => setWithSubtasks(e.target.checked)}
          />
          Auto-generate AI subtasks
        </label>
        <span>Try:</span>
        {SAMPLE_PROMPTS.map((sample) => (
          <button
            key={sample}
            type="button"
            className="chip chip-btn"
            onClick={() => setInput(sample)}
          >
            {sample}
          </button>
        ))}
      </div>

      {error && (
        <div className="error-banner" style={{ marginTop: 10 }}>
          {error}
        </div>
      )}
    </div>
  );
}
