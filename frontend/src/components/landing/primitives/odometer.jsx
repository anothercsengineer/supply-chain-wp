import React, { useRef } from 'react';
import { motion, useInView } from 'motion/react';

const buildDigitStrip = (target, direction = 'up') => {
  if (direction === 'down') {
    const start = 9;
    const strip = [];
    for (let n = start; n >= target; n--) strip.push(n);
    if (strip.length < 4) {
      for (let extra = 9; extra >= target; extra--) strip.push(extra);
    }
    return strip;
  }
  const base = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  if (target <= 3) {
    return [...base, ...base.slice(0, target + 1)];
  }
  return base.slice(0, target + 1);
};

export function MetricOdometer({ text = '', direction = 'up', delay = 0, className = '', inView }) {
  const ref = useRef(null);
  const measuredInView = useInView(ref, { once: true, amount: 0.35 });
  const isInView = inView !== undefined ? inView : measuredInView;

  let digitCount = 0;
  const tokens = text.split('').map((ch, idx) => {
    if (/\d/.test(ch)) {
      const target = Number(ch);
      const strip = buildDigitStrip(target, direction);
      const digitDelay = delay + digitCount * 0.09;
      digitCount += 1;
      return { type: 'digit', id: `d-${idx}`, strip, delay: digitDelay };
    }
    return { type: 'char', id: `c-${idx}`, ch };
  });

  return (
    <span
      ref={ref}
      className={`odometer-wrapper tabular-nums ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'baseline',
        lineHeight: '1.05em',
        overflow: 'visible'
      }}
    >
      {tokens.map((tok) => {
        if (tok.type === 'char') {
          return (
            <span key={tok.id} style={{ whiteSpace: 'pre', lineHeight: '1.05em' }}>
              {tok.ch}
            </span>
          );
        }
        const finalPct = -((tok.strip.length - 1) / tok.strip.length) * 100;
        return (
          <span
            key={tok.id}
            style={{
              display: 'inline-block',
              overflow: 'hidden',
              height: '1.05em',
              lineHeight: '1.05em',
              verticalAlign: 'bottom'
            }}
          >
            <motion.span
              initial={{ y: '0%' }}
              animate={isInView ? { y: `${finalPct}%` } : { y: '0%' }}
              transition={{ duration: 1.15, delay: tok.delay, ease: [0.16, 1, 0.3, 1] }}
              style={{ display: 'flex', flexDirection: 'column' }}
            >
              {tok.strip.map((n, i) => (
                <span
                  key={i}
                  style={{ height: '1.05em', lineHeight: '1.05em', display: 'block', textAlign: 'center' }}
                >
                  {n}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

export default function Odometer({ value = 6, unit = 's', className = '' }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-10% 0px' });
  const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

  return (
    <div ref={ref} className={`odometer-wrapper ${className}`} style={{ display: 'inline-flex', alignItems: 'baseline', overflow: 'visible', height: '1.05em' }}>
      <div style={{ overflow: 'hidden', height: '1.05em', lineHeight: '1em' }}>
        <motion.div
          initial={{ y: '0%' }}
          animate={isInView ? { y: `-${value * 10}%` } : { y: '0%' }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          style={{ display: 'flex', flexDirection: 'column' }}
        >
          {digits.map((d) => (
            <span key={d} style={{ height: '1.05em', lineHeight: '1em', display: 'block' }}>
              {d}
            </span>
          ))}
        </motion.div>
      </div>
      {unit && (
        <span style={{ fontSize: '0.45em', marginLeft: '6px', paddingRight: '0.1em', letterSpacing: '-0.01em', fontWeight: 500, color: 'var(--daak-muted-light)' }}>
          {unit}
        </span>
      )}
    </div>
  );
}
