import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const INSIGHTS = [
  "The left half-space is overloaded, forcing defensive compression",
  "High press triggers a switch to direct play — risk increases",
  "Player #10 is operating 3m further left than expected",
  "Set-piece delivery pattern identified — corner routine emerging"
];

export function AIPanel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((i) => (i + 1) % INSIGHTS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 1, delay: 0.5 }}
      className="w-[320px] p-6 rounded-2xl bg-[#15121c]/40 backdrop-blur-xl border border-[#C9B8E8]/10 shadow-[0_0_40px_rgba(0,0,0,0.5)] relative overflow-hidden pointer-events-auto"
    >
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#C9B8E8] to-transparent opacity-30"></div>
      
      <p className="text-[8px] font-sans text-[#C9B8E8] tracking-[0.4em] uppercase mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-[#C9B8E8] animate-pulse"></span>
        Live Analysis Engine
      </p>
      
      <div className="h-[72px] flex items-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-[15px] font-serif text-[#F5F0E8] leading-snug"
          >
            {INSIGHTS[index]}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-6 pt-5 border-t border-[#3D3545]/50">
        <div className="flex justify-between items-end mb-2">
          <p className="text-[8px] font-sans text-[#D4A5B5] tracking-[0.3em] uppercase">
            MOMENTUM
          </p>
          <p className="text-[8px] font-sans text-[#8B6BA8] tracking-[0.2em]">SHIFTING</p>
        </div>
        <div className="h-[3px] w-full bg-[#15121c] rounded-full overflow-hidden relative">
          <motion.div 
            className="absolute top-0 left-0 h-full w-[40%] bg-gradient-to-r from-[#8B6BA8] to-[#D4A5B5] rounded-full shadow-[0_0_10px_#D4A5B5]"
            animate={{
              left: ['0%', '60%', '0%'],
              width: ['40%', '20%', '40%']
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        </div>
      </div>
    </motion.div>
  );
}