import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import logoSvg from '../../assets/dc-logo.svg';

function NavContent({ onOpenPilot, onNavClick, navigate }) {
  return (
    <div className="landing-nav-inner">
      {/* logo */}
      <div 
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} 
        className="brand-wrapper"
      >
        <img 
          src={logoSvg} 
          alt="DaakChain" 
          className="brand-logo-img"
        />
        <span className="brand-name">
          DaakChain
        </span>
      </div>

      {/* center links */}
      <div className="nav-links">
        <a 
          href="#instruments" 
          onClick={(e) => onNavClick(e, 'instruments')} 
          className="nav-link"
        >
          Features
        </a>
        <a 
          href="#pricing" 
          onClick={(e) => onNavClick(e, 'pricing')} 
          className="nav-link"
        >
          Pricing
        </a>
      </div>

      {/* right actions */}
      <div className="nav-actions">
        <button 
          onClick={() => navigate('/login')}
          className="btn-ghost"
        >
          Sign In
        </button>
        <button 
          onClick={() => onOpenPilot?.()}
          className="btn-primary-pill"
        >
          Book a Pilot
        </button>
      </div>
    </div>
  );
}

export default function Nav({ onOpenPilot, onScrollTo }) {
  const [isSticky, setIsSticky] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const computeThreshold = () => {
      // grab dashboard card or hero
      const card = document.querySelector('.hero-tilt-wrapper') || document.querySelector('.hero-tilt-card');
      if (card) {
        const rect = card.getBoundingClientRect();
        // flip sticky nav once past dashboard card
        return window.scrollY + rect.bottom - 100;
      }
      return 950;
    };

    let threshold = computeThreshold();

    const handleScroll = () => {
      const currentScroll = window.scrollY;
      setIsSticky(currentScroll >= threshold);
    };

    const handleResize = () => {
      threshold = computeThreshold();
      handleScroll();
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleNavClick = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    if (onScrollTo) {
      onScrollTo(el);
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* static hero nav */}
      <nav className="landing-nav-static" aria-label="Main Navigation">
        <NavContent 
          onOpenPilot={onOpenPilot} 
          onNavClick={handleNavClick} 
          navigate={navigate} 
        />
      </nav>

      {/* sticky floating nav */}
      <nav 
        className={`landing-nav-sticky ${isSticky ? 'visible' : ''}`} 
        aria-label="Sticky Navigation"
        aria-hidden={!isSticky}
      >
        <NavContent 
          onOpenPilot={onOpenPilot} 
          onNavClick={handleNavClick} 
          navigate={navigate} 
        />
      </nav>
    </>
  );
}
