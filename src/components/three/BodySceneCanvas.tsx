import {
  Component,
  forwardRef,
  useImperativeHandle,
  useRef,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { Canvas, useLoader, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { MedicineSimulation3D } from './MedicineSimulation3D';
import type { MedicineSimulationConfig } from '../../data/simulations';

export interface BodySceneHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetCamera: () => void;
}

interface BodySceneCanvasProps {
  simConfig: MedicineSimulationConfig;
  simActive: boolean;
  simProgress: number;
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
    // Fallback to static image if WebGL is disabled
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

function FullBodyAnatomyStage() {
  const texture = useLoader(THREE.TextureLoader, '/anatomy-fullbody.jpg');
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  return (
    <mesh position={[0, 0, 0]}>
      <planeGeometry args={[2.15, 3.82]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

const CameraController = forwardRef<BodySceneHandle>((_, ref) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  useImperativeHandle(ref, () => ({
    zoomIn: () => {
      camera.position.multiplyScalar(0.84);
      if (camera.position.length() < 2.2) {
        camera.position.setLength(2.2);
      }
      controlsRef.current?.update();
    },
    zoomOut: () => {
      camera.position.multiplyScalar(1.18);
      if (camera.position.length() > 6.2) {
        camera.position.setLength(6.2);
      }
      controlsRef.current?.update();
    },
    resetCamera: () => {
      camera.position.set(0, 0, 4.9);
      controlsRef.current?.target.set(0, 0, 0);
      controlsRef.current?.update();
    },
  }));

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.08}
      enablePan
      minDistance={2.2}
      maxDistance={6.2}
      minAzimuthAngle={-Math.PI / 5.5}
      maxAzimuthAngle={Math.PI / 5.5}
      minPolarAngle={Math.PI / 2.6}
      maxPolarAngle={Math.PI / 1.65}
      target={[0, 0, 0]}
    />
  );
});

export const BodySceneCanvas = forwardRef<BodySceneHandle, BodySceneCanvasProps>(
  function BodySceneCanvas({ simConfig, simActive, simProgress }, ref) {
    return (
      <WebGLErrorBoundary>
        <Canvas
          camera={{ position: [0, 0, 4.9], fov: 44 }}
          dpr={[1, 2]}
          className="h-full w-full cursor-grab active:cursor-grabbing"
        >
          <color attach="background" args={['#F0F0F0']} />
          <ambientLight intensity={0.95} />
          <directionalLight position={[3, 5, 6]} intensity={1.3} />
          <directionalLight position={[-3, 2, 4]} intensity={0.6} color="#e0f2fe" />

          <FullBodyAnatomyStage />

          <MedicineSimulation3D
            config={simConfig}
            progress={simProgress}
            active={simActive}
          />

          <CameraController ref={ref} />
        </Canvas>
      </WebGLErrorBoundary>
    );
  }
);
