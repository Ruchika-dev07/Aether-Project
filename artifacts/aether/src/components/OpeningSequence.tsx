import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAetherState } from '@/hooks/useAetherState';

export function OpeningSequence() {
  const { showOpening, setShowOpening } = useAetherState();
  const [phase, setPhase] = useState<'intro' | 'cta' | 'exiting'>('intro');

  const handleBegin = () => {
    setPhase('exiting');
    setTimeout(() => setShowOpening(false), 1600);
  };

  if (!showOpening) return null;

  return (
    <AnimatePresence>
      {phase !== 'exiting' ? (
        <motion.div
          key="opening"
          className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#221C2E]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.6, ease: 'easeInOut' }}
        >
          {/* Ambient glow */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 0.15, scale: 1 }}
              transition={{ duration: 3, ease: 'easeOut' }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full"
              style={{ background: 'radial-gradient(circle, #8B6BA8 0%, transparent 70%)' }}
            />
          </div>

          {/* AETHER wordmark */}
          <motion.h1
            initial={{ opacity: 0, y: 20, filter: 'blur(12px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 2, ease: 'easeOut', delay: 0.3 }}
            className="text-[80px] md:text-[130px] font-serif text-[#F5F0E8] tracking-[0.25em] uppercase font-light drop-shadow-2xl leading-none"
          >
            AETHER
          </motion.h1>

          {/* Subtitle — fade up after logo */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 0.7, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 1.2 }}
            className="mt-5 text-[15px] md:text-[19px] font-sans text-[#F5F0E8] tracking-[0.25em] uppercase"
          >
            Seeing the Invisible Intelligence of Football
          </motion.p>

          {/* Divider */}
          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 1.2, delay: 1.6, ease: 'easeOut' }}
            className="mt-12 mb-10 w-24 h-px bg-[#C9B8E8]/30"
          />

          {/* Onboarding copy */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1.8, ease: 'easeOut' }}
            className="flex flex-col items-center text-center max-w-lg px-8"
          >
            <p className="text-[13px] md:text-[15px] font-sans text-[#C9B8E8]/80 leading-relaxed tracking-wide">
              Football has always been watched from the outside.
            </p>
            <p className="mt-3 text-[13px] md:text-[15px] font-sans text-[#C9B8E8]/60 leading-relaxed tracking-wide">
              AETHER lets you experience the invisible intelligence inside the match.
            </p>
          </motion.div>

          {/* Begin Journey button */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 2.6, ease: 'easeOut' }}
            className="mt-12"
          >
            <button
              onClick={handleBegin}
              className="group relative px-10 py-4 border border-[#C9B8E8]/30 rounded-full text-[11px] text-[#F5F0E8] tracking-[0.4em] uppercase hover:border-[#C9B8E8]/70 transition-all duration-700 overflow-hidden"
            >
              <span className="relative z-10">Begin Journey</span>
              <motion.div
                className="absolute inset-0 bg-[#C9B8E8]/8 rounded-full"
                initial={{ scale: 0, opacity: 0 }}
                whileHover={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.4 }}
              />
            </button>
          </motion.div>

          {/* Decorative corner marks */}
          {[['top-8 left-8', 'border-t border-l'], ['top-8 right-8', 'border-t border-r'],
            ['bottom-8 left-8', 'border-b border-l'], ['bottom-8 right-8', 'border-b border-r']].map(([pos, border]) => (
            <motion.div
              key={pos}
              className={`absolute ${pos} w-8 h-8 ${border} border-[#3D3545]`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 1 }}
            />
          ))}
        </motion.div>
      ) : (
        <motion.div
          key="exit"
          className="absolute inset-0 z-50 bg-[#221C2E]"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 1.6, ease: 'easeInOut' }}
        />
      )}
    </AnimatePresence>
  );
}
