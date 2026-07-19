import { useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, DepthOfField, Noise } from '@react-three/postprocessing';
import { FootballCore } from './FootballCore';
import { OpeningSequence } from './OpeningSequence';
import { OrbitalObjects } from './OrbitalObjects';
import { ParticleSystem } from './ParticleSystem';
import { AIPanel } from './AIPanel';
import { HiddenHeroes } from './HiddenHeroes';
import { MatchUniverse } from './MatchUniverse';
import { FutureVision } from './FutureVision';
import { VARRings } from './VARRings';
import { useAetherState } from '@/hooks/useAetherState';

export function AetherUniverse() {
  const { mode, setMode, showOpening } = useAetherState();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setMode(mode === 'reality' ? 'future' : mode === 'future' ? 'alternative' : 'reality');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, setMode]);

  return (
    <div className="w-full h-screen bg-[#221C2E] overflow-hidden relative selection:bg-[#C9B8E8]/30">
      <Canvas camera={{ position: [0, 0, 10], fov: 45 }}>
        <color attach="background" args={['#221C2E']} />
        <fog attach="fog" args={['#221C2E', 8, 25]} />
        
        <ambientLight intensity={0.4} />
        <directionalLight position={[10, 10, 10]} intensity={1.5} color="#C9B8E8" />
        <directionalLight position={[-10, -10, -10]} intensity={0.8} color="#D4A5B5" />

        <FootballCore />
        {!showOpening && (
          <>
            <OrbitalObjects />
            <MatchUniverse />
            <ParticleSystem />
            <FutureVision />
            <VARRings />
          </>
        )}

        <OrbitControls 
          enablePan={false} 
          enableZoom={true} 
          maxDistance={20} 
          minDistance={4}
          autoRotate={!showOpening}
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
        <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-between p-8 md:p-12">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl md:text-5xl font-serif text-[#F5F0E8] tracking-[0.2em] mb-2">AETHER</h1>
              <p className="text-[9px] md:text-[11px] font-sans text-[#C9B8E8] tracking-[0.4em] uppercase">
                {mode === 'reality' ? "Spain vs England — UEFA Women's Nations League" : mode === 'future' ? 'Future Prediction Simulation' : 'Alternative Timeline Explorer'}
              </p>
            </div>
            <AIPanel />
          </div>
          
          <div className="flex justify-between items-end">
            <HiddenHeroes />
            <div className="flex flex-col items-end gap-3 pointer-events-auto">
              <p className="text-[8px] font-sans text-[#8B6BA8] tracking-[0.3em] uppercase mb-1">
                Spacebar to switch reality
              </p>
              <div className="flex gap-2 bg-[#15121c]/60 backdrop-blur-md p-1 rounded-full border border-[#3D3545]">
                {['reality', 'future', 'alternative'].map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m as any)}
                    className={`px-6 py-2 text-[9px] uppercase tracking-[0.2em] rounded-full transition-all duration-700 ${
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
          </div>
        </div>
      )}
    </div>
  );
}