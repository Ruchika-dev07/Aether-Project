import { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useAetherState } from '@/hooks/useAetherState';
import gsap from 'gsap';

const BRANCHES = [
  {
    target: new THREE.Vector3(-6, 4, 0),
    label: 'GOAL',
    percent: '58%',
    reason: 'Left wing overload sustained — crossing opportunity building',
    keyPlayer: 'Alexia Putellas',
    event: 'Driven cross into box',
    color: '#C9B8E8',
    delay: 0,
  },
  {
    target: new THREE.Vector3(6, 3, -1),
    label: 'COUNTERATTACK',
    percent: '28%',
    reason: 'High defensive line exposed — 40m of space behind',
    keyPlayer: 'Lauren Hemp',
    event: 'Defensive turnover → sprint',
    color: '#D4A5B5',
    delay: 0.25,
  },
  {
    target: new THREE.Vector3(0, -5, 4),
    label: 'SET PIECE',
    percent: '14%',
    reason: 'Foul pattern emerging near the left channel',
    keyPlayer: 'Keira Walsh',
    event: 'Free kick — central position',
    color: '#8B6BA8',
    delay: 0.5,
  },
];

export function FutureVision() {
  const { selectedNode, setSelectedNode } = useAetherState();
  if (selectedNode !== 'football') return null;

  return (
    <group>
      {BRANCHES.map((b) => (
        <PredictionBranch key={b.label} branch={b} />
      ))}

      <Html position={[0, -7, 4]} center zIndexRange={[100, 0]}>
        <button
          onClick={() => setSelectedNode(null)}
          className="px-6 py-2 border border-[#8B6BA8]/60 rounded-full text-[9px] text-[#C9B8E8] tracking-[0.3em] uppercase hover:bg-[#8B6BA8]/20 transition-all duration-300 backdrop-blur-md pointer-events-auto"
        >
          Close Future Vision
        </button>
      </Html>
    </group>
  );
}

function PredictionBranch({ branch }: { branch: typeof BRANCHES[0] }) {
  const [progress, setProgress] = useState(0);
  const [tipScale, setTipScale] = useState(0);

  const curve = useMemo(() => {
    const mid = new THREE.Vector3(
      branch.target.x * 0.4,
      branch.target.y * 1.4,
      branch.target.z * 0.8
    );
    return new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0, 0),
      mid,
      branch.target
    );
  }, [branch.target]);

  // Sub-branches from tip
  const subBranches = useMemo(() => (
    Array.from({ length: 3 }, (_, i) => {
      const angle = (i / 3) * Math.PI * 2;
      const end = branch.target.clone().add(
        new THREE.Vector3(Math.cos(angle) * 1.2, 0.8, Math.sin(angle) * 1.2)
      );
      const sub = new THREE.QuadraticBezierCurve3(
        branch.target,
        branch.target.clone().add(new THREE.Vector3(Math.cos(angle) * 0.6, 0.4, Math.sin(angle) * 0.6)),
        end
      );
      return sub;
    })
  ), [branch.target]);

  const geometry = useMemo(() => new THREE.TubeGeometry(curve, 64, 0.05, 8, false), [curve]);

  useEffect(() => {
    const obj = { p: 0, s: 0 };
    gsap.to(obj, {
      p: 1,
      duration: 1.8,
      delay: branch.delay,
      ease: 'power3.out',
      onUpdate: () => setProgress(obj.p),
    });
    gsap.to(obj, {
      s: 1,
      duration: 0.6,
      delay: branch.delay + 1.6,
      ease: 'elastic.out(1, 0.5)',
      onUpdate: () => setTipScale(obj.s),
    });
  }, [branch.delay]);

  const matRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock }) => {
    if (!matRef.current) return;
    const t = clock.getElapsedTime();
    matRef.current.opacity = progress * (0.5 + Math.sin(t * 2) * 0.1);
  });

  return (
    <group>
      {/* Main branch tube */}
      <mesh geometry={geometry}>
        <meshBasicMaterial ref={matRef} color={branch.color} transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Glowing tip sphere */}
      {progress > 0.8 && (
        <mesh position={[branch.target.x, branch.target.y, branch.target.z]}
              scale={[tipScale * 0.2, tipScale * 0.2, tipScale * 0.2]}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshBasicMaterial color={branch.color} transparent opacity={0.9} />
        </mesh>
      )}

      {/* Sub-branches from tip */}
      {progress > 0.85 && subBranches.map((sub, i) => (
        <mesh key={i}>
          <tubeGeometry args={[sub, 16, 0.02, 6, false]} />
          <meshBasicMaterial color={branch.color} transparent opacity={progress * 0.35} depthWrite={false} />
        </mesh>
      ))}

      {/* Info panel */}
      {progress > 0.85 && (
        <Html position={[branch.target.x, branch.target.y + 1.5, branch.target.z]} center zIndexRange={[100, 0]}>
          <div className="w-52 p-5 bg-[#15121c]/90 backdrop-blur-xl border border-[#8B6BA8]/30 rounded-2xl shadow-2xl pointer-events-none"
               style={{ borderColor: branch.color + '44', animation: 'fadeIn 0.4s ease-out' }}>
            <div className="text-[8px] tracking-[0.4em] uppercase mb-1" style={{ color: branch.color }}>
              {branch.label}
            </div>
            <div className="text-4xl font-serif text-[#F5F0E8] mb-3 leading-none">{branch.percent}</div>
            <div className="text-[10px] font-sans text-[#D4A5B5] leading-relaxed mb-3">{branch.reason}</div>
            <div className="border-t border-[#3D3545] pt-3 space-y-1">
              <div className="text-[8px] text-[#C9B8E8]/60 tracking-widest uppercase">Key Player</div>
              <div className="text-[11px] text-[#F5F0E8] font-serif">{branch.keyPlayer}</div>
              <div className="text-[8px] text-[#8B6BA8] mt-1">{branch.event}</div>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
