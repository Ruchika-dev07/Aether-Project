import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAetherState } from '@/hooks/useAetherState';

const DANGER_ZONES = [
  { pos: [-4, 1, -3] as [number,number,number], size: 1.4, phase: 0 },
  { pos: [5, -1, 2] as [number,number,number], size: 1.8, phase: 1 },
  { pos: [-2, 2, 4] as [number,number,number], size: 1.1, phase: 2.5 },
  { pos: [3, -2, -4] as [number,number,number], size: 2.0, phase: 0.7 },
  { pos: [0, 3, -5] as [number,number,number], size: 1.3, phase: 1.8 },
  { pos: [-5, 0, 1] as [number,number,number], size: 1.6, phase: 3.1 },
];

export function SpaceVision() {
  const { spaceVisionActive, frozen } = useAetherState();
  if (!spaceVisionActive) return null;
  return (
    <group>
      {DANGER_ZONES.map((z, i) => (
        <DangerBubble key={i} zone={z} frozen={frozen} />
      ))}
    </group>
  );
}

function DangerBubble({ zone, frozen }: { zone: typeof DANGER_ZONES[0]; frozen: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!meshRef.current || frozen) return;
    const t = clock.getElapsedTime();
    const breathe = 1 + Math.sin(t * 0.7 + zone.phase) * 0.12;
    meshRef.current.scale.setScalar(breathe * zone.size);
    const mat = meshRef.current.material as THREE.MeshPhysicalMaterial;
    mat.opacity = 0.08 + Math.sin(t * 0.5 + zone.phase) * 0.04;
  });

  return (
    <group position={zone.pos}>
      <mesh ref={meshRef} scale={[zone.size, zone.size, zone.size]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshPhysicalMaterial
          color="#D4A5B5"
          transparent
          opacity={0.08}
          transmission={0.6}
          roughness={0}
          metalness={0}
          side={THREE.FrontSide}
          depthWrite={false}
        />
      </mesh>
      {/* Glowing edge ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={[zone.size, zone.size, zone.size]}>
        <ringGeometry args={[0.98, 1.01, 64]} />
        <meshBasicMaterial color="#D4A5B5" transparent opacity={0.3} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}
