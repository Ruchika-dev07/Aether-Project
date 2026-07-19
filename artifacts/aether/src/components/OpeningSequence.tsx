import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAetherState } from '@/hooks/useAetherState';

export function OpeningSequence() {
  const { showOpening, setShowOpening } = useAetherState();
  const [phase, setPhase] = useState<'dark' | 'text' | 'done'>('dark');

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('text'), 1000);
    const t2 = setTimeout(() => {
      setPhase('done');
      setTimeout(() => setShowOpening(false), 1500);
    }, 4500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [setShowOpening]);

  if (!showOpening) return null;

  return (
    <AnimatePresence>
      {phase !== 'done' && (
        <motion.div 
          className="absolute inset-0 z-50 flex flex-col items-center justify-center pointer-events-none"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 1.5, ease: 'easeInOut' } }}
        >
          {phase === 'text' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
              transition={{ duration: 2.5, ease: 'easeOut' }}
              className="flex flex-col items-center text-center mt-[20vh]"
            >
              <h1 className="text-6xl md:text-[120px] font-serif text-[#F5F0E8] tracking-[0.25em] uppercase font-light drop-shadow-2xl">
                AETHER
              </h1>
              <p className="text-[9px] md:text-[12px] font-sans text-[#D4A5B5] tracking-[0.5em] uppercase mt-6 opacity-90 drop-shadow-md">
                Living Intelligence of Football
              </p>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}