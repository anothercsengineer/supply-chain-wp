import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sliders, Clock, ShieldCheck, ArrowRight, Zap, CheckCircle2 } from 'lucide-react';
import Odometer from './primitives/odometer';
import LightStreaks from '../lightStreaks';

export default function RulesBento() {
  const [selectedDay, setSelectedDay] = useState(3); // Default Thursday (today)

  const days = [
    { day: 'M', date: '14', status: 'past' },
    { day: 'T', date: '15', status: 'past' },
    { day: 'W', date: '16', status: 'past' },
    { day: 'T', date: '17', status: 'today' },
    { day: 'F', date: '18', status: 'future' },
    { day: 'S', date: '19', status: 'weekend' },
    { day: 'S', date: '20', status: 'weekend' }
  ];

  // flat base up to 46% floor line + surplus cap above
  const barData = [
    { day: 'Mon', base: 46, cap: 14 },
    { day: 'Tue', base: 46, cap: 22 },
    { day: 'Wed', base: 46, cap: 38 },
    { day: 'Thu', base: 46, cap: 50 },
    { day: 'Fri', base: 46, cap: 8 },
    { day: 'Sat', base: 46, cap: 24 },
    { day: 'Sun', base: 46, cap: 36 }
  ];

  return (
    <section id="bento" className="section-bento-rules">
      <div className="section-divider-dotted" />

      <div className="bento-container-inner">
        
        {/* header */}
        <div className="section-header-2col">
          <div className="section-header-col-left">
            <div className="section-label-chip">
              <Sliders size={13} color="var(--daak-neon)" />
              <span>What you control</span>
            </div>
          </div>
          <div className="section-header-col-right">
            <h2 className="section-h2">
              Set the rules once. <br className="mobile-only-br" />
              After that it runs without anyone texting back.
            </h2>
          </div>
        </div>

        {/* 3-col bento grid */}
        <div className="rules-bento-grid">
          
          {/* col 1: floor rule + bars */}
          <motion.div 
            className="bento-col-floor"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div>
              <span className="bento-card-title">Automated depot reorder thresholds</span>
              <p className="bento-card-body">
                Set minimum safety stock per regional hub. If transit vans report drops below buffer level, DaakChain flags an automated restock event to your central warehouse.
              </p>
            </div>

            {/* stacked bar chart */}
            <div className="floor-chart-container">
              <div className="floor-bars-row">
                {/* dashed floor line */}
                <div className="floor-threshold-line">
                  <span className="floor-threshold-chip">Buffer Floor • 200 cartons</span>
                </div>

                {barData.map((bar, idx) => (
                  <div key={bar.day} className="floor-bar-col">
                    <div className="floor-bar-track">
                      <motion.div 
                        className="floor-bar-stack"
                        initial={{ height: 0 }}
                        whileInView={{ height: `${bar.base + bar.cap}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <div className="floor-bar-cap" style={{ height: `${(bar.cap / (bar.base + bar.cap)) * 100}%` }} />
                        <div className="floor-bar-base" style={{ height: `${(bar.base / (bar.base + bar.cap)) * 100}%` }} />
                      </motion.div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* col 2: schedule + odometer */}
          <div className="bento-col-stacked">
            
            <motion.div 
              className="bento-flat-item"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="bento-card-title">Parsed every dispatch window</span>
              <p className="bento-card-body" style={{ marginBottom: '22px' }}>
                At 07:30 IST, before morning fleet rolls out
              </p>

              {/* calendar strip */}
              <div className="calendar-pills-row">
                {days.map((d, i) => (
                  <div key={i} className="calendar-day-col">
                    <span className="calendar-weekday-head">{d.day}</span>
                    <button
                      onClick={() => setSelectedDay(i)}
                      className={`calendar-day-pill ${d.status} ${selectedDay === i ? 'active' : ''}`}
                    >
                      {d.date}
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div 
              className="bento-flat-item"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="bento-card-title" style={{ marginBottom: '2px' }}>Mean reconciliation time</span>
              <span className="bento-card-subhead">Example Account</span>
              
              <div style={{ margin: '12px 0 14px 0' }}>
                <span className="odometer-stat-text">
                  <Odometer value={6} unit="sec" />
                </span>
              </div>

              <p className="bento-card-caption">
                Average from driver WhatsApp voice note to ERP inventory deduction. Longest Hinglish note parsed in 38 seconds.
              </p>
            </motion.div>

          </div>

          {/* col 3: dark highlight card */}
          <motion.div 
            className="bento-card bento-card-tall-dark"
            initial={{ opacity: 0, y: 20, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.65, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* dot mist + silk streaks */}
            <div className="dark-card-streaks-corner" aria-hidden="true">
              <motion.svg
                className="dark-card-backdrop-svg dark-card-dots-svg"
                viewBox="0 0 360 440"
                fill="none"
                preserveAspectRatio="xMaxYMin slice"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              >
                <defs>
                  <pattern id="darkCardDots" x="0" y="0" width="11" height="11" patternUnits="userSpaceOnUse">
                    <circle cx="1.8" cy="1.8" r="1.15" fill="rgba(255, 255, 255, 0.34)" />
                  </pattern>
                  <radialGradient id="darkDotsFade" cx="84%" cy="18%" r="52%">
                    <stop offset="0%" stopColor="white" stopOpacity="0.95" />
                    <stop offset="55%" stopColor="white" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="white" stopOpacity="0" />
                  </radialGradient>
                  <mask id="darkDotsMask">
                    <rect width="360" height="440" fill="url(#darkDotsFade)" />
                  </mask>
                </defs>
                <rect width="360" height="440" fill="url(#darkCardDots)" mask="url(#darkDotsMask)" />
              </motion.svg>
              <LightStreaks direction="corner-arc" strandCount={7} intensity={0.95} />
            </div>

            <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
              <div>
                <motion.div
                  className="giant-speed-stat"
                  initial={{ opacity: 0, y: 10, filter: 'blur(8px)' }}
                  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.65, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
                >
                  &lt;10s
                </motion.div>

                {/* mini timeline */}
                <div className="bento-mini-timeline">
                  <motion.div
                    className="timeline-mini-item timeline-mini-first"
                    initial={{ opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{ duration: 0.45, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <motion.span
                      className="timeline-mini-connector"
                      aria-hidden="true"
                      initial={{ scaleY: 0 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={{ once: true, amount: 0.12 }}
                      transition={{ duration: 0.36, delay: 0.44, ease: [0.16, 1, 0.3, 1] }}
                    />
                    <span className="timeline-mini-dot" />
                    <div>
                      <span className="timeline-mini-time">Today 11:42</span>
                      <p className="timeline-mini-text">Delivery audio · 120 ctns (Bhiwandi)</p>
                    </div>
                  </motion.div>

                  <motion.div
                    className="timeline-mini-item"
                    style={{ marginTop: '18px' }}
                    initial={{ opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{ duration: 0.45, delay: 0.54, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <span className="timeline-mini-dot active" />
                    <div>
                      <span className="timeline-mini-time">11:42:06</span>
                      <p className="timeline-mini-text">SKU &amp; batch reconciled in ERP</p>
                    </div>
                  </motion.div>
                </div>
              </div>

              <motion.div
                style={{ marginTop: '28px' }}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.5, delay: 0.62, ease: [0.16, 1, 0.3, 1] }}
              >
                <span className="dark-card-footer-title">Updated before dispatch.</span>
                <p className="dark-card-footer-body">
                  Send a voice note before rollout and your ERP ledger balances before stop two. No evening paperwork or manual tally.
                </p>
              </motion.div>
            </div>
          </motion.div>

          {/* row 2: approval row */}
          <motion.div 
            className="bento-row2-flat"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="row2-left-copy">
              <span className="bento-card-title">Dual verification on delivery exceptions</span>
              <p className="bento-card-body">
                Discrepancies above 50 cartons or damaged seal reports require supervisor sign-off before invoice closure.
              </p>
            </div>

            <div className="row2-right-chips">
              <span className="approver-role-text">Depot Manager</span>
              <span className="plus-divider">+</span>
              <span className="approver-role-text">Driver Voice Note</span>
            </div>
          </motion.div>

        </div>

      </div>
    </section>
  );
}
