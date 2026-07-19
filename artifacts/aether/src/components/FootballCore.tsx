import { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useAetherState } from '@/hooks/useAetherState';
import gsap from 'gsap';

export function FootballCore() {
  const groupRef = useRef<THREE.Group>(null);
  const { setSelectedNode, mode, showOpening, frozen, insideBall, setInsideBall, addShockwave, addEchoRing } = useAetherState();
  const { camera } = useThree();

  const panels = useMemo(() => {
    const geom = new THREE.IcosahedronGeometry(1.5, 1);
    const pos = geom.attributes.position;
    const faces = [];
    for (let i = 0; i < pos.count; i += 3) {
      const v1 = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i));
      const v2 = new THREE.Vector3(pos.getX(i + 1), pos.getY(i + 1), pos.getZ(i + 1));
      const v3 = new THREE.Vector3(pos.getX(i + 2), pos.getY(i + 2), pos.getZ(i + 2));
      const center = v1.clone().add(v2).add(v3).divideScalar(3);
      const shrink = 0.92;
      v1.lerp(center, 1 - shrink);
      v2.lerp(center, 1 - shrink);
      v3.lerp(center, 1 - shrink);
      const faceGeom = new THREE.BufferGeometry();
      faceGeom.setAttribute('position', new THREE.BufferAttribute(
        new Float32Array([v1.x, v1.y, v1.z, v2.x, v2.y, v2.z, v3.x, v3.y, v3.z]), 3
      ));
      faceGeom.computeVertexNormals();
      faces.push({ geom: faceGeom, center });
    }
    return faces;
  }, []);

  const panelsRef = useRef<THREE.Group>(null);

  useEffect(() => {
    if (!panelsRef.current) return;
    if (showOpening) {
      panelsRef.current.children.forEach((child: any) => child.position.set(0, 0, 0));
    } else {
      panelsRef.current.children.forEach((child: any, i) => {
        const center = panels[i]?.center;
        if (!center) return;
        gsap.to(child.position, {
          x: center.x * 0.15,
          y: center.y * 0.15,
          z: center.z * 0.15,
          duration: 2.5,
          ease: 'elastic.out(1, 0.4)',
          delay: Math.random() * 0.5,
        });
      });
    }
  }, [showOpening, panels]);

  const handleDoubleClick = (e: any) => {
    e.stopPropagation();
    if (!insideBall) {
      // Fly camera inside the ball
      gsap.to(camera.position, { x: 0, y: 0, z: 0.6, duration: 2.2, ease: 'power3.inOut' });
      gsap.delayedCall(1.5, () => setInsideBall(true));
    } else {
      // Fly back out
      setInsideBall(false);
      gsap.to(camera.position, { x: 0, y: 0, z: 10, duration: 2.2, ease: 'power3.inOut' });
    }
  };

  const handleClick = (e: any) => {
    e.stopPropagation();
    setSelectedNode('football');
  };

  useFrame((state) => {
    if (!groupRef.current || frozen) return;
    const t = state.clock.getElapsedTime();
    const scale = 0.98 + Math.sin(t * (Math.PI / 2)) * 0.02;
    groupRef.current.scale.setScalar(scale);
    groupRef.current.rotation.y += 0.002;
    groupRef.current.rotation.x += 0.001;
  });

  const coreColor = mode === 'future' ? '#C9B8E8' : mode === 'alternative' ? '#D4A5B5' : '#8B6BA8';

  return (
    <group ref={groupRef} onDoubleClick={handleDoubleClick}>
      {/* Inner glowing core */}
      <mesh>
        <sphereGeometry args={[1.35, 32, 32]} />
        <meshBasicMaterial color={coreColor} transparent opacity={0.6} />
      </mesh>

      {/* Dark inner base */}
      <mesh>
        <sphereGeometry args={[1.3, 32, 32]} />
        <meshBasicMaterial color="#15121c" />
      </mesh>

      <group ref={panelsRef}>
        {panels.map((p, i) => (
          <mesh
            key={i}
            geometry={p.geom}
            onClick={handleClick}
            onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { document.body.style.cursor = 'auto'; }}
          >
            <meshStandardMaterial
              color="#221C2E"
              metalness={0.9}
              roughness={0.1}
              side={THREE.DoubleSide}
            />
            <lineSegments>
              <edgesGeometry args={[p.geom]} />
              <lineBasicMaterial color={coreColor} transparent opacity={0.8} />
            </lineSegments>
          </mesh>
        ))}
      </group>

      <pointLight color={coreColor} intensity={5} distance={10} />

      <ConstellationParticles coreColor={coreColor} frozen={frozen} />

      {/* Mini recursive universe always present (only visible when inside) */}
      <group scale={[0.08, 0.08, 0.08]}>
        <mesh>
          <icosahedronGeometry args={[1, 1]} />
          <meshBasicMaterial color="#F5F0E8" wireframe transparent opacity={insideBall ? 0.6 : 0} />
        </mesh>
        <pointLight color="#F5F0E8" intensity={insideBall ? 3 : 0} distance={5} />
      </group>

      {/* Inside-ball: passing tunnel rings visible when zoomed in */}
      {insideBall && <InsideBallUniverse coreColor={coreColor} />}
    </group>
  );
}

function InsideBallUniverse({ coreColor }: { coreColor: string }) {
  const tunnelRefs = useRef<(THREE.Mesh | null)[]>([]);

  const tunnels = useMemo(() => (
    Array.from({ length: 6 }, (_, i) => {
      const angle = (i / 6) * Math.PI * 2;
      const dir = new THREE.Vector3(Math.cos(angle) * 0.5, 0.3, Math.sin(angle) * 0.5).normalize();
      return { dir, angle };
    })
  ), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    tunnelRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.15 + Math.sin(t * 2 + i) * 0.08;
    });
  });

  return (
    <group>
      {/* Defender gravity fields — pulsing rings */}
      {[0, 1, 2, 3].map((i) => {
        const angle = (i / 4) * Math.PI * 2;
        return (
          <DefenderGravityField
            key={i}
            position={[Math.cos(angle) * 0.8, Math.sin(angle * 0.5) * 0.3, Math.sin(angle) * 0.8]}
            color="#D4A5B5"
          />
        );
      })}
      {/* Passing tunnels */}
      {tunnels.map((t, i) => (
        <mesh
          key={i}
          ref={(el) => { tunnelRefs.current[i] = el; }}
          position={[t.dir.x * 0.6, t.dir.y * 0.6, t.dir.z * 0.6]}
          rotation={[0, -t.angle, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.25, 0.08, 2, 12, 1, true]} />
          <meshBasicMaterial color={coreColor} transparent opacity={0.15} side={THREE.DoubleSide} depthWrite={false} wireframe />
        </mesh>
      ))}
    </group>
  );
}

function DefenderGravityField({ position, color }: { position: [number, number, number]; color: string }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    refs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const scale = ((t * 1.5 + i * 1.2) % 4);
      mesh.scale.setScalar(scale * 0.3);
      (mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - scale / 4) * 0.4;
    });
  });

  return (
    <group position={position}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(el) => { refs.current[i] = el; }} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1, 1.04, 32]} />
          <meshBasicMaterial color={color} transparent opacity={0.3} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function ConstellationParticles({ coreColor, frozen }: { coreColor: string; frozen: boolean }) {
  const count = 300;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => (
    Array.from({ length: count }, () => ({
      radius: 1.6 + Math.random() * 0.8,
      theta: Math.random() * Math.PI * 2,
      phi: Math.acos(Math.random() * 2 - 1),
      speed: (Math.random() - 0.5) * 0.5,
    }))
  ), [count]);

  useFrame(({ clock }) => {
    if (!meshRef.current || frozen) return;
    const t = clock.getElapsedTime();
    particles.forEach((p, i) => {
      const currentTheta = p.theta + t * p.speed;
      const x = p.radius * Math.sin(p.phi) * Math.cos(currentTheta);
      const y = p.radius * Math.sin(p.phi) * Math.sin(currentTheta);
      const z = p.radius * Math.cos(p.phi);
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(Math.sin(t * 3 + i) * 0.5 + 0.5);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.015, 4, 4]} />
      <meshBasicMaterial color={coreColor} transparent opacity={0.6} />
    </instancedMesh>
  );
}
