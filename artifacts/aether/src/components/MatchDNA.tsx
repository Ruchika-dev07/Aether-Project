import { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { useAetherState } from '@/hooks/useAetherState';

const DNA_ATTRIBUTES = [
  { label: 'Aggression',        value: 0.72, color: '#D4A5B5', desc: 'High-intensity press, winning second balls' },
  { label: 'Possession',        value: 0.68, color: '#C9B8E8', desc: 'Patient build-up, 65% share' },
  { label: 'Creativity',        value: 0.84, color: '#F5F0E8', desc: 'Unpredictable movement, 12 key passes' },
  { label: 'Tempo',             value: 0.55, color: '#8B6BA8', desc: 'Controlled rhythm — slows when ahead' },
  { label: 'Pressing',          value: 0.78, color: '#D4A5B5', desc: 'High press in final third — PPDA 7.2' },
  { label: 'Composure',         value: 0.91, color: '#C9B8E8', desc: 'Calm under pressure — zero rushed passes' },
  { label: 'Transition Speed',  value: 0.63, color: '#8B6BA8', desc: 'Rapid counter — avg 4.1s to final third' },
];

// The floating DNA helix object in 3D space
export function MatchDNAHelix() {
  const groupRef = useRef<THREE.Group>(null);
  const { matchDnaOpen, setMatchDnaOpen, frozen } = useAetherState();
  const [hovered, setHovered] = useState(false);

  const helixPoints = useMemo(() => {
    const count = 40;
    const strand1: THREE.Vector3[] = [];
    const strand2: THREE.Vector3[] = [];
    const rungs: Array<[THREE.Vector3, THREE.Vector3]> = [];
    for (let i = 0; i < count; i++) {
      const t = (i / count) * Math.PI * 4;
      const y = (i / count) * 3 - 1.5;
      const r = 0.15;
      const p1 = new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r);
      const p2 = new THREE.Vector3(Math.cos(t + Math.PI) * r, y, Math.sin(t + Math.PI) * r);
      strand1.push(p1);
      strand2.push(p2);
      if (i % 5 === 0) rungs.push([p1.clone(), p2.clone()]);
    }
    return { strand1, strand2, rungs };
  }, []);

  useFrame(({ clock }) => {
    if (!groupRef.current || frozen) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.y = t * 0.4;
    const s = 1 + Math.sin(t * 1.2) * 0.05;
    groupRef.current.scale.set(s, s, s);
  });

  return (
    <group
      position={[3.5, 0, 0]}
      onPointerOver={() => { setHovered(true); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto'; }}
      onClick={() => setMatchDnaOpen(!matchDnaOpen)}
    >
      <group ref={groupRef}>
        {/* Strand 1 */}
        {helixPoints.strand1.slice(0, -1).map((p, i) => {
          const next = helixPoints.strand1[i + 1];
          const mid = p.clone().lerp(next, 0.5);
          const dir = next.clone().sub(p);
          const len = dir.length();
          return (
            <mesh key={`s1-${i}`} position={mid}>
              <cylinderGeometry args={[0.012, 0.012, len, 5]} />
              <meshBasicMaterial color={hovered ? '#F5F0E8' : '#C9B8E8'} transparent opacity={0.8} />
            </mesh>
          );
        })}

        {/* Strand 2 */}
        {helixPoints.strand2.slice(0, -1).map((p, i) => {
          const next = helixPoints.strand2[i + 1];
          const mid = p.clone().lerp(next, 0.5);
          const len = next.clone().sub(p).length();
          return (
            <mesh key={`s2-${i}`} position={mid}>
              <cylinderGeometry args={[0.012, 0.012, len, 5]} />
              <meshBasicMaterial color={hovered ? '#F5F0E8' : '#D4A5B5'} transparent opacity={0.8} />
            </mesh>
          );
        })}

        {/* Rungs */}
        {helixPoints.rungs.map(([p1, p2], i) => {
          const mid = p1.clone().lerp(p2, 0.5);
          const len = p1.distanceTo(p2);
          const dir = p2.clone().sub(p1).normalize();
          const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
          return (
            <mesh key={`rung-${i}`} position={mid} quaternion={quat}>
              <cylinderGeometry args={[0.008, 0.008, len, 4]} />
              <meshBasicMaterial
                color={DNA_ATTRIBUTES[i % DNA_ATTRIBUTES.length].color}
                transparent opacity={0.6}
              />
            </mesh>
          );
        })}

        {/* Glow sphere */}
        <mesh>
          <sphereGeometry args={[0.25, 12, 12]} />
          <meshBasicMaterial color={hovered ? '#C9B8E8' : '#8B6BA8'} transparent opacity={0.12} />
        </mesh>
      </group>

      {/* Label */}
      {hovered && !matchDnaOpen && (
        <Html position={[0, 2, 0]} center zIndexRange={[100, 0]}>
          <div className="px-3 py-1.5 bg-[#15121c]/90 backdrop-blur-xl border border-[#C9B8E8]/30 rounded-lg text-[8px] text-[#C9B8E8] tracking-[0.3em] uppercase whitespace-nowrap pointer-events-none">
            Match DNA
          </div>
        </Html>
      )}

      {/* Info Panel */}
      {matchDnaOpen && (
        <Html position={[0, 0, 0]} center zIndexRange={[200, 0]}>
          <MatchDNAPanel onClose={() => setMatchDnaOpen(false)} />
        </Html>
      )}
    </group>
  );
}

function MatchDNAPanel({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: -10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="w-80 p-6 bg-[#15121c]/95 backdrop-blur-2xl border border-[#C9B8E8]/20 rounded-2xl shadow-2xl pointer-events-auto"
      style={{ transform: 'translateX(180px)' }}
    >
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-[8px] text-[#8B6BA8] tracking-[0.4em] uppercase mb-0.5">AI Analysis</p>
          <h3 className="text-lg font-serif text-[#F5F0E8]">Match DNA</h3>
        </div>
        <button onClick={onClose} className="text-[#3D3545] hover:text-[#C9B8E8] transition-colors text-lg leading-none">✕</button>
      </div>

      <p className="text-[10px] font-sans text-[#C9B8E8]/50 italic mb-5 leading-relaxed">
        "Every match has its own tactical DNA."
      </p>

      <div className="space-y-3">
        {DNA_ATTRIBUTES.map((attr, i) => (
          <motion.div
            key={attr.label}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.07 }}
            className="group"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[9px] font-sans tracking-[0.25em] uppercase" style={{ color: attr.color }}>
                {attr.label}
              </span>
              <span className="text-[9px] font-serif text-[#F5F0E8]">{Math.round(attr.value * 100)}%</span>
            </div>
            <div className="h-px bg-[#3D3545] rounded-full relative overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: attr.value }}
                transition={{ duration: 0.8, delay: i * 0.07 + 0.2, ease: 'easeOut' }}
                className="absolute inset-y-0 left-0 origin-left rounded-full"
                style={{ background: attr.color, width: '100%', opacity: 0.7 }}
              />
              {/* Pulsing strand-like animation */}
              <motion.div
                animate={{ x: ['0%', '200%'] }}
                transition={{ duration: 2 + i * 0.3, repeat: Infinity, ease: 'linear', delay: i * 0.2 }}
                className="absolute inset-y-0 w-8 rounded-full opacity-60"
                style={{ background: `linear-gradient(90deg, transparent, ${attr.color}, transparent)` }}
              />
            </div>
            <p className="text-[8px] text-[#3D3545] group-hover:text-[#C9B8E8]/40 transition-colors mt-0.5 leading-relaxed">
              {attr.desc}
            </p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
