import { useEffect, useRef } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, DepthOfField, Noise } from '@react-three/postprocessing';
import { motion, AnimatePresence } from 'framer-motion';
import { FootballCore } from './FootballCore';
import { OpeningSequence } from './OpeningSequence';
import { OrbitalObjects } from './OrbitalObjects';
import { ParticleSystem } from './ParticleSystem';
import { AIPanel } from './AIPanel';
import { HiddenHeroes } from './HiddenHeroes';
import { MatchUniverse } from './MatchUniverse';
import { FutureVision } from './FutureVision';
import { VARRings } from './VARRings';
import { MomentumShockwaves } from './MomentumShockwave';
import { EchoRings } from './EchoRings';
import { SpaceVision } from './SpaceVision';
import { EmotionClouds } from './EmotionClouds';
import { useAetherState } from '@/hooks/useAetherState';

// ── Cinematic camera drift ──────────────────────────────────────────────────
function CinematicCamera({ frozen }: { frozen: boolean }) {
  const { camera } = useThree();
  const { insideBall } = useAetherState();
  const tRef = useRef(0);

  useFrame((_, delta) => {
    if (frozen || insideBall) return;
    tRef.current += delta * 0.06;
    const t = tRef.current;
    // Slow figure-8 drift, only when camera is near home position
    const dist = camera.position.length();
    if (dist > 6 && dist < 14) {
      camera.position.x += (Math.sin(t) * 0.8 - camera.position.x) * 0.003;
      camera.position.y += (Math.cos(t * 0.7) * 0.6 - camera.position.y) * 0.003;
    }
  });
  return null;
}

// ── Demo events ─────────────────────────────────────────────────────────────
interface DemoEvent {
  key: string;
  label: string;
  sublabel: string;
  action: () => void;
}

export function AetherUniverse() {
  const {
    mode, setMode, showOpening,
    frozen, setFrozen,
    insideBall, setInsideBall,
    spaceVisionActive, setSpaceVisionActive,
    opportunityMode, setOpportunityMode,
    addShockwave, addEchoRing,
    setSelectedNode,
  } = useAetherState();

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setMode(mode === 'reality' ? 'future' : mode === 'future' ? 'alternative' : 'reality');
      }
      if (e.code === 'KeyF') setFrozen(!frozen);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, setMode, frozen, setFrozen]);

  // Helper to fire a shockwave + leave echo ring
  const triggerEvent = (
    label: string,
    color: string,
    origin: [number, number, number] = [0, 0, 0]
  ) => {
    addShockwave({ origin, color, label });
    addEchoRing({
      position: [
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 10,
      ],
      color,
      radius: 1.5 + Math.random() * 2,
      rotation: [Math.random() * Math.PI, Math.random() * Math.PI, 0],
    });
  };

  const demoEvents: DemoEvent[] = [
    {
      key: 'goal',
      label: 'GOAL',
      sublabel: 'Shockwave',
      action: () => {
        triggerEvent('GOAL', '#F5F0E8');
        triggerEvent('GOAL', '#C9B8E8', [2, 1, -1]);
        // Briefly freeze then unfreeze for "time stops" effect
        setFrozen(true);
        setTimeout(() => setFrozen(false), 1200);
      },
    },
    {
      key: 'counter',
      label: 'COUNTER',
      sublabel: 'Opportunity',
      action: () => {
        setOpportunityMode(!opportunityMode);
        triggerEvent('COUNTERATTACK', '#D4A5B5', [1, 0, 2]);
      },
    },
    {
      key: 'var',
      label: 'VAR',
      sublabel: 'Analysis',
      action: () => setSelectedNode('var'),
    },
    {
      key: 'freeze',
      label: frozen ? 'UNFREEZE' : 'FREEZE',
      sublabel: 'Time',
      action: () => setFrozen(!frozen),
    },
    {
      key: 'future',
      label: 'FUTURE',
      sublabel: 'Vision',
      action: () => setSelectedNode('football'),
    },
    {
      key: 'space',
      label: 'SPACE',
      sublabel: 'Vision',
      action: () => setSpaceVisionActive(!spaceVisionActive),
    },
    {
      key: 'ball',
      label: insideBall ? 'EXIT' : 'ENTER',
      sublabel: 'The Ball',
      action: () => {
        // triggers through FootballCore double-click logic via state
        setInsideBall(!insideBall);
      },
    },
  ];

  const modeColor = mode === 'future' ? '#C9B8E8' : mode === 'alternative' ? '#D4A5B5' : '#8B6BA8';

  return (
    <div className="w-full h-screen bg-[#221C2E] overflow-hidden relative selection:bg-[#C9B8E8]/30">

      {/* Freeze Time overlay */}
      <AnimatePresence>
        {frozen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 z-20 pointer-events-none"
          >
            {/* Blue-purple tint */}
            <div className="absolute inset-0 bg-[#1a1428]/30" />
            {/* Frozen indicator */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-6">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="px-8 py-3 bg-[#15121c]/80 backdrop-blur-2xl border border-[#C9B8E8]/30 rounded-full"
              >
                <span className="text-[11px] font-sans text-[#C9B8E8] tracking-[0.5em] uppercase">
                  ⬡ Time Frozen
                </span>
              </motion.div>

              {/* Tactical annotation cards */}
              <div className="grid grid-cols-2 gap-4 max-w-xl">
                {[
                  { title: 'NEXT EVENT', value: 'Corner Kick', sub: '83% probability — left flank' },
                  { title: 'THREAT ZONE', value: 'Left Channel', sub: 'Overloaded — 3 attackers vs 2' },
                  { title: 'KEY PLAYER', value: 'Alexia Putellas', sub: 'Positioning for cutback' },
                  { title: 'WINDOW', value: '≈ 4 seconds', sub: 'Until defensive reset completes' },
                ].map((a) => (
                  <motion.div
                    key={a.title}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="p-4 bg-[#15121c]/70 backdrop-blur-xl border border-[#C9B8E8]/15 rounded-xl"
                  >
                    <div className="text-[8px] text-[#8B6BA8] tracking-[0.4em] uppercase mb-1">{a.title}</div>
                    <div className="text-base font-serif text-[#F5F0E8]">{a.value}</div>
                    <div className="text-[10px] text-[#C9B8E8]/60 mt-1">{a.sub}</div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Inside-ball indicator */}
      <AnimatePresence>
        {insideBall && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-1/2 left-6 -translate-y-1/2 z-20 pointer-events-none"
          >
            <div className="flex flex-col gap-4">
              <div className="px-4 py-2 bg-[#15121c]/80 backdrop-blur-xl border border-[#8B6BA8]/40 rounded-lg">
                <div className="text-[8px] text-[#8B6BA8] tracking-[0.4em] uppercase mb-1">Perspective</div>
                <div className="text-[13px] font-serif text-[#F5F0E8]">Inside the Ball</div>
              </div>
              {[
                { label: 'Passing Tunnels', color: '#C9B8E8' },
                { label: 'Defender Gravity Fields', color: '#D4A5B5' },
                { label: 'Recursive Universe', color: '#F5F0E8' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: item.color }} />
                  <span className="text-[9px] font-sans tracking-[0.2em] uppercase" style={{ color: item.color + '99' }}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Canvas camera={{ position: [0, 0, 10], fov: 45 }}>
        <color attach="background" args={['#221C2E']} />
        <fog attach="fog" args={['#221C2E', 8, 25]} />

        <ambientLight intensity={0.4} />
        <directionalLight position={[10, 10, 10]} intensity={1.5} color="#C9B8E8" />
        <directionalLight position={[-10, -10, -10]} intensity={0.8} color="#D4A5B5" />

        <CinematicCamera frozen={frozen} />

        <FootballCore />
        {!showOpening && (
          <>
            <OrbitalObjects />
            <MatchUniverse />
            <ParticleSystem />
            <FutureVision />
            <VARRings />
            <MomentumShockwaves />
            <EchoRings />
            <SpaceVision />
            <EmotionClouds />
          </>
        )}

        <OrbitControls
          enablePan={false}
          enableZoom={true}
          maxDistance={20}
          minDistance={0.3}
          autoRotate={!showOpening && !frozen}
          autoRotateSpeed={0.3}
          dampingFactor={0.05}
        />

        <EffectComposer enableNormalPass={false}>
          <Bloom luminanceThreshold={1} mipmapBlur intensity={1.2} />
          <DepthOfField focusDistance={0} focalLength={0.02} bokehScale={1.5} height={480} />
          <Noise opacity={0.04} />
        </EffectComposer>
      </Canvas>

      <OpeningSequence />

      {!showOpening && (
        <>
          {/* Top bar */}
          <div className="absolute top-0 left-0 right-0 z-10 flex justify-between items-start p-8 md:p-10 pointer-events-none">
            <div>
              <h1 className="text-3xl md:text-5xl font-serif text-[#F5F0E8] tracking-[0.2em] mb-2">AETHER</h1>
              <p className="text-[9px] md:text-[11px] font-sans text-[#C9B8E8] tracking-[0.4em] uppercase">
                {mode === 'reality'
                  ? "Spain vs England — UEFA Women's Nations League"
                  : mode === 'future'
                  ? 'Future Prediction Simulation'
                  : 'Alternative Timeline Explorer'}
              </p>
            </div>
            <AIPanel />
          </div>

          {/* Bottom bar */}
          <div className="absolute bottom-0 left-0 right-0 z-10 flex justify-between items-end p-8 md:p-10">
            <HiddenHeroes />

            <div className="flex flex-col items-end gap-4">
              {/* Reality mode buttons */}
              <div className="flex flex-col items-end gap-1 pointer-events-auto">
                <p className="text-[8px] font-sans text-[#8B6BA8] tracking-[0.3em] uppercase">
                  Spacebar to shift reality
                </p>
                <div className="flex gap-2 bg-[#15121c]/60 backdrop-blur-md p-1 rounded-full border border-[#3D3545]">
                  {(['reality', 'future', 'alternative'] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setMode(m)}
                      className={`px-5 py-1.5 text-[9px] uppercase tracking-[0.2em] rounded-full transition-all duration-700 pointer-events-auto ${
                        mode === m
                          ? 'bg-[#C9B8E8] text-[#15121c] font-bold shadow-[0_0_15px_rgba(201,184,232,0.4)]'
                          : 'text-[#C9B8E8]/60 hover:text-[#F5F0E8] hover:bg-[#3D3545]/50'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Demo control strip */}
              <div className="flex gap-2 pointer-events-auto">
                {demoEvents.map((ev) => (
                  <button
                    key={ev.key}
                    onClick={ev.action}
                    className="flex flex-col items-center gap-0.5 px-4 py-2.5 bg-[#15121c]/60 backdrop-blur-md border border-[#3D3545] hover:border-[#C9B8E8]/40 rounded-xl transition-all duration-300 group"
                  >
                    <span className="text-[8px] font-sans text-[#F5F0E8] tracking-[0.2em] uppercase group-hover:text-[#C9B8E8] transition-colors">
                      {ev.label}
                    </span>
                    <span className="text-[7px] font-sans text-[#8B6BA8] tracking-[0.15em]">
                      {ev.sublabel}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Active mode indicators */}
          <div className="absolute top-1/2 right-6 -translate-y-1/2 z-10 flex flex-col gap-2 pointer-events-none">
            {spaceVisionActive && (
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className="px-3 py-1.5 bg-[#15121c]/70 backdrop-blur-md border border-[#D4A5B5]/30 rounded-lg"
              >
                <span className="text-[8px] font-sans text-[#D4A5B5] tracking-[0.3em] uppercase">Space Vision</span>
              </motion.div>
            )}
            {opportunityMode && (
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className="px-3 py-1.5 bg-[#15121c]/70 backdrop-blur-md border border-[#C9B8E8]/30 rounded-lg"
              >
                <span className="text-[8px] font-sans text-[#C9B8E8] tracking-[0.3em] uppercase">Opportunity Mode</span>
              </motion.div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
