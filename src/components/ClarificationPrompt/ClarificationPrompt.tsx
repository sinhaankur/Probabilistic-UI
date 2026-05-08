import React, { useState } from 'react';
import './ClarificationPrompt.css';

interface ClarificationPromptProps {
  prompt: string;
  onSubmit: (clarification: string) => void;
  onDismiss?: () => void;
  placeholder?: string;
}

/**
 * ClarificationPrompt — appears when confidence is VERY-LOW.
 * Asks the user for a free-text clarification to help the model refine
 * its understanding.
 */
export const ClarificationPrompt: React.FC<ClarificationPromptProps> = ({
  prompt,
  onSubmit,
  onDismiss,
  placeholder = 'Type to clarify your intent…',
}) => {
  const [value, setValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) {
      onSubmit(value.trim());
      setValue('');
    }
  };

  return (
    <div className="clarification-prompt" role="dialog" aria-label="Clarification needed">
      <div className="clarification-prompt__icon" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <circle cx="10" cy="10" r="9" stroke="currentColor" strokeWidth="1.5" />
          <path d="M10 6v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="10" cy="13.5" r="0.75" fill="currentColor" />
        </svg>
      </div>
      <div className="clarification-prompt__body">
        <p className="clarification-prompt__text">{prompt}</p>
        <form className="clarification-prompt__form" onSubmit={handleSubmit}>
          <input
            className="clarification-prompt__input"
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={placeholder}
            autoFocus
            aria-label="Clarification input"
          />
          <div className="clarification-prompt__actions">
            <button
              type="submit"
              className="clarification-prompt__submit"
              disabled={!value.trim()}
            >
              Clarify
            </button>
            {onDismiss && (
              <button
                type="button"
                className="clarification-prompt__dismiss"
                onClick={onDismiss}
              >
                Dismiss
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
