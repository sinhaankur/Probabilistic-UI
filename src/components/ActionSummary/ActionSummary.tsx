import React, { useEffect, useState } from 'react';
import type { ActionSummaryData } from '../../engine';
import './ActionSummary.css';

interface ActionSummaryProps {
  data: ActionSummaryData;
  autoHideMs?: number;
  onClose?: () => void;
}

/**
 * ActionSummary — rendered when confidence is HIGH or VERY-HIGH.
 * Confirms the action that was executed and optionally offers an undo.
 */
export const ActionSummary: React.FC<ActionSummaryProps> = ({
  data,
  autoHideMs = 0,
  onClose,
}) => {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (!autoHideMs) return;
    const start = performance.now();
    let rafId: number;

    const tick = (now: number) => {
      const elapsed = now - start;
      const remaining = Math.max(0, 1 - elapsed / autoHideMs);
      setProgress(remaining * 100);
      if (elapsed < autoHideMs) {
        rafId = requestAnimationFrame(tick);
      } else {
        setVisible(false);
        onClose?.();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoHideMs, onClose]);

  if (!visible) return null;

  const confidencePct = Math.round(data.confidence * 100);
  const timeStr = data.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="action-summary" role="status" aria-live="polite" aria-label={`Action executed: ${data.action}`}>
      {autoHideMs > 0 && (
        <div className="action-summary__progress-track">
          <div
            className="action-summary__progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      <div className="action-summary__body">
        <div className="action-summary__icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <circle cx="10" cy="10" r="9" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.5" />
            <path d="M6.5 10.5l2.5 2.5 4.5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <div className="action-summary__content">
          <div className="action-summary__header">
            <span className="action-summary__action">{data.action}</span>
            <span className="action-summary__meta">
              <span className="action-summary__confidence">{confidencePct}% confidence</span>
              <span className="action-summary__time">{timeStr}</span>
            </span>
          </div>
          <p className="action-summary__details">{data.details}</p>
        </div>

        <div className="action-summary__controls">
          {data.canUndo && data.onUndo && (
            <button
              className="action-summary__undo"
              onClick={data.onUndo}
              aria-label="Undo action"
            >
              Undo
            </button>
          )}
          {onClose && (
            <button
              className="action-summary__close"
              onClick={() => { setVisible(false); onClose(); }}
              aria-label="Dismiss"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
