import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useAetherState } from '@/hooks/useAetherState';

const MODULES = [
  { id: 'momentum',   name: 'MOMENTUM',          color: '#F5F0E8', radius: 3.5, speed: 0.15, type: 'wave',       isOpportunity: false },
  { id: 'pressure',   name: 'PRESSURE',           color: '#D4A5B5', radius: 4.2, speed: 0.10, type: 'sphere',     isOpportunity: false },
  { id: 'passing',    name: 'PASSING NETWORK',    color: '#C9B8E8', radius: 4.8, speed: 0.08, type: 'web',        isOpportunity: true  },
  { id: 'future',     name: 'FUTURE PATHS',       color: '#8B6BA8', radius: 5.5, speed: 0.05, type: 'tree',       isOpportunity: false },
  { id: 'var',        name: 'VAR INTEL',          color: '#D4A5B5', radius: 6.0, speed: 0.07, type: 'rings',      isOpportunity: false },
  { id: 'predictions',name: 'PREDICTIONS',        color: '#F5F0E8', radius: 3.8, speed: 0.18, type: 'crystal',    isOpportunity: true  },
  { id: 'ai',         name: 'AI ANALYSIS',        color: '#F5F0E8', radius: 5.0, speed: 0.12, type: 'text',       isOpportunity: false },
  { id: 'crowd',      name: 'CROWD ENERGY',       color: '#3D3545', radius: 6.5, speed: 0.03, type: 'storm',      isOpportunity: false },
  { id: 'space',      name: 'SPACE CONTROL',      color: '#C9B8E8', radius: 4.5, speed: 0.09, type: 'bubble',     isOpportunity: true  },
  { id: 'confidence', name: 'PLAYER CONFIDENCE',  color: '#C9B8E8', radius: 5.8, speed: 0.06, type: 'formations', isOpportunity: false },
];

export function OrbitalObjects() {
  return (
    <group>
      {MODULES.map((mod, i) => (
        <OrbitalNode key={mod.id} module={mod} index={i} total={MODULES.length} />
      ))}
    </group>
  );
}

function OrbitalNode({ module, index, total }: { module: typeof MODULES[0]; index: number; total: number }) {
  const ref = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Group>(null);
  const { setHoveredNode, setSelectedNode, hoveredNode, frozen, opportunityMode } = useAetherState();
  const hovered = hoveredNode === module.id;

  const initialAngle = (index / total) * Math.PI * 2;
  const yOffset = Math.sin(initialAngle * 3) * 2;
  const pulseRef = useRef(0);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    pulseRef.current = t;

    // When frozen, skip positional updates
    if (!frozen) {
      const angle = initialAngle + t * module.speed;
      const opportunityPull = opportunityMode && module.isOpportunity ? 0.35 : 1.0;

      let targetX = Math.cos(angle) * module.radius * opportunityPull;
      let targetZ = Math.sin(angle) * module.radius * opportunityPull;
      let targetY = (yOffset + Math.sin(t * 0.5 + index) * 1.5) * opportunityPull;

      if (hovered) { targetX *= 0.7; targetZ *= 0.7; targetY *= 0.7; }

      ref.current.position.x += (targetX - ref.current.position.x) * 0.05;
      ref.current.position.y += (targetY - ref.current.position.y) * 0.05;
      ref.current.position.z += (targetZ - ref.current.position.z) * 0.05;
    }

    const targetScale = Math.min(1, t * 0.8);
    ref.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);

    if (meshRef.current) {
      meshRef.current.rotation.x += frozen ? 0 : 0.01;
      meshRef.current.rotation.y += frozen ? 0 : 0.02;
    }
  });

  return (
    <group ref={ref} scale={[0.01, 0.01, 0.01]}>
      <group
        ref={meshRef}
        onPointerOver={(e) => { e.stopPropagation(); setHoveredNode(module.id); document.body.style.cursor = 'pointer'; }}
        onPointerOut={(e) => { e.stopPropagation(); setHoveredNode(null); document.body.style.cursor = 'auto'; }}
        onClick={(e) => { e.stopPropagation(); setSelectedNode(module.id); }}
      >
        <ModuleGeometry
          type={module.type}
          color={module.color}
          hovered={hovered}
          isOpportunity={module.isOpportunity}
          opportunityMode={opportunityMode}
        />
      </group>

      {(hovered || module.id === 'momentum') && (
        <Html distanceFactor={15} position={[0, 0.8, 0]} center zIndexRange={[100, 0]}>
          <div className="whitespace-nowrap px-3 py-1.5 rounded bg-[#221C2E]/90 backdrop-blur-xl border border-[#3D3545] text-[#F5F0E8] font-sans text-[8px] tracking-[0.4em] uppercase pointer-events-none">
            {module.name}
          </div>
        </Html>
      )}
    </group>
  );
}

function ModuleGeometry({
  type, color, hovered, isOpportunity, opportunityMode
}: { type: string; color: string; hovered: boolean; isOpportunity: boolean; opportunityMode: boolean }) {
  const meshRef = useRef<any>(null);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    const isActive = isOpportunity && opportunityMode;

    if (type === 'sphere' || type === 'bubble') {
      const s = 1 + Math.sin(t * (isActive ? 6 : 3)) * (isActive ? 0.25 : 0.1);
      meshRef.current.scale.set(s, s, s);
    }
    if (type === 'rings') {
      meshRef.current.rotation.x = t * 0.5;
      meshRef.current.rotation.y = t * 0.3;
    }
    // Opportunity nodes pulse emissive
    if (isActive && meshRef.current.material) {
      const pulse = 0.5 + Math.sin(t * 8) * 0.5;
      meshRef.current.material.emissiveIntensity = pulse;
    }
  });

  const isActive = isOpportunity && opportunityMode;
  const material = (
    <meshStandardMaterial
      color={color}
      emissive={isActive ? color : hovered ? color : '#000'}
      emissiveIntensity={isActive ? 0.8 : hovered ? 0.8 : 0.2}
      transparent
      opacity={0.8}
      wireframe={type === 'web' || type === 'rings'}
    />
  );

  switch (type) {
    case 'wave':      return <mesh ref={meshRef}><torusKnotGeometry args={[0.3, 0.05, 64, 8, 2, 3]} />{material}</mesh>;
    case 'sphere':    return <mesh ref={meshRef}><sphereGeometry args={[0.4, 32, 32]} />{material}</mesh>;
    case 'web':       return <mesh ref={meshRef}><icosahedronGeometry args={[0.4, 1]} />{material}</mesh>;
    case 'tree':      return <mesh ref={meshRef}><cylinderGeometry args={[0.05, 0.2, 0.8, 8]} />{material}</mesh>;
    case 'rings':     return <mesh ref={meshRef}><torusGeometry args={[0.4, 0.02, 16, 32]} />{material}</mesh>;
    case 'crystal':   return <mesh ref={meshRef}><octahedronGeometry args={[0.4, 0]} />{material}</mesh>;
    case 'text':      return <mesh ref={meshRef}><boxGeometry args={[0.4, 0.4, 0.4]} />{material}</mesh>;
    case 'storm':     return <mesh ref={meshRef}><dodecahedronGeometry args={[0.4, 0]} />{material}</mesh>;
    case 'bubble':    return <mesh ref={meshRef}><sphereGeometry args={[0.5, 16, 16]} /><meshPhysicalMaterial color={color} transmission={0.9} roughness={0} thickness={1} /></mesh>;
    case 'formations':return <mesh ref={meshRef}><tetrahedronGeometry args={[0.4, 0]} />{material}</mesh>;
    default:          return <mesh ref={meshRef}><sphereGeometry args={[0.3]} />{material}</mesh>;
  }
}
