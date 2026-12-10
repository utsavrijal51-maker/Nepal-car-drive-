import { useState, useEffect } from 'react';
import { Clock, ShieldCheck, Zap, Globe, Award, Terminal } from 'lucide-react';
import { motion } from 'motion/react';

export function AboutSection() {
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-US', {
          hour12: true,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const principles = [
    {
      icon: Zap,
      title: 'Performance as a Feature',
      desc: 'Speed is not an afterthought. Every interaction is profiled to run at 60 FPS, with minimal JavaScript payloads and aggressive caching.'
    },
    {
      icon: ShieldCheck,
      title: 'Mathematical Typography & Layout',
      desc: 'Spacing, type hierarchies, and component margins are derived from strict geometric scales rather than arbitrary optical guesses.'
    },
    {
      icon: Globe,
      title: 'Accessible by Construction',
      desc: 'WCAG AAA color contrast, seamless keyboard navigation traps, and screen-reader accessibility baked into primitive components.'
    }
  ];

  return (
    <section id="about" className="py-20 md:py-28 border-t border-[#1e2330] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-3 mb-12 max-w-2xl"
        >
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-400 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
            Studio Standards & Philosophy
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold font-display text-white tracking-tight">
            Craftsmanship grounded in engineering discipline.
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            We are an independent creative engineering practice dedicated to building websites and applications that feel instantaneous and endure.
          </p>
        </motion.div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Main Manifesto Card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="md:col-span-2 bg-[#11141b] border border-[#1f2535] rounded-2xl p-6 sm:p-8 space-y-6 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono text-blue-400">
                <Terminal className="w-4 h-4" />
                <span>// ENGINEERING PRINCIPLES</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold font-display text-white leading-snug">
                "Code should be as clean as the interface it renders."
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed font-sans">
                We believe modern web software has suffered from bloat: heavyweight frameworks, unmeasured dependencies, and sluggish bundle sizes. 
                Our studio takes the opposite approach. We write strictly typed, modular code with surgical precision, ensuring lightning-fast load times and rock-solid reliability across every screen size.
              </p>
            </div>

            {/* Principles cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-6 border-t border-[#1b212f]">
              {principles.map((p, idx) => {
                const PIcon = p.icon;
                return (
                  <div key={idx} className="space-y-1.5">
                    <PIcon className="w-4 h-4 text-blue-400" />
                    <h4 className="text-xs font-semibold text-white font-display">{p.title}</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{p.desc}</p>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Right Column: Studio Clock & Stack Card */}
          <div className="space-y-6">
            
            {/* Live Studio Clock */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-[#11141b] border border-[#1f2535] rounded-2xl p-6 space-y-3"
            >
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-400" />
                  Studio Local Time
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              </div>
              <div className="text-3xl font-mono font-bold text-white tracking-wider">
                {currentTime || '12:00:00 PM'}
              </div>
              <p className="text-xs text-slate-400">
                Operating globally with dedicated real-time collaboration across Americas, EMEA, and Asia-Pacific.
              </p>
            </motion.div>

            {/* Verified Tech Standards Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-[#11141b] border border-[#1f2535] rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">
                  Verified Stack
                </span>
                <Award className="w-4 h-4 text-amber-400" />
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center py-1.5 border-b border-[#1b212f]">
                  <span className="text-slate-400">Frontend Core</span>
                  <span className="font-mono text-white">React 19, TypeScript</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-[#1b212f]">
                  <span className="text-slate-400">Styling & Tokens</span>
                  <span className="font-mono text-white">Tailwind CSS, Radix UI</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-[#1b212f]">
                  <span className="text-slate-400">Animation Engine</span>
                  <span className="font-mono text-white">Motion, Canvas, WebGL</span>
                </div>
                <div className="flex justify-between items-center py-1.5">
                  <span className="text-slate-400">Performance Target</span>
                  <span className="font-mono text-emerald-400 font-bold">100 Lighthouse</span>
                </div>
              </div>
            </motion.div>

          </div>

        </div>

      </div>
    </section>
  );
}
