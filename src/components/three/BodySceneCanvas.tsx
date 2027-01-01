import {
  Component,
  forwardRef,
  Suspense,
  useImperativeHandle,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  DEFAULT_ANCHORS,
  RealAnatomyGlbScene,
  type AnatomyAnchors,
  type AnatomyLayers,
} from './RealAnatomyGlbScene';
import { MedicineSimulation3D } from './MedicineSimulation3D';
import type { BodyProfile } from '../../types/medicine';
import type {
  MedicineSimulationConfig,
  OrganKey,
  SimulationStageId,
} from '../../data/simulations';

export interface BodySceneHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetCamera: () => void;
  focusOrgan: (organ: OrganKey) => void;
}

interface BodySceneCanvasProps {
  profile: BodyProfile;
  layers: AnatomyLayers;
  onSelectOrgan: (organ: OrganKey) => void;
  simConfig: MedicineSimulationConfig;
  simActive: boolean;
  simProgress: number;
  activeStage: SimulationStageId | null;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Graceful static fallback if WebGL is unavailable
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#F0F0F0] p-2">
          <img
            src="/anatomy-fullbody.jpg"
            alt="Full-body 3D medical anatomy"
            className="h-full w-full object-contain"
          />
        </div>
      );
    }
    return this.props.children;
  }
}

const CameraController = forwardRef<
  BodySceneHandle,
  { anchors: AnatomyAnchors }
>(function CameraController({ anchors }, ref) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  // Smooth animated camera glide target for deep organ zoom
  const glideRef = useRef<{
    camPos: THREE.Vector3;
    target: THREE.Vector3;
  } | null>(null);

  useFrame(() => {
    const glide = glideRef.current;
    const ctrl = controlsRef.current;
    if (!glide || !ctrl) return;

    camera.position.lerp(glide.camPos, 0.12);
    ctrl.target.lerp(glide.target, 0.12);
    ctrl.update();

    if (
      camera.position.distanceTo(glide.camPos) < 0.015 &&
      ctrl.target.distanceTo(glide.target) < 0.015
    ) {
      glideRef.current = null;
    }
  });

  useImperativeHandle(ref, () => ({
    zoomIn: () => {
      glideRef.current = null;
      const ctrl = controlsRef.current;
      if (!ctrl) return;
      const offset = camera.position.clone().sub(ctrl.target);
      offset.multiplyScalar(0.75);
      if (offset.length() < 0.35) offset.setLength(0.35);
      camera.position.copy(ctrl.target).add(offset);
      ctrl.update();
    },
    zoomOut: () => {
      glideRef.current = null;
      const ctrl = controlsRef.current;
      if (!ctrl) return;
      const offset = camera.position.clone().sub(ctrl.target);
      offset.multiplyScalar(1.3);
      if (offset.length() > 7.0) offset.setLength(7.0);
      camera.position.copy(ctrl.target).add(offset);
      ctrl.update();
    },
    resetCamera: () => {
      glideRef.current = {
        camPos: new THREE.Vector3(0, 0.05, 4.6),
        target: new THREE.Vector3(0, 0, 0),
      };
    },
    focusOrgan: (organ: OrganKey) => {
      const pos =
        organ === 'heart'
          ? anchors.heart
          : organ === 'kidneys'
            ? anchors.kidneys
            : anchors.vessels;
      const dist = organ === 'vessels' ? 1.85 : 0.95;
      const target = new THREE.Vector3(...pos);
      const camPos = target
        .clone()
        .add(new THREE.Vector3(organ === 'kidneys' ? 0.25 : 0.12, 0.08, dist));
      glideRef.current = { camPos, target };
    },
  }));

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.06}
      rotateSpeed={0.85}
      zoomSpeed={0.95}
      panSpeed={0.85}
      enablePan
      minDistance={0.35}
      maxDistance={7.0}
      minPolarAngle={0.12}
      maxPolarAngle={Math.PI - 0.12}
      onStart={() => {
        // Immediately yield control to user drag/zoom
        glideRef.current = null;
      }}
      target={[0, 0, 0]}
    />
  );
});

export const BodySceneCanvas = forwardRef<BodySceneHandle, BodySceneCanvasProps>(
  function BodySceneCanvas(
    {
      profile,
      layers,
      onSelectOrgan,
      simConfig,
      simActive,
      simProgress,
      activeStage,
    },
    ref
  ) {
    const [anchors, setAnchors] = useState<AnatomyAnchors>(DEFAULT_ANCHORS);
    const isEffectActive =
      simActive && (activeStage === 'circulate' || activeStage === 'react');

    return (
      <WebGLErrorBoundary>
        <Canvas
          camera={{ position: [0, 0.05, 4.6], fov: 44 }}
          dpr={[1, 2]}
          className="h-full w-full cursor-grab active:cursor-grabbing"
        >
          <color attach="background" args={['#F0F0F0']} />
          <ambientLight intensity={0.9} />
          <directionalLight position={[4, 6, 5]} intensity={1.3} />
          <directionalLight position={[-4, 3, -4]} intensity={0.65} color="#dbeafe" />
          <pointLight position={[0, 1, 2.5]} intensity={0.35} />

          <Suspense fallback={null}>
            <RealAnatomyGlbScene
              profile={profile}
              layers={layers}
              onSelectOrgan={onSelectOrgan}
              onAnchorsReady={setAnchors}
              vasodilationActive={isEffectActive && simConfig.effects.vasodilation}
              heartCalmActive={isEffectActive && simConfig.effects.heartCalm}
              kidneyFlushActive={isEffectActive && simConfig.effects.kidneyFlush}
            />
          </Suspense>

          <MedicineSimulation3D
            config={simConfig}
            anchors={anchors}
            progress={simProgress}
            active={simActive}
          />

          <ContactShadows
            position={[0, -1.64, 0]}
            opacity={0.28}
            scale={3.4}
            blur={2.4}
            far={2.6}
          />

          <CameraController ref={ref} anchors={anchors} />
        </Canvas>
      </WebGLErrorBoundary>
    );
  }
);
