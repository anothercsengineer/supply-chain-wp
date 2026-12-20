import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { Layers, ArrowRight } from 'lucide-react';
import HalftoneGlyph from './halftoneGlyph';
import { MetricOdometer } from './primitives/odometer';

export default function InstrumentsGrid() {
  const carouselRef = useRef(null);
  const { scrollXProgress } = useScroll({ container: carouselRef });
  const smoothProgress = useSpring(scrollXProgress, { stiffness: 90, damping: 24, restDelta: 0.001 });
  const fillScaleX = useTransform(smoothProgress, [0, 1], [0.34, 1]);
  const instruments = [
    {
      id: 'ingest',
      glyph: 'ingest',
      title: 'Ingest',
      metric: '<2s',
      desc: 'Driver WhatsApp audio & Hinglish text from any basic Android phone.',
      stats: [
        { label: 'Source', value: 'WhatsApp text & audio' },
        { label: 'Latency', value: 'Sub-second webhook' }
      ]
    },
    {
      id: 'parse',
      glyph: 'parse',
      title: 'Parse',
      metric: '99.1%',
      desc: 'Turns "bhaiya 40 peti utaar diya" into verified SKU entries.',
      stats: [
        { label: 'Engine', value: 'Gemini Multilingual AI' },
        { label: 'Error rate', value: '<0.09% verified' }
      ]
    },
    {
      id: 'radar',
      glyph: 'radar',
      title: 'Radar',
      metric: '38 vans',
      desc: 'Live inventory debit and corridor telemetry for dispatch desks.',
      stats: [
        { label: 'Mapping', value: 'Leaflet live corridor' },
        { label: 'ERP Sync', value: 'Sub-second push' }
      ]
    }
  ];

  return (
    <section id="instruments" className="section-instruments">
      <div className="section-divider-dotted" />

      <div className="instruments-container-inner">
        
        {/* header */}
        <div className="section-header-2col">
          <div className="section-header-col-left">
            <div className="section-label-chip">
              <Layers size={13} color="var(--daak-neon)" />
              <span>How it works</span>
            </div>
          </div>
          <div className="section-header-col-right">
            <h2 className="section-h2">
              Nothing exotic. Three moving engines your ops desk already understands.
            </h2>
            <p className="instruments-section-sub">
              No proprietary driver apps to install. No rugged <br className="mobile-only-br" />
              scanner hardware to lease. Everything <br className="mobile-only-br" />
              runs through standard WhatsApp <br className="mobile-only-br" />
              texts and&nbsp;voice notes, structured Gemini AI <br className="mobile-only-br" />
              parsing, and live telemetry radar.
            </p>
          </div>
        </div>

        {/* 3 cards */}
        <div
          ref={carouselRef}
          className="instruments-grid"
        >
          {instruments.map((item, idx) => (
            <motion.div
              key={item.id}
              className="instrument-card"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ duration: 0.6, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* glyph tile */}
              <HalftoneGlyph type={item.glyph} />

              {/* title + metric */}
              <div className="instrument-title-row">
                <h3 className="instrument-title">{item.title}</h3>
                <span className="instrument-metric font-mono">
                  <MetricOdometer
                    text={item.metric}
                    direction={item.id === 'ingest' ? 'down' : 'up'}
                    delay={idx * 0.12}
                  />
                </span>
              </div>

              {/* copy */}
              <p className="instrument-desc">{item.desc}</p>

              {/* stat rows */}
              <div className="instrument-stats-list">
                {item.stats.map((st, i) => (
                  <div key={i} className="dotted-leader-row">
                    <span className="leader-label">{st.label}</span>
                    <span className="leader-dots" />
                    <span className="leader-value font-mono">{st.value}</span>
                  </div>
                ))}
              </div>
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
