import { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useAetherState } from '@/hooks/useAetherState';
import gsap from 'gsap';

export function FootballCore() {
  const groupRef = useRef<THREE.Group>(null);
  const { setSelectedNode, mode, showOpening } = useAetherState();
  const { camera } = useThree();
  const [zoomedIn, setZoomedIn] = useState(false);

  const panels = useMemo(() => {
    // create a soccer-ball like structure using Icosahedron detail 1
    const geom = new THREE.IcosahedronGeometry(1.5, 1);
    const pos = geom.attributes.position;
    
    const faces = [];
    for (let i = 0; i < pos.count; i += 3) {
      const v1 = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i));
      const v2 = new THREE.Vector3(pos.getX(i+1), pos.getY(i+1), pos.getZ(i+1));
      const v3 = new THREE.Vector3(pos.getX(i+2), pos.getY(i+2), pos.getZ(i+2));
      
      const center = v1.clone().add(v2).add(v3).divideScalar(3);
      
      // shrink towards center to create gaps
      const shrink = 0.92;
      v1.lerp(center, 1 - shrink);
      v2.lerp(center, 1 - shrink);
      v3.lerp(center, 1 - shrink);
      
      const faceGeom = new THREE.BufferGeometry();
      const vertices = new Float32Array([
        v1.x, v1.y, v1.z,
        v2.x, v2.y, v2.z,
        v3.x, v3.y, v3.z
      ]);
      faceGeom.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
      faceGeom.computeVertexNormals();
      faces.push({ geom: faceGeom, center });
    }
    return faces;
  }, []);

  const panelsRef = useRef<THREE.Group>(null);

  useEffect(() => {
    if (!panelsRef.current) return;
    if (showOpening) {
      panelsRef.current.children.forEach((child: any) => {
        child.position.set(0,0,0);
      });
    } else {
      panelsRef.current.children.forEach((child: any, i) => {
        const center = panels[i].center;
        gsap.to(child.position, {
          x: center.x * 0.15,
          y: center.y * 0.15,
          z: center.z * 0.15,
          duration: 2.5,
          ease: "elastic.out(1, 0.4)",
          delay: Math.random() * 0.5
        });
      });
    }
  }, [showOpening, panels]);

  const handleDoubleClick = (e: any) => {
    e.stopPropagation();
    if (!zoomedIn) {
      gsap.to(camera.position, {
        x: 0, y: 0, z: 2.5,
        duration: 2,
        ease: "power3.inOut"
      });
      setZoomedIn(true);
    } else {
      gsap.to(camera.position, {
        x: 0, y: 0, z: 10,
        duration: 2,
        ease: "power3.inOut"
      });
      setZoomedIn(false);
    }
  };

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    const scale = 0.98 + Math.sin(t * (Math.PI / 2)) * 0.02; // breathes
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
            onClick={(e) => {
              e.stopPropagation();
              setSelectedNode('football');
            }}
            onPointerOver={() => {
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto';
            }}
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
      
      {/* Constellation particles orbiting football */}
      <ConstellationParticles coreColor={coreColor} />
      
      {/* Mini recursive universe if zoomed in */}
      {zoomedIn && (
        <group scale={[0.1, 0.1, 0.1]}>
          <mesh>
            <icosahedronGeometry args={[1, 1]} />
            <meshBasicMaterial color="#F5F0E8" wireframe />
          </mesh>
          <pointLight color="#F5F0E8" intensity={2} distance={5} />
        </group>
      )}
    </group>
  );
}

function ConstellationParticles({ coreColor }: { coreColor: string }) {
  const count = 300;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  const particles = useMemo(() => {
    return new Array(count).fill(0).map(() => {
      const radius = 1.6 + Math.random() * 0.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      return {
        radius,
        theta,
        phi,
        speed: (Math.random() - 0.5) * 0.5
      };
    });
  }, [count]);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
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