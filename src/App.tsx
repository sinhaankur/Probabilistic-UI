import React, { useState, useCallback } from 'react';
import { AdaptiveCard } from './components/AdaptiveCard';
import { ConfidenceMeter } from './components/ConfidenceMeter';
import { ProbabilisticButton } from './components/ProbabilisticButton';
import { ActionSummary } from './components/ActionSummary';
import { confidenceEngine } from './engine';
import type { AdaptiveAction, ActionSummaryData } from './engine';
import './App.css';

// ─── Demo scenarios ──────────────────────────────────────────────────────────

const buildAction = (confidence: number): AdaptiveAction => ({
  id: 'demo-action',
  intent: 'Send weekly report to team',
  confidence,
  clarificationPrompt: 'Which team and which report should I send?',
  suggestions: [
    {
      id: 's1',
      label: 'Send to Engineering team',
      description: 'Weekly sprint summary · 12 recipients',
      confidence: Math.min(1, confidence * 1.1),
      action: () => console.log('Engineering team selected'),
    },
    {
      id: 's2',
      label: 'Send to Design team',
      description: 'Weekly design review · 5 recipients',
      confidence: Math.max(0, confidence * 0.85),
      action: () => console.log('Design team selected'),
    },
    {
      id: 's3',
      label: 'Send to All Hands',
      description: 'Company-wide update · 84 recipients',
      confidence: Math.max(0, confidence * 0.6),
      action: () => console.log('All Hands selected'),
    },
  ],
  execute: () => new Promise((resolve) => setTimeout(resolve, 900)),
});

// ─── Component ───────────────────────────────────────────────────────────────

export default function App() {
  const [confidence, setConfidence] = useState(0.72);
  const [completedSummaries, setCompletedSummaries] = useState<ActionSummaryData[]>([]);

  const action = buildAction(Math.min(confidence, 1));
  const result = confidenceEngine.evaluate(confidence);
  const color = confidenceEngine.getLevelColor(result.level);

  const handleComplete = useCallback((summary: ActionSummaryData) => {
    setCompletedSummaries((prev) => [summary, ...prev].slice(0, 5));
  }, []);

  const confidencePct = Math.round(confidence * 100);

  return (
    <div className="app">
      {/* ── Page header ─────────────────────────────────── */}
      <header className="app-header">
        <div className="app-header__inner">
          <div className="app-header__eyebrow">Generative Design System</div>
          <h1 className="app-header__title">Probabilistic UI</h1>
          <p className="app-header__subtitle">
            Components that morph based on AI confidence — adapting their UX
            from ambiguous suggestions to decisive actions.
          </p>
        </div>
      </header>

      <main className="app-main">
        {/* ── Confidence control ──────────────────────────── */}
        <section className="app-section">
          <h2 className="app-section__title">Confidence Engine</h2>
          <p className="app-section__desc">
            Drag the slider to simulate different model confidence scores.
            Watch how every component below adapts in real time.
          </p>

          <div className="confidence-control">
            <div className="confidence-control__slider-row">
              <span className="confidence-control__bound">0%</span>
              <input
                type="range"
                className="confidence-control__slider"
                min={0}
                max={100}
                value={confidencePct}
                onChange={(e) => setConfidence(Number(e.target.value) / 100)}
                aria-label="Confidence score"
                style={{ '--thumb-color': color } as React.CSSProperties}
              />
              <span className="confidence-control__bound">100%</span>
            </div>

            <ConfidenceMeter score={confidence} size="lg" />
          </div>
        </section>

        {/* ── Adaptive Card showcase ──────────────────────── */}
        <section className="app-section">
          <h2 className="app-section__title">Adaptive Card</h2>
          <p className="app-section__desc">
            The primary morphing component. Its layout, copy, and interaction
            model change based on the confidence band.
          </p>

          <div className="demo-grid demo-grid--single">
            <AdaptiveCard
              key={result.level}
              action={action}
              showMeter={false}
              onComplete={handleComplete}
            />
          </div>
        </section>

        {/* ── Probabilistic Button showcase ──────────────── */}
        <section className="app-section">
          <h2 className="app-section__title">Probabilistic Button</h2>
          <p className="app-section__desc">
            A button whose label, colour, and state adapt to confidence.
            Below are all five bands shown simultaneously.
          </p>

          <div className="demo-grid demo-grid--buttons">
            {[0.12, 0.35, 0.58, 0.78, 0.95].map((c) => (
              <div key={c} className="demo-cell">
                <span className="demo-cell__label">{Math.round(c * 100)}%</span>
                <ProbabilisticButton
                  confidence={c}
                  label="Send Report"
                  onExecute={() => new Promise((r) => setTimeout(r, 600))}
                />
              </div>
            ))}
          </div>

          <div className="demo-current">
            <p className="demo-current__label">Live (current slider value)</p>
            <ProbabilisticButton
              confidence={confidence}
              label="Send Report"
              onExecute={() => new Promise((r) => setTimeout(r, 600))}
            />
          </div>
        </section>

        {/* ── Completed actions history ───────────────────── */}
        {completedSummaries.length > 0 && (
          <section className="app-section">
            <h2 className="app-section__title">Action History</h2>
            <p className="app-section__desc">
              A log of actions executed via the Adaptive Card above.
            </p>
            <div className="demo-grid demo-grid--single">
              {completedSummaries.map((s, i) => (
                <ActionSummary
                  key={i}
                  data={s}
                  onClose={() =>
                    setCompletedSummaries((prev) => prev.filter((_, j) => j !== i))
                  }
                />
              ))}
            </div>
          </section>
        )}

        {/* ── Architecture reference ──────────────────────── */}
        <section className="app-section app-section--arch">
          <h2 className="app-section__title">Architecture</h2>
          <div className="arch-grid">
            {ARCH_ITEMS.map((item) => (
              <div key={item.title} className="arch-card">
                <div className="arch-card__icon" style={{ color: item.color }}>
                  {item.icon}
                </div>
                <h3 className="arch-card__title">{item.title}</h3>
                <p className="arch-card__desc">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── UX Logic table ──────────────────────────────── */}
        <section className="app-section">
          <h2 className="app-section__title">Motion &amp; UX Logic</h2>
          <p className="app-section__desc">
            The motion language is derived from confidence — not hard-coded.
            Each band has a corresponding animation speed, blur, and opacity.
          </p>
          <div className="logic-table-wrapper">
            <table className="logic-table">
              <thead>
                <tr>
                  <th>Band</th>
                  <th>Score</th>
                  <th>UI Mode</th>
                  <th>Duration</th>
                  <th>Blur</th>
                  <th>UX Action</th>
                </tr>
              </thead>
              <tbody>
                {LOGIC_ROWS.map((row) => (
                  <tr
                    key={row.band}
                    className={result.level === row.level ? 'logic-table__row--active' : ''}
                  >
                    <td>
                      <span className="logic-table__band" style={{ color: row.color }}>
                        {row.band}
                      </span>
                    </td>
                    <td className="logic-table__mono">{row.score}</td>
                    <td>{row.mode}</td>
                    <td className="logic-table__mono">{row.duration}</td>
                    <td className="logic-table__mono">{row.blur}</td>
                    <td>{row.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <footer className="app-footer">
        <p>
          Probabilistic UI · Generative Design System · Built with React +
          TypeScript
        </p>
      </footer>
    </div>
  );
}

// ─── Static data ─────────────────────────────────────────────────────────────

const ARCH_ITEMS = [
  {
    title: 'ConfidenceEngine',
    icon: '⚙️',
    color: '#6366f1',
    desc: 'Core class that maps a [0,1] score to a level, motion config, colour, and UX descriptor. Fully configurable thresholds.',
  },
  {
    title: 'AdaptiveCard',
    icon: '🃏',
    color: '#8b5cf6',
    desc: 'Primary morphing component. Renders clarification, suggestion, confirmation, or summary views based on the confidence band.',
  },
  {
    title: 'MorphTransition',
    icon: '🌀',
    color: '#06b6d4',
    desc: 'Animation wrapper that applies confidence-derived motion parameters — duration, easing, blur, scale — on every level change.',
  },
  {
    title: 'ProbabilisticButton',
    icon: '🔘',
    color: '#f59e0b',
    desc: 'Button whose label and interactivity adapt: "Clarify first" at very-low, "Confirm:" prefix at medium, direct action at high.',
  },
  {
    title: 'MultiSuggestion',
    icon: '📋',
    color: '#ef4444',
    desc: 'List of ranked alternative interpretations shown when confidence is low, letting the user pick the correct intent.',
  },
  {
    title: 'ActionSummary',
    icon: '✅',
    color: '#22c55e',
    desc: 'Post-execution confirmation banner shown at high/very-high confidence, with optional undo and auto-dismiss countdown.',
  },
];

const LOGIC_ROWS = [
  {
    band: 'Uncertain',
    level: 'very-low' as const,
    score: '0 – 25%',
    mode: 'Clarification',
    duration: '600ms',
    blur: '8px',
    action: 'Ask user to rephrase',
    color: '#ef4444',
  },
  {
    band: 'Exploring',
    level: 'low' as const,
    score: '25 – 45%',
    mode: 'Multi-suggestion',
    duration: '480ms',
    blur: '4px',
    action: 'Show ranked options',
    color: '#f97316',
  },
  {
    band: 'Suggesting',
    level: 'medium' as const,
    score: '45 – 70%',
    mode: 'Confirmation',
    duration: '320ms',
    blur: '2px',
    action: 'Confirm before executing',
    color: '#eab308',
  },
  {
    band: 'Confident',
    level: 'high' as const,
    score: '70 – 88%',
    mode: 'Execute + Undo',
    duration: '200ms',
    blur: '0px',
    action: 'Execute; undo available',
    color: '#22c55e',
  },
  {
    band: 'Certain',
    level: 'very-high' as const,
    score: '88 – 100%',
    mode: 'Direct action',
    duration: '140ms',
    blur: '0px',
    action: 'Execute immediately',
    color: '#10b981',
  },
];
