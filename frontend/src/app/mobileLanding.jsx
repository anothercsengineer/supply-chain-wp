// dedicated mobile and tablet wrapper reusing all original daakchain components and animations

import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from 'motion/react';
import { Radio } from 'lucide-react';
import logoSvg from '../assets/dc-logo.svg';
import DashboardCard from '../components/landing/dashboardCard';
import RulesBento from '../components/landing/rulesBento';
import InstrumentsGrid from '../components/landing/instrumentsGrid';
import GettingStarted from '../components/landing/gettingStarted';
import Situations from '../components/landing/situations';
import SecurityPricing from '../components/landing/securityPricing';
import Newsletter from '../components/landing/newsletter';
import Footer from '../components/landing/footer';
import './mobileLanding.css';

function MobileNav({ onOpenPilot, onNavigateLogin, onScrollToId }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 28 });
  const progressWidth = useTransform(smoothProgress, [0, 1], ['0%', '100%']);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <nav
        className={`ml-nav ${scrolled ? 'scrolled' : ''} ${menuOpen ? 'menu-open' : ''}`}
        aria-label="Mobile Navigation"
      >
        <div className="ml-nav-inner">
          <button
            type="button"
            className="ml-brand"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <img src={logoSvg} alt="DaakChain" />
            <span>DaakChain</span>
          </button>

          <button
            type="button"
            className={`ml-burger ${menuOpen ? 'open' : ''}`}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span />
            <span />
          </button>
        </div>

        <div className="ml-progress-track">
          <motion.div className="ml-progress-fill" style={{ width: progressWidth }}>
            <svg
              className="ml-progress-drop"
              viewBox="0 0 24 8"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="mlDropGrad" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="#00e5ff" />
                  <stop offset="55%" stopColor="#7ff3ff" />
                  <stop offset="100%" stopColor="#ffffff" />
                </linearGradient>
              </defs>
              <path
                d="M 0 3 C 10 3, 14 0.8, 19.2 0.8 C 21.8 0.8, 23.2 2.2, 23.2 4 C 23.2 5.8, 21.8 7.2, 19.2 7.2 C 14 7.2, 10 5, 0 5 Z"
                fill="url(#mlDropGrad)"
              />
            </svg>
          </motion.div>
        </div>
      </nav>

      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.div
            key="ml-drawer"
            className="ml-drawer-clip"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="ml-drawer">
              <motion.a
                href="#instruments"
                className="ml-drawer-link"
                initial={{ opacity: 0, filter: 'blur(16px)', y: 14 }}
                animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                exit={{ opacity: 0, filter: 'blur(12px)', y: 8 }}
                transition={{ duration: 0.9, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => {
                  e.preventDefault();
                  setMenuOpen(false);
                  onScrollToId('instruments');
                }}
              >
                Features
              </motion.a>
              <motion.a
                href="#pricing"
                className="ml-drawer-link"
                initial={{ opacity: 0, filter: 'blur(16px)', y: 14 }}
                animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                exit={{ opacity: 0, filter: 'blur(12px)', y: 8 }}
                transition={{ duration: 0.9, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => {
                  e.preventDefault();
                  setMenuOpen(false);
                  onScrollToId('pricing');
                }}
              >
                Pricing
              </motion.a>
              <div className="ml-drawer-actions">
                <motion.button
                  type="button"
                  className="ml-drawer-ghost"
                  initial={{ opacity: 0, filter: 'blur(16px)', y: 14 }}
                  animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                  exit={{ opacity: 0, filter: 'blur(12px)', y: 8 }}
                  transition={{ duration: 0.9, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => {
                    setMenuOpen(false);
                    onNavigateLogin();
                  }}
                >
                  Sign In
                </motion.button>
                <motion.button
                  type="button"
                  className="ml-drawer-primary"
                  initial={{ opacity: 0, filter: 'blur(16px)', y: 14 }}
                  animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                  exit={{ opacity: 0, filter: 'blur(12px)', y: 8 }}
                  transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenPilot();
                  }}
                >
                  Book a Pilot &rarr;
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default function MobileLanding({ onOpenPilot, onNavigateLogin, onScrollToBottom }) {
  const scrollToId = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="mobile-shell">
      {/* isolated scroll-aware header so scroll state never re-renders the page */}
      <MobileNav
        onOpenPilot={onOpenPilot}
        onNavigateLogin={onNavigateLogin}
        onScrollToId={scrollToId}
      />

      {/* hero */}
      <section id="hero" className="hero-section">
        <div className="hero-header-content">
          <motion.div
            initial={{ opacity: 0, filter: 'blur(14px)', y: 12 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            transition={{ duration: 0.9, delay: 0.0, ease: [0.16, 1, 0.3, 1] }}
            className="hero-category-pill"
          >
            <Radio size={13} color="var(--daak-electric)" />
            <span>Dispatch telemetry for supply chains</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, filter: 'blur(14px)', y: 12 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            transition={{ duration: 0.9, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="hero-title"
          >
            Supply drops tracked from <br />
            just a WhatsApp text!
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, filter: 'blur(14px)', y: 12 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            transition={{ duration: 0.9, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="hero-subtitle"
          >
            No app downloads, no new hardware. DaakChain <br /> moves raw field text messages from your fleet into your own custom warehouse inventory. <br />Ask for any delivery update and it&apos;s on <br /> your live radar in seconds.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, filter: 'blur(14px)', y: 12 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            transition={{ duration: 0.9, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="hero-cta-group"
          >
            <button type="button" onClick={onOpenPilot} className="btn-hero-cta">
              Book a Pilot &rarr;
            </button>
            <button type="button" onClick={onScrollToBottom} className="btn-hero-outline">
              Contact us
            </button>
          </motion.div>
        </div>

        {/* real interactive dashboard card with odometer and live chart */}
        <DashboardCard mobile />
      </section>

      {/* real rules bento, instruments, onboarding, situations, security/pricing, newsletter, footer */}
      <RulesBento />
      <InstrumentsGrid />
      <GettingStarted mobile />
      <Situations />
      <SecurityPricing mobile />
      <Newsletter mobile />
      <Footer mobile onScrollTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
    </div>
  );
}
