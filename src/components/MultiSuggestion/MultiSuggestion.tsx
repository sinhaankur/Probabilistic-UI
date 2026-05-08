import React from 'react';
import type { Suggestion } from '../../engine';
import './MultiSuggestion.css';

interface MultiSuggestionProps {
  suggestions: Suggestion[];
  prompt?: string;
  onSelect: (suggestion: Suggestion) => void;
}

/**
 * MultiSuggestion — rendered when confidence is LOW or VERY-LOW.
 * Presents a ranked list of possible interpretations and asks the user
 * to confirm which one they intended.
 */
export const MultiSuggestion: React.FC<MultiSuggestionProps> = ({
  suggestions,
  prompt = 'I found several possibilities. Which did you mean?',
  onSelect,
}) => {
  const sorted = [...suggestions].sort((a, b) => b.confidence - a.confidence);

  return (
    <div className="multi-suggestion" role="region" aria-label="Multiple suggestions">
      <p className="multi-suggestion__prompt">{prompt}</p>
      <ul className="multi-suggestion__list">
        {sorted.map((s) => {
          const pct = Math.round(s.confidence * 100);
          return (
            <li key={s.id} className="multi-suggestion__item">
              <button
                className="multi-suggestion__btn"
                onClick={() => onSelect(s)}
                aria-label={`${s.label} — ${pct}% match`}
              >
                <span className="multi-suggestion__btn-content">
                  <span className="multi-suggestion__btn-label">{s.label}</span>
                  {s.description && (
                    <span className="multi-suggestion__btn-desc">{s.description}</span>
                  )}
                </span>
                <span className="multi-suggestion__confidence-badge" style={{ '--pct': `${pct}%` } as React.CSSProperties}>
                  <span className="multi-suggestion__confidence-fill" />
                  <span className="multi-suggestion__confidence-text">{pct}%</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
