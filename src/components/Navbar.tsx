import { useState, useEffect } from 'react';
import { Menu, X, ArrowUpRight, Sparkles, Terminal, Gamepad2 } from 'lucide-react';

interface NavbarProps {
  onOpenEstimator?: () => void;
}

export function Navbar({ onOpenEstimator }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Works', href: '#works' },
    { label: '4K Open World', href: '#game', isSpecial: true },
    { label: 'Services', href: '#services' },
    { label: 'Process', href: '#process' },
    { label: 'Estimator', href: '#estimator' },
    { label: 'About', href: '#about' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <header
      id="main-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0c0d10]/85 backdrop-blur-md border-b border-[#222731] py-3.5 shadow-sm'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo */}
        <a
          href="#"
          id="nav-brand-logo"
          className="flex items-center gap-2.5 group text-[#eceef2] hover:text-white transition-colors"
        >
          <div className="w-8 h-8 rounded-lg bg-[#1a1f2c] border border-[#2b3345] flex items-center justify-center text-blue-400 group-hover:border-blue-500/60 transition-colors">
            <Terminal className="w-4 h-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold tracking-tight text-base sm:text-lg flex items-center gap-1.5 font-display">
              MODERN<span className="text-blue-400 font-mono text-sm">//</span>STUDIO
            </span>
          </div>
        </a>

        {/* Desktop Nav Links */}
        <nav id="desktop-nav" className="hidden md:flex items-center gap-1 bg-[#13161c]/80 border border-[#222731] rounded-full px-3 py-1.5">
          {navLinks.map((link) => (
            <a
              key={link.label}
              id={`nav-link-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
              href={link.href}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-full transition-all flex items-center gap-1.5 ${
                link.isSpecial
                  ? 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 shadow-[0_0_10px_rgba(6,182,212,0.15)] font-semibold'
                  : 'text-[#9da6b8] hover:text-[#eceef2] hover:bg-[#1c212c]'
              }`}
            >
              {link.isSpecial && <Gamepad2 className="w-3.5 h-3.5 text-cyan-400" />}
              <span>{link.label}</span>
            </a>
          ))}
        </nav>

        {/* Availability Indicator & CTA */}
        <div className="hidden lg:flex items-center gap-4">
          <div
            id="status-availability-pill"
            className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#131924] border border-[#1e2a3f] text-xs font-medium text-emerald-400"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>Available for Q3/Q4</span>
          </div>

          <a
            id="nav-cta-btn"
            href="#estimator"
            onClick={onOpenEstimator}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold transition-colors shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Scope Project</span>
          </a>
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 md:hidden">
          <a
            href="#estimator"
            className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium"
          >
            Scope
          </a>
          <button
            id="mobile-menu-toggle-btn"
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg bg-[#151821] border border-[#232836] text-[#9da6b8] hover:text-white"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-panel"
          className="md:hidden bg-[#0e1117] border-b border-[#222731] px-4 pt-3 pb-5 mt-3 space-y-2"
        >
          <div className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-emerald-400 bg-[#131924] rounded-lg border border-[#1e2a3f] mb-3">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
            <span>Status: Accepting new project briefs</span>
          </div>
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-md text-base font-medium transition-colors flex items-center justify-between ${
                link.isSpecial
                  ? 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 font-semibold'
                  : 'text-[#9da6b8] hover:text-white hover:bg-[#181d27]'
              }`}
            >
              <span>{link.label}</span>
              {link.isSpecial && <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-400/20 text-cyan-300 font-mono">PLAY</span>}
            </a>
          ))}
          <div className="pt-2">
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-blue-600 text-white font-semibold text-sm"
            >
              <span>Get in Touch</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
