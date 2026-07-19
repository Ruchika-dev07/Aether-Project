import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function MatchUniverse() {
  return (
    <group>
      <PassingLanes />
      <PlayerPositions />
      <MomentumWave />
    </group>
  );
}

function PassingLanes() {
  const lines = useMemo(() => {
    return Array(6).fill(0).map(() => {
      const p1 = new THREE.Vector3((Math.random()-0.5)*12, (Math.random()-0.5)*12, (Math.random()-0.5)*12);
      const p2 = new THREE.Vector3((Math.random()-0.5)*12, (Math.random()-0.5)*12, (Math.random()-0.5)*12);
      const cp = p1.clone().lerp(p2, 0.5).add(new THREE.Vector3(0, 3, 0));
      return new THREE.QuadraticBezierCurve3(p1, cp, p2);
    });
  }, []);

  return (
    <group>
      {lines.map((curve, i) => (
        <mesh key={i}>
          <tubeGeometry args={[curve, 32, 0.015, 8, false]} />
          <meshBasicMaterial color="#C9B8E8" transparent opacity={0.2} />
        </mesh>
      ))}
    </group>
  );
}

function PlayerPositions() {
  const positions = useMemo(() => {
    return Array(11).fill(0).map(() => [
      (Math.random()-0.5)*15,
      (Math.random()-0.5)*4 - 2,
      (Math.random()-0.5)*15
    ]);
  }, []);

  return (
    <group>
      {positions.map((pos: any, i) => (
        <mesh key={i} position={pos}>
          <capsuleGeometry args={[0.08, 0.2, 4, 8]} />
          <meshStandardMaterial color={i < 5 ? "#8B6BA8" : "#D4A5B5"} transparent opacity={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function MomentumWave() {
  const meshRef = useRef<THREE.Mesh>(null);
  const geometry = useMemo(() => new THREE.PlaneGeometry(25, 25, 64, 64), []);
  
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    const posAttribute = meshRef.current.geometry.getAttribute('position');
    
    for (let i = 0; i < posAttribute.count; i++) {
      const x = posAttribute.getX(i);
      const y = posAttribute.getY(i);
      const z = Math.sin(x * 0.3 + t * 0.5) * 0.5 + Math.cos(y * 0.3 + t * 0.8) * 0.5;
      posAttribute.setZ(i, z);
    }
    posAttribute.needsUpdate = true;
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -6, 0]}>
      <primitive object={geometry} attach="geometry" />
      <meshBasicMaterial color="#3D3545" wireframe transparent opacity={0.1} />
    </mesh>
  );
}