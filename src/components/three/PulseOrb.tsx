import { Suspense, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, MeshDistortMaterial } from '@react-three/drei';
import type { Group } from 'three';
import type { AutomatStatusKind } from '../../types';

const colorMap: Record<AutomatStatusKind, string> = {
  closed: '#32d74b',
  risk: '#ff453a',
  progress: '#ffd60a',
  unclear: '#808088',
};

function Orb({ kind, intensity }: { kind: AutomatStatusKind; intensity: number }) {
  const groupRef = useRef<Group>(null);
  const spin = useRef(0);
  const { pointer } = useThree();

  useFrame((_, delta) => {
    spin.current += delta * (0.15 + intensity * 0.5);
    const group = groupRef.current;
    if (!group) return;
    group.rotation.y += (spin.current + pointer.x * 0.6 - group.rotation.y) * 0.15;
    group.rotation.x += (Math.sin(spin.current * 0.6) * 0.15 + pointer.y * 0.3 - group.rotation.x) * 0.15;
  });

  const color = colorMap[kind];

  return (
    <group ref={groupRef}>
      <mesh>
        <icosahedronGeometry args={[1.3, 3]} />
        <MeshDistortMaterial
          color={color}
          emissive={color}
          emissiveIntensity={kind === 'closed' ? 0.7 : 0.3}
          distort={0.22 + intensity * 0.35}
          speed={1 + intensity * 3}
          roughness={0.25}
          metalness={0.35}
        />
      </mesh>
    </group>
  );
}

interface PulseOrbProps {
  kind: AutomatStatusKind;
  intensity: number;
}

/** Lightweight interactive 3D "automat pulse" indicator — reacts to pointer and overall status. */
export default function PulseOrb({ kind, intensity }: PulseOrbProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 4], fov: 38 }}
      gl={{ antialias: true, powerPreference: 'low-power', alpha: true }}
      style={{ touchAction: 'none' }}
    >
      <ambientLight intensity={0.7} />
      <pointLight position={[3, 3, 3]} intensity={1.4} />
      <pointLight position={[-3, -2, -2]} intensity={0.4} color="#ffffff" />
      <Suspense fallback={null}>
        <Float speed={2} rotationIntensity={0.25} floatIntensity={0.6}>
          <Orb kind={kind} intensity={intensity} />
        </Float>
      </Suspense>
    </Canvas>
  );
}
