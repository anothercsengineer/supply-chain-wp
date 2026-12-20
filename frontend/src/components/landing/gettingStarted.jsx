import React, { useState, useRef } from 'react';
import { motion, useScroll, useTransform, useSpring, useMotionValueEvent } from 'motion/react';
import { Clock, Shield, Sparkles } from 'lucide-react';
import LightStreaks from '../lightStreaks';

export default function GettingStarted({ mobile = false }) {
  const [activeStep, setActiveStep] = useState(0);
  const tiltRef = useRef(null);
  const containerRef = useRef(null);

  const steps = [
    {
      num: '01',
      duration: '30 min',
      title: 'Ops Walkthrough',
      body: "We map your regional delivery corridors, depot locations, and top SKU parameters together over a screen share."
    },
    {
      num: '02',
      duration: '1 day',
      title: 'Route & Catalog Sync',
      body: 'Upload your driver phone numbers and distributor master list. Zero driver app installation or training required.'
    },
    {
      num: '03',
      duration: '1 hour',
      title: 'Connect WhatsApp',
      body: 'Link your verified WhatsApp Business number. Field drivers receive an automated onboarding greeting in Hindi or English.'
    },
    {
      num: '04',
      duration: 'Next morning',
      title: 'First Live Dispatch',
      body: 'Drivers send voice notes and texts as usual; the first reconciled dispatch ledger lands in your ERP before 09:00 IST.'
    }
  ];

  // flatten tilt as panel scrolls into view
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
  const panelTranslateY = useTransform(driverTilt, [0, 1], [mobile ? 0 : 40, 0]);
  const panelRotateXRaw = useTransform(driverTilt, [0, 1], [mobile ? 0 : 14, 0]);
  const panelRotateX = useTransform(panelRotateXRaw, (val) => `${val}deg`);
  const panelScale = useTransform(
    driverTilt,
    mobile ? [0, 0.3, 0.7, 1] : [0, 1],
    mobile ? [0.92, 0.965, 0.992, 1.0] : [0.97, 1.0]
  );

  // track active step from scroll
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 65%', 'end 35%']
  });
  const railScaleY = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    restDelta: 0.001
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    // split scroll into 4 step bands
    const stepIdx = Math.min(Math.floor(latest * 4), 3);
    if (stepIdx >= 0 && stepIdx <= 3) {
      setActiveStep(stepIdx);
    }
  });

  return (
    <section id="getting-started" className="section-getting-started-wrapper">
      <div ref={tiltRef} className="getting-started-tilt-wrapper">
        <motion.div
          ref={containerRef}
          className="getting-started-inset-panel"
          style={{
            translateY: panelTranslateY,
            rotateX: panelRotateX,
            scale: panelScale,
            transformStyle: mobile ? undefined : 'preserve-3d',
            transformOrigin: 'center top'
          }}
        >
        {/* dot mist + corner ribbons */}
        <div className="panel-corner-backdrop" aria-hidden="true">
          <svg className="panel-corner-dots-svg" viewBox="0 0 1420 820" fill="none" preserveAspectRatio="xMidYMid slice">
            <defs>
              <pattern id="panelDotsGrid" x="0" y="0" width="12" height="12" patternUnits="userSpaceOnUse">
                <circle cx="1.8" cy="1.8" r="1.15" fill="rgba(255, 255, 255, 0.28)" />
              </pattern>
              <radialGradient id="panelDotsTopLeft" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="white" stopOpacity="0.92" />
                <stop offset="55%" stopColor="white" stopOpacity="0.32" />
                <stop offset="100%" stopColor="white" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="panelDotsBottomRight" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="white" stopOpacity="0.88" />
                <stop offset="55%" stopColor="white" stopOpacity="0.28" />
                <stop offset="100%" stopColor="white" stopOpacity="0" />
              </radialGradient>
              <mask id="panelDotsMask">
                <circle cx="150" cy="120" r="420" fill="url(#panelDotsTopLeft)" />
                <circle cx="1290" cy="700" r="390" fill="url(#panelDotsBottomRight)" />
              </mask>
            </defs>
            <rect width="1420" height="820" fill="url(#panelDotsGrid)" mask="url(#panelDotsMask)" />
          </svg>
          <LightStreaks key="panel-corners-v12" direction="panel-corners" strandCount={9} intensity={0.95} />
        </div>

        {/* header */}
        <div className="getting-started-header">
          <div className="panel-label-pill">
            <Clock size={13} color="var(--daak-electric)" />
            <span>Getting started</span>
          </div>
          <h2 className="panel-h2">
            From your current WhatsApp group to live dispatch in 48 hours.
          </h2>
          <p className="panel-sub">
            No four-month enterprise ERP integration cycles. We connect your active driver WhatsApp groups to automated live inventory in four rapid steps.
          </p>
        </div>

        {/* timeline */}
        <div className="timeline-cockpit">
          {/* center line */}
          <div className="timeline-center-rail" />
          <motion.div
            className="timeline-progress-rail"
            style={{ scaleY: railScaleY }}
            aria-hidden="true"
          />

          {/* alternating steps */}
          <div className="timeline-steps-list">
            {steps.map((st, idx) => {
              const isActive = activeStep === idx;
              const isEven = idx % 2 === 0;

              return (
                <div 
                  key={st.num}
                  onClick={() => setActiveStep(idx)}
                  className={`timeline-step-row ${isEven ? 'step-left' : 'step-right'} ${isActive ? 'active' : ''}`}
                >
                  {/* left slot */}
                  <div className="timeline-col col-left">
                    {isEven ? (
                      <motion.div 
                        className={`step-card ${isActive ? 'card-active' : ''}`}
                        layout
                      >
                        <div className="step-card-header">
                          <div className={`step-badge ${isActive ? 'badge-active' : ''}`}>
                            {st.num}
                          </div>
                          <h4 className="step-title">{st.title}</h4>
                        </div>
                        <p className="step-body">{st.body}</p>
                      </motion.div>
                    ) : (
                      <div className="step-duration-box right-align">
                        <span className="duration-label font-mono">{st.duration}</span>
                      </div>
                    )}
                  </div>

                  {/* node dot */}
                  <div className="timeline-col-center">
                    <div className={`timeline-node-dot ${isActive ? 'node-active' : ''}`}>
                      {isActive && <div className="node-pulse-ring" />}
                    </div>
                  </div>

                  {/* right slot */}
                  <div className="timeline-col col-right">
                    {!isEven ? (
                      <motion.div 
                        className={`step-card ${isActive ? 'card-active' : ''}`}
                        layout
                      >
                        <div className="step-card-header">
                          <div className={`step-badge ${isActive ? 'badge-active' : ''}`}>
                            {st.num}
                          </div>
                          <h4 className="step-title">{st.title}</h4>
                        </div>
                        <p className="step-body">{st.body}</p>
                      </motion.div>
                    ) : (
                      <div className="step-duration-box left-align">
                        <span className="duration-label font-mono">{st.duration}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        </motion.div>
      </div>
    </section>
  );
}
