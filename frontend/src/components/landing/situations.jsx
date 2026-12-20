import React, { useRef } from 'react';
import { motion, useInView, useScroll, useSpring, useTransform } from 'motion/react';
import { TrendingUp } from 'lucide-react';
import { MetricOdometer } from './primitives/odometer';

export default function Situations() {
  const gridRef = useRef(null);
  const isInView = useInView(gridRef, { once: true, amount: 0.22 });
  const { scrollXProgress } = useScroll({ container: gridRef });
  const smoothProgress = useSpring(scrollXProgress, { stiffness: 90, damping: 24, restDelta: 0.001 });
  const fillScaleX = useTransform(smoothProgress, [0, 1], [0.34, 1]);
  const situations = [
    {
      id: 'depot-expansion',
      statLabel: 'Reorders queued in six depots',
      statValue: '1.8k',
      caption: 'After a depot expansion',
      title: 'Eighteen depots, one dispatch rhythm',
      body: 'Add new regional distribution points without expanding your WhatsApp coordination desk or retraining local delivery drivers.',
      chartType: 'descending-bars',
      chartData: [
        { month: 'Jul', h: 90, color: '#012F13' },
        { month: 'Aug', h: 78, color: '#04431E' },
        { month: 'Sep', h: 64, color: '#0A632E' },
        { month: 'Oct', h: 50, color: '#12833D' },
        { month: 'Nov', h: 36, color: '#58BE48' },
        { month: 'Dec', h: 24, color: '#8BC53D' }
      ]
    },
    {
      id: 'festive-surge',
      statLabel: 'Festive surge placed',
      statValue: 'Oct–Jan',
      caption: 'During seasonal volume peaks',
      title: 'Surge periods without temporary ops hires',
      body: 'Absorb Diwali, festive, and wedding season order spikes without hiring temporary data entry staff to reconcile daily warehouse logs.',
      chartType: 'surge-bars',
      chartData: [
        { label: 'J', h: 18, active: false },
        { label: 'F', h: 22, active: false },
        { label: 'M', h: 25, active: false },
        { label: 'A', h: 20, active: false },
        { label: 'M', h: 28, active: false },
        { label: 'J', h: 30, active: false },
        { label: 'J', h: 32, active: false },
        { label: 'A', h: 38, active: false },
        { label: 'S', h: 44, active: false },
        { label: 'O', h: 76, active: true },
        { label: 'N', h: 95, active: true },
        { label: 'D', h: 88, active: true }
      ]
    },
    {
      id: 'dispute-claims',
      statLabel: 'Monsoon reroutes',
      statValue: '340',
      caption: 'Auditing and dispute claims',
      title: 'Day-one audit trails for distributor disputes',
      body: 'Every delivery text and voice note produces an immutable, timestamped audit log matching drops directly to signed delivery challans and ERP inventory entries.',
      chartType: 'timeline-dots',
      milestones: [
        { day: 'Day 0', title: 'Text logged', status: 'hollow' },
        { day: 'Day 14', title: 'Route audit', status: 'mid' },
        { day: 'Day 30', title: 'Zero variance', status: 'filled' }
      ]
    }
  ];

  return (
    <section id="situations" className="section-situations">
      <div className="section-divider-dotted" />

      <div className="situations-container-inner">
        
        {/* header */}
        <div className="section-header-2col">
          <div className="section-header-col-left">
            <div className="section-label-chip">
              <TrendingUp size={13} color="var(--daak-neon)" />
              <span>Where it helps</span>
            </div>
          </div>
          <div className="section-header-col-right">
            <h2 className="section-h2">
              The three situations
              <br />
              we see most often.
            </h2>
          </div>
        </div>

        {/* 3-col grid */}
        <div ref={gridRef} className="situations-columns-grid">
          {situations.map((col, idx) => (
            <motion.div
              key={col.id}
              className="situation-column"
              initial={{ opacity: 0, y: 18 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              transition={{ duration: 0.65, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              
              {/* stat row */}
              <div className="situation-stat-row">
                <span className="situation-stat-label">{col.statLabel}</span>
                <span className="situation-stat-value font-mono">
                  {/\d/.test(col.statValue) ? (
                    <MetricOdometer text={col.statValue} direction="up" delay={idx * 0.1} />
                  ) : (
                    col.statValue
                  )}
                </span>
              </div>

              {/* mini chart */}
              <div className="situation-chart-wrapper">
                {col.chartType === 'descending-bars' && (
                  <div className="mini-chart-descending">
                    <div className="descending-bars-track">
                      {col.chartData.map((b, i) => (
                        <div key={b.month} className="descending-col">
                          <div className="bar-slot">
                            <motion.div 
                              className="descending-bar"
                              style={{ backgroundColor: b.color }}
                              initial={{ height: 0, opacity: 0.25 }}
                              animate={isInView ? { height: `${b.h}%`, opacity: 1 } : { height: 0, opacity: 0.25 }}
                              transition={{ duration: 0.68, delay: 0.16 + i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                            />
                          </div>
                          <span className="bar-x-label font-mono">{b.month}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {col.chartType === 'surge-bars' && (
                  <div className="mini-chart-surge">
                    <div className="surge-bars-track">
                      {col.chartData.map((b, i) => (
                        <div key={i} className="surge-col">
                          <div className="bar-slot">
                            <motion.div 
                              className={`surge-bar ${b.active ? 'active-surge' : 'faint-surge'}`}
                              initial={{ height: 0, opacity: 0.25 }}
                              animate={isInView ? { height: `${b.h}%`, opacity: 1 } : { height: 0, opacity: 0.25 }}
                              transition={{ duration: 0.58, delay: 0.2 + i * 0.04, ease: [0.16, 1, 0.3, 1] }}
                            />
                          </div>
                          <span className="bar-x-label font-mono">{b.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {col.chartType === 'timeline-dots' && (
                  <div className="mini-chart-milestones">
                    <div className="milestones-track">
                      <motion.div
                        className="milestones-line"
                        initial={{ scaleX: 0 }}
                        animate={isInView ? { scaleX: 1 } : { scaleX: 0 }}
                        transition={{ duration: 0.85, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        style={{ transformOrigin: 'left center' }}
                      />
                      {col.milestones.map((m, i) => (
                        <motion.div
                          key={i}
                          className="milestone-point"
                          initial={{ opacity: 0, y: 8 }}
                          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                          transition={{ duration: 0.45, delay: 0.24 + i * 0.32, ease: [0.16, 1, 0.3, 1] }}
                        >
                          <motion.div
                            className={`milestone-dot ${m.status}`}
                            initial={{ scale: 0.4 }}
                            animate={isInView ? { scale: 1 } : { scale: 0.4 }}
                            transition={{ duration: 0.4, delay: 0.24 + i * 0.32, ease: [0.16, 1, 0.3, 1] }}
                          >
                            {m.status === 'filled' && (
                              <motion.span
                                className="milestone-glow"
                                initial={{ opacity: 0, scale: 0.5 }}
                                animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 }}
                                transition={{ duration: 0.45, delay: 0.96, ease: 'easeOut' }}
                              />
                            )}
                          </motion.div>
                          <span className="milestone-day font-mono">{m.day}</span>
                          <span className="milestone-title">{m.title}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* caption */}
              <span className="situation-caption">{col.caption}</span>

              {/* title */}
              <h3 className="situation-title">{col.title}</h3>

              {/* copy */}
              <p className="situation-body">{col.body}</p>
            </motion.div>
          ))}
        </div>

        {/* mobile carousel progress slider */}
        <div className="carousel-progress-track" aria-hidden="true">
          <motion.div
            className="carousel-progress-fill"
            style={{ scaleX: fillScaleX }}
          />
        </div>

      </div>
    </section>
  );
}
