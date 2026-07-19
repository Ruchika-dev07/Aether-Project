import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAetherState } from '@/hooks/useAetherState';

const EMOTIONS = [
  { name: 'CONFIDENCE', color: '#F5F0E8', position: [-7, 3, -2] as [number,number,number], speed: 0.15, chaos: 0.3 },
  { name: 'PRESSURE',   color: '#D4A5B5', position: [7, -2, 1] as [number,number,number],  speed: 0.4,  chaos: 0.8 },
  { name: 'CHAOS',      color: '#8B6BA8', position: [-3, -4, 5] as [number,number,number], speed: 0.9,  chaos: 1.5 },
  { name: 'COMPOSURE',  color: '#C9B8E8', position: [4, 4, -4] as [number,number,number],  speed: 0.08, chaos: 0.15 },
];

export function EmotionClouds() {
  const { frozen } = useAetherState();
  return (
    <group>
      {EMOTIONS.map((e) => (
        <EmotionCloud key={e.name} emotion={e} frozen={frozen} />
      ))}
    </group>
  );
}

function EmotionCloud({ emotion, frozen }: { emotion: typeof EMOTIONS[0]; frozen: boolean }) {
  const count = 60;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => (
    Array.from({ length: count }, (_, i) => ({
      offset: new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2
      ),
      phase: Math.random() * Math.PI * 2,
      speed: 0.3 + Math.random() * emotion.chaos,
      size: 0.03 + Math.random() * 0.06,
    }))
  ), [emotion.chaos]);

  useFrame(({ clock }) => {
    if (!meshRef.current || frozen) return;
    const t = clock.getElapsedTime();
    particles.forEach((p, i) => {
      const wobbleX = Math.sin(t * p.speed + p.phase) * 0.6;
      const wobbleY = Math.cos(t * p.speed * 0.7 + p.phase) * 0.6;
      const wobbleZ = Math.sin(t * p.speed * 0.5 + p.phase + 1) * 0.6;
      dummy.position.set(
        emotion.position[0] + p.offset.x + wobbleX,
        emotion.position[1] + p.offset.y + wobbleY,
        emotion.position[2] + p.offset.z + wobbleZ
      );
      const s = p.size * (1 + Math.sin(t * 2 + p.phase) * 0.4);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color={emotion.color} transparent opacity={0.45} />
    </instancedMesh>
  );
}
