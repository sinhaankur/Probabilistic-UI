// Core types for the Probabilistic UI framework

export type ConfidenceLevel = 'very-low' | 'low' | 'medium' | 'high' | 'very-high';

export interface ConfidenceThresholds {
  veryLow: number;
  low: number;
  medium: number;
  high: number;
}

export interface ConfidenceResult {
  score: number;
  level: ConfidenceLevel;
  shouldExecute: boolean;
  shouldSuggest: boolean;
  shouldClarify: boolean;
  label: string;
  description: string;
}

export interface Suggestion {
  id: string;
  label: string;
  description?: string;
  confidence: number;
  action: () => void;
}

export interface AdaptiveAction {
  id: string;
  intent: string;
  confidence: number;
  suggestions?: Suggestion[];
  execute: () => void | Promise<void>;
  clarificationPrompt?: string;
}

export interface ActionSummaryData {
  action: string;
  details: string;
  timestamp: Date;
  confidence: number;
  canUndo?: boolean;
  onUndo?: () => void;
}

export interface MotionConfig {
  duration: number;
  easing: string;
  scale: number;
  blur: number;
  opacity: number;
}

export const DEFAULT_THRESHOLDS: ConfidenceThresholds = {
  veryLow: 0.25,
  low: 0.45,
  medium: 0.70,
  high: 0.88,
};
