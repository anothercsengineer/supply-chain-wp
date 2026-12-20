import React, { useRef } from 'react';
import { motion, useInView, useScroll, useSpring, useTransform } from 'motion/react';
import { ShieldCheck, Tag } from 'lucide-react';
import { MetricOdometer } from './primitives/odometer';

// project (u, v) on isometric faces to svg coords
const CUBE = {
  T: [210, 14],
  L: [34, 116],
  R: [386, 116],
  C: [210, 218],
  BL: [34, 314],
  BC: [210, 416],
  BR: [386, 314]
};

const bilerp = (p00, p10, p01, p11, u, v) => [
  p00[0] * (1 - u) * (1 - v) + p10[0] * u * (1 - v) + p01[0] * (1 - u) * v + p11[0] * u * v,
  p00[1] * (1 - u) * (1 - v) + p10[1] * u * (1 - v) + p01[1] * (1 - u) * v + p11[1] * u * v
];

const quadPoints = (p00, p10, p01, p11, u0, u1, v0, v1) => [
  bilerp(p00, p10, p01, p11, u0, v0),
  bilerp(p00, p10, p01, p11, u1, v0),
  bilerp(p00, p10, p01, p11, u1, v1),
  bilerp(p00, p10, p01, p11, u0, v1)
].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

const buildFaceGridLines = (p00, p10, p01, p11) => {
  const lines = [];
  for (const t of [1 / 3, 2 / 3]) {
    const a = bilerp(p00, p10, p01, p11, t, 0);
    const b = bilerp(p00, p10, p01, p11, t, 1);
    const c = bilerp(p00, p10, p01, p11, 0, t);
    const d = bilerp(p00, p10, p01, p11, 1, t);
    lines.push({ x1: a[0], y1: a[1], x2: b[0], y2: b[1] });
    lines.push({ x1: c[0], y1: c[1], x2: d[0], y2: d[1] });
  }
  return lines;
};

const TOP_GRID = buildFaceGridLines(CUBE.T, CUBE.R, CUBE.L, CUBE.C);
const LEFT_GRID = buildFaceGridLines(CUBE.L, CUBE.C, CUBE.BL, CUBE.BC);
const RIGHT_GRID = buildFaceGridLines(CUBE.C, CUBE.R, CUBE.BC, CUBE.BR);
const TOP_CENTER_CORE = quadPoints(CUBE.T, CUBE.R, CUBE.L, CUBE.C, 1 / 3, 2 / 3, 1 / 3, 2 / 3);

export default function SecurityPricing({ mobile = false }) {
  const tiltRef = useRef(null);
  const pricingRef = useRef(null);
  const pricingInView = useInView(pricingRef, { once: true, amount: 0.25 });

  // 3d flip-up on scroll
  const { scrollYProgress: tiltScroll } = useScroll({
    target: tiltRef,
    offset: ['start 95%', 'start 35%']
  });
  const smoothTilt = useSpring(tiltScroll, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001
  });
  const driverTilt = mobile ? tiltScroll : smoothTilt;
  const cardTranslateY = useTransform(driverTilt, [0, 1], [mobile ? 0 : 40, 0]);
  const cardRotateXRaw = useTransform(driverTilt, [0, 1], [mobile ? 0 : 14, 0]);
  const cardRotateX = useTransform(cardRotateXRaw, (val) => `${val}deg`);
  const cardScale = useTransform(
    driverTilt,
    mobile ? [0, 0.3, 0.7, 1] : [0, 1],
    mobile ? [0.92, 0.965, 0.992, 1.0] : [0.97, 1.0]
  );

  return (
    <section id="pricing" className="section-security-pricing">
      <div className="section-divider-dotted" />

      <div className="security-pricing-container-inner">
        
        {/* security card */}
        <div ref={tiltRef} className="security-tilt-wrapper">
          <motion.div
            className="security-card"
            style={{
              y: cardTranslateY,
              rotateX: cardRotateX,
              scale: cardScale
            }}
          >
          {/* sheen */}
          <div className="security-card-glow" />

          {/* copy */}
          <div className="security-card-content">
            <div className="security-chip">
              <ShieldCheck size={13} color="var(--daak-electric)" />
              <span>Security</span>
            </div>

            <div className="security-middle">
              <h3 className="security-h3">
                Enterprise tenancy
                <br />
                &amp; data isolation.
              </h3>

              <p className="security-body">
                Your fleet telemetry and driver logs sit in a tenant-isolated database environment. Voice recordings are processed in-memory and never used for public model training.
              </p>
            </div>

            <button 
              type="button" 
              className="btn-security-link"
              onClick={() => window.open('#', '_blank')}
            >
              Read enterprise security architecture
            </button>
          </div>

          {/* isometric cube */}
          <motion.div
            className="security-cube-wrapper"
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 'some', margin: '0px 0px 120px 0px' }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            <motion.svg
              viewBox="0 0 420 420"
              className="isometric-cube-svg"
              fill="none"
              aria-hidden="true"
              animate={{ y: [-5, 5, -5] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <defs>
                <linearGradient id="cubeTopGrad" x1="120" y1="30" x2="290" y2="218" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#E2F0CC" stopOpacity="0.62" />
                  <stop offset="100%" stopColor="#9ED458" stopOpacity="0.48" />
                </linearGradient>
                <linearGradient id="cubeLeftGrad" x1="34" y1="116" x2="210" y2="340" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#6CCB55" stopOpacity="0.42" />
                  <stop offset="48%" stopColor="#147D3B" stopOpacity="0.18" />
                  <stop offset="82%" stopColor="#012F13" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="cubeRightGrad" x1="386" y1="116" x2="210" y2="340" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#2A9D4E" stopOpacity="0.34" />
                  <stop offset="52%" stopColor="#054C21" stopOpacity="0.12" />
                  <stop offset="82%" stopColor="#012F13" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="cubeFadeGrad" x1="0" y1="18" x2="0" y2="350" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="44%" stopColor="#FFFFFF" stopOpacity="0.96" />
                  <stop offset="66%" stopColor="#FFFFFF" stopOpacity="0.42" />
                  <stop offset="84%" stopColor="#FFFFFF" stopOpacity="0.07" />
                  <stop offset="94%" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>
                <mask id="cubeBottomFade">
                  <rect x="0" y="0" width="420" height="420" fill="url(#cubeFadeGrad)" />
                </mask>
              </defs>

              <g mask="url(#cubeBottomFade)" strokeLinejoin="round">
                {/* cube faces */}
                <polygon
                  points={`${CUBE.T.join(',')} ${CUBE.R.join(',')} ${CUBE.C.join(',')} ${CUBE.L.join(',')}`}
                  fill="url(#cubeTopGrad)"
                  stroke="rgba(255, 255, 255, 0.34)"
                  strokeWidth="1.25"
                />
                <polygon
                  points={`${CUBE.L.join(',')} ${CUBE.C.join(',')} ${CUBE.BC.join(',')} ${CUBE.BL.join(',')}`}
                  fill="url(#cubeLeftGrad)"
                  stroke="rgba(255, 255, 255, 0.18)"
                  strokeWidth="1"
                />
                <polygon
                  points={`${CUBE.C.join(',')} ${CUBE.R.join(',')} ${CUBE.BR.join(',')} ${CUBE.BC.join(',')}`}
                  fill="url(#cubeRightGrad)"
                  stroke="rgba(255, 255, 255, 0.14)"
                  strokeWidth="1"
                />

                {/* 3x3 grid lines */}
                {TOP_GRID.map((ln, i) => (
                  <line key={`tg-${i}`} {...ln} stroke="rgba(255, 255, 255, 0.32)" strokeWidth="1" />
                ))}
                {LEFT_GRID.map((ln, i) => (
                  <line key={`lg-${i}`} {...ln} stroke="rgba(255, 255, 255, 0.16)" strokeWidth="1" />
                ))}
                {RIGHT_GRID.map((ln, i) => (
                  <line key={`rg-${i}`} {...ln} stroke="rgba(255, 255, 255, 0.14)" strokeWidth="1" />
                ))}

                {/* center white core */}
                <polygon points={TOP_CENTER_CORE} fill="#FFFFFF" />
              </g>
            </motion.svg>
          </motion.div>
          </motion.div>
        </div>

        {/* pricing card */}
        <motion.div
          ref={pricingRef}
          className="pricing-block"
          initial={{ opacity: 0, y: 20 }}
          animate={pricingInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="pricing-chip">
            <Tag size={13} color="var(--daak-neon)" />
            <span>Pricing</span>
          </div>

          <div className="pricing-middle">
            <div className="pricing-hero-row">
              <div className="pricing-huge-number">
                <MetricOdometer text="₹4.99" direction="down" delay={0.1} inView={pricingInView} />
              </div>
              <div className="pricing-rate-sub">
                <span>per verified dispatch message.</span>
                <span>
                  Zero upfront setup fee. No hardware <br className="mobile-only-br" />
                  lock-in. Cancel anytime.
                </span>
              </div>
            </div>

            {/* breakdown */}
            <div className="pricing-example-wrapper">
              <span className="example-caption font-mono">Example · 10,000 dispatches a month</span>

              {/* progress bars */}
              <div className="pricing-two-tone-bar">
                <motion.div
                  className="progress-segment pricing-segment-retained"
                  initial={{ width: '0%', opacity: 0 }}
                  animate={pricingInView ? { width: '83%', opacity: 1 } : { width: '0%', opacity: 0 }}
                  transition={{
                    width: { duration: 0.75, delay: 0.12, ease: [0.16, 1, 0.3, 1] },
                    opacity: { duration: 0.2, delay: 0.12 }
                  }}
                />
                <motion.div
                  className="progress-segment pricing-segment-fee"
                  initial={{ width: '0%', opacity: 0 }}
                  animate={pricingInView ? { width: '17%', opacity: 1 } : { width: '0%', opacity: 0 }}
                  transition={{
                    width: { duration: 0.65, delay: 0.34, ease: [0.16, 1, 0.3, 1] },
                    opacity: { duration: 0.2, delay: 0.34 }
                  }}
                />
              </div>

              {/* inline figures row */}
              <div className="pricing-figures-row">
                <div className="figure-item left">
                  <span className="figure-val font-mono">
                    <MetricOdometer text="₹2,40,000" direction="down" delay={0.18} inView={pricingInView} />
                  </span>
                  <span className="figure-label">
                    Ops cost &amp; shrinkage <br className="mobile-only-br" />
                    saved
                  </span>
                </div>
                <div className="figure-item right">
                  <span className="figure-label">Monthly DaakChain investment</span>
                  <span className="figure-val font-mono fee">
                    <MetricOdometer text="₹49,900" direction="down" delay={0.28} inView={pricingInView} />
                    <sup>1</sup>
                  </span>
                </div>
              </div>

              <p className="pricing-footnote">
                ¹Based on average Indian FMCG/pharma distributor dispatch volumes and 1.2% shrinkage reduction.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn-worked-example"
          >
            See ROI calculation breakdown
          </button>
        </motion.div>

      </div>
    </section>
  );
}
