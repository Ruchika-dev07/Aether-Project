import { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, DepthOfField, Noise } from '@react-three/postprocessing';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';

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
import { MatchDNAHelix } from './MatchDNA';
import { MatchBuddy } from './MatchBuddy';
import { useAetherState } from '@/hooks/useAetherState';
import { cursorWorld } from '@/utils/cursorWorld';

// ── Guided demo sequence ────────────────────────────────────────────────────
const DEMO_STEPS = [
  { label: 'Universe', duration: 3000 },
  { label: 'Momentum', duration: 3500 },
  { label: 'Future Vision', duration: 4000 },
  { label: 'Freeze Time', duration: 3500 },
  { label: 'Alternative Timeline', duration: 3500 },
  { label: 'Enter the Ball', duration: 4000 },
  { label: 'Match DNA', duration: 3500 },
  { label: 'Hidden Hero', duration: 3000 },
  { label: 'Match Buddy', duration: 3500 },
  { label: 'Ask the AI', duration: 3000 },
];

// ── Cinematic camera drift ──────────────────────────────────────────────────
function CinematicCamera({ frozen, autoRotateSpeed }: { frozen: boolean; autoRotateSpeed: number }) {
  const { camera } = useThree();
  const { insideBall } = useAetherState();
  const tRef = useRef(0);

  useFrame((_, delta) => {
    if (frozen || insideBall) return;
    tRef.current += delta * 0.04; // slower drift
    const t = tRef.current;
    const dist = camera.position.length();
    if (dist > 6 && dist < 14) {
      camera.position.x += (Math.sin(t) * 0.6 - camera.position.x) * 0.002;
      camera.position.y += (Math.cos(t * 0.6) * 0.5 - camera.position.y) * 0.002;
    }
  });
  return null;
}

// ── Mouse parallax updater (inside Canvas) ──────────────────────────────────
function MouseParallax({ mouseNorm }: { mouseNorm: { x: number; y: number } }) {
  const { camera } = useThree();
  const targetRef = useRef({ x: 0, y: 0 });

  useFrame(() => {
    targetRef.current.x += (mouseNorm.x * 0.4 - targetRef.current.x) * 0.04;
    targetRef.current.y += (mouseNorm.y * 0.3 - targetRef.current.y) * 0.04;
    // Project cursor to world space for particle avoidance
    cursorWorld.x = targetRef.current.x * 8;
    cursorWorld.y = targetRef.current.y * 6;
    // Gentle camera lean
    camera.position.x += (targetRef.current.x * 0.5 - camera.position.x) * 0.008;
    camera.position.y += (targetRef.current.y * 0.4 - camera.position.y) * 0.008;
  });
  return null;
}

// ── Main component ──────────────────────────────────────────────────────────
export function AetherUniverse() {
  const {
    mode, setMode,
    appMode, setAppMode,
    showOpening,
    frozen, setFrozen,
    insideBall, setInsideBall,
    spaceVisionActive, setSpaceVisionActive,
    opportunityMode, setOpportunityMode,
    addShockwave, addEchoRing,
    setSelectedNode,
    matchDnaOpen, setMatchDnaOpen,
    demoRunning, setDemoRunning,
    demoStep, setDemoStep,
  } = useAetherState();

  const [mouseNorm, setMouseNorm] = useState({ x: 0, y: 0 });
  const demoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Mouse tracking for parallax
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    setMouseNorm({
      x: (e.clientX / window.innerWidth) * 2 - 1,
      y: -((e.clientY / window.innerHeight) * 2 - 1),
    });
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showOpening) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setMode(mode === 'reality' ? 'future' : mode === 'future' ? 'alternative' : 'reality');
      }
      if (e.code === 'KeyF') setFrozen(!frozen);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, setMode, frozen, setFrozen, showOpening]);

  // Shockwave + echo ring helper
  const triggerEvent = (color: string, origin: [number, number, number] = [0, 0, 0]) => {
    addShockwave({ origin, color, label: '' });
    addEchoRing({
      position: [(Math.random() - 0.5) * 10, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 10],
      color,
      radius: 1.5 + Math.random() * 2,
      rotation: [Math.random() * Math.PI, Math.random() * Math.PI, 0],
    });
  };

  // ── Guided demo orchestration ──────────────────────────────────────────
  const runDemoStep = useCallback((step: number) => {
    if (step >= DEMO_STEPS.length) {
      // End of demo
      setDemoRunning(false);
      setDemoStep(0);
      setFrozen(false);
      setInsideBall(false);
      setMatchDnaOpen(false);
      setMode('reality');
      setAppMode('universe');
      return;
    }
    setDemoStep(step);

    switch (step) {
      case 0: setMode('reality'); setFrozen(false); setInsideBall(false); break;
      case 1: setMode('reality'); setOpportunityMode(true); break;
      case 2: setSelectedNode('football'); setMode('future'); setOpportunityMode(false); break;
      case 3: setSelectedNode(null); setFrozen(true); break;
      case 4: setFrozen(false); setMode('alternative'); break;
      case 5: setMode('reality'); setInsideBall(true); break;
      case 6: setInsideBall(false); setMatchDnaOpen(true); break;
      case 7: setMatchDnaOpen(false); break;
      case 8: setAppMode('matchbuddy'); break;
      case 9: break; // stay on match buddy — ask anything
    }

    demoTimerRef.current = setTimeout(() => runDemoStep(step + 1), DEMO_STEPS[step].duration);
  }, [setMode, setFrozen, setInsideBall, setMatchDnaOpen, setOpportunityMode, setSelectedNode, setAppMode, setDemoRunning, setDemoStep]);

  const startDemo = () => {
    if (demoTimerRef.current) clearTimeout(demoTimerRef.current);
    setDemoRunning(true);
    setAppMode('universe');
    runDemoStep(0);
  };

  const stopDemo = () => {
    if (demoTimerRef.current) clearTimeout(demoTimerRef.current);
    setDemoRunning(false);
    setDemoStep(0);
    setFrozen(false);
    setInsideBall(false);
    setMode('reality');
  };

  useEffect(() => () => { if (demoTimerRef.current) clearTimeout(demoTimerRef.current); }, []);

  // ── Demo event buttons ─────────────────────────────────────────────────
  const demoEvents = [
    {
      key: 'goal', label: 'GOAL', sublabel: 'Shockwave',
      action: () => {
        triggerEvent('#F5F0E8');
        triggerEvent('#C9B8E8', [2, 1, -1]);
        setFrozen(true);
        setTimeout(() => setFrozen(false), 1400);
      },
    },
    {
      key: 'counter', label: 'COUNTER', sublabel: 'Opportunity',
      action: () => { setOpportunityMode(!opportunityMode); triggerEvent('#D4A5B5', [1, 0, 2]); },
    },
    {
      key: 'var', label: 'VAR', sublabel: 'Analysis',
      action: () => setSelectedNode('var'),
    },
    {
      key: 'freeze', label: frozen ? 'UNFREEZE' : 'FREEZE', sublabel: 'Time',
      action: () => setFrozen(!frozen),
    },
    {
      key: 'future', label: 'FUTURE', sublabel: 'Branches',
      action: () => { setSelectedNode('football'); setMode('future'); },
    },
    {
      key: 'space', label: 'SPACE', sublabel: spaceVisionActive ? 'On' : 'Off',
      action: () => setSpaceVisionActive(!spaceVisionActive),
    },
    {
      key: 'ball', label: insideBall ? 'EXIT' : 'ENTER', sublabel: 'The Ball',
      action: () => setInsideBall(!insideBall),
    },
    {
      key: 'dna', label: 'MATCH', sublabel: 'DNA',
      action: () => setMatchDnaOpen(!matchDnaOpen),
    },
  ];

  const autoRotateSpeed = opportunityMode ? 0.7 : demoRunning ? 0.5 : 0.25;

  return (
    <div className="w-full h-screen bg-[#221C2E] overflow-hidden relative selection:bg-[#C9B8E8]/30"
         onMouseMove={handleMouseMove}>

      {/* ── Top navigation (always visible after opening) ── */}
      <AnimatePresence>
        {!showOpening && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="absolute top-0 left-0 right-0 z-30 flex items-start justify-between px-8 md:px-12 pt-8 pointer-events-none"
          >
            {/* Left: AETHER wordmark + subtitle */}
            <div className="flex flex-col gap-1">
              <h1 className="text-3xl md:text-5xl font-serif text-[#F5F0E8] tracking-[0.2em] leading-none">
                AETHER
              </h1>
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 0.7, y: 0 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="text-[13px] md:text-[18px] font-sans text-[#F5F0E8] tracking-[0.25em] uppercase"
              >
                Seeing the Invisible Intelligence of Football
              </motion.p>
            </div>

            {/* Center: Universe / Match Buddy nav */}
            <div className="absolute left-1/2 -translate-x-1/2 top-8 pointer-events-auto">
              <div className="flex gap-1 bg-[#15121c]/60 backdrop-blur-xl border border-[#3D3545] p-1 rounded-full">
                {(['universe', 'matchbuddy'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setAppMode(m)}
                    className={`px-6 py-2 rounded-full text-[10px] uppercase tracking-[0.25em] font-sans transition-all duration-500 ${
                      appMode === m
                        ? 'bg-[#C9B8E8] text-[#15121c] font-semibold shadow-[0_0_20px_rgba(201,184,232,0.3)]'
                        : 'text-[#C9B8E8]/50 hover:text-[#F5F0E8]'
                    }`}
                  >
                    {m === 'universe' ? 'Universe' : 'Match Buddy'}
                  </button>
                ))}
              </div>
            </div>

            {/* Right: AI Panel */}
            <div className="pointer-events-auto">
              <AIPanel />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Freeze Time overlay ── */}
      <AnimatePresence>
        {frozen && appMode === 'universe' && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 z-20 pointer-events-none"
          >
            <div className="absolute inset-0 bg-[#1a1428]/35" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-6">
              <motion.div
                initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                className="px-8 py-3 bg-[#15121c]/80 backdrop-blur-2xl border border-[#C9B8E8]/30 rounded-full"
              >
                <span className="text-[11px] font-sans text-[#C9B8E8] tracking-[0.5em] uppercase">
                  ⬡ Time Frozen — Tactical Intelligence Active
                </span>
              </motion.div>
              <div className="grid grid-cols-2 gap-4 max-w-xl">
                {[
                  { title: 'NEXT EVENT', value: 'Corner Kick', sub: '83% probability — left flank' },
                  { title: 'THREAT ZONE', value: 'Left Channel', sub: 'Overloaded — 3 attackers vs 2' },
                  { title: 'KEY PLAYER', value: 'Alexia Putellas', sub: 'Positioning for cutback run' },
                  { title: 'TIME WINDOW', value: '≈ 4 seconds', sub: 'Until defensive reset completes' },
                ].map((a, i) => (
                  <motion.div
                    key={a.title}
                    initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.08 }}
                    className="p-4 bg-[#15121c]/70 backdrop-blur-xl border border-[#C9B8E8]/12 rounded-xl"
                  >
                    <div className="text-[8px] text-[#8B6BA8] tracking-[0.4em] uppercase mb-1">{a.title}</div>
                    <div className="text-base font-serif text-[#F5F0E8]">{a.value}</div>
                    <div className="text-[10px] text-[#C9B8E8]/55 mt-1">{a.sub}</div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Alternative timeline text overlay ── */}
      <AnimatePresence>
        {mode === 'alternative' && appMode === 'universe' && !showOpening && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="absolute bottom-48 left-1/2 -translate-x-1/2 z-20 text-center pointer-events-none"
          >
            <motion.p
              initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="font-serif text-[20px] md:text-[26px] text-[#F5F0E8]/60 tracking-wide leading-relaxed max-w-2xl"
            >
              Football is not one timeline.
              <br />
              <span className="text-[#C9B8E8]/80">It is thousands of possible futures.</span>
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Inside-ball indicator ── */}
      <AnimatePresence>
        {insideBall && (
          <motion.div
            initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}
            className="absolute top-1/2 left-6 -translate-y-1/2 z-20 pointer-events-none"
          >
            <div className="flex flex-col gap-3 p-4 bg-[#15121c]/70 backdrop-blur-xl border border-[#8B6BA8]/30 rounded-xl">
              <div className="text-[8px] text-[#8B6BA8] tracking-[0.4em] uppercase">Perspective</div>
              <div className="text-[14px] font-serif text-[#F5F0E8]">Inside the Ball</div>
              {[
                { label: 'Passing Tunnels', color: '#C9B8E8' },
                { label: 'Defender Gravity Fields', color: '#D4A5B5' },
                { label: 'Recursive Universe', color: '#F5F0E8' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: item.color }} />
                  <span className="text-[9px] font-sans tracking-[0.15em] uppercase" style={{ color: item.color + '80' }}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Active indicators ── */}
      <AnimatePresence>
        {!showOpening && (spaceVisionActive || opportunityMode) && (
          <motion.div
            initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }}
            className="absolute top-1/2 right-6 -translate-y-1/2 z-20 flex flex-col gap-2 pointer-events-none"
          >
            {spaceVisionActive && (
              <div className="px-3 py-1.5 bg-[#15121c]/70 backdrop-blur-md border border-[#D4A5B5]/30 rounded-lg">
                <span className="text-[8px] font-sans text-[#D4A5B5] tracking-[0.3em] uppercase">Space Vision</span>
              </div>
            )}
            {opportunityMode && (
              <div className="px-3 py-1.5 bg-[#15121c]/70 backdrop-blur-md border border-[#C9B8E8]/30 rounded-lg">
                <span className="text-[8px] font-sans text-[#C9B8E8] tracking-[0.3em] uppercase">Opportunity Mode</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Guided Demo progress bar ── */}
      <AnimatePresence>
        {demoRunning && (
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="absolute top-28 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-3 pointer-events-none"
          >
            <div className="px-5 py-2 bg-[#15121c]/80 backdrop-blur-xl border border-[#C9B8E8]/25 rounded-full flex items-center gap-3">
              <motion.div
                className="w-1.5 h-1.5 rounded-full bg-[#C9B8E8]"
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
              <span className="text-[9px] font-sans text-[#C9B8E8] tracking-[0.3em] uppercase">
                Demo · {DEMO_STEPS[demoStep]?.label}
              </span>
            </div>
            {/* Step dots */}
            <div className="flex gap-1.5">
              {DEMO_STEPS.map((_, i) => (
                <div key={i} className="w-1 h-1 rounded-full transition-all duration-400"
                     style={{ background: i <= demoStep ? '#C9B8E8' : '#3D3545' }} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── THREE.js canvas (always mounted, behind Match Buddy overlay) ── */}
      <Canvas camera={{ position: [0, 0, 10], fov: 45 }}>
        <color attach="background" args={['#221C2E']} />
        <fog attach="fog" args={['#221C2E', 8, 28]} />

        <ambientLight intensity={0.35} />
        <directionalLight position={[10, 10, 10]} intensity={1.4} color="#C9B8E8" />
        <directionalLight position={[-10, -10, -10]} intensity={0.7} color="#D4A5B5" />

        <CinematicCamera frozen={frozen} autoRotateSpeed={autoRotateSpeed} />
        <MouseParallax mouseNorm={mouseNorm} />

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
            <MatchDNAHelix />
          </>
        )}

        <OrbitControls
          enablePan={false}
          enableZoom={true}
          maxDistance={20}
          minDistance={0.3}
          autoRotate={!showOpening && !frozen}
          autoRotateSpeed={autoRotateSpeed}
          dampingFactor={0.06}
        />

        <EffectComposer enableNormalPass={false}>
          <Bloom luminanceThreshold={1} mipmapBlur intensity={1.0} />
          <DepthOfField focusDistance={0} focalLength={0.02} bokehScale={1.5} height={480} />
          <Noise opacity={0.03} />
        </EffectComposer>
      </Canvas>

      {/* ── Opening sequence (renders over canvas) ── */}
      <OpeningSequence />

      {/* ── Match Buddy overlay ── */}
      <AnimatePresence>
        {appMode === 'matchbuddy' && !showOpening && <MatchBuddy key="buddy" />}
      </AnimatePresence>

      {/* ── Universe UI overlay (bottom) ── */}
      {!showOpening && appMode === 'universe' && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="absolute bottom-0 left-0 right-0 z-10 flex justify-between items-end px-8 md:px-12 pb-8"
        >
          {/* Left: Hidden Heroes */}
          <HiddenHeroes />

          {/* Right: mode switcher + demo controls */}
          <div className="flex flex-col items-end gap-3">

            {/* Reality / Future / Alternative pill */}
            <div className="flex flex-col items-end gap-1 pointer-events-auto">
              <p className="text-[8px] font-sans text-[#8B6BA8] tracking-[0.3em] uppercase">
                Spacebar to shift reality
              </p>
              <div className="flex gap-1 bg-[#15121c]/60 backdrop-blur-md p-1 rounded-full border border-[#3D3545]">
                {(['reality', 'future', 'alternative'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={`px-5 py-1.5 text-[9px] uppercase tracking-[0.2em] rounded-full transition-all duration-600 pointer-events-auto ${
                      mode === m
                        ? 'bg-[#C9B8E8] text-[#15121c] font-bold shadow-[0_0_14px_rgba(201,184,232,0.4)]'
                        : 'text-[#C9B8E8]/50 hover:text-[#F5F0E8] hover:bg-[#3D3545]/50'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Demo event strip */}
            <div className="flex flex-wrap gap-1.5 justify-end max-w-[520px] pointer-events-auto">
              {demoEvents.map((ev) => (
                <button
                  key={ev.key}
                  onClick={ev.action}
                  className="flex flex-col items-center gap-0.5 px-3 py-2 bg-[#15121c]/55 backdrop-blur-md border border-[#3D3545] hover:border-[#C9B8E8]/40 rounded-xl transition-all duration-300 group min-w-[52px]"
                >
                  <span className="text-[8px] font-sans text-[#F5F0E8] tracking-[0.15em] uppercase group-hover:text-[#C9B8E8] transition-colors whitespace-nowrap">
                    {ev.label}
                  </span>
                  <span className="text-[7px] font-sans text-[#8B6BA8] tracking-[0.1em] whitespace-nowrap">
                    {ev.sublabel}
                  </span>
                </button>
              ))}

              {/* Start / Stop Demo */}
              <button
                onClick={demoRunning ? stopDemo : startDemo}
                className={`flex flex-col items-center gap-0.5 px-3 py-2 border rounded-xl transition-all duration-300 min-w-[52px] ${
                  demoRunning
                    ? 'bg-[#D4A5B5]/15 border-[#D4A5B5]/40 text-[#D4A5B5]'
                    : 'bg-[#C9B8E8]/10 border-[#C9B8E8]/30 text-[#C9B8E8] hover:bg-[#C9B8E8]/20'
                }`}
              >
                <span className="text-[8px] font-sans tracking-[0.15em] uppercase whitespace-nowrap">
                  {demoRunning ? 'STOP' : 'DEMO'}
                </span>
                <span className="text-[7px] font-sans text-[#8B6BA8] tracking-[0.1em]">
                  {demoRunning ? 'Cancel' : 'Auto'}
                </span>
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
