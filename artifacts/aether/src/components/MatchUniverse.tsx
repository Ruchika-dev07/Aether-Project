import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAetherState } from '@/hooks/useAetherState';
import { DecisionThreads } from './DecisionThreads';

export function MatchUniverse() {
  const { frozen } = useAetherState();
  return (
    <group>
      <PassingLanes frozen={frozen} />
      <PlayerPositions frozen={frozen} />
      <MomentumWave frozen={frozen} />
      <DecisionThreads />
    </group>
  );
}

function PassingLanes({ frozen }: { frozen: boolean }) {
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const curves = useMemo(() => (
    Array.from({ length: 6 }, () => {
      const p1 = new THREE.Vector3((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12);
      const p2 = new THREE.Vector3((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12);
      const cp = p1.clone().lerp(p2, 0.5).add(new THREE.Vector3(0, 3, 0));
      return new THREE.QuadraticBezierCurve3(p1, cp, p2);
    })
  ), []);

  useFrame(({ clock }) => {
    if (frozen) return;
    const t = clock.getElapsedTime();
    meshRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.1 + Math.sin(t * 0.8 + i * 1.1) * 0.08;
    });
  });

  return (
    <group>
      {curves.map((curve, i) => (
        <mesh key={i} ref={(el) => { meshRefs.current[i] = el; }}>
          <tubeGeometry args={[curve, 32, 0.015, 8, false]} />
          <meshBasicMaterial color="#C9B8E8" transparent opacity={0.2} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function PlayerPositions({ frozen }: { frozen: boolean }) {
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const positions = useMemo(() => (
    Array.from({ length: 11 }, () => [
      (Math.random() - 0.5) * 15,
      (Math.random() - 0.5) * 4 - 2,
      (Math.random() - 0.5) * 15,
    ] as [number, number, number])
  ), []);

  // Drift positions slowly
  const driftRefs = useRef(positions.map(() => ({
    phase: Math.random() * Math.PI * 2,
    speed: 0.05 + Math.random() * 0.1,
  })));

  useFrame(({ clock }) => {
    if (frozen) return;
    const t = clock.getElapsedTime();
    meshRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const d = driftRefs.current[i];
      mesh.position.x = positions[i][0] + Math.sin(t * d.speed + d.phase) * 0.5;
      mesh.position.z = positions[i][2] + Math.cos(t * d.speed * 0.7 + d.phase) * 0.5;
    });
  });

  return (
    <group>
      {positions.map((pos, i) => (
        <mesh
          key={i}
          ref={(el) => { meshRefs.current[i] = el; }}
          position={pos}
        >
          <capsuleGeometry args={[0.08, 0.2, 4, 8]} />
          <meshStandardMaterial
            color={i < 5 ? '#8B6BA8' : '#D4A5B5'}
            transparent
            opacity={0.5}
            emissive={i < 5 ? '#8B6BA8' : '#D4A5B5'}
            emissiveIntensity={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}

function MomentumWave({ frozen }: { frozen: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const geometry = useMemo(() => new THREE.PlaneGeometry(25, 25, 64, 64), []);

  useFrame(({ clock }) => {
    if (!meshRef.current || frozen) return;
    const t = clock.getElapsedTime();
    const pos = meshRef.current.geometry.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = Math.sin(x * 0.3 + t * 0.5) * 0.5 + Math.cos(y * 0.3 + t * 0.8) * 0.5;
      pos.setZ(i, z);
    }
    pos.needsUpdate = true;
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -6, 0]}>
      <primitive object={geometry} attach="geometry" />
      <meshBasicMaterial color="#3D3545" wireframe transparent opacity={0.1} />
    </mesh>
  );
}
