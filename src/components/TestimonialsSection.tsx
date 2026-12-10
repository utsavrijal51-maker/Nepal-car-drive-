import { Star, MessageSquareQuote } from 'lucide-react';
import { motion } from 'motion/react';
import { TESTIMONIALS } from '../data/siteData';

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-20 md:py-28 border-t border-[#1e2330] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-2xl mx-auto space-y-3 mb-16"
        >
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-400 font-semibold">
            <MessageSquareQuote className="w-3.5 h-3.5" />
            Client Endorsements
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold font-display text-white tracking-tight">
            Trusted by founders and engineering leaders.
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            What partners say about our technical velocity, code craftsmanship, and product outcomes.
          </p>
        </motion.div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, idx) => (
            <motion.div
              key={t.id}
              id={`testimonial-${t.id}`}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.45, delay: idx * 0.12 }}
              className="bg-[#11141b] border border-[#1f2535] rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6 hover:border-slate-500/40 transition-colors"
            >
              <div className="space-y-4">
                {/* 5 Stars */}
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>

                {/* Highlight metric chip */}
                <div className="inline-block px-2.5 py-1 rounded-md bg-blue-600/10 border border-blue-500/30 text-blue-400 font-mono text-xs font-semibold">
                  {t.metricsHighlight}
                </div>

                {/* Quote */}
                <blockquote className="text-sm sm:text-base text-slate-300 leading-relaxed font-sans italic">
                  "{t.quote}"
                </blockquote>
              </div>

              {/* Author info */}
              <div className="pt-4 border-t border-[#1b212f] flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold font-display text-white">{t.author}</div>
                  <div className="text-xs text-slate-400">
                    {t.role}, <span className="text-slate-300">{t.company}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
