import React, { useRef, useEffect } from 'react';
import { Renderer, Program, Mesh, Triangle } from 'ogl';

// webgl halftone dot wavefield (ogl)
export default function HalftoneField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const hero = canvas.parentElement;

    let renderer;
    try {
      renderer = new Renderer({
        canvas,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
        alpha: true,
        premultipliedAlpha: false,
        antialias: true
      });
    } catch (e) {
      console.warn('WebGL not supported for HalftoneField:', e);
      return;
    }

    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);

    const geometry = new Triangle(gl);

    const vertex = /* glsl */ `
      attribute vec2 uv;
      attribute vec2 position;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;

    const fragment = /* glsl */ `
      precision highp float;
      varying vec2 vUv;

      uniform vec2 uResolution;
      uniform float uDpr;
      uniform float uViewportH;
      uniform float uTime;
      uniform float uPitch;
      uniform float uRMin;
      uniform float uRBase;
      uniform float uRSwell;
      uniform vec3 uLimeColor;
      uniform vec2 uMouse;
      uniform float uMouseStrength;
      uniform float uWakeR;
      uniform vec3 uRing0;
      uniform vec3 uRing1;
      uniform vec3 uRing2;
      uniform vec3 uRing3;
      uniform float uRingSpeed;
      uniform float uRingW;
      uniform float uRingLife;

      float smooth01(float a, float b, float x) {
        float t = clamp((x - a) / (b - a), 0.0, 1.0);
        return t * t * (3.0 - 2.0 * t);
      }

      float getRing(vec3 ring, vec2 pt) {
        float age = ring.z;
        if (age <= 0.0 || age >= uRingLife) return 0.0;
        float dd = length(pt - ring.xy) - age * uRingSpeed;
        return exp(-(dd * dd) / (2.0 * uRingW * uRingW)) * exp(-age * 1.6);
      }

      void main() {
        // flip y to match top-left css coords
        vec2 p = vec2(gl_FragCoord.x, uResolution.y * uDpr - gl_FragCoord.y) / uDpr;
        float W = uResolution.x;
        float H = uResolution.y;
        float vh = (uViewportH > 100.0) ? uViewportH : H;

        // dot grid
        float pitch = uPitch;
        float ox = mod(W, pitch) * 0.5;
        vec2 gridPos = floor((p - vec2(ox, 0.0)) / pitch);
        vec2 dotCenter = (gridPos + 0.5) * pitch + vec2(ox, 0.0);
        float distToCenter = length(p - dotCenter);

        // soft meniscus curve around the hero copy
        float xc = W * 0.50;
        float dx = abs(dotCenter.x - xc);

        // scale with viewport
        float rx = min(W * 0.30, 430.0);
        float yVertex = min(vh * 0.82, 700.0); // bottom vertex under the CTAs
        float ry = min(vh * 0.22, 180.0);
        float yc = yVertex - ry;

        // inner cutout flares above copy then curves below
        // flares around copy then curves down
        float rxEff = rx;
        if (dotCenter.y < yc) {
          float tFlare = (yc - dotCenter.y) / max(1.0, yc);
          rxEff = rx * (1.0 + 0.30 * pow(tFlare, 1.15));
        }

        float normX = dx / rxEff;
        float distHole;
        if (dotCenter.y >= yc) {
          float normY = (dotCenter.y - yc) / ry;
          distHole = length(vec2(normX, normY));
        } else {
          distHole = normX;
        }
        float innerHole = smooth01(0.78, 1.18, distHole);

        // big outer ellipse
        vec2 dNormOuter = (dotCenter - vec2(xc, vh * 0.55)) / vec2(W * 0.48, vh * 0.60);
        float distOuter = length(dNormOuter);
        float outerFade = 1.0 - smooth01(0.85, 1.25, distOuter);

        // fade under nav
        float topStart = max(90.0, vh * 0.12);
        float topEnd = max(160.0, vh * 0.22);
        float topFade = smooth01(topStart, topEnd, dotCenter.y);

        // fade behind dashboard card
        float botStart = min(vh * 0.95, 850.0);
        float botEnd = botStart + 180.0;
        float botFade = 1.0 - smooth01(botStart, botEnd, dotCenter.y);

        // soft side margins
        float edgeDist = min(dotCenter.x, W - dotCenter.x);
        float edgeFade = smooth01(W * 0.015, W * 0.05, edgeDist);

        // subtle ripple waves
        float phase1 = distOuter * 6.28318 * 2.2 - uTime * 2.4;
        float wave1 = sin(phase1);
        float phase2 = (dotCenter.y / (vh * 0.45) + distHole * 1.8) * 3.14159 - uTime * 1.8;
        float wave2 = sin(phase2);
        float waveComposite = 0.65 * wave1 + 0.35 * wave2;
        float waveMod = 1.0 + 0.48 * waveComposite;

        float intensity = innerHole * outerFade * topFade * botFade * edgeFade * waveMod;

        // skip invisible pixels
        if (dotCenter.y > (botEnd + 20.0) || intensity <= 0.015) {
          discard;
        }

        // cap dot size so dots don't merge
        float r = uRMin + (uRBase - uRMin) * pow(intensity, 1.15);
        r = min(4.8, r);
        float a = (0.24 + 0.72 * intensity) * topFade * botFade * edgeFade;

        // gentle hover swell
        float swell = 0.0;
        if (uMouseStrength > 0.01) {
          float dm = length(dotCenter - uMouse);
          if (dm < uWakeR * 1.5) {
            swell = exp(-(dm * dm) / (2.0 * (uWakeR * 0.45) * (uWakeR * 0.45))) * min(1.0, uMouseStrength * 1.3);
          }
        }

        // ripple rings on mouse move
        float r0 = getRing(uRing0, dotCenter);
        float r1 = getRing(uRing1, dotCenter);
        float r2 = getRing(uRing2, dotCenter);
        float r3 = getRing(uRing3, dotCenter);
        float limeGlow = max(max(r0, r1), max(r2, r3));
        swell = max(swell, limeGlow * 1.15);

        if (swell > 0.01) {
          float reach = smooth01(0.01, 0.20, intensity);
          r = min(5.4, r + uRSwell * swell * reach);
          a = min(0.98, a + swell * 0.55 * reach);
        }

        // clip outside circle
        if (distToCenter > r + 0.8 || a < 0.02) {
          discard;
        }

        // aa edge
        float edge = smooth01(r + 0.65, r - 0.65, distToCenter);
        if (edge <= 0.001) {
          discard;
        }

        // dot colors
        // base mint + white
        float crestHighlight = smooth01(0.15, 0.85, waveComposite);
        vec3 colSage = vec3(226.0 / 255.0, 240.0 / 255.0, 204.0 / 255.0); // #E2F0CC
        vec3 colWhite = vec3(1.0, 1.0, 1.0);                                // #FFFFFF
        vec3 ambientColor = mix(colSage, colWhite, crestHighlight);

        // electric blue on hover
        vec3 colElectricBlue = vec3(0.0 / 255.0, 229.0 / 255.0, 255.0 / 255.0); // #00E5FF
        vec3 colElectricCore = vec3(190.0 / 255.0, 248.0 / 255.0, 255.0 / 255.0); // radiant cyan-white highlight
        vec3 hoverColor = mix(colElectricBlue, colElectricCore, smooth01(0.35, 0.90, swell));

        // blend hover color in
        float hoverMix = smooth01(0.03, 0.65, swell);
        vec3 color = mix(ambientColor, hoverColor, hoverMix);

        gl_FragColor = vec4(color, a * edge);
      }
    `;

    const uniforms = {
      uResolution: { value: [0, 0] },
      uDpr: { value: 1 },
      uViewportH: { value: 900 },
      uTime: { value: 0 },
      uPitch: { value: 14 },
      uRMin: { value: 0.8 },
      uRBase: { value: 3.2 },
      uRSwell: { value: 2.2 },
      uLimeColor: { value: [226 / 255, 240 / 255, 204 / 255] },
      uMouse: { value: [-9999, -9999] },
      uMouseStrength: { value: 0 },
      uWakeR: { value: 140 },
      uRing0: { value: [0, 0, -1] },
      uRing1: { value: [0, 0, -1] },
      uRing2: { value: [0, 0, -1] },
      uRing3: { value: [0, 0, -1] },
      uRingSpeed: { value: 240 },
      uRingW: { value: 34 },
      uRingLife: { value: 1.8 }
    };

    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false
    });

    const mesh = new Mesh(gl, { geometry, program });

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, raf = 0, last = performance.now(), t = 0, running = true;
    const m = { x: -9999, y: -9999, tx: -9999, ty: -9999, s: 0, lastRingX: -9999, lastRingY: -9999 };
    const rings = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = hero.clientWidth;
      H = hero.clientHeight;
      renderer.setSize(W, H);
      program.uniforms.uResolution.value = [W, H];
      program.uniforms.uDpr.value = dpr;
      program.uniforms.uViewportH.value = window.innerHeight;
    };

    const onMove = (e) => {
      const r = hero.getBoundingClientRect();
      m.tx = e.clientX - r.left;
      m.ty = e.clientY - r.top;
      m.s = 1;
      if (m.x < -5000) { m.x = m.tx; m.y = m.ty; }
      if (Math.hypot(m.tx - m.lastRingX, m.ty - m.lastRingY) > 42) {
        rings.push({ x: m.tx, y: m.ty, born: t });
        if (rings.length > 4) rings.shift();
        m.lastRingX = m.tx;
        m.lastRingY = m.ty;
      }
    };
    const onLeave = () => { m.s = 0; };

    const render = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;

      m.x += (m.tx - m.x) * (1 - Math.pow(0.0008, dt));
      m.y += (m.ty - m.y) * (1 - Math.pow(0.0008, dt));
      m.s *= Math.pow(0.28, dt);

      while (rings.length && t - rings[0].born > 1.5) rings.shift();

      program.uniforms.uTime.value = t;
      program.uniforms.uMouse.value = [m.x, m.y];
      program.uniforms.uMouseStrength.value = m.s;

      const rUniforms = [program.uniforms.uRing0, program.uniforms.uRing1, program.uniforms.uRing2, program.uniforms.uRing3];
      for (let i = 0; i < 4; i++) {
        if (i < rings.length) {
          rUniforms[i].value = [rings[i].x, rings[i].y, t - rings[i].born];
        } else {
          rUniforms[i].value = [0, 0, -1];
        }
      }

      renderer.render({ scene: mesh });

      if (running && !reduce) {
        raf = requestAnimationFrame(render);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerleave', onLeave);

    const io = new IntersectionObserver(([e]) => {
      running = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (running) {
        last = performance.now();
        raf = requestAnimationFrame(render);
      }
    });
    io.observe(hero);
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-canvas-bg" aria-hidden="true" />;
}

if (import.meta.hot) {
  import.meta.hot.decline();
}
