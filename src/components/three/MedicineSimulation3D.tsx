import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MedicineSimulationConfig } from '../../data/simulations';

interface MedicineSimulation3DProps {
  config: MedicineSimulationConfig;
  progress: number; // 0 to 1
  active: boolean;
}

const PARTICLE_COUNT = 18;

function Real3DPill({ config }: { config: MedicineSimulationConfig }) {
  if (config.pillShape === 'combo-capsule') {
    return (
      <group>
        {/* Top half of glossy 3D capsule */}
        <mesh position={[0, 0.042, 0]}>
          <capsuleGeometry args={[0.048, 0.055, 12, 24]} />
          <meshPhysicalMaterial
            color={config.pillPrimaryColor}
            roughness={0.18}
            metalness={0.05}
            clearcoat={0.9}
            clearcoatRoughness={0.1}
          />
        </mesh>
        {/* Bottom half of glossy 3D capsule */}
        <mesh position={[0, -0.042, 0]}>
          <capsuleGeometry args={[0.048, 0.055, 12, 24]} />
          <meshPhysicalMaterial
            color={config.pillSecondaryColor ?? '#fde047'}
            roughness={0.18}
            metalness={0.05}
            clearcoat={0.9}
            clearcoatRoughness={0.1}
          />
        </mesh>
      </group>
    );
  }

  if (config.pillShape === 'oval-coated') {
    return (
      <group scale={[1.45, 0.85, 0.65]}>
        <mesh>
          <sphereGeometry args={[0.068, 28, 28]} />
          <meshPhysicalMaterial
            color={config.pillPrimaryColor}
            roughness={0.2}
            clearcoat={0.85}
            clearcoatRoughness={0.12}
          />
        </mesh>
      </group>
    );
  }

  // Default: round-scored pharmaceutical tablet (Amlodipine)
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.078, 0.078, 0.036, 32]} />
        <meshPhysicalMaterial
          color={config.pillPrimaryColor}
          roughness={0.22}
          clearcoat={0.75}
          clearcoatRoughness={0.15}
        />
      </mesh>
      {/* Subtle debossed center score line */}
      <mesh position={[0, 0, 0.019]}>
        <boxGeometry args={[0.13, 0.008, 0.006]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
      </mesh>
    </group>
  );
}

export function MedicineSimulation3D({
  config,
  progress,
  active,
}: MedicineSimulation3DProps) {
  const pillRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Group>(null);
  const reactionRef = useRef<THREE.Group>(null);
  const flushDropsRef = useRef<THREE.Group>(null);

  const paths = useMemo(() => {
    // Mouth -> Esophagus -> Stomach aligned to 9:16 full-body anatomy plane (z = +0.16)
    const swallowCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.38, 0.36), // Real 3D pill close-up in front of mouth
      new THREE.Vector3(0, 1.24, 0.16), // Throat
      new THREE.Vector3(-0.01, 0.96, 0.12), // Esophagus
      new THREE.Vector3(-0.08, 0.52, 0.12), // Stomach
    ]);

    // Full-body arterial circulation paths (aligned to anatomy-fullbody.jpg)
    const circulationCurves = [
      // Left arm
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.05, 0.86, 0.11),
        new THREE.Vector3(-0.32, 0.96, 0.1),
        new THREE.Vector3(-0.46, 0.56, 0.1),
        new THREE.Vector3(-0.58, 0.06, 0.1),
      ]),
      // Right arm
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.05, 0.86, 0.11),
        new THREE.Vector3(0.32, 0.96, 0.1),
        new THREE.Vector3(0.46, 0.56, 0.1),
        new THREE.Vector3(0.58, 0.06, 0.1),
      ]),
      // Left leg all the way to ankle/foot
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.05, 0.86, 0.11),
        new THREE.Vector3(0.0, 0.28, 0.1),
        new THREE.Vector3(-0.16, -0.24, 0.1),
        new THREE.Vector3(-0.18, -1.42, 0.1),
      ]),
      // Right leg all the way to ankle/foot
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.05, 0.86, 0.11),
        new THREE.Vector3(0.0, 0.28, 0.1),
        new THREE.Vector3(0.16, -0.24, 0.1),
        new THREE.Vector3(0.18, -1.42, 0.1),
      ]),
      // Left kidney
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.05, 0.86, 0.11),
        new THREE.Vector3(0.0, 0.5, 0.1),
        new THREE.Vector3(-0.16, 0.38, 0.11),
      ]),
      // Right kidney
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.05, 0.86, 0.11),
        new THREE.Vector3(0.0, 0.5, 0.1),
        new THREE.Vector3(0.16, 0.38, 0.11),
      ]),
    ];

    return { swallowCurve, circulationCurves };
  }, []);

  useFrame(({ clock }) => {
    if (!active) return;
    const elapsed = clock.getElapsedTime();

    // 1. Real 3D Pill Swallow & Dissolve (0.0 -> 0.42)
    if (pillRef.current) {
      if (progress <= 0.42) {
        pillRef.current.visible = true;
        const swallowT = Math.min(1, progress / 0.25);
        const pos = paths.swallowCurve.getPoint(swallowT);
        pillRef.current.position.copy(pos);
        pillRef.current.rotation.set(
          Math.sin(elapsed * 2.2) * 0.4,
          elapsed * 2.6,
          0.35
        );

        // Start larger at mouth so user clearly sees the real 3D tablet, then scale down as it dissolves
        const baseScale = THREE.MathUtils.lerp(1.45, 0.85, swallowT);
        const dissolve =
          progress <= 0.25 ? 1 : Math.max(0.01, 1 - (progress - 0.25) / 0.17);
        pillRef.current.scale.setScalar(baseScale * dissolve);
      } else {
        pillRef.current.visible = false;
      }
    }

    // 2. Medicine Particles (Absorb 0.24->0.5, Circulate & React 0.5->1.0)
    if (particlesRef.current) {
      const showParticles = progress >= 0.24;
      particlesRef.current.visible = showParticles;

      if (showParticles) {
        particlesRef.current.children.forEach((child, idx) => {
          if (progress < 0.5) {
            const localT = Math.min(
              1,
              Math.max(0, (progress - 0.24) / 0.26 - idx * 0.01)
            );
            const angle = idx * 0.85 + elapsed * 2.2;
            const spread = Math.sin(localT * Math.PI) * 0.1;
            child.position.set(
              THREE.MathUtils.lerp(-0.08, 0.05, localT) + Math.cos(angle) * spread,
              THREE.MathUtils.lerp(0.52, 0.86, localT) + Math.sin(angle) * 0.03,
              0.12 + Math.sin(angle) * 0.04
            );
          } else {
            const curve =
              paths.circulationCurves[idx % paths.circulationCurves.length];
            const speed = progress >= 0.75 ? 0.32 : 0.62;
            const u = (elapsed * speed + idx / PARTICLE_COUNT) % 1;
            const pt = curve.getPoint(u);
            child.position.copy(pt);
          }
        });
      }
    }

    // 3. Organ Reaction Pulse Rings (0.55 -> 1.0)
    if (reactionRef.current) {
      const showReact = progress >= 0.55;
      reactionRef.current.visible = showReact;
      if (showReact) {
        const pulse = 1 + Math.sin(elapsed * 3.5) * 0.08;
        reactionRef.current.scale.setScalar(pulse);
      }
    }

    // 4. Kidney Flush Droplets (Losartan + HCTZ combination pill, 0.55 -> 1.0)
    if (flushDropsRef.current) {
      const showFlush = config.effects.kidneyFlush && progress >= 0.55;
      flushDropsRef.current.visible = showFlush;
      if (showFlush) {
        flushDropsRef.current.children.forEach((drop, i) => {
          const side = i % 2 === 0 ? -0.16 : 0.16;
          const u = (elapsed * 0.75 + i * 0.2) % 1;
          drop.position.set(side * (1 - u * 0.45), 0.32 - u * 0.42, 0.13);
        });
      }
    }
  });

  if (!active) return null;

  return (
    <group>
      {/* Real 3D Medicine Pill / Capsule */}
      <group ref={pillRef}>
        <Real3DPill config={config} />
      </group>

      {/* Glowing 3D Medicine Particles */}
      <group ref={particlesRef} visible={false}>
        {Array.from({ length: PARTICLE_COUNT }).map((_, i) => {
          const isSecond = config.pillType === 'combination' && i % 2 === 1;
          const color = isSecond ? '#0EA5E9' : '#1A74FB';
          return (
            <mesh key={i}>
              <sphereGeometry args={[0.024, 12, 12]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={0.8}
                roughness={0.2}
              />
            </mesh>
          );
        })}
      </group>

      {/* Subtle Translucent Organ Effect Rings during Peak/24h stages */}
      <group ref={reactionRef} visible={false}>
        {/* Heart calm glow */}
        <mesh position={[0.05, 0.86, 0.09]}>
          <ringGeometry args={[0.11, 0.155, 32]} />
          <meshBasicMaterial
            color="#E72638"
            transparent
            opacity={0.45}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Kidneys support glow */}
        {(config.effects.kidneyFlush || config.effects.potassiumNote) && (
          <>
            <mesh position={[-0.16, 0.38, 0.09]}>
              <ringGeometry args={[0.075, 0.105, 28]} />
              <meshBasicMaterial
                color="#1A74FB"
                transparent
                opacity={0.45}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[0.16, 0.38, 0.09]}>
              <ringGeometry args={[0.075, 0.105, 28]} />
              <meshBasicMaterial
                color="#1A74FB"
                transparent
                opacity={0.45}
                side={THREE.DoubleSide}
              />
            </mesh>
          </>
        )}
      </group>

      {/* Kidney fluid-flush droplets for Losartan + HCTZ */}
      <group ref={flushDropsRef} visible={false}>
        {Array.from({ length: 6 }).map((_, i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.02, 10, 10]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#0ea5e9"
              emissiveIntensity={0.7}
              transparent
              opacity={0.88}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
