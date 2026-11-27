import { Suspense, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, MeshDistortMaterial } from '@react-three/drei';
import type { Group } from 'three';
import type { AutomatStatusKind } from '../../types';
import { statusGlowColor as colorMap } from './statusColors';

function usesReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

function Pearl({ kind, intensity }: { kind: AutomatStatusKind; intensity: number }) {
  const groupRef = useRef<Group>(null);
  const spin = useRef(0);
  const { pointer } = useThree();
  const reduced = usesReducedMotion();

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    if (reduced) {
      // Still face the viewer gently, but skip the continuous spin.
      group.rotation.y += (pointer.x * 0.3 - group.rotation.y) * 0.08;
      group.rotation.x += (pointer.y * 0.15 - group.rotation.x) * 0.08;
      return;
    }
    spin.current += delta * (0.08 + intensity * 0.18);
    group.rotation.y += (spin.current + pointer.x * 0.4 - group.rotation.y) * 0.12;
    group.rotation.x += (Math.sin(spin.current * 0.5) * 0.08 + pointer.y * 0.2 - group.rotation.x) * 0.12;
  });

  const color = colorMap[kind];

  return (
    <group ref={groupRef}>
      {/* Core pearl — smooth sphere, only a gentle shimmer instead of a crumpled distort.
          The soft glow around it is a CSS radial-gradient behind the canvas (see PulseWidget) —
          cheaper and more reliable than a 3D additive-blend halo on a transparent-alpha canvas. */}
      <mesh>
        <sphereGeometry args={[1.05, 64, 64]} />
        <MeshDistortMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.22}
          distort={reduced ? 0 : 0.08 + intensity * 0.1}
          speed={reduced ? 0 : 0.8 + intensity * 1.2}
          roughness={0.22}
          metalness={0.25}
          clearcoat={1}
          clearcoatRoughness={0.1}
        />
      </mesh>
    </group>
  );
}

interface PulseOrbProps {
  kind: AutomatStatusKind;
  intensity: number;
}

/** Lightweight interactive 3D "automat pulse" pearl — reacts to pointer and overall status. */
export default function PulseOrb({ kind, intensity }: PulseOrbProps) {
  const color = colorMap[kind];
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 3.6], fov: 34 }}
      gl={{ antialias: true, powerPreference: 'low-power', alpha: true }}
      style={{ touchAction: 'none' }}
    >
      <ambientLight intensity={0.22} />
      <pointLight position={[2.5, 2.8, 3.2]} intensity={2.2} color="#ffffff" />
      <pointLight position={[-2.8, -1.6, 1.5]} intensity={1.4} color="#c4b5fd" />
      <pointLight position={[1.5, -2.2, -1.5]} intensity={0.9} color="#f48fb1" />
      <pointLight position={[0, 0, 2.5]} intensity={0.5} color={color} />
      <Suspense fallback={null}>
        <Float speed={1.4} rotationIntensity={0.12} floatIntensity={0.4}>
          <Pearl kind={kind} intensity={intensity} />
        </Float>
      </Suspense>
    </Canvas>
  );
}
