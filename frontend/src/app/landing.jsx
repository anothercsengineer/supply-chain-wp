// landing page
// clean layout, 4/8px grid, spring physics

import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Radio } from 'lucide-react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import logoSvg from '../assets/dc-logo.svg';
import './landing.css';
import Nav from '../components/landing/nav';
import HalftoneField from '../components/landing/halftoneField';
import DashboardCard from '../components/landing/dashboardCard';
import RulesBento from '../components/landing/rulesBento';
import InstrumentsGrid from '../components/landing/instrumentsGrid';
import GettingStarted from '../components/landing/gettingStarted';
import Situations from '../components/landing/situations';
import SecurityPricing from '../components/landing/securityPricing';
import Newsletter from '../components/landing/newsletter';
import Footer from '../components/landing/footer';
import MobileLanding from './mobileLanding';

export default function LandingPage() {
  const navigate = useNavigate();
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 1024px)').matches : false
  );
  const [pilotModalOpen, setPilotModalOpen] = useState(false);
  const [pilotSubmitted, setPilotSubmitted] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [fleetSize, setFleetSize] = useState('25-100');

  const lenisRef = useRef(null);

  // set tab title for landing route
  useEffect(() => {
    document.title = 'DaakChain - Home';
    return () => {
      document.title = 'DaakChain';
    };
  }, []);

  // switch cleanly between desktop and mobile/tablet views
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1024px)');
    const onChange = (e) => setIsMobileOrTablet(e.matches);
    setIsMobileOrTablet(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // buttery inertial scrolling for desktop landing only (mobile uses native touch momentum)
  useEffect(() => {
    if (isMobileOrTablet) return undefined;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
      anchors: true,
    });
    lenisRef.current = lenis;

    let rafId;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isMobileOrTablet]);

  // freeze background scroll while pilot modal is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (lenis) {
      if (pilotModalOpen) {
        lenis.stop();
      } else {
        lenis.start();
      }
      return undefined;
    }
    const prevOverflow = document.body.style.overflow;
    if (pilotModalOpen) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [pilotModalOpen]);

  const scrollToTarget = (target, duration = 1.2) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, {
        duration,
        easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      });
    } else if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: 'smooth' });
    } else if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLaunchDashboard = () => {
    const token = localStorage.getItem('daakchain_token');
    if (token) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  const handleScrollToBottom = () => {
    const target = document.getElementById('footer') || document.querySelector('.landing-grand-footer') || document.getElementById('newsletter');
    if (target) {
      scrollToTarget(target);
    } else {
      scrollToTarget(document.documentElement.scrollHeight);
    }
  };

  const handlePilotSubmit = (e) => {
    e.preventDefault();
    setPilotSubmitted(true);
    setTimeout(() => {
      setPilotModalOpen(false);
      setPilotSubmitted(false);
      setCompanyName('');
      setContactEmail('');
    }, 2000);
  };

  return (
    <div className="landing-container">
      {isMobileOrTablet ? (
        <MobileLanding
          onOpenPilot={() => setPilotModalOpen(true)}
          onNavigateLogin={handleLaunchDashboard}
          onScrollToBottom={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}
        />
      ) : (
        <>
          {/* nav */}
          <Nav onOpenPilot={() => setPilotModalOpen(true)} onScrollTo={scrollToTarget} />

      {/* hero */}
      <section id="hero" className="hero-section">
        
        {/* animated halftone dot flanks */}
        <HalftoneField key="halftone-field-v2" />

        {/* hero copy */}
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
            Supply drops tracked <br />
            from just a WhatsApp text!
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, filter: 'blur(14px)', y: 12 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            transition={{ duration: 0.9, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="hero-subtitle"
          >
            No app downloads, no new hardware. DaakChain moves raw field text messages <br />
            from your fleet into your own custom warehouse inventory. Ask for any <br />
            delivery update and it's on your live radar in seconds.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, filter: 'blur(14px)', y: 12 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            transition={{ duration: 0.9, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="hero-cta-group"
          >
            <button 
              onClick={() => setPilotModalOpen(true)}
              className="btn-hero-cta"
            >
              Book a Pilot &rarr;
            </button>
            <button 
              onClick={handleScrollToBottom}
              className="btn-hero-outline"
            >
              Contact us
            </button>
          </motion.div>
        </div>

        {/* dashboard preview card */}
        <DashboardCard />
        </section>

      {/* rules bento */}
      <RulesBento />

      {/* how it works */}
      <InstrumentsGrid />

      {/* getting started timeline */}
      <GettingStarted />

      {/* situations */}
      <Situations />

      {/* security + pricing */}
      <SecurityPricing />

      {/* newsletter */}
      <Newsletter />

      {/* footer */}
      <Footer onScrollTop={() => scrollToTarget(0, 2.3)} />
        </>
      )}

      {/* pilot request modal */}
      <AnimatePresence>
        {pilotModalOpen && (
          <motion.div 
            className="modal-overlay" 
            onClick={() => setPilotModalOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div 
              className="modal-box" 
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ duration: 0.2 }}
            >
              
              <button 
                onClick={() => setPilotModalOpen(false)}
                className="modal-close-btn"
              >
                ✕
              </button>

              {pilotSubmitted ? (
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(32, 197, 93, 0.12)', border: '1px solid var(--daak-neon)', color: 'var(--daak-neon)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px auto' }}>
                    <Check size={24} color="var(--daak-neon)" />
                  </div>
                  <h3 style={{ fontSize: '19px', fontWeight: 600, color: 'var(--daak-text)', marginBottom: '6px' }}>Pilot Request Logged</h3>
                  <p style={{ fontSize: '12.5px', color: 'var(--daak-text-muted)', lineHeight: 1.5 }}>
                    Our enterprise integration lead will reach out to <strong style={{ color: 'var(--daak-text)' }}>{contactEmail || 'your email'}</strong> within 2 business hours.
                  </p>
                </div>
              ) : (
                <>
                  <div style={{ marginBottom: '20px' }}>
                    <span style={{ fontSize: '10.5px', fontFamily: 'var(--font-mono)', color: 'var(--daak-neon)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: '4px' }}>
                      Enterprise Access
                    </span>
                    <h3 style={{ fontSize: '20px', fontWeight: 600, color: 'var(--daak-text)', margin: 0 }}>Book an Enterprise Pilot</h3>
                    <p style={{ fontSize: '12px', color: 'var(--daak-text-muted)', marginTop: '4px' }}>
                      Deploy DaakChain to your delivery fleet with custom WhatsApp numbers.
                    </p>
                  </div>

                  <form onSubmit={handlePilotSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 500, color: 'var(--daak-text)', marginBottom: '4px' }}>
                        Distributor / Company Name
                      </label>
                      <input 
                        type="text" 
                        required 
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g. Metro FMCG Distributors"
                        className="form-input-control"
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 500, color: 'var(--daak-text)', marginBottom: '4px' }}>
                        Work Email
                      </label>
                      <input 
                        type="email" 
                        required 
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="manager@distributor.com"
                        className="form-input-control"
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 500, color: 'var(--daak-text)', marginBottom: '4px' }}>
                        Estimated Field Delivery Fleet
                      </label>
                      <select 
                        value={fleetSize}
                        onChange={(e) => setFleetSize(e.target.value)}
                        className="form-input-control"
                      >
                        <option value="10-25">10 - 25 Workers</option>
                        <option value="25-100">25 - 100 Workers</option>
                        <option value="100-500">100 - 500 Workers</option>
                        <option value="500+">500+ Enterprise Fleet</option>
                      </select>
                    </div>

                    <button 
                      type="submit"
                      className="btn-pilot-submit"
                    >
                      Submit Pilot Request
                    </button>
                  </form>
                </>
              )}

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
