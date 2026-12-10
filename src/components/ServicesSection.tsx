import { useState } from 'react';
import { Code, Palette, Layers, Cpu, CheckCircle2, Clock, Terminal, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SERVICES } from '../data/siteData';

const ICON_MAP = {
  Code,
  Palette,
  Layers,
  Cpu,
};

export function ServicesSection() {
  const [selectedServiceId, setSelectedServiceId] = useState(SERVICES[0].id);

  const activeService = SERVICES.find((s) => s.id === selectedServiceId) || SERVICES[0];
  const IconComponent = ICON_MAP[activeService.iconName as keyof typeof ICON_MAP] || Code;

  return (
    <section id="services" className="py-20 md:py-28 border-t border-[#1e2330] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-3 mb-12 max-w-2xl"
        >
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-400 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
            Specialized Engineering & Design Capabilities
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold font-display text-white tracking-tight">
            How we partner with you.
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            From initial product architecture to high-fidelity design systems and zero-latency deployment, we deliver rigorous digital solutions.
          </p>
        </motion.div>

        {/* Interactive Service Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Service Selector List */}
          <div className="lg:col-span-5 space-y-3">
            {SERVICES.map((service, index) => {
              const ServiceIcon = ICON_MAP[service.iconName as keyof typeof ICON_MAP] || Code;
              const isSelected = service.id === selectedServiceId;

              return (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.4, delay: index * 0.08 }}
                >
                  <button
                    id={`service-select-btn-${service.id}`}
                    type="button"
                    onClick={() => setSelectedServiceId(service.id)}
                    className={`w-full text-left p-5 rounded-xl border transition-all duration-200 flex items-start gap-4 ${
                      isSelected
                        ? 'bg-[#151a24] border-blue-500/50 shadow-md'
                        : 'bg-[#10131a] border-[#1f2432] hover:bg-[#131720] hover:border-[#2b3346]'
                    }`}
                  >
                    <div
                      className={`p-2.5 rounded-lg shrink-0 border ${
                        isSelected
                          ? 'bg-blue-600/20 border-blue-500/40 text-blue-400'
                          : 'bg-[#161a25] border-[#222838] text-slate-400'
                      }`}
                    >
                      <ServiceIcon className="w-5 h-5" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3
                          className={`text-base font-semibold font-display tracking-tight ${
                            isSelected ? 'text-white' : 'text-slate-300'
                          }`}
                        >
                          {service.title}
                        </h3>
                        <ChevronRight
                          className={`w-4 h-4 transition-transform ${
                            isSelected ? 'text-blue-400 translate-x-1' : 'text-slate-600'
                          }`}
                        />
                      </div>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                        {service.description}
                      </p>
                    </div>
                  </button>
                </motion.div>
              );
            })}
          </div>

          {/* Active Service Detailed Inspector Card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="lg:col-span-7 bg-[#11141b] border border-[#222838] rounded-2xl p-6 sm:p-8 space-y-6"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeService.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                {/* Header info */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1f2535]">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-blue-600/10 border border-blue-500/30 text-blue-400">
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-xl sm:text-2xl font-bold font-display text-white">
                        {activeService.title}
                      </h3>
                      <div className="flex items-center gap-2 text-xs font-mono text-slate-400 mt-0.5">
                        <Clock className="w-3.5 h-3.5 text-blue-400" />
                        <span>Typical Sprint: {activeService.typicalTimeline}</span>
                      </div>
                    </div>
                  </div>

                  <a
                    href="#estimator"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 text-xs font-semibold transition-colors"
                  >
                    <span>Estimate Scope</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </a>
                </div>

                {/* Comprehensive Deliverables */}
                <div className="space-y-3">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">
                    What is Delivered
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeService.deliverables.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 p-3 rounded-lg bg-[#141822] border border-[#1e2433] text-xs text-slate-300 leading-relaxed"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Technologies & Protocols */}
                <div className="space-y-2 pt-2">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-2">
                    <Terminal className="w-3.5 h-3.5 text-blue-400" />
                    Core Technologies & Tools
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {activeService.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1 rounded-md text-xs font-mono bg-[#161a25] border border-[#262e40] text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Quality Standard */}
                <div className="p-4 rounded-xl bg-[#0c0e14] border border-[#1b202d] text-xs text-slate-400 flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                    Includes 30-day post-launch support and type-definition audits.
                  </span>
                  <span className="font-mono text-emerald-400 text-[11px]">SLA 100%</span>
                </div>
              </motion.div>
            </AnimatePresence>

          </motion.div>

        </div>

      </div>
    </section>
  );
}
