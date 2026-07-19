import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAetherState } from '@/hooks/useAetherState';

export function EchoRings() {
  const { echoRings } = useAetherState();
  return (
    <group>
      {echoRings.map((ring) => (
        <EchoRing key={ring.id} ring={ring} />
      ))}
    </group>
  );
}

function EchoRing({ ring }: { ring: any }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    // Very slow pulse to show they're alive but permanent
    const pulse = 1 + Math.sin(t * 0.4 + ring.radius) * 0.03;
    meshRef.current.scale.setScalar(pulse);
  });

  return (
    <mesh
      ref={meshRef}
      position={ring.position as [number, number, number]}
      rotation={ring.rotation as [number, number, number]}
      scale={[ring.radius, ring.radius, ring.radius]}
    >
      <ringGeometry args={[1, 1.025, 64]} />
      <meshBasicMaterial
        color={ring.color}
        transparent
        opacity={0.18}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}
