import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MedicineSimulationConfig } from '../../data/simulations';
import type { AnatomyAnchors } from './RealAnatomyGlbScene';

interface MedicineSimulation3DProps {
  config: MedicineSimulationConfig;
  anchors: AnatomyAnchors;
  progress: number; // 0 to 1
  active: boolean;
}

const PARTICLE_COUNT = 18;

/**
 * True-to-scale 3D pharmaceutical tablet / capsule (~9–12mm proportion
 * relative to the real NIH HuBMAP Visible Human anatomy) with a subtle
 * translucent tracking ring so users can follow it easily inside the body.
 */
function Real3DPill({ config }: { config: MedicineSimulationConfig }) {
  return (
    <group>
      <mesh>
        <ringGeometry args={[0.032, 0.04, 24]} />
        <meshBasicMaterial
          color="#1A74FB"
          transparent
          opacity={0.48}
          side={THREE.DoubleSide}
        />
      </mesh>

      {config.pillShape === 'combo-capsule' ? (
        <group>
          <mesh position={[0, 0.01, 0]}>
            <capsuleGeometry args={[0.011, 0.013, 10, 20]} />
            <meshPhysicalMaterial
              color={config.pillPrimaryColor}
              roughness={0.18}
              clearcoat={0.9}
            />
          </mesh>
          <mesh position={[0, -0.01, 0]}>
            <capsuleGeometry args={[0.011, 0.013, 10, 20]} />
            <meshPhysicalMaterial
              color={config.pillSecondaryColor ?? '#fde047'}
              roughness={0.18}
              clearcoat={0.9}
            />
          </mesh>
        </group>
      ) : config.pillShape === 'oval-coated' ? (
        <mesh scale={[1.45, 0.85, 0.65]}>
          <sphereGeometry args={[0.016, 24, 24]} />
          <meshPhysicalMaterial
            color={config.pillPrimaryColor}
            roughness={0.2}
            clearcoat={0.85}
          />
        </mesh>
      ) : (
        <group>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.0085, 28]} />
            <meshPhysicalMaterial
              color={config.pillPrimaryColor}
              roughness={0.22}
              clearcoat={0.75}
            />
          </mesh>
          <mesh position={[0, 0, 0.005]}>
            <boxGeometry args={[0.028, 0.0022, 0.002]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.5} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function MedicineSimulation3D({
  config,
  anchors,
  progress,
  active,
}: MedicineSimulation3DProps) {
  const pillRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Group>(null);
  const flushDropsRef = useRef<THREE.Group>(null);

  const paths = useMemo(() => {
    const mouth = new THREE.Vector3(...anchors.mouth);
    const heart = new THREE.Vector3(...anchors.heart);
    const stomach = new THREE.Vector3(...anchors.stomach);
    const kidneyL = new THREE.Vector3(...anchors.kidneyL);
    const kidneyR = new THREE.Vector3(...anchors.kidneyR);

    const swallowCurve = new THREE.CatmullRomCurve3([
      mouth,
      new THREE.Vector3(0, (mouth.y + heart.y) * 0.55, 0.04),
      new THREE.Vector3(stomach.x * 0.5, heart.y, 0.01),
      stomach,
    ]);

    const circulationCurves = [
      // Left arm
      new THREE.CatmullRomCurve3([
        heart,
        new THREE.Vector3(-0.26, heart.y + 0.16, 0),
        new THREE.Vector3(-0.4, heart.y - 0.12, 0.02),
        new THREE.Vector3(-0.48, heart.y - 0.55, 0.03),
      ]),
      // Right arm
      new THREE.CatmullRomCurve3([
        heart,
        new THREE.Vector3(0.26, heart.y + 0.16, 0),
        new THREE.Vector3(0.4, heart.y - 0.12, 0.02),
        new THREE.Vector3(0.48, heart.y - 0.55, 0.03),
      ]),
      // Left leg
      new THREE.CatmullRomCurve3([
        heart,
        new THREE.Vector3(0, 0.05, -0.02),
        new THREE.Vector3(-0.14, -0.5, 0.01),
        new THREE.Vector3(-0.16, -1.35, 0.01),
      ]),
      // Right leg
      new THREE.CatmullRomCurve3([
        heart,
        new THREE.Vector3(0, 0.05, -0.02),
        new THREE.Vector3(0.14, -0.5, 0.01),
        new THREE.Vector3(0.16, -1.35, 0.01),
      ]),
      // Left kidney
      new THREE.CatmullRomCurve3([
        heart,
        new THREE.Vector3(0, (heart.y + kidneyL.y) * 0.5, -0.02),
        kidneyL,
      ]),
      // Right kidney
      new THREE.CatmullRomCurve3([
        heart,
        new THREE.Vector3(0, (heart.y + kidneyR.y) * 0.5, -0.02),
        kidneyR,
      ]),
    ];

    return { swallowCurve, circulationCurves, stomach, heart, kidneyL, kidneyR };
  }, [anchors]);

  useFrame(({ clock }) => {
    if (!active) return;
    const elapsed = clock.getElapsedTime();

    // 1. True-to-scale 3D Pill Swallow & Dissolve (0.0 -> 0.42)
    if (pillRef.current) {
      if (progress <= 0.42) {
        pillRef.current.visible = true;
        const swallowT = Math.min(1, progress / 0.25);
        const pos = paths.swallowCurve.getPoint(swallowT);
        pillRef.current.position.copy(pos);
        pillRef.current.rotation.set(
          Math.sin(elapsed * 2.2) * 0.35,
          elapsed * 2.8,
          0.3
        );
        const dissolve =
          progress <= 0.25 ? 1 : Math.max(0.01, 1 - (progress - 0.25) / 0.17);
        pillRef.current.scale.setScalar(dissolve);
      } else {
        pillRef.current.visible = false;
      }
    }

    // 2. Medicine Particles in true 3D space (0.24 -> 1.0)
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
            const spread = Math.sin(localT * Math.PI) * 0.06;
            child.position.set(
              THREE.MathUtils.lerp(paths.stomach.x, paths.heart.x, localT) +
                Math.cos(angle) * spread,
              THREE.MathUtils.lerp(paths.stomach.y, paths.heart.y, localT) +
                Math.sin(angle) * 0.025,
              THREE.MathUtils.lerp(paths.stomach.z, paths.heart.z, localT) +
                Math.sin(angle) * spread
            );
          } else {
            const curve =
              paths.circulationCurves[idx % paths.circulationCurves.length];
            const speed = progress >= 0.75 ? 0.34 : 0.62;
            const u = (elapsed * speed + idx / PARTICLE_COUNT) % 1;
            const pt = curve.getPoint(u);
            child.position.copy(pt);
          }
        });
      }
    }

    // 3. Kidney Flush Droplets (Losartan + HCTZ, 0.55 -> 1.0)
    if (flushDropsRef.current) {
      const showFlush = config.effects.kidneyFlush && progress >= 0.55;
      flushDropsRef.current.visible = showFlush;
      if (showFlush) {
        flushDropsRef.current.children.forEach((drop, i) => {
          const base = i % 2 === 0 ? paths.kidneyL : paths.kidneyR;
          const u = (elapsed * 0.75 + i * 0.2) % 1;
          drop.position.set(
            base.x * (1 - u * 0.45),
            base.y - u * 0.34,
            base.z
          );
        });
      }
    }
  });

  if (!active) return null;

  return (
    <group>
      <group ref={pillRef}>
        <Real3DPill config={config} />
      </group>

      <group ref={particlesRef} visible={false}>
        {Array.from({ length: PARTICLE_COUNT }).map((_, i) => {
          const isSecond = config.pillType === 'combination' && i % 2 === 1;
          const color = isSecond ? '#0EA5E9' : '#1A74FB';
          return (
            <mesh key={i}>
              <sphereGeometry args={[0.014, 10, 10]} />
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

      <group ref={flushDropsRef} visible={false}>
        {Array.from({ length: 6 }).map((_, i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.013, 10, 10]} />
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
