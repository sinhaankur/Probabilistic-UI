/**
 * ConfidenceEngine — Core logic for the Probabilistic UI framework.
 *
 * Determines how the UI should behave based on an AI model's confidence score.
 * Confidence is a normalized value in [0, 1].
 *
 * Bands:
 *  very-low  [0, 0.25)  → Multiple options + clarification prompt
 *  low       [0.25, 0.45) → Suggestions with "did you mean?" prompt
 *  medium    [0.45, 0.70) → Primary suggestion + secondary alternatives
 *  high      [0.70, 0.88) → Execute with brief summary + undo
 *  very-high [0.88, 1.0]  → Execute immediately with concise summary
 */

import type {
  ConfidenceLevel,
  ConfidenceResult,
  ConfidenceThresholds,
  MotionConfig,
} from './types';
import { DEFAULT_THRESHOLDS } from './types';

export class ConfidenceEngine {
  private thresholds: ConfidenceThresholds;

  constructor(thresholds: ConfidenceThresholds = DEFAULT_THRESHOLDS) {
    this.thresholds = thresholds;
  }

  /** Evaluate a raw confidence score and return a full result descriptor. */
  evaluate(score: number): ConfidenceResult {
    const clamped = Math.max(0, Math.min(1, score));
    const level = this.getLevel(clamped);

    return {
      score: clamped,
      level,
      shouldExecute: level === 'high' || level === 'very-high',
      shouldSuggest: level !== 'very-high',
      shouldClarify: level === 'very-low' || level === 'low',
      label: this.getLevelLabel(level),
      description: this.getLevelDescription(level),
    };
  }

  /** Derive a confidence level from a raw score. */
  getLevel(score: number): ConfidenceLevel {
    const t = this.thresholds;
    if (score < t.veryLow) return 'very-low';
    if (score < t.low) return 'low';
    if (score < t.medium) return 'medium';
    if (score < t.high) return 'high';
    return 'very-high';
  }

  /** Human-readable label for each confidence band. */
  getLevelLabel(level: ConfidenceLevel): string {
    const labels: Record<ConfidenceLevel, string> = {
      'very-low': 'Uncertain',
      'low': 'Exploring',
      'medium': 'Suggesting',
      'high': 'Confident',
      'very-high': 'Certain',
    };
    return labels[level];
  }

  /** Short description of what the UI will do at this confidence level. */
  getLevelDescription(level: ConfidenceLevel): string {
    const descriptions: Record<ConfidenceLevel, string> = {
      'very-low': 'Multiple interpretations found — please clarify your intent.',
      'low': 'A few possibilities detected. Which best matches your goal?',
      'medium': 'A primary suggestion is ready with alternative options available.',
      'high': 'Ready to execute with a summary. You can undo afterwards.',
      'very-high': 'Executing action immediately with high confidence.',
    };
    return descriptions[level];
  }

  /**
   * Return motion / animation parameters that match the confidence band.
   * Higher confidence → crisper, faster transitions.
   * Lower confidence → softer, longer, fuzzier transitions.
   */
  getMotionConfig(level: ConfidenceLevel): MotionConfig {
    const configs: Record<ConfidenceLevel, MotionConfig> = {
      'very-low': {
        duration: 600,
        easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        scale: 0.94,
        blur: 8,
        opacity: 0.7,
      },
      'low': {
        duration: 480,
        easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        scale: 0.96,
        blur: 4,
        opacity: 0.82,
      },
      'medium': {
        duration: 320,
        easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
        scale: 0.98,
        blur: 2,
        opacity: 0.92,
      },
      'high': {
        duration: 200,
        easing: 'cubic-bezier(0.0, 0.0, 0.2, 1)',
        scale: 0.99,
        blur: 0,
        opacity: 1,
      },
      'very-high': {
        duration: 140,
        easing: 'cubic-bezier(0.0, 0.0, 0.2, 1)',
        scale: 1,
        blur: 0,
        opacity: 1,
      },
    };
    return configs[level];
  }

  /**
   * CSS colour token for each confidence band — used to colour-code the UI.
   * Ranges from amber/red (uncertain) to deep green (certain).
   */
  getLevelColor(level: ConfidenceLevel): string {
    const colors: Record<ConfidenceLevel, string> = {
      'very-low': '#ef4444',
      'low': '#f97316',
      'medium': '#eab308',
      'high': '#22c55e',
      'very-high': '#10b981',
    };
    return colors[level];
  }

  /** Percentage (0-100) of the confidence bar that should be filled. */
  getBarPercentage(score: number): number {
    return Math.round(Math.max(0, Math.min(1, score)) * 100);
  }
}

export const confidenceEngine = new ConfidenceEngine();
