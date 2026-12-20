import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue } from 'motion/react';

const WATERMARK_LETTERS = 'DaakChain'.split('');

const letterVariants = {
  hidden: {
    y: 36,
    opacity: 0,
  },
  visible: (index) => ({
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.9,
      delay: index * 0.12,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

export default function Footer({ onScrollTop, mobile = false }) {
  const footerRef = useRef(null);
  const watermarkTextRef = useRef(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const edgeOffsetY = useMotionValue(0);

  useEffect(() => {
    if (mobile) {
      edgeOffsetY.set(0);
      const target = watermarkTextRef.current;
      if (!target || typeof IntersectionObserver === 'undefined') {
        setIsRevealed(true);
        return undefined;
      }
      const io = new IntersectionObserver(
        ([entry]) => setIsRevealed(entry.isIntersecting),
        { threshold: 0.08 }
      );
      io.observe(target);
      return () => io.disconnect();
    }

    let cachedCapTop = 250;
    const measureCapTop = () => {
      const textEl = watermarkTextRef.current;
      const firstLetter = textEl?.querySelector('.footer-watermark-letter');
      const wrapper = textEl?.parentElement;
      if (!firstLetter) return;
      const padTop = parseFloat(getComputedStyle(firstLetter).paddingTop) || 0;
      const marginBottom = wrapper ? parseFloat(getComputedStyle(wrapper).marginBottom) || 0 : 0;
      cachedCapTop = Math.max(100, Math.round(firstLetter.offsetHeight - padTop + marginBottom));
    };

    const updateReveal = () => {
      const footer = footerRef.current;
      if (!footer) return;
      const curtain = footer.previousElementSibling;
      if (!curtain) {
        edgeOffsetY.set(0);
        setIsRevealed(true);
        return;
      }

      const uncovered = window.innerHeight - curtain.getBoundingClientRect().bottom;
      if (uncovered < -100) {
        setIsRevealed(false);
        return;
      }

      const safeClearance = Math.max(0, cachedCapTop + 36 - uncovered);
      edgeOffsetY.set(safeClearance);

      // reveal once dark edge opens, reset only when hidden again
      setIsRevealed((prev) => {
        if (!prev && uncovered >= 24) return true;
        if (prev && uncovered <= 0) return false;
        return prev;
      });
    };

    const onResize = () => {
      measureCapTop();
      updateReveal();
    };

    measureCapTop();
    updateReveal();
    window.addEventListener('scroll', updateReveal, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateReveal);
      window.removeEventListener('resize', onResize);
    };
  }, [edgeOffsetY, mobile]);

  const scrollToTop = (e) => {
    e.preventDefault();
    if (onScrollTop) {
      onScrollTop();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer id="footer" ref={footerRef} className="landing-grand-footer">
      <div className="footer-container-inner">
        
        {/* top grid */}
        <div className="footer-main-grid">
          
          {/* tagline + socials */}
          <div className="footer-left-col">
            <h3 className="footer-tagline-heading">
              Dispatch telemetry
              <br />
              for supply chains
            </h3>
            <div className="footer-social-pills">
              <a 
                href="https://linkedin.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="footer-pill-btn"
              >
                LinkedIn
              </a>
              <a 
                href="https://x.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="footer-pill-btn"
              >
                X
              </a>
            </div>
          </div>

          {/* link columns */}
          <div className="footer-nav-columns">
            <div className="footer-col">
              <span className="footer-col-title font-mono">Product</span>
              <ul className="footer-nav-list">
                <li><a href="#hero">Overview</a></li>
                <li><a href="#bento">Fleet Radar</a></li>
                <li><a href="#instruments">How It Works</a></li>
                <li><a href="#getting-started">48-Hour Setup</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <span className="footer-col-title font-mono">Company</span>
              <ul className="footer-nav-list">
                <li><a href="#hero">About DaakChain</a></li>
                <li><a href="#pricing">Security Isolation</a></li>
                <li><a href="#situations">Customer Case Studies</a></li>
                <li><a href="#newsletter">Contact Ops Desk</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <span className="footer-col-title font-mono">Legal & Compliance</span>
              <ul className="footer-nav-list">
                <li><a href="#pricing">Terms of Service</a></li>
                <li><a href="#pricing">Data Processing Addendum</a></li>
                <li><a href="#pricing">Grievance Officer (IT Rules)</a></li>
                <li><a href="#pricing">SLA Guarantee</a></li>
              </ul>
            </div>
          </div>

        </div>

        {/* divider */}
        <div className="footer-divider-dotted" />

        {/* mobile inline legal links (matches reference) */}
        <div className="mobile-footer-legal-links">
          <a href="#pricing">Terms</a>
          <a href="#pricing">Privacy</a>
          <a href="#pricing">Data Processing</a>
          <a href="#pricing">SLA</a>
        </div>

        {/* legal row */}
        <div className="footer-legal-row">
          <p className="legal-disclaimer">
            DaakChain provides automated event extraction and dispatch ledger reconciliation for enterprise fleets. Figures shown in demonstrations reflect example account logistics operations.
          </p>
          <div className="legal-links-right">
            <span>DaakChain Technologies Pvt. Ltd. · CIN U72900MH2026PTC00123</span>
            <div className="copyright-line">
              <span>© 2026 DaakChain</span>
              <button 
                type="button" 
                onClick={scrollToTop} 
                className="back-to-top-btn"
              >
                <span>Back to top</span>
                <span className="arrow-up">↑</span>
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* bottom wordmark */}
      <div className="footer-watermark-wrapper" aria-hidden="true">
        <motion.div
          ref={watermarkTextRef}
          className="footer-watermark-text"
          style={{ y: edgeOffsetY }}
        >
          {WATERMARK_LETTERS.map((char, index) => (
            <motion.span
              key={`${char}-${index}`}
              className="footer-watermark-letter"
              variants={letterVariants}
              initial="hidden"
              animate={isRevealed ? 'visible' : 'hidden'}
              custom={index}
            >
              {char}
            </motion.span>
          ))}
        </motion.div>
      </div>
    </footer>
  );
}
