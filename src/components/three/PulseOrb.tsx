import { Suspense, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, MeshDistortMaterial } from '@react-three/drei';
import type { Group } from 'three';
import type { AutomatStatusKind } from '../../types';
import { statusGlowColor as colorMap } from './statusColors';

const RING_COLOR = '#c4b5fd';

function usesReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

function PulseCapsule({ kind, intensity, progressPct }: { kind: AutomatStatusKind; intensity: number; progressPct: number }) {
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
      group.rotation.x += (pointer.y * 0.12 - group.rotation.x) * 0.08;
      return;
    }
    spin.current += delta * (0.08 + intensity * 0.18);
    group.rotation.y += (spin.current + pointer.x * 0.4 - group.rotation.y) * 0.12;
    group.rotation.x += (Math.sin(spin.current * 0.5) * 0.05 + pointer.y * 0.15 - group.rotation.x) * 0.12;
  });

  const color = colorMap[kind];
  // The ring is a constant decorative halo (a clear partial arc is hard to read at this size and
  // angle); progress instead shows as how brightly it glows — a soft hint, not a literal gauge.
  const ringGlow = 0.35 + Math.max(0, Math.min(1, progressPct / 100)) * 0.65;

  return (
    <group ref={groupRef} scale={0.78}>
      {/* Soft clay "progress capsule" — a rounded 3D column standing in for the automat status. */}
      <mesh>
        <capsuleGeometry args={[0.55, 0.95, 6, 20]} />
        <MeshDistortMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.22}
          distort={reduced ? 0 : 0.03 + intensity * 0.04}
          speed={reduced ? 0 : 0.6 + intensity * 1}
          roughness={0.22}
          metalness={0.2}
          clearcoat={1}
          clearcoatRoughness={0.1}
        />
      </mesh>

      <mesh rotation={[Math.PI / 2.15, 0, 0]}>
        <torusGeometry args={[0.95, 0.06, 16, 64]} />
        <meshStandardMaterial color={RING_COLOR} emissive={RING_COLOR} emissiveIntensity={ringGlow} roughness={0.2} metalness={0.3} />
      </mesh>
    </group>
  );
}

interface PulseOrbProps {
  kind: AutomatStatusKind;
  intensity: number;
  progressPct: number;
}

/** Lightweight interactive 3D "automat pulse" capsule — reacts to pointer, status, and overall progress. */
export default function PulseOrb({ kind, intensity, progressPct }: PulseOrbProps) {
  const color = colorMap[kind];
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 3.8], fov: 34 }}
      gl={{ antialias: true, powerPreference: 'low-power', alpha: true }}
      style={{ touchAction: 'none' }}
    >
      <ambientLight intensity={0.22} />
      <pointLight position={[2.5, 2.8, 3.2]} intensity={2.2} color="#ffffff" />
      <pointLight position={[-2.8, -1.6, 1.5]} intensity={1.4} color="#c4b5fd" />
      <pointLight position={[1.5, -2.2, -1.5]} intensity={0.9} color="#f48fb1" />
      <pointLight position={[0, 0, 2.5]} intensity={0.5} color={color} />
      <Suspense fallback={null}>
        <Float speed={1.4} rotationIntensity={0.1} floatIntensity={0.35}>
          <PulseCapsule kind={kind} intensity={intensity} progressPct={progressPct} />
        </Float>
      </Suspense>
    </Canvas>
  );
}
