import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAetherState } from '@/hooks/useAetherState';

export function MomentumShockwaves() {
  const { shockwaves, removeShockwave } = useAetherState();
  return (
    <group>
      {shockwaves.map((sw) => (
        <ShockwaveSet key={sw.id} shockwave={sw} onDone={() => removeShockwave(sw.id)} />
      ))}
    </group>
  );
}

function ShockwaveSet({ shockwave, onDone }: { shockwave: any; onDone: () => void }) {
  const calledRef = useRef(false);

  useEffect(() => {
    const t = setTimeout(() => {
      if (!calledRef.current) { calledRef.current = true; onDone(); }
    }, 5500);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <group position={shockwave.origin as [number, number, number]}>
      {[0, 0.5, 1.0, 1.5, 2.0].map((delay, i) => (
        <ShockwaveRing key={i} delay={delay} color={shockwave.color} />
      ))}
    </group>
  );
}

function ShockwaveRing({ delay, color }: { delay: number; color: string }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const startRef = useRef<number | null>(null);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    if (startRef.current === null) startRef.current = clock.getElapsedTime() + delay;
    const t = Math.max(0, clock.getElapsedTime() - startRef.current);
    const scale = t * 4;
    const opacity = Math.max(0, 1 - t / 3.5) * 0.65;
    meshRef.current.scale.setScalar(scale);
    (meshRef.current.material as THREE.MeshBasicMaterial).opacity = opacity;
  });

  return (
    <mesh ref={meshRef} rotation={[Math.PI / 2, 0, 0]}>
      <ringGeometry args={[1, 1.035, 64]} />
      <meshBasicMaterial color={color} transparent opacity={0.5} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
}
