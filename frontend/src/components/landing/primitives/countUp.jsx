import React, { useEffect, useState, useRef } from 'react';
import { useInView } from 'motion/react';

export default function CountUp({ 
  value = 24180, 
  start = 14200, 
  duration = 1.0, 
  prefix = '', 
  suffix = '',
  locale = 'en-IN',
  className = '' 
}) {
  const [displayValue, setDisplayValue] = useState(start);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-10% 0px' });
  const isFirstRender = useRef(true);
  const currentValRef = useRef(start);

  useEffect(() => {
    if (!isInView) return;

    const fromVal = isFirstRender.current ? start : currentValRef.current;
    isFirstRender.current = false;
    const toVal = value;
    const startTime = performance.now();
    const durationMs = duration * 1000;

    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

    let animationFrameId;
    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const easedProgress = easeOutCubic(progress);
      const current = Math.round(fromVal + (toVal - fromVal) * easedProgress);

      currentValRef.current = current;
      setDisplayValue(current);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      }
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isInView, value, start, duration]);

  // format with commas (e.g. 24,18,300)
  const formatted = displayValue.toLocaleString(locale);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}{formatted}{suffix}
    </span>
  );
}
