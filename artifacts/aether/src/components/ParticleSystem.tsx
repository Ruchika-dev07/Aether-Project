import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAetherState } from '@/hooks/useAetherState';
import { cursorWorld } from '@/utils/cursorWorld';

export function ParticleSystem() {
  const { frozen } = useAetherState();
  return (
    <group>
      <DustParticles frozen={frozen} />
      <StarParticles frozen={frozen} />
      <FiberParticles frozen={frozen} />
    </group>
  );
}

// Reduced by ~60% from original counts (500→200, 1000→420, 300→120)
function DustParticles({ frozen }: { frozen: boolean }) {
  const count = 200;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const particles = useMemo(() => (
    Array.from({ length: count }, () => ({
      position: new THREE.Vector3(
        (Math.random() - 0.5) * 30,
        (Math.random() - 0.5) * 30,
        (Math.random() - 0.5) * 30
      ),
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 0.003,  // slowed
        (Math.random() - 0.5) * 0.003,
        (Math.random() - 0.5) * 0.003
      ),
    }))
  ), [count]);

  useFrame(() => {
    if (!meshRef.current || frozen) return;
    const cx = cursorWorld.x;
    const cy = cursorWorld.y;
    particles.forEach((p, i) => {
      // Cursor avoidance — push particles away from cursor
      const dx = p.position.x - cx;
      const dy = p.position.y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 2.5) {
        const force = (2.5 - dist) / 2.5 * 0.02;
        p.position.x += (dx / dist) * force;
        p.position.y += (dy / dist) * force;
      }
      p.position.add(p.velocity);
      if (p.position.x > 15) p.position.x = -15;
      if (p.position.x < -15) p.position.x = 15;
      if (p.position.y > 15) p.position.y = -15;
      if (p.position.y < -15) p.position.y = 15;
      if (p.position.z > 15) p.position.z = -15;
      if (p.position.z < -15) p.position.z = 15;
      dummy.position.copy(p.position);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.015, 4, 4]} />
      <meshBasicMaterial color="#3D3545" transparent opacity={0.3} />
    </instancedMesh>
  );
}

function StarParticles({ frozen }: { frozen: boolean }) {
  const count = 420;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const particles = useMemo(() => (
    Array.from({ length: count }, () => ({
      position: new THREE.Vector3(
        (Math.random() - 0.5) * 40,
        (Math.random() - 0.5) * 40,
        (Math.random() - 0.5) * 40
      ),
      scale: Math.random() * 0.5 + 0.5,
      phase: Math.random() * Math.PI * 2,
    }))
  ), [count]);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    particles.forEach((p, i) => {
      dummy.position.copy(p.position);
      const s = p.scale * (1 + Math.sin(t * 1.2 + p.phase) * 0.3);  // slowed twinkle
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.01, 4, 4]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.35} />
    </instancedMesh>
  );
}

function FiberParticles({ frozen }: { frozen: boolean }) {
  const count = 120;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const particles = useMemo(() => (
    Array.from({ length: count }, () => ({
      position: new THREE.Vector3(
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 20
      ),
      rotation: new THREE.Euler(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      ),
      rotationSpeed: new THREE.Euler(
        (Math.random() - 0.5) * 0.006,  // slowed
        (Math.random() - 0.5) * 0.006,
        (Math.random() - 0.5) * 0.006
      ),
    }))
  ), [count]);

  useFrame(() => {
    if (!meshRef.current || frozen) return;
    particles.forEach((p, i) => {
      p.position.y += 0.002;  // slowed drift
      if (p.position.y > 10) p.position.y = -10;
      p.rotation.x += p.rotationSpeed.x;
      p.rotation.y += p.rotationSpeed.y;
      p.rotation.z += p.rotationSpeed.z;
      dummy.position.copy(p.position);
      dummy.rotation.copy(p.rotation);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <planeGeometry args={[0.08, 0.008]} />
      <meshBasicMaterial color="#F5F0E8" transparent opacity={0.4} side={THREE.DoubleSide} />
    </instancedMesh>
  );
}
