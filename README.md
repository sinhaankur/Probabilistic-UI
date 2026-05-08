# Probabilistic UI

> A Generative Design System that adapts its UX based on AI model confidence.

Standard design systems are built for static, predictable inputs. **Probabilistic UI** is a framework where every component *morphs* based on how confident the underlying model is — from presenting multiple options when uncertain, to executing tasks immediately when certain.

---

## The Idea

| Confidence | UX Mode | Behaviour |
|---|---|---|
| **0 – 25%** Uncertain | Clarification | Multiple interpretations shown; ask user to rephrase |
| **25 – 45%** Exploring | Multi-suggestion | Ranked alternatives displayed with "Did you mean?" prompt |
| **45 – 70%** Suggesting | Confirmation | Primary suggestion ready; user must confirm |
| **70 – 88%** Confident | Execute + Undo | Action executes; summary shown with undo option |
| **88 – 100%** Certain | Direct action | Immediate execution; concise summary confirmation |

---

## Architecture

```
src/
├── engine/
│   ├── confidenceEngine.ts   # Core class: score → level, motion, colour, UX
│   ├── types.ts              # TypeScript interfaces & thresholds
│   └── index.ts
└── components/
    ├── AdaptiveCard/         # Primary morphing card component
    ├── ProbabilisticButton/  # Button that adapts label & behaviour
    ├── ConfidenceMeter/      # Visual confidence band indicator
    ├── MultiSuggestion/      # Low-confidence ranked alternatives list
    ├── ActionSummary/        # High-confidence action confirmation banner
    ├── ClarificationPrompt/  # Very-low-confidence free-text clarifier
    └── MorphTransition/      # Confidence-derived animation wrapper
```

### ConfidenceEngine

The single source of truth. Given a `[0, 1]` score it returns:

- **`level`** — one of `very-low | low | medium | high | very-high`
- **`shouldExecute`** — whether the UI should act immediately
- **`shouldClarify`** — whether a clarification prompt is needed
- **`getMotionConfig()`** — animation duration, easing, blur, scale
- **`getLevelColor()`** — semantic colour for the current band

Thresholds are fully configurable:

```ts
import { ConfidenceEngine } from './engine';

const engine = new ConfidenceEngine({
  veryLow: 0.20,
  low: 0.40,
  medium: 0.65,
  high: 0.85,
});
```

### AdaptiveCard

The main component. Pass an `AdaptiveAction` and it renders the correct UX mode:

```tsx
import { AdaptiveCard } from './components/AdaptiveCard';

<AdaptiveCard
  action={{
    id: 'send-report',
    intent: 'Send weekly report to team',
    confidence: 0.82,   // ← drives everything
    suggestions: [...],
    execute: async () => { /* ... */ },
    clarificationPrompt: 'Which team and which report?',
  }}
  onComplete={(summary) => console.log(summary)}
/>
```

### Motion Language

Motion parameters are **derived from confidence** — not hard-coded:

```
very-low  → 600ms, cubic-bezier soft ease, 8px blur, 0.7 opacity
low       → 480ms, cubic-bezier soft ease, 4px blur, 0.82 opacity
medium    → 320ms, Material ease, 2px blur, 0.92 opacity
high      → 200ms, Material decelerate, 0px blur, 1.0 opacity
very-high → 140ms, Material decelerate, 0px blur, 1.0 opacity
```

---

## Getting Started

```bash
npm install
npm run dev      # Development server
npm run build    # Production build
npm run lint     # ESLint check
```

---

## Tech Stack

- **React 19** + **TypeScript** — component framework
- **Vite 8** — build tooling
- **CSS Custom Properties** — design token system
- **No external UI library** — the design system is self-contained
