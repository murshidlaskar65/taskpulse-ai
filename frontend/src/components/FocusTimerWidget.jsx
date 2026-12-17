import { useState, useEffect } from 'react';
import { Play, Pause, CheckCircle2, X, Timer } from 'lucide-react';

export default function FocusTimerWidget({ task, onLogMinutes, onClose }) {
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    setSecondsLeft(25 * 60);
    setRunning(true);
  }, [task?.id]);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          onLogMinutes(task.id, 25);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, task?.id, onLogMinutes]);

  if (!task) return null;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const elapsedMins = Math.max(1, Math.round((25 * 60 - secondsLeft) / 60));

  return (
    <div className="focus-dock">
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          background: 'var(--accent-soft)',
          display: 'grid',
          placeItems: 'center',
          color: '#818cf8',
        }}
      >
        <Timer size={20} />
      </div>

      <div style={{ maxWidth: 210 }}>
        <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Focus Session</div>
        <div style={{ fontWeight: 600, fontSize: '0.88rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {task.title}
        </div>
        <div style={{ fontSize: '1.25rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
          {mins}:{secs}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6 }}>
        <button type="button" className="btn btn-sm" onClick={() => setRunning((r) => !r)}>
          {running ? <Pause size={14} /> : <Play size={14} />}
        </button>
        <button
          type="button"
          className="btn btn-sm btn-primary"
          title="Save logged focus minutes"
          onClick={async () => {
            await onLogMinutes(task.id, elapsedMins);
            onClose();
          }}
        >
          <CheckCircle2 size={14} /> Log {elapsedMins}m
        </button>
        <button type="button" className="btn btn-sm" onClick={onClose}>
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
