import React, { useRef, useEffect, useState } from 'react';
import { confidenceEngine } from '../../engine';
import type { ConfidenceLevel } from '../../engine';
import './MorphTransition.css';

interface MorphTransitionProps {
  level: ConfidenceLevel;
  children: React.ReactNode;
  className?: string;
}

/**
 * MorphTransition wraps any content and applies confidence-driven
 * enter/exit animations.  Higher confidence → crisper, faster motion.
 * Lower confidence → softer, blurrier, slower transitions.
 */
export const MorphTransition: React.FC<MorphTransitionProps> = ({
  level,
  children,
  className = '',
}) => {
  const motionCfg = confidenceEngine.getMotionConfig(level);
  const [visible, setVisible] = useState(false);
  const prevLevelRef = useRef<ConfidenceLevel | null>(null);

  // Trigger re-enter animation on level change
  useEffect(() => {
    if (prevLevelRef.current !== null && prevLevelRef.current !== level) {
      setVisible(false);
      const t = setTimeout(() => setVisible(true), 40);
      return () => clearTimeout(t);
    }
    setVisible(true);
    prevLevelRef.current = level;
  }, [level]);

  const style: React.CSSProperties = {
    '--morph-duration': `${motionCfg.duration}ms`,
    '--morph-easing': motionCfg.easing,
    '--morph-blur': `${motionCfg.blur}px`,
    '--morph-scale': String(motionCfg.scale),
    '--morph-opacity': String(motionCfg.opacity),
  } as React.CSSProperties;

  return (
    <div
      className={`morph-transition ${visible ? 'morph-transition--visible' : 'morph-transition--hidden'} ${className}`}
      style={style}
    >
      {children}
    </div>
  );
};
