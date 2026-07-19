import { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useAetherState } from '@/hooks/useAetherState';
import gsap from 'gsap';

export function FutureVision() {
  const { selectedNode, setSelectedNode } = useAetherState();
  if (selectedNode !== 'football') return null;

  return (
    <group>
      <PredictionBranch 
        target={new THREE.Vector3(-6, 4, 0)} 
        label="HOME WIN" 
        percent="64%" 
        reason="Left wing overload sustained for 15+ mins"
        delay={0}
      />
      <PredictionBranch 
        target={new THREE.Vector3(6, 4, 0)} 
        label="AWAY WIN" 
        percent="12%" 
        reason="Counter-attack vulnerability in central channel"
        delay={0.2}
      />
      <PredictionBranch 
        target={new THREE.Vector3(0, -5, 3)} 
        label="DRAW" 
        percent="24%" 
        reason="Midfield deadlock preventing final third entries"
        delay={0.4}
      />
      
      <Html position={[0, -6.5, 3]} center zIndexRange={[100, 0]}>
        <button 
          onClick={() => setSelectedNode(null)}
          className="px-6 py-2 border border-[#8B6BA8] rounded-full text-[9px] text-[#C9B8E8] tracking-[0.3em] uppercase hover:bg-[#8B6BA8]/20 transition-colors backdrop-blur-md pointer-events-auto"
        >
          Close Future Vision
        </button>
      </Html>
    </group>
  );
}

function PredictionBranch({ target, label, percent, reason, delay }: any) {
  const [progress, setProgress] = useState(0);

  const curve = useMemo(() => {
    return new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(target.x * 0.5, target.y * 1.5, target.z),
      target
    );
  }, [target]);

  const geometry = useMemo(() => {
    return new THREE.TubeGeometry(curve, 64, 0.04, 8, false);
  }, [curve]);

  useEffect(() => {
    const obj = { p: 0 };
    gsap.to(obj, {
      p: 1,
      duration: 1.5,
      delay,
      ease: "power3.out",
      onUpdate: () => setProgress(obj.p)
    });
  }, [delay]);

  return (
    <group>
      <mesh geometry={geometry}>
        <meshBasicMaterial color="#8B6BA8" transparent opacity={progress * 0.6} />
      </mesh>
      
      {progress > 0.8 && (
        <Html position={[target.x, target.y, target.z]} center zIndexRange={[100, 0]}>
          <div className="w-56 p-5 bg-[#15121c]/90 backdrop-blur-xl border border-[#8B6BA8]/40 rounded-xl shadow-2xl animate-in fade-in zoom-in duration-500 pointer-events-none">
            <div className="text-[9px] text-[#C9B8E8] tracking-widest uppercase mb-2">{label}</div>
            <div className="text-4xl font-serif text-[#F5F0E8] mb-3">{percent}</div>
            <div className="text-xs font-sans text-[#D4A5B5] leading-relaxed">{reason}</div>
          </div>
        </Html>
      )}
      
      {progress > 0.8 && (
        <mesh position={[target.x, target.y, target.z]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshBasicMaterial color="#F5F0E8" />
        </mesh>
      )}
    </group>
  );
}