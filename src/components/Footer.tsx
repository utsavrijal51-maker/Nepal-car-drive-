import { ArrowUp, Terminal, Github, Twitter, Linkedin, Heart } from 'lucide-react';

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="main-footer" className="border-t border-[#1b202d] bg-[#090a0d] py-14 text-xs text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          
          {/* Logo & Manifesto */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-[#161a24] border border-[#232a3b] flex items-center justify-center text-blue-400">
                <Terminal className="w-3.5 h-3.5" />
              </div>
              <span className="font-semibold text-white tracking-tight font-display text-sm">
                MODERN<span className="text-blue-400 font-mono text-xs">//</span>STUDIO
              </span>
            </div>
            <p className="text-slate-500 max-w-sm text-xs leading-relaxed">
              Engineering high-performance web products, scalable design systems, and responsive digital interfaces.
            </p>
          </div>

          {/* Quick Navigation Links */}
          <div className="flex flex-wrap items-center gap-6 text-xs">
            <a href="#works" className="hover:text-white transition-colors">Works</a>
            <a href="#services" className="hover:text-white transition-colors">Services</a>
            <a href="#process" className="hover:text-white transition-colors">Process</a>
            <a href="#estimator" className="hover:text-white transition-colors">Cost Estimator</a>
            <a href="#about" className="hover:text-white transition-colors">Philosophy</a>
            <a href="#contact" className="hover:text-white transition-colors">Contact</a>
          </div>

          {/* Back to top */}
          <button
            id="back-to-top-btn"
            type="button"
            onClick={scrollToTop}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141722] hover:bg-[#1c2130] text-slate-300 hover:text-white border border-[#202738] transition-colors"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-[#161922] flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-[11px]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>All systems operational &bull; Edge CDN Active</span>
          </div>

          <div>
            &copy; {new Date().getFullYear()} Modern Web Studio. All rights reserved. Crafted with React 19 & Tailwind CSS.
          </div>
        </div>

      </div>
    </footer>
  );
}
