import React, { useState, useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { Mail, Check, ArrowRight } from 'lucide-react';
import logoSvg from '../../assets/dc-logo.svg';

export default function Newsletter({ mobile = false }) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const tiltRef = useRef(null);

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
  const tileTranslateY = useTransform(driverTilt, [0, 1], [mobile ? 0 : 40, 0]);
  const tileRotateXRaw = useTransform(driverTilt, [0, 1], [mobile ? 0 : 14, 0]);
  const tileRotateX = useTransform(tileRotateXRaw, (val) => `${val}deg`);
  const tileScale = useTransform(
    driverTilt,
    mobile ? [0, 0.3, 0.7, 1] : [0, 1],
    mobile ? [0.92, 0.965, 0.992, 1.0] : [0.97, 1.0]
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    setTimeout(() => {
      setEmail('');
      setSubscribed(false);
    }, 4000);
  };

  return (
    <section id="newsletter" className="section-newsletter-sheet">
      <div className="newsletter-container-inner">
        
        {/* copy + form */}
        <div className="newsletter-col-left">
          <div className="newsletter-chip">
            <Mail size={13} color="var(--daak-neon)" />
            <span>Field note</span>
          </div>

          <h2 className="newsletter-h2">
            One short note on <br className="mobile-only-br" />
            Indian{' '}
            <br />
            road logistics, <br className="mobile-only-br" />
            once a month.
          </h2>

          <p className="newsletter-body">
            One page on what changed in interstate fleet routing, GST e-way bill compliance, and what our engineering team shipped. Written by our ops team, not marketing.
          </p>

          <form onSubmit={handleSubmit} className="newsletter-form-row">
            <div className="newsletter-input-wrapper">
              <input 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Work email address"
                required
                className="newsletter-input"
              />
              <div className="input-hairline-bottom" />
            </div>

            <button 
              type="submit" 
              className={`btn-newsletter-subscribe ${subscribed ? 'subscribed' : ''}`}
            >
              {subscribed ? (
                <>
                  <Check size={15} />
                  <span>Subscribed</span>
                </>
              ) : (
                <>
                  <span>Subscribe</span>
                </>
              )}
            </button>
          </form>

          <span className="newsletter-footnote">
            No marketing spam. Unsubscribe any time with one click.
          </span>
        </div>

        {/* envelope art tile */}
        <div ref={tiltRef} className="newsletter-col-right">
          <motion.div
            className="newsletter-art-tile"
            style={{
              y: tileTranslateY,
              rotateX: tileRotateX,
              scale: tileScale
            }}
          >
            <svg className="newsletter-dot-grid" width="100%" height="100%" aria-hidden="true">
              <defs>
                <pattern id="newsletterDots" x="0" y="0" width="22" height="22" patternUnits="userSpaceOnUse">
                  <circle cx="11" cy="11" r="1.05" fill="rgba(255, 255, 255, 0.65)" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#newsletterDots)" />
            </svg>

            <motion.div
              className="isometric-envelope-reveal"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <motion.div
                className="isometric-envelope-wrapper"
                animate={{ rotateX: 2, rotateY: -16, rotateZ: [-3.4, -2.6, -3.4], y: [-2, 2, -2] }}
                transition={{
                  rotateZ: { duration: 6.5, repeat: Infinity, ease: 'easeInOut' },
                  y: { duration: 6.5, repeat: Infinity, ease: 'easeInOut' }
                }}
              >
                <svg
                  viewBox="0 0 420 288"
                  className="isometric-envelope-svg"
                  fill="none"
                >
                  <defs>
                    <linearGradient id="envSidesGrad" x1="24" y1="22" x2="396" y2="266" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#188C46" />
                      <stop offset="55%" stopColor="#107337" />
                      <stop offset="100%" stopColor="#0B5A2A" />
                    </linearGradient>
                    <linearGradient id="envBottomGrad" x1="210" y1="146" x2="210" y2="266" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#117639" />
                      <stop offset="100%" stopColor="#0A5427" />
                    </linearGradient>
                    <linearGradient id="envFlapGrad" x1="90" y1="22" x2="330" y2="152" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#C8F09B" />
                      <stop offset="55%" stopColor="#B3E47B" />
                      <stop offset="100%" stopColor="#9CD65C" />
                    </linearGradient>
                    <filter id="pureWhiteIcon">
                      <feColorMatrix
                        type="matrix"
                        values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"
                      />
                    </filter>
                    <clipPath id="envOuterClip">
                      <rect x="24" y="22" width="372" height="244" rx="14" />
                    </clipPath>
                    <filter id="envSoftShadow" x="-15%" y="-15%" width="130%" height="145%">
                      <feDropShadow dx="0" dy="8" stdDeviation="12" floodColor="#012F13" floodOpacity="0.12" />
                    </filter>
                  </defs>

                  <g filter="url(#envSoftShadow)">
                    <g clipPath="url(#envOuterClip)">
                      {/* body + side flaps */}
                      <rect x="24" y="22" width="372" height="244" rx="14" fill="url(#envSidesGrad)" />

                      {/* bottom flap */}
                      <path d="M 24 266 L 210 148 L 396 266 Z" fill="url(#envBottomGrad)" />
                      <path
                        d="M 24 266 L 210 148 L 396 266"
                        stroke="rgba(255, 255, 255, 0.28)"
                        strokeWidth="1.15"
                        fill="none"
                      />

                      {/* top flap */}
                      <path
                        d="M 24 22 L 396 22 L 396 36 L 225 144 Q 210 154 195 144 L 24 36 Z"
                        fill="url(#envFlapGrad)"
                      />
                      <path
                        d="M 24 36 L 195 144 Q 210 154 225 144 L 396 36"
                        stroke="rgba(255, 255, 255, 0.94)"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                      />
                    </g>

                    {/* wax seal */}
                    <g transform="translate(210, 148)">
                      <circle cx="0" cy="0" r="19" fill="#0E6B33" stroke="rgba(255, 255, 255, 0.9)" strokeWidth="1.35" />
                      <image href={logoSvg} x="-12" y="-12" width="24" height="24" filter="url(#pureWhiteIcon)" />
                    </g>

                    {/* label */}
                    <text
                      x="210"
                      y="230"
                      textAnchor="middle"
                      fill="rgba(255, 255, 255, 0.95)"
                      fontSize="12.5"
                      fontFamily="var(--font-sans)"
                      fontWeight="400"
                      letterSpacing="0.005em"
                    >
                      From our ops desk → to yours
                    </text>
                  </g>
                </svg>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>

      </div>
    </section>
  );
}
