import React from 'react';
import { motion } from 'motion/react';
import { Radio } from 'lucide-react';
import HalftoneField from './halftoneField';

export default function Hero({ onOpenPilot, onLaunchDashboard, onContactUs }) {
  // hero blur reveal curve
  const blurTransition = (delay = 0) => ({
    duration: 0.9,
    delay,
    ease: [0.16, 1, 0.3, 1]
  });

  return (
    <section id="hero" className="hero-section">
      {/* dot field */}
      <HalftoneField />

      {/* hero text */}
      <div className="hero-header-content">
        
        {/* pill */}
        <motion.div
          initial={{ opacity: 0, filter: 'blur(14px)', y: 12 }}
          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          transition={blurTransition(0.0)}
          className="hero-category-pill"
        >
          <Radio size={13} color="var(--daak-neon)" />
          <span>Autonomous dispatch for operating companies</span>
        </motion.div>

        {/* headline */}
        <motion.h1
          initial={{ opacity: 0, filter: 'blur(14px)', y: 12 }}
          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          transition={blurTransition(0.08)}
          className="hero-title"
        >
          All your bulk deliveries <br />
          tracked by one WhatsApp text.
        </motion.h1>

        {/* subtitle */}
        <motion.p
          initial={{ opacity: 0, filter: 'blur(14px)', y: 12 }}
          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          transition={blurTransition(0.16)}
          className="hero-subtitle"
        >
          No app downloads, no new hardware. DaakChain moves raw field texts <br />
          from your fleet into your own custom warehouse inventory. Ask for <br />
          any delivery update and it's on your live radar in seconds.
        </motion.p>

        {/* ctas */}
        <motion.div
          initial={{ opacity: 0, filter: 'blur(14px)', y: 12 }}
          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          transition={blurTransition(0.24)}
          className="hero-cta-group"
        >
          <button 
            onClick={() => onOpenPilot?.()}
            className="btn-hero-cta"
          >
            Book a Pilot &rarr;
          </button>
          <button 
            onClick={() => onContactUs?.()}
            className="btn-hero-outline"
          >
            Contact us
          </button>
        </motion.div>

      </div>
    </section>
  );
}
