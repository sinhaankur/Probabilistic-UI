import React, { useState } from 'react';
import { confidenceEngine } from '../../engine';
import type { ConfidenceLevel } from '../../engine';
import './ProbabilisticButton.css';

interface ProbabilisticButtonProps {
  confidence: number;
  label: string;
  onExecute: () => void | Promise<void>;
  disabled?: boolean;
}

/**
 * ProbabilisticButton — a button whose label, style, and behaviour
 * morph based on the model's confidence score.
 *
 * very-low / low  → Greyed-out "Clarify first" (disabled)
 * medium          → "Confirm: <label>" (requires explicit click)
 * high            → "<label>" with subtle confirmation ring
 * very-high       → "<label>" immediate action with bold style
 */
export const ProbabilisticButton: React.FC<ProbabilisticButtonProps> = ({
  confidence,
  label,
  onExecute,
  disabled = false,
}) => {
  const result = confidenceEngine.evaluate(confidence);
  const color = confidenceEngine.getLevelColor(result.level);
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    if (disabled || loading) return;
    setLoading(true);
    try {
      await onExecute();
    } finally {
      setLoading(false);
    }
  };

  const buttonLabel = getButtonLabel(result.level, label);
  const isInteractive = result.level !== 'very-low' && result.level !== 'low';

  return (
    <button
      className={`prob-button prob-button--${result.level} ${loading ? 'prob-button--loading' : ''}`}
      style={{
        '--btn-color': color,
        '--btn-confidence': String(confidence),
      } as React.CSSProperties}
      onClick={handleClick}
      disabled={disabled || !isInteractive || loading}
      aria-label={`${buttonLabel} (${result.label} confidence)`}
      aria-busy={loading}
    >
      <span className="prob-button__ring" aria-hidden="true" />
      <span className="prob-button__label">
        {loading ? (
          <span className="prob-button__spinner" aria-hidden="true" />
        ) : null}
        {buttonLabel}
      </span>
      <span className="prob-button__confidence-indicator" aria-hidden="true">
        <span
          className="prob-button__confidence-fill"
          style={{ width: `${Math.round(confidence * 100)}%` }}
        />
      </span>
    </button>
  );
};

function getButtonLabel(level: ConfidenceLevel, label: string): string {
  switch (level) {
    case 'very-low': return 'Clarify first';
    case 'low':      return 'Need more info';
    case 'medium':   return `Confirm: ${label}`;
    case 'high':     return label;
    case 'very-high':return label;
  }
}
