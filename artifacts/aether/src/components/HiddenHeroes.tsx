import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const HEROES = [
  {
    name: "Alexia Putellas",
    stat: "Never scored today — but increased midfield stability by 27%"
  },
  {
    name: "Keira Walsh",
    stat: "Created 4 defensive interceptions, preventing 2 expected goals"
  },
  {
    name: "Lucy Bronze",
    stat: "Dictated match tempo with 94% pass completion under high pressure"
  }
];

export function HiddenHeroes() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((i) => (i + 1) % HEROES.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, delay: 0.8 }}
      className="w-[280px] p-5 rounded-2xl bg-[#15121c]/40 backdrop-blur-xl border border-[#D4A5B5]/10 pointer-events-auto"
    >
      <p className="text-[8px] font-sans text-[#D4A5B5] tracking-[0.4em] uppercase flex items-center gap-2 mb-4">
        <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9L12 2Z" fill="#D4A5B5" />
        </svg>
        Hidden Heroes AI
      </p>
      
      <div className="h-[80px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, filter: 'blur(4px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, filter: 'blur(4px)' }}
            transition={{ duration: 0.6 }}
          >
            <h3 className="text-xl font-serif text-[#F5F0E8] mb-2 tracking-wide">{HEROES[index].name}</h3>
            <p className="text-[11px] font-sans text-[#C9B8E8]/70 leading-relaxed">
              {HEROES[index].stat}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}