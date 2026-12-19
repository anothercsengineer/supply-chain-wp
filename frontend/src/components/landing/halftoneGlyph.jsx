import React, { useRef, useEffect } from 'react';
import { motion } from 'motion/react';

export default function HalftoneGlyph({ type = 'ingest' }) {
  const tileRef = useRef(null);
  const ambientCanvasRef = useRef(null);
  const hoverStateRef = useRef({ active: false, x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, glow: 0 });

  useEffect(() => {
    const canvas = ambientCanvasRef.current;
    const tile = tileRef.current;
    if (!canvas || !tile) return;
    const ctx = canvas.getContext('2d');
    let rafId;

    const pitch = 14;
    const drawFrame = () => {
      const st = hoverStateRef.current;
      st.x += (st.tx - st.x) * 0.16;
      st.y += (st.ty - st.y) * 0.16;
      st.glow += ((st.active ? 1 : 0) - st.glow) * 0.12;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      if (w > 0 && h > 0) {
        ctx.clearRect(0, 0, w, h);
        const mx = st.x * w;
        const my = st.y * h;
        const radius = 105;
        const cols = Math.floor(w / pitch);
        const rows = Math.floor(h / pitch);
        const ox = (w - (cols - 1) * pitch) * 0.5;
        const oy = (h - (rows - 1) * pitch) * 0.5;

        for (let r = 0; r < rows; r++) {
          const py = oy + r * pitch;
          for (let c = 0; c < cols; c++) {
            const px = ox + c * pitch;
            const dist = Math.hypot(px - mx, py - my);
            const prox = st.glow > 0.01 ? Math.max(0, 1 - dist / radius) * st.glow : 0;
            const ease = prox * prox * (3 - 2 * prox);
            const dotR = 1.0 + ease * 0.75;
            const alpha = 0.08 + ease * 0.2;
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(px, py, dotR, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    const tick = () => {
      drawFrame();
      const st = hoverStateRef.current;
      if (st.active || st.glow > 0.01) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const startLoop = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = tile.clientWidth;
      const h = tile.clientHeight;
      const nextW = Math.max(1, Math.round(w * dpr));
      const nextH = Math.max(1, Math.round(h * dpr));
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      drawFrame();
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(tile);

    const onMove = (e) => {
      const rect = tile.getBoundingClientRect();
      const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      hoverStateRef.current.active = true;
      hoverStateRef.current.tx = nx;
      hoverStateRef.current.ty = ny;
      startLoop();
    };

    const onLeave = () => {
      hoverStateRef.current.active = false;
      startLoop();
    };

    tile.addEventListener('pointermove', onMove);
    tile.addEventListener('pointerleave', onLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      tile.removeEventListener('pointermove', onMove);
      tile.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const rows = 16;
  const cols = 16;
  const pitch = 11.5;
  const offset = 14; // in 200x200 viewBox

  const dots = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = offset + c * pitch;
      const cy = offset + r * pitch;

      // normalized coords (-1 to 1)
      const nx = (c - 7.5) / 7.5;
      const ny = (r - 7.5) / 7.5;
      const dist = Math.hypot(nx, ny);
      const angle = Math.atan2(ny, nx); // -PI to PI

      let isActive = false;
      let radius = 1.1;
      let opacity = 0.16;
      let role = 'ambient';

      if (type === 'ingest') {
        // speech bubble + bottom-left tail
        const inBubbleBody = (Math.abs(nx) <= 0.68 && Math.abs(ny) <= 0.48);
        const inTail = (nx >= -0.65 && nx <= -0.25 && ny >= 0.48 && ny <= 0.82 && (nx + ny * 0.7) <= 0.1);
        
        // inner chat lines cutout
        const isInnerLine1 = (ny >= -0.22 && ny <= -0.10 && Math.abs(nx) <= 0.42);
        const isInnerLine2 = (ny >= 0.08 && ny <= 0.20 && nx >= -0.42 && nx <= 0.18);

        if ((inBubbleBody || inTail) && !isInnerLine1 && !isInnerLine2) {
          isActive = true;
          radius = 3.6;
          opacity = 0.95;
          role = 'glyph';
        } else if (isInnerLine1) {
          isActive = true;
          radius = 2.0;
          opacity = 0.55;
          role = 'ingest-line1';
        } else if (isInnerLine2) {
          isActive = true;
          radius = 2.0;
          opacity = 0.55;
          role = 'ingest-line2';
        }
      } else if (type === 'parse') {
        // curly brackets
        const leftCol = c >= 2 && c <= 6;
        const leftTopHook = (r === 3 && c >= 4 && c <= 6) || (c === 4 && (r === 4 || r === 5));
        const leftCusp = (c === 3 && (r === 6 || r === 8)) || (c === 2 && r === 7);
        const leftBotHook = (c === 4 && (r === 9 || r === 10)) || (r === 11 && c >= 4 && c <= 6);
        const isLeftBracket = leftCol && (leftTopHook || leftCusp || leftBotHook);

        const rightCol = c >= 9 && c <= 13;
        const rightTopHook = (r === 3 && c >= 9 && c <= 11) || (c === 11 && (r === 4 || r === 5));
        const rightCusp = (c === 12 && (r === 6 || r === 8)) || (c === 13 && r === 7);
        const rightBotHook = (c === 11 && (r === 9 || r === 10)) || (r === 11 && c >= 9 && c <= 11);
        const isRightBracket = rightCol && (rightTopHook || rightCusp || rightBotHook);

        // colon dots in middle
        const isColon = (c === 7 || c === 8) && (r === 6 || r === 8);

        if (isLeftBracket) {
          isActive = true;
          radius = 3.6;
          opacity = 0.95;
          role = 'parse-left';
        } else if (isRightBracket) {
          isActive = true;
          radius = 3.6;
          opacity = 0.95;
          role = 'parse-right';
        } else if (isColon) {
          isActive = true;
          radius = 2.4;
          opacity = 0.85;
          role = 'parse-colon';
        }
      } else if (type === 'radar') {
        // radar hub, rings, sweep wedge
        const isCenter = dist <= 0.16;
        const isInnerRing = dist >= 0.32 && dist <= 0.44;
        const isOuterRing = dist >= 0.70 && dist <= 0.84;
        const inSweepBeam = (angle >= -0.35 && angle <= 1.05 && dist <= 0.84 && dist >= 0.16);

        if (isCenter || isInnerRing || isOuterRing) {
          isActive = true;
          radius = 3.6;
          opacity = 0.95;
          role = 'glyph';
        } else if (inSweepBeam) {
          isActive = true;
          radius = 2.8;
          opacity = 0.75;
          role = 'radar-beam';
        }
      }

      dots.push({
        id: `${r}-${c}`,
        cx,
        cy,
        r: radius,
        opacity,
        isActive,
        dist,
        role,
        col: c,
        rowOffset: role === 'ingest-line2' ? 0.16 : 0
      });
    }
  }

  const renderDot = (d) => {
    const circle = (
      <motion.circle
        key={d.id}
        cx={d.cx}
        cy={d.cy}
        r={d.r}
        className={`halftone-dot halftone-dot-${d.role}`}
        fill={d.isActive ? '#FFFFFF' : 'rgba(226, 240, 204, 0.35)'}
        initial={{ scale: 0, opacity: 0 }}
        whileInView={{ scale: 1, opacity: d.opacity }}
        viewport={{ once: true }}
        transition={{
          duration: 0.35,
          delay: d.dist * 0.32,
          ease: [0.16, 1, 0.3, 1]
        }}
      />
    );

    if (d.role === 'ingest-line1' || d.role === 'ingest-line2') {
      return (
        <g
          key={d.id}
          className="glyph-ingest-wave-dot"
          style={{ animationDelay: `${((d.col - 4) * 0.065 + d.rowOffset).toFixed(2)}s` }}
        >
          {circle}
        </g>
      );
    }

    if (d.role === 'parse-colon') {
      return (
        <g key={d.id} className="glyph-parse-colon-dot">
          {circle}
        </g>
      );
    }

    return circle;
  };

  return (
    <div ref={tileRef} className={`halftone-glyph-tile halftone-glyph-tile-${type}`}>
      <canvas ref={ambientCanvasRef} className="halftone-ambient-canvas" aria-hidden="true" />

      <svg 
        viewBox="0 0 200 200" 
        className="halftone-glyph-svg"
        fill="none"
      >
        {type === 'parse' ? (
          <>
            <g className="glyph-parse-left-group">
              {dots.filter((d) => d.role === 'parse-left').map(renderDot)}
            </g>
            <g className="glyph-parse-right-group">
              {dots.filter((d) => d.role === 'parse-right').map(renderDot)}
            </g>
            <g className="glyph-parse-colon-group">
              {dots.filter((d) => d.role === 'parse-colon').map(renderDot)}
            </g>
            {dots.filter((d) => d.role === 'ambient').map(renderDot)}
          </>
        ) : type === 'radar' ? (
          <>
            <g className="glyph-radar-beam-group">
              {dots.filter((d) => d.role === 'radar-beam').map(renderDot)}
            </g>
            {dots.filter((d) => d.role !== 'radar-beam').map(renderDot)}
          </>
        ) : (
          <g className="glyph-ingest-group">
            {dots.map(renderDot)}
          </g>
        )}
      </svg>
    </div>
  );
}
