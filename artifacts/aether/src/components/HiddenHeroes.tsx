import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const HEROES = [
  {
    name: "Alexia Putellas",
    team: "Spain",
    impact: "Midfield architect",
    why: "Created 7 passing triangles — each one pulling a defender out of shape before the ball was even played.",
    invisible: "Opened space for others. Never touched the ball to score, but created every goal.",
    color: "#C9B8E8",
  },
  {
    name: "Keira Walsh",
    team: "England",
    impact: "Defensive anchor",
    why: "Recovered possession 11 times in dangerous areas — preventing 2 clear goal opportunities.",
    invisible: "Pressed effectively. Her positioning made every England attack look effortless.",
    color: "#D4A5B5",
  },
  {
    name: "Lucy Bronze",
    team: "England",
    impact: "Tempo controller",
    why: "94% pass completion under high pressure — dictating when England slowed and when they accelerated.",
    invisible: "Pulled defenders wide. Created corridors for teammates she never entered herself.",
    color: "#8B6BA8",
  },
  {
    name: "Aitana Bonmatí",
    team: "Spain",
    impact: "Space creator",
    why: "Drifted into false-nine positions 14 times, each time dragging a centre-back out of position.",
    invisible: "Her off-ball movement created the goals. The assist was always in the run, not the pass.",
    color: "#C9B8E8",
  },
  {
    name: "Mary Earps",
    team: "England",
    impact: "Composure under pressure",
    why: "Command of the penalty area reduced Spain's aerial threat by 40% through positioning alone.",
    invisible: "Never had to make a difficult save — because her positioning meant the shot never came.",
    color: "#F5F0E8",
  },
];

export function HiddenHeroes() {
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (expanded) return;
    const interval = setInterval(() => {
      setIndex((i) => (i + 1) % HEROES.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [expanded]);

  const hero = HEROES[index];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, delay: 0.8 }}
      className="w-[300px] pointer-events-auto"
    >
      <div
        className="p-5 rounded-2xl bg-[#15121c]/50 backdrop-blur-xl border border-[#D4A5B5]/15 cursor-pointer hover:border-[#D4A5B5]/30 transition-all duration-500"
        onClick={() => setExpanded(!expanded)}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-[8px] font-sans tracking-[0.4em] uppercase flex items-center gap-2" style={{ color: hero.color }}>
            <svg width="7" height="7" viewBox="0 0 24 24" fill={hero.color}>
              <path d="M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9L12 2Z" />
            </svg>
            Hidden Hero AI
          </p>
          <span className="text-[7px] text-[#3D3545] tracking-widest uppercase">
            {index + 1} / {HEROES.length}
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, filter: 'blur(4px)', y: 6 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            exit={{ opacity: 0, filter: 'blur(4px)', y: -6 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-baseline gap-2 mb-1">
              <h3 className="text-xl font-serif text-[#F5F0E8] tracking-wide">{hero.name}</h3>
              <span className="text-[9px] font-sans tracking-widest uppercase" style={{ color: hero.color + '99' }}>
                {hero.team}
              </span>
            </div>

            <p className="text-[9px] font-sans text-[#8B6BA8] tracking-[0.25em] uppercase mb-3">
              {hero.impact}
            </p>

            <p className="text-[11px] font-sans text-[#C9B8E8]/70 leading-relaxed">
              {hero.why}
            </p>

            {/* Expanded WHY section */}
            <AnimatePresence>
              {expanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.4 }}
                  className="overflow-hidden"
                >
                  <div className="mt-4 pt-4 border-t border-[#3D3545]">
                    <p className="text-[8px] tracking-[0.3em] uppercase mb-2" style={{ color: hero.color }}>
                      The Invisible Work
                    </p>
                    <p className="text-[11px] font-sans text-[#F5F0E8]/60 leading-relaxed italic">
                      "{hero.invisible}"
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </AnimatePresence>

        {/* Navigation dots */}
        <div className="flex gap-1.5 mt-4 justify-center">
          {HEROES.map((_, i) => (
            <button
              key={i}
              onClick={(e) => { e.stopPropagation(); setIndex(i); }}
              className="w-1 h-1 rounded-full transition-all duration-300"
              style={{ background: i === index ? hero.color : '#3D3545' }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
