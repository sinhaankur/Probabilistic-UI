import React, { useState } from 'react';
import { confidenceEngine } from '../../engine';
import type { AdaptiveAction, ActionSummaryData, Suggestion } from '../../engine';
import { MorphTransition } from '../MorphTransition';
import { ConfidenceMeter } from '../ConfidenceMeter';
import { MultiSuggestion } from '../MultiSuggestion';
import { ClarificationPrompt } from '../ClarificationPrompt';
import { ActionSummary } from '../ActionSummary';
import { ProbabilisticButton } from '../ProbabilisticButton';
import './AdaptiveCard.css';

interface AdaptiveCardProps {
  action: AdaptiveAction;
  showMeter?: boolean;
  onComplete?: (summary: ActionSummaryData) => void;
}

type CardState = 'idle' | 'executing' | 'done' | 'clarifying';

/**
 * AdaptiveCard — the primary morphing component.
 *
 * It reads `action.confidence` and renders one of four UX modes:
 *
 *  very-low  → ClarificationPrompt + MultiSuggestion
 *  low       → MultiSuggestion with "did you mean?" framing
 *  medium    → Primary suggestion + alternatives + Confirm button
 *  high      → Direct action card + summary on completion
 *  very-high → Immediate execution + ActionSummary
 */
export const AdaptiveCard: React.FC<AdaptiveCardProps> = ({
  action,
  showMeter = true,
  onComplete,
}) => {
  const result = confidenceEngine.evaluate(action.confidence);
  const color = confidenceEngine.getLevelColor(result.level);
  const [state, setState] = useState<CardState>('idle');
  const [summary, setSummary] = useState<ActionSummaryData | null>(null);
  const [clarification, setClarification] = useState<string | null>(null);

  const executeAction = async () => {
    setState('executing');
    await action.execute();
    const s: ActionSummaryData = {
      action: action.intent,
      details: clarification
        ? `Executed after clarification: "${clarification}".`
        : `Completed with ${Math.round(action.confidence * 100)}% confidence.`,
      timestamp: new Date(),
      confidence: action.confidence,
      canUndo: true,
      onUndo: () => setState('idle'),
    };
    setSummary(s);
    setState('done');
    onComplete?.(s);
  };

  const handleSuggestionSelect = (suggestion: Suggestion) => {
    suggestion.action();
    const s: ActionSummaryData = {
      action: suggestion.label,
      details: suggestion.description ?? 'Selected from suggestions.',
      timestamp: new Date(),
      confidence: suggestion.confidence,
      canUndo: true,
      onUndo: () => setState('idle'),
    };
    setSummary(s);
    setState('done');
    onComplete?.(s);
  };

  const handleClarify = (text: string) => {
    setClarification(text);
    setState('idle');
  };

  return (
    <div
      className={`adaptive-card adaptive-card--${result.level} ${state === 'executing' ? 'adaptive-card--executing' : ''}`}
      style={{ '--card-color': color } as React.CSSProperties}
      role="region"
      aria-label={`Adaptive action: ${action.intent}`}
    >
      {/* Header */}
      <div className="adaptive-card__header">
        <div className="adaptive-card__intent">
          <span className="adaptive-card__intent-label">Intent</span>
          <span className="adaptive-card__intent-value">{action.intent}</span>
        </div>
        <div className="adaptive-card__badge" style={{ color, borderColor: `${color}40`, background: `${color}14` }}>
          {result.label}
        </div>
      </div>

      {/* Confidence meter */}
      {showMeter && (
        <div className="adaptive-card__meter">
          <ConfidenceMeter score={action.confidence} size="sm" />
        </div>
      )}

      {/* Body — morphs based on confidence level and state */}
      <div className="adaptive-card__body">
        <MorphTransition level={result.level}>
          {state === 'done' && summary ? (
            <ActionSummary
              data={summary}
              onClose={() => setState('idle')}
            />
          ) : state === 'clarifying' ? (
            <ClarificationPrompt
              prompt={action.clarificationPrompt ?? 'Please provide more context to help clarify your intent.'}
              onSubmit={handleClarify}
              onDismiss={() => setState('idle')}
            />
          ) : (
            renderBody(result.level, action, handleSuggestionSelect, () => setState('clarifying'))
          )}
        </MorphTransition>
      </div>

      {/* Footer — action button (only in idle state, not done) */}
      {state !== 'done' && state !== 'clarifying' && (
        <div className="adaptive-card__footer">
          <ProbabilisticButton
            confidence={action.confidence}
            label={action.intent}
            onExecute={executeAction}
            disabled={state === 'executing'}
          />
          {(result.level === 'very-low' || result.level === 'low') && (
            <button
              className="adaptive-card__clarify-btn"
              onClick={() => setState('clarifying')}
            >
              Add context
            </button>
          )}
        </div>
      )}
    </div>
  );
};

function renderBody(
  level: ReturnType<typeof confidenceEngine.evaluate>['level'],
  action: AdaptiveAction,
  onSelect: (s: Suggestion) => void,
  onClarify: () => void,
) {
  const hasSuggestions = action.suggestions && action.suggestions.length > 0;

  switch (level) {
    case 'very-low':
      return (
        <div className="adaptive-card__uncertain">
          <p className="adaptive-card__uncertain-text">
            The model is uncertain about this request.
            {hasSuggestions ? ' Here are the closest interpretations:' : ''}
          </p>
          {hasSuggestions && (
            <MultiSuggestion
              suggestions={action.suggestions!}
              prompt={action.clarificationPrompt ?? 'Which of these matches your intent?'}
              onSelect={onSelect}
            />
          )}
          {!hasSuggestions && (
            <button className="adaptive-card__clarify-inline" onClick={onClarify}>
              Help the model understand →
            </button>
          )}
        </div>
      );

    case 'low':
      return (
        <div className="adaptive-card__low">
          {hasSuggestions && (
            <MultiSuggestion
              suggestions={action.suggestions!}
              prompt="Did you mean one of these?"
              onSelect={onSelect}
            />
          )}
          {!hasSuggestions && (
            <p className="adaptive-card__low-text">
              Low confidence detected. Consider rephrasing or providing more context.
            </p>
          )}
        </div>
      );

    case 'medium':
      return (
        <div className="adaptive-card__medium">
          <p className="adaptive-card__medium-primary">
            Primary interpretation ready.
            {hasSuggestions ? ' Alternative options are available below.' : ''}
          </p>
          {hasSuggestions && action.suggestions!.length > 1 && (
            <MultiSuggestion
              suggestions={action.suggestions!.slice(1)}
              prompt="Alternatively:"
              onSelect={onSelect}
            />
          )}
        </div>
      );

    case 'high':
      return (
        <div className="adaptive-card__high">
          <p className="adaptive-card__high-text">
            Ready to execute <strong>{action.intent}</strong>. An undo option will be available after completion.
          </p>
        </div>
      );

    case 'very-high':
      return (
        <div className="adaptive-card__very-high">
          <p className="adaptive-card__very-high-text">
            Executing <strong>{action.intent}</strong> with high confidence.
          </p>
        </div>
      );
  }
}
