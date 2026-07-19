import { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAetherState } from '@/hooks/useAetherState';

// 11 player base positions (matches MatchUniverse PlayerPositions)
const PLAYER_BASES: [number, number, number][] = [
  [-5, -1, -4], [5, -1, -3], [-3, -1, 2], [3, -1, 3],
  [0, -1, -5], [-6, -1, 1], [6, -1, 0], [-1, -1, 4],
  [2, -1, -2], [-4, -1, -2], [4, -1, 2],
];

const PLAYER_COLORS = ['#8B6BA8', '#8B6BA8', '#8B6BA8', '#8B6BA8', '#8B6BA8',
                       '#D4A5B5', '#D4A5B5', '#D4A5B5', '#D4A5B5', '#D4A5B5', '#D4A5B5'];

export function DecisionThreads() {
  const { frozen } = useAetherState();
  return (
    <group>
      {PLAYER_BASES.map((base, i) => (
        <PlayerThread key={i} base={base} color={PLAYER_COLORS[i]} index={i} frozen={frozen} />
      ))}
    </group>
  );
}

function PlayerThread({ base, color, index, frozen }: {
  base: [number, number, number]; color: string; index: number; frozen: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const geomRef = useRef<THREE.TubeGeometry | null>(null);
  const phaseRef = useRef(Math.random() * Math.PI * 2);

  useFrame(({ clock }) => {
    if (frozen) return;
    const t = clock.getElapsedTime();
    const phase = phaseRef.current;

    // Predicted end position drifts continuously
    const endX = base[0] + Math.sin(t * 0.4 + phase) * 3;
    const endY = base[1] + Math.sin(t * 0.3 + phase + 1) * 1.5;
    const endZ = base[2] + Math.cos(t * 0.35 + phase) * 3;

    const start = new THREE.Vector3(...base);
    const mid = new THREE.Vector3(
      (base[0] + endX) / 2 + Math.sin(t * 0.6 + phase) * 1,
      (base[1] + endY) / 2 + 1,
      (base[2] + endZ) / 2
    );
    const end = new THREE.Vector3(endX, endY, endZ);

    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);

    if (geomRef.current) geomRef.current.dispose();
    const newGeom = new THREE.TubeGeometry(curve, 20, 0.018, 6, false);
    geomRef.current = newGeom;

    if (meshRef.current) {
      meshRef.current.geometry = newGeom;
      const mat = meshRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.3 + Math.sin(t * 1.5 + index) * 0.1;
    }
  });

  return (
    <mesh ref={meshRef}>
      <tubeGeometry args={[new THREE.LineCurve3(
        new THREE.Vector3(...base),
        new THREE.Vector3(base[0], base[1] + 1, base[2])
      ), 20, 0.018, 6, false]} />
      <meshBasicMaterial color={color} transparent opacity={0.3} depthWrite={false} />
    </mesh>
  );
}
