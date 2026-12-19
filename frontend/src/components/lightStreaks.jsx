// canvas silk ribbons
// subtle animated corner curves

import React, { useRef, useEffect } from 'react';

export default function LightStreaks({ 
  className = '', 
  style = {}, 
  strandCount = 6,
  intensity = 0.5,
  direction = 'horizontal' // 'horizontal' or 'vertical'
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let lastSec = 0;
    const isArcMode = direction === 'corner-arc' || direction === 'panel-corners';
    let hasEntered = !isArcMode;
    let hasBottomEntered = direction !== 'panel-corners';
    let enterTimeSec = null;
    let bottomEnterTimeSec = null;

    const cubicEaseOut = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
    const lerp = (a, b, t) => a + (b - a) * t;

    // per-strand wave offsets and speeds
    const strands = Array.from({ length: strandCount }, (_, i) => ({
      freq1: 0.003 + (i * 0.0007),
      freq2: 0.005 - (i * 0.0005),
      speed1: 0.008 + (i * 0.002),
      speed2: 0.012 + (i * 0.0015),
      ampY: 35 + (i * 12),
      phase: i * 0.42,
      alpha: (0.18 + (i % 2) * 0.14) * intensity,
      width: isArcMode ? (0.85 + (i % 3) * 0.25) : (1.2 + (i % 3) * 0.6),
      color: i % 2 === 0 ? '#8BC53D' : '#E2F0CC',
      flowSpeed: 0.13 + (i % 3) * 0.035,
      glintOffset: (i * 0.19) % 1
    }));

    let time = 0;
    const stopSamples = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1];

    const drawRibbonCurve = (ctx, x0, y0, cx1, cy1, cx2, cy2, x1, y1, drawProgress, sec, s, alphaMult = 1, softEndFade = true) => {
      const m0x = lerp(x0, cx1, drawProgress);
      const m0y = lerp(y0, cy1, drawProgress);
      const m1x = lerp(cx1, cx2, drawProgress);
      const m1y = lerp(cy1, cy2, drawProgress);
      const m2x = lerp(cx2, x1, drawProgress);
      const m2y = lerp(cy2, y1, drawProgress);
      const n0x = lerp(m0x, m1x, drawProgress);
      const n0y = lerp(m0y, m1y, drawProgress);
      const n1x = lerp(m1x, m2x, drawProgress);
      const n1y = lerp(m1y, m2y, drawProgress);
      const endX = lerp(n0x, n1x, drawProgress);
      const endY = lerp(n0y, n1y, drawProgress);

      const cycle = (sec * s.flowSpeed + s.glintOffset) % 1;
      const pulseCenter = -0.45 + cycle * 1.9;
      const tipFade = Math.max(0, 1 - drawProgress);
      const strandFadeIn = Math.min(1, drawProgress * 3.5);

      const grad = ctx.createLinearGradient(x0, y0, endX, endY);
      stopSamples.forEach((stop) => {
        const globalPos = stop * drawProgress;
        const dist = (globalPos - pulseCenter) / 0.17;
        const loopGlow = Math.exp(-(dist * dist)) * Math.max(0, (drawProgress - 0.5) * 2);
        const tipGlow = Math.exp(-Math.pow((1 - stop) / 0.22, 2)) * tipFade * 0.9;
        const glintGlow = Math.min(1, loopGlow + tipGlow);
        const edgeFade = softEndFade && globalPos > 0.82 ? Math.max(0, 1 - (globalPos - 0.82) / 0.18) : 1;
        const baseFloor = softEndFade ? (0.24 + 0.1 * (1 - globalPos)) : 0.36;
        const baseAlpha = baseFloor * intensity * edgeFade * alphaMult;
        const peakAlpha = Math.min(0.96, baseAlpha + glintGlow * 0.62 * intensity * edgeFade * alphaMult) * strandFadeIn;
        const r = Math.round(205 + glintGlow * 50);
        const g = Math.round(238 + glintGlow * 17);
        const b = Math.round(175 + glintGlow * 80);
        grad.addColorStop(stop, `rgba(${r}, ${g}, ${b}, ${peakAlpha.toFixed(3)})`);
      });

      ctx.beginPath();
      ctx.lineWidth = s.width;
      ctx.lineCap = 'round';
      ctx.strokeStyle = grad;
      ctx.moveTo(x0, y0);
      ctx.bezierCurveTo(m0x, m0y, n0x, n0y, endX, endY);
      ctx.stroke();
    };

    const renderArcMode = (sec) => {
      lastSec = sec;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      if (w <= 0 || h <= 0) return;

      ctx.clearRect(0, 0, w, h);
      if (!hasEntered) return;

      if (enterTimeSec === null) {
        enterTimeSec = sec;
      }
      if (!hasBottomEntered && direction === 'panel-corners') {
        const rect = canvas.getBoundingClientRect();
        const vh = window.innerHeight || document.documentElement.clientHeight || 900;
        if (rect.height > 0 && rect.top < vh && rect.bottom - rect.height * 0.28 <= vh) {
          hasBottomEntered = true;
        }
      }
      if (hasBottomEntered && bottomEnterTimeSec === null) {
        bottomEnterTimeSec = sec;
      }

      const elapsedSinceEnter = Math.max(0, sec - enterTimeSec);
      const elapsedSinceBottomEnter = bottomEnterTimeSec !== null ? Math.max(0, sec - bottomEnterTimeSec) : 0;
      const swayRamp = cubicEaseOut((elapsedSinceEnter - 0.18) / 1.6);
      const rightSwayRamp = hasBottomEntered ? cubicEaseOut((elapsedSinceBottomEnter - 0.22) / 1.8) : 0;
      const total = Math.max(1, strandCount - 1);

      strands.forEach((s, i) => {
        const norm = i / total;
        const leftDrawProgress = direction === 'panel-corners'
          ? cubicEaseOut((elapsedSinceEnter - 0.18 - i * 0.09) / 2.1)
          : cubicEaseOut((elapsedSinceEnter - 0.12 - i * 0.065) / 1.15);
        const rightDrawProgress = hasBottomEntered
          ? cubicEaseOut((elapsedSinceBottomEnter - 0.22 - i * 0.11) / 2.35)
          : 0;

        const sway1 = (Math.sin(sec * 0.65 + s.phase) * 14 + Math.cos(sec * 0.38 + s.phase * 0.6) * 6) * swayRamp;
        const sway2 = (Math.cos(sec * 0.52 + s.phase * 1.1) * 15 + Math.sin(sec * 0.31 + s.phase * 0.7) * 5) * swayRamp;
        const liftY = Math.sin(sec * 0.48 + s.phase) * 8 * swayRamp;

        if (direction === 'corner-arc') {
          if (leftDrawProgress <= 0.005) return;
          const x0 = w * (0.76 + norm * 0.19) + sway1 * 0.35;
          const y0 = -16;
          const cx1 = w * (0.61 + norm * 0.16) + sway1;
          const cy1 = h * (0.21 + norm * 0.05) + liftY;
          const cx2 = w * (0.67 + (1 - norm) * 0.15) + sway2;
          const cy2 = h * (0.46 + norm * 0.05) - liftY * 0.6;
          const x1 = w + 18;
          const y1 = h * (0.55 + norm * 0.18) + sway2 * 0.45;
          drawRibbonCurve(ctx, x0, y0, cx1, cy1, cx2, cy2, x1, y1, leftDrawProgress, sec, s, 1);
          return;
        }

        // corner s-curves: top -> lower-left, bottom-right -> upper-right
        if (leftDrawProgress > 0.005) {
          const lx0 = w * (0.16 + norm * 0.06) + sway1 * 0.25;
          const ly0 = -20;
          const lcx1 = w * (-0.04 - norm * 0.06) + sway1 * 0.75;
          const lcy1 = h * (0.22 + norm * 0.04) + liftY;
          const lcx2 = w * (0.16 + (1 - norm) * 0.07) + sway2 * 0.7;
          const lcy2 = h * (0.52 + norm * 0.05) - liftY * 0.6;
          const lx1 = -24;
          const ly1 = h * (0.78 + norm * 0.14) + sway2 * 0.35;
          drawRibbonCurve(ctx, lx0, ly0, lcx1, lcy1, lcx2, lcy2, lx1, ly1, leftDrawProgress, sec, s, 0.94, false);
        }

        if (rightDrawProgress > 0.005) {
          const rSway1 = (Math.sin(sec * 0.65 + s.phase) * 14 + Math.cos(sec * 0.38 + s.phase * 0.6) * 6) * rightSwayRamp;
          const rSway2 = (Math.cos(sec * 0.52 + s.phase * 1.1) * 15 + Math.sin(sec * 0.31 + s.phase * 0.7) * 5) * rightSwayRamp;
          const rLiftY = Math.sin(sec * 0.48 + s.phase) * 8 * rightSwayRamp;
          const rx0 = w + 24;
          const ry0 = h * (0.28 + norm * 0.14) - rSway2 * 0.35;
          const rcx1 = w * (0.78 + (1 - norm) * 0.07) - rSway2 * 0.65;
          const rcy1 = h * (0.52 + norm * 0.04) + rLiftY * 0.6;
          const rcx2 = w * (1.04 + norm * 0.06) - rSway1 * 0.65;
          const rcy2 = h * (0.76 + norm * 0.04) - rLiftY * 0.6;
          const rx1 = w * (0.58 + norm * 0.08) - rSway1 * 0.25;
          const ry1 = h + 20;
          drawRibbonCurve(ctx, rx1, ry1, rcx2, rcy2, rcx1, rcy1, rx0, ry0, rightDrawProgress, sec, s, 0.84, false);
        }
      });
    };

    const resize = () => {
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : window.innerWidth;
      const h = parent ? parent.clientHeight : window.innerHeight;
      if (isArcMode) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const nextW = Math.max(1, Math.round(w * dpr));
        const nextH = Math.max(1, Math.round(h * dpr));
        if (canvas.width === nextW && canvas.height === nextH) return;
        canvas.width = nextW;
        canvas.height = nextH;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (hasEntered) renderArcMode(lastSec);
      } else {
        if (canvas.width === w && canvas.height === h) return;
        canvas.width = w;
        canvas.height = h;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      }
    };
    resize();
    window.addEventListener('resize', resize);
    const resizeObserver = canvas.parentElement && typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(resize)
      : null;
    if (resizeObserver && canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const visibilityObserver = isArcMode && typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(
          ([entry]) => {
            if (entry && entry.isIntersecting) {
              hasEntered = true;
              visibilityObserver.disconnect();
            }
          },
          { threshold: 0.08 }
        )
      : null;
    if (visibilityObserver && canvas.parentElement) {
      visibilityObserver.observe(canvas.parentElement);
    } else if (isArcMode) {
      hasEntered = true;
    }

    const render = (now = 0) => {
      if (isArcMode) {
        renderArcMode(now * 0.001);
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      time += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const w = canvas.width;
      const h = canvas.height;

      // draw strands
      strands.forEach((s) => {
        ctx.beginPath();
        ctx.lineWidth = s.width;

        // strand gradient
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, 'rgba(139, 197, 61, 0)');
        grad.addColorStop(0.2, `rgba(139, 197, 61, ${s.alpha * 0.5})`);
        grad.addColorStop(0.5, `rgba(226, 240, 204, ${s.alpha * 0.95})`);
        grad.addColorStop(0.8, `rgba(139, 197, 61, ${s.alpha * 0.6})`);
        grad.addColorStop(1, 'rgba(139, 197, 61, 0)');

        ctx.strokeStyle = grad;
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(139, 197, 61, 0.35)';

        const points = 32;
        const dx = w / points;

        for (let i = 0; i <= points; i++) {
          const x = i * dx;
          // dual sine wave for soft drift
          const baseY = h * 0.5;
          const wave1 = Math.sin(x * s.freq1 + time * s.speed1 + s.phase) * s.ampY;
          const wave2 = Math.cos(x * s.freq2 - time * s.speed2 + s.phase * 0.5) * (s.ampY * 0.45);
          const y = baseY + wave1 + wave2;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            // smooth with quadratic curve
            const prevX = (i - 1) * dx;
            const prevBaseY = h * 0.5;
            const prevWave1 = Math.sin(prevX * s.freq1 + time * s.speed1 + s.phase) * s.ampY;
            const prevWave2 = Math.cos(prevX * s.freq2 - time * s.speed2 + s.phase * 0.5) * (s.ampY * 0.45);
            const prevY = prevBaseY + prevWave1 + prevWave2;

            const cpx = (prevX + x) / 2;
            ctx.quadraticCurveTo(prevX, prevY, cpx, (prevY + y) / 2);
          }
        }

        ctx.stroke();
      });

      // clear shadow blur
      ctx.shadowBlur = 0;
      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      if (resizeObserver) resizeObserver.disconnect();
      if (visibilityObserver) visibilityObserver.disconnect();
    };
  }, [strandCount, intensity, direction]);

  return (
    <canvas 
      ref={canvasRef} 
      className={`light-streaks-canvas ${className}`}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        ...style
      }}
    />
  );
}
