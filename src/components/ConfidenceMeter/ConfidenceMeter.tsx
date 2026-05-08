import React from 'react';
import { confidenceEngine } from '../../engine';
import type { ConfidenceLevel } from '../../engine';
import './ConfidenceMeter.css';

interface ConfidenceMeterProps {
  score: number;
  showLabel?: boolean;
  showScore?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const ConfidenceMeter: React.FC<ConfidenceMeterProps> = ({
  score,
  showLabel = true,
  showScore = true,
  size = 'md',
}) => {
  const result = confidenceEngine.evaluate(score);
  const color = confidenceEngine.getLevelColor(result.level);
  const percentage = confidenceEngine.getBarPercentage(score);

  const segments: { level: ConfidenceLevel; threshold: number; label: string }[] = [
    { level: 'very-low', threshold: 25, label: 'Uncertain' },
    { level: 'low', threshold: 45, label: 'Exploring' },
    { level: 'medium', threshold: 70, label: 'Suggesting' },
    { level: 'high', threshold: 88, label: 'Confident' },
    { level: 'very-high', threshold: 100, label: 'Certain' },
  ];

  return (
    <div className={`confidence-meter confidence-meter--${size}`} aria-label={`Confidence: ${percentage}% — ${result.label}`}>
      {showLabel && (
        <div className="confidence-meter__header">
          <span className="confidence-meter__label" style={{ color }}>
            {result.label}
          </span>
          {showScore && (
            <span className="confidence-meter__score">{percentage}%</span>
          )}
        </div>
      )}

      <div className="confidence-meter__track" role="progressbar" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100}>
        <div
          className="confidence-meter__fill"
          style={{
            width: `${percentage}%`,
            backgroundColor: color,
            transition: 'width 0.4s cubic-bezier(0.4,0,0.2,1), background-color 0.4s ease',
          }}
        />
        {segments.map((seg, i) => (
          <div
            key={seg.level}
            className="confidence-meter__tick"
            style={{ left: `${i === 0 ? 0 : segments[i - 1].threshold}%`, width: `${seg.threshold - (i === 0 ? 0 : segments[i - 1].threshold)}%` }}
            aria-hidden="true"
          />
        ))}
      </div>

      <div className="confidence-meter__segments" aria-hidden="true">
        {segments.map((seg) => (
          <div
            key={seg.level}
            className={`confidence-meter__segment ${result.level === seg.level ? 'confidence-meter__segment--active' : ''}`}
            style={{
              borderColor: result.level === seg.level ? color : undefined,
            }}
          >
            <span>{seg.label}</span>
          </div>
        ))}
      </div>

      <p className="confidence-meter__description">{result.description}</p>
    </div>
  );
};
