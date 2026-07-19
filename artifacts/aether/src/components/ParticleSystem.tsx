import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAetherState } from '@/hooks/useAetherState';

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

function DustParticles({ frozen }: { frozen: boolean }) {
  const count = 500;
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
        (Math.random() - 0.5) * 0.005,
        (Math.random() - 0.5) * 0.005,
        (Math.random() - 0.5) * 0.005
      ),
    }))
  ), [count]);

  useFrame(() => {
    if (!meshRef.current || frozen) return;
    particles.forEach((p, i) => {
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
  const count = 1000;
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
    }))
  ), [count]);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    particles.forEach((p, i) => {
      dummy.position.copy(p.position);
      // Stars twinkle even when frozen — they're part of the background
      const s = p.scale * (1 + Math.sin(t * 2 + i) * 0.3);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.01, 4, 4]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.4} />
    </instancedMesh>
  );
}

function FiberParticles({ frozen }: { frozen: boolean }) {
  const count = 300;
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
        (Math.random() - 0.5) * 0.01,
        (Math.random() - 0.5) * 0.01,
        (Math.random() - 0.5) * 0.01
      ),
    }))
  ), [count]);

  useFrame(() => {
    if (!meshRef.current || frozen) return;
    particles.forEach((p, i) => {
      p.position.y += 0.003;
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
      <meshBasicMaterial color="#F5F0E8" transparent opacity={0.5} side={THREE.DoubleSide} />
    </instancedMesh>
  );
}
