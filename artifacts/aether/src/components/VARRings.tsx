import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useAetherState } from '@/hooks/useAetherState';

export function VARRings() {
  const { selectedNode, setSelectedNode } = useAetherState();
  const groupRef = useRef<THREE.Group>(null);
  
  if (selectedNode !== 'var') return null;

  return (
    <group ref={groupRef}>
      {[0, 1, 2, 3].map((i) => (
        <VARRing key={i} index={i} />
      ))}
      <Html position={[4, 3, 0]} center zIndexRange={[100, 0]}>
        <div className="flex flex-col gap-3 animate-in fade-in slide-in-from-left-4 duration-700">
          {["OFFSIDE LINE", "CONTACT POINT", "TRAJECTORY", "DECISION: LEGAL"].map((lbl, i) => (
            <div 
              key={i} 
              className="px-4 py-1.5 bg-[#15121c]/80 backdrop-blur-md border border-[#D4A5B5]/40 text-[#D4A5B5] text-[9px] font-sans tracking-[0.3em] shadow-lg"
            >
              {lbl}
            </div>
          ))}
          <button 
            onClick={() => setSelectedNode(null)}
            className="mt-4 text-[9px] text-[#C9B8E8] tracking-[0.3em] uppercase hover:text-white pointer-events-auto text-left"
          >
            [ Close Analysis ]
          </button>
        </div>
      </Html>
    </group>
  );
}

function VARRing({ index }: { index: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    const scale = ((t * 1.5 + index * 2) % 8);
    meshRef.current.scale.setScalar(scale);
    const material = meshRef.current.material as THREE.MeshBasicMaterial;
    material.opacity = Math.max(0, 1 - scale / 8) * 0.6;
  });

  return (
    <mesh ref={meshRef} rotation={[Math.PI / 2, 0, 0]}>
      <ringGeometry args={[1, 1.02, 64]} />
      <meshBasicMaterial color={index % 2 === 0 ? "#D4A5B5" : "#C9B8E8"} transparent opacity={0.5} side={THREE.DoubleSide} />
    </mesh>
  );
}