import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { BodyProfile } from '../../types/medicine';
import type { OrganKey } from '../../data/simulations';

export interface AnatomyLayers {
  skin: boolean;
  vessels: boolean;
  heart: boolean;
  kidneys: boolean;
}

export interface AnatomyAnchors {
  heart: [number, number, number];
  vessels: [number, number, number];
  kidneys: [number, number, number];
  kidneyL: [number, number, number];
  kidneyR: [number, number, number];
  mouth: [number, number, number];
  stomach: [number, number, number];
}

export const DEFAULT_ANCHORS: AnatomyAnchors = {
  heart: [0.05, 0.55, 0.05],
  vessels: [0, 0.45, 0],
  kidneys: [0, 0.15, -0.05],
  kidneyL: [0.12, 0.15, -0.05],
  kidneyR: [-0.12, 0.15, -0.05],
  mouth: [0, 1.25, 0.1],
  stomach: [-0.08, 0.3, 0.05],
};

interface RealAnatomyGlbSceneProps {
  profile: BodyProfile;
  layers: AnatomyLayers;
  onSelectOrgan: (organ: OrganKey) => void;
  onAnchorsReady: (anchors: AnatomyAnchors) => void;
  vasodilationActive: boolean;
  heartCalmActive: boolean;
  kidneyFlushActive: boolean;
}

const TARGET_HEIGHT = 3.2;

function getBoxCenter(obj: THREE.Object3D): THREE.Vector3 {
  const box = new THREE.Box3().setFromObject(obj);
  return box.getCenter(new THREE.Vector3());
}

export function RealAnatomyGlbScene({
  profile,
  layers,
  onSelectOrgan,
  onAnchorsReady,
  vasodilationActive,
  heartCalmActive,
  kidneyFlushActive,
}: RealAnatomyGlbSceneProps) {
  const prefix = profile.sex === 'female' ? 'female' : 'male';

  const skinGltf = useGLTF(`/models/${prefix}-skin.glb`);
  const heartGltf = useGLTF(`/models/${prefix}-heart.glb`);
  const kidneyLGltf = useGLTF(`/models/${prefix}-kidney-l.glb`);
  const kidneyRGltf = useGLTF(`/models/${prefix}-kidney-r.glb`);
  const vesselsGltf = useGLTF(`/models/${prefix}-vessels.glb`);

  const heartGroupRef = useRef<THREE.Group>(null);
  const kidneyLRef = useRef<THREE.Group>(null);
  const kidneyRRef = useRef<THREE.Group>(null);

  const hasHypertension = profile.conditions.includes('hypertension');
  const monitorKidneys =
    profile.conditions.includes('kidney_disease') ||
    profile.conditions.includes('diabetes');

  // Clone scenes once per sex so material overrides stay clean and isolated
  const clones = useMemo(() => {
    const skin = skinGltf.scene.clone(true);
    const heart = heartGltf.scene.clone(true);
    const kidneyL = kidneyLGltf.scene.clone(true);
    const kidneyR = kidneyRGltf.scene.clone(true);
    const vessels = vesselsGltf.scene.clone(true);

    // Style outer body shell as a clean frosted medical glass silhouette
    skin.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.material = new THREE.MeshPhysicalMaterial({
          color: '#d8e3ef',
          transparent: true,
          opacity: 0.22,
          roughness: 0.35,
          metalness: 0.0,
          depthWrite: false,
          side: THREE.FrontSide,
        });
      }
    });

    // Clone organ materials so we can safely tint/highlight them
    [heart, kidneyL, kidneyR, vessels].forEach((root) => {
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material = obj.material.map((m) => m.clone());
          } else {
            obj.material = obj.material.clone();
          }
        }
      });
    });

    return { skin, heart, kidneyL, kidneyR, vessels };
  }, [skinGltf, heartGltf, kidneyLGltf, kidneyRGltf, vesselsGltf]);

  // Compute exact shared normalization transform from the full-body skin bounds
  const layout = useMemo(() => {
    const skinBox = new THREE.Box3().setFromObject(clones.skin);
    const size = skinBox.getSize(new THREE.Vector3());
    const center = skinBox.getCenter(new THREE.Vector3());
    const normScale = size.y > 0 ? TARGET_HEIGHT / size.y : 1;

    const toNorm = (v: THREE.Vector3): [number, number, number] => [
      (v.x - center.x) * normScale,
      (v.y - center.y) * normScale,
      (v.z - center.z) * normScale,
    ];

    const heartCenter = getBoxCenter(clones.heart);
    const kLCenter = getBoxCenter(clones.kidneyL);
    const kRCenter = getBoxCenter(clones.kidneyR);
    const kMid = kLCenter.clone().add(kRCenter).multiplyScalar(0.5);

    const heartNorm = toNorm(heartCenter);
    const kLNorm = toNorm(kLCenter);
    const kRNorm = toNorm(kRCenter);
    const kMidNorm = toNorm(kMid);

    // Derive anatomical mouth & stomach anchors relative to the real full-body bounds
    const mouthNorm: [number, number, number] = [
      0,
      TARGET_HEIGHT * 0.39,
      0.14,
    ];
    const stomachNorm: [number, number, number] = [
      heartNorm[0] - 0.1,
      (heartNorm[1] + kMidNorm[1]) * 0.5,
      heartNorm[2] + 0.04,
    ];

    const anchors: AnatomyAnchors = {
      heart: heartNorm,
      vessels: [0, heartNorm[1] - 0.05, heartNorm[2]],
      kidneys: kMidNorm,
      kidneyL: kLNorm,
      kidneyR: kRNorm,
      mouth: mouthNorm,
      stomach: stomachNorm,
    };

    return {
      offset: [-center.x * normScale, -center.y * normScale, -center.z * normScale] as [
        number,
        number,
        number,
      ],
      normScale,
      anchors,
    };
  }, [clones]);

  useEffect(() => {
    onAnchorsReady(layout.anchors);
  }, [layout.anchors, onAnchorsReady]);

  // Apply dynamic clinical highlight tints for kidneys & vessels
  useEffect(() => {
    const applyEmissive = (
      root: THREE.Object3D,
      hex: string,
      intensity: number
    ) => {
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
          obj.material.emissive.set(hex);
          obj.material.emissiveIntensity = intensity;
        }
      });
    };

    const kHex = monitorKidneys
      ? '#f59e0b'
      : kidneyFlushActive
        ? '#1A74FB'
        : '#000000';
    const kIntensity = monitorKidneys ? 0.5 : kidneyFlushActive ? 0.45 : 0;
    applyEmissive(clones.kidneyL, kHex, kIntensity);
    applyEmissive(clones.kidneyR, kHex, kIntensity);

    applyEmissive(
      clones.vessels,
      '#E72638',
      vasodilationActive ? 0.35 : 0.05
    );
  }, [clones, monitorKidneys, kidneyFlushActive, vasodilationActive]);

  // Subtle living heartbeat on the real 3D heart
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (heartGroupRef.current) {
      const rate = heartCalmActive ? 3.2 : hasHypertension ? 5.2 : 4.2;
      const amp = heartCalmActive ? 0.012 : 0.022;
      const pulse = 1 + Math.pow(Math.max(0, Math.sin(t * rate)), 4) * amp;
      heartGroupRef.current.scale.setScalar(pulse);
    }
  });

  // Live Body Profile proportion scaling
  const heightMeters = profile.heightCm / 100;
  const bmi = profile.weightKg / (heightMeters * heightMeters);
  const buildScale = THREE.MathUtils.clamp(Math.sqrt(bmi / 22.5), 0.86, 1.26);
  const heightScale = THREE.MathUtils.clamp(profile.heightCm / 168, 0.88, 1.12);

  return (
    <group scale={[buildScale, heightScale, buildScale]}>
      <group position={layout.offset} scale={layout.normScale}>
        {layers.skin && <primitive object={clones.skin} />}

        {layers.vessels && (
          <group
            onClick={(e) => {
              e.stopPropagation();
              onSelectOrgan('vessels');
            }}
          >
            <primitive object={clones.vessels} />
          </group>
        )}

        {layers.heart && (
          <group
            ref={heartGroupRef}
            onClick={(e) => {
              e.stopPropagation();
              onSelectOrgan('heart');
            }}
          >
            <primitive object={clones.heart} />
          </group>
        )}

        {layers.kidneys && (
          <group
            onClick={(e) => {
              e.stopPropagation();
              onSelectOrgan('kidneys');
            }}
          >
            <group ref={kidneyLRef}>
              <primitive object={clones.kidneyL} />
            </group>
            <group ref={kidneyRRef}>
              <primitive object={clones.kidneyR} />
            </group>
          </group>
        )}
      </group>
    </group>
  );
}
