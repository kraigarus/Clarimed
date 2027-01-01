import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
  getSimulationForMedicine,
  type OrganKey,
  type SimulationStageId,
} from '../data/simulations';
import { BodyProfileDrawer } from './BodyProfileDrawer';
import type { BodySceneHandle } from './three/BodySceneCanvas';
import type { AnatomyLayers } from './three/RealAnatomyGlbScene';
import type {
  BodyProfile,
  MedicineRecord,
  SupportedLocale,
} from '../types/medicine';

const BodySceneCanvas = lazy(() =>
  import('./three/BodySceneCanvas').then((m) => ({
    default: m.BodySceneCanvas,
  }))
);

interface OrganDetail {
  label: Record<SupportedLocale, string>;
  effect: Record<SupportedLocale, string>;
  color: 'crimson' | 'blue';
}

const ORGAN_DATA: Record<string, Record<OrganKey, OrganDetail>> = {
  amlodipine: {
    heart: {
      label: { en: 'My Heart', fil: 'Puso' },
      effect: {
        en: 'Makes it easier for your heart to pump blood without extra strain.',
        fil: 'Pinapagaan ang trabaho ng puso para mas madaling makapag-pump ng dugo.',
      },
      color: 'crimson',
    },
    vessels: {
      label: { en: 'Blood Vessels', fil: 'Mga Ugat' },
      effect: {
        en: 'Gently relaxes and widens blood vessels so blood flows with less pressure.',
        fil: 'Pinaparelax at pinapaluwag ang mga ugat ng dugo para bumaba ang blood pressure.',
      },
      color: 'crimson',
    },
    kidneys: {
      label: { en: 'Kidneys', fil: 'Kidneys' },
      effect: {
        en: 'Controlled blood pressure helps protect delicate kidney blood vessels over time.',
        fil: 'Ang kontroladong blood pressure ay tumutulong magprotekta sa mga ugat ng bato.',
      },
      color: 'blue',
    },
  },
  losartan: {
    heart: {
      label: { en: 'My Heart', fil: 'Puso' },
      effect: {
        en: 'Lowers strain on the heart and helps reduce long-term risk of stroke.',
        fil: 'Pinapagaan ang pressure sa puso at nakakatulong pababain ang risk ng stroke.',
      },
      color: 'crimson',
    },
    vessels: {
      label: { en: 'Blood Vessels', fil: 'Mga Ugat' },
      effect: {
        en: 'Blocks a body chemical that tightens vessels, helping them stay open and relaxed.',
        fil: 'Hinaharangan ang kemikal na nagpapasikip ng ugat ng dugo para manatiling maluwag.',
      },
      color: 'crimson',
    },
    kidneys: {
      label: { en: 'Kidneys', fil: 'Kidneys' },
      effect: {
        en: 'Helps protect kidney function; attend any lab tests your doctor orders for potassium.',
        fil: 'Tumutulong magprotekta sa kidneys; ipa-check sa doktor ang potassium level mo.',
      },
      color: 'blue',
    },
  },
  'losartan-hctz': {
    heart: {
      label: { en: 'My Heart', fil: 'Puso' },
      effect: {
        en: 'Less excess fluid plus wider blood vessels makes every heartbeat easier.',
        fil: 'Mas kaunting sobrang tubig + mas maluwag na ugat = mas magaan ang trabaho ng puso.',
      },
      color: 'crimson',
    },
    vessels: {
      label: { en: 'Blood Vessels', fil: 'Mga Ugat' },
      effect: {
        en: 'Losartan widens blood vessels to gently lower pressure throughout the body.',
        fil: 'Pinapaluwag ng Losartan ang ugat ng dugo para bumaba ang blood pressure.',
      },
      color: 'crimson',
    },
    kidneys: {
      label: { en: 'Kidneys', fil: 'Kidneys' },
      effect: {
        en: 'Hydrochlorothiazide helps the kidneys remove extra salt and water (more urination at first).',
        fil: 'Tinutulungan ng Hydrochlorothiazide ang kidneys na ilabas ang sobrang asin at tubig.',
      },
      color: 'blue',
    },
  },
};

interface BodyViewportProps {
  medicine?: MedicineRecord;
  locale: SupportedLocale;
  profile: BodyProfile;
  onChangeProfile: (next: BodyProfile) => void;
  mode?: 'mechanism' | 'warnings';
}

const SIMULATION_DURATION_MS = 14000;

function progressToStage(progress: number): SimulationStageId {
  if (progress < 0.25) return 'swallow';
  if (progress < 0.5) return 'absorb';
  if (progress < 0.75) return 'circulate';
  return 'react';
}

export function BodyViewport({
  medicine,
  locale,
  profile,
  onChangeProfile,
  mode = 'mechanism',
}: BodyViewportProps) {
  const sceneRef = useRef<BodySceneHandle>(null);
  const [selectedOrgan, setSelectedOrgan] = useState<OrganKey>('heart');
  const [profileOpen, setProfileOpen] = useState(false);
  const [layers, setLayers] = useState<AnatomyLayers>({
    skin: true,
    vessels: true,
    heart: true,
    kidneys: true,
  });

  // Simulation state (on-demand; calm on Warnings Page)
  const [simPlaying, setSimPlaying] = useState(false);
  const [simActive, setSimActive] = useState(false);
  const [simProgress, setSimProgress] = useState(0);

  const simConfig = getSimulationForMedicine(medicine?.id);
  const activeMap = medicine
    ? ORGAN_DATA[medicine.id] ?? ORGAN_DATA.amlodipine
    : ORGAN_DATA.amlodipine;

  const isWarningMode = mode === 'warnings';
  const activeStageId: SimulationStageId | null = simActive
    ? progressToStage(simProgress)
    : null;
  const currentStage = activeStageId
    ? simConfig.stages.find((s) => s.id === activeStageId) ?? simConfig.stages[0]
    : null;
  const currentOrgan = activeMap[selectedOrgan];

  const monitorKidneys =
    profile.conditions.includes('kidney_disease') ||
    profile.conditions.includes('diabetes');

  useEffect(() => {
    setSimPlaying(false);
    setSimActive(false);
    setSimProgress(0);
  }, [medicine?.id]);

  useEffect(() => {
    if (!simPlaying) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = now - lastTime;
      lastTime = now;
      setSimProgress((prev) => {
        const next = prev + dt / SIMULATION_DURATION_MS;
        if (next >= 1) {
          setSimPlaying(false);
          return 1;
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [simPlaying]);

  useEffect(() => {
    if (currentStage?.focusOrgan) {
      setSelectedOrgan(currentStage.focusOrgan);
    }
  }, [currentStage?.focusOrgan]);

  const handleFocusOrgan = (organ: OrganKey) => {
    setSimActive(false);
    setSimPlaying(false);
    setSelectedOrgan(organ);
    sceneRef.current?.focusOrgan(organ);
  };

  const toggleLayer = (key: keyof AnatomyLayers) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePlayToggle = () => {
    if (simPlaying) {
      setSimPlaying(false);
      return;
    }
    if (simProgress >= 1) setSimProgress(0);
    setSimActive(true);
    setSimPlaying(true);
    sceneRef.current?.resetCamera();
  };

  const handleJumpStage = (stageIndex: number) => {
    setSimActive(true);
    setSimPlaying(false);
    setSimProgress(stageIndex * 0.25 + 0.06);
  };

  const handleStopSimulation = () => {
    setSimPlaying(false);
    setSimActive(false);
    setSimProgress(0);
  };

  return (
    <section
      aria-label="True all-angle 3D medical anatomy viewer"
      className="flex flex-col justify-between rounded-[2rem] bg-white p-4 shadow-sm ring-1 ring-[#C9C8C9]/50 lg:h-[calc(100vh-6rem)]"
    >
      {/* Top Bar: Profile Toggle + Real 3D Layer Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <button
          type="button"
          onClick={() => setProfileOpen((o) => !o)}
          aria-expanded={profileOpen}
          style={{ minHeight: '36px' }}
          className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
            profileOpen
              ? 'bg-[#1A74FB] text-white'
              : 'bg-[#F0F0F0] text-[#111827] hover:bg-[#e5e5e5]'
          }`}
        >
          <span>
            {locale === 'fil' ? 'My Body:' : 'My Body:'}{' '}
            {profile.sex === 'female' ? 'F' : 'M'} · {profile.age}y ·{' '}
            {profile.heightCm}cm · {profile.weightKg}kg
          </span>
        </button>

        <div role="group" aria-label="3D anatomy layers" className="flex flex-wrap gap-1">
          {(
            [
              { key: 'skin', en: 'Body', fil: 'Katawan' },
              { key: 'vessels', en: 'Vessels', fil: 'Ugat' },
              { key: 'heart', en: 'Heart', fil: 'Puso' },
              { key: 'kidneys', en: 'Kidneys', fil: 'Kidneys' },
            ] as const
          ).map((l) => (
            <button
              key={l.key}
              type="button"
              onClick={() => toggleLayer(l.key)}
              aria-pressed={layers[l.key]}
              style={{ minHeight: '30px' }}
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-colors ${
                layers[l.key]
                  ? 'bg-[#1A74FB]/15 text-[#1A74FB]'
                  : 'bg-[#F0F0F0] text-[#6B7280]'
              }`}
            >
              {l[locale]}
            </button>
          ))}
        </div>
      </div>

      {/* Collapsible On-Device Body Profile Personalizer */}
      {profileOpen && (
        <BodyProfileDrawer
          profile={profile}
          locale={locale}
          onChange={onChangeProfile}
          onClose={() => setProfileOpen(false)}
        />
      )}

      {/* TRUE ALL-ANGLE 3D GLB ANATOMY STAGE */}
      <div className="relative min-h-[380px] flex-1 overflow-hidden rounded-3xl bg-[#F0F0F0] ring-1 ring-[#C9C8C9]/45">
        <Suspense
          fallback={
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#F0F0F0] text-sm font-semibold text-[#6B7280]">
              <span>
                {locale === 'fil'
                  ? 'Nilo-load ang real 3D anatomy model…'
                  : 'Loading real 3D medical anatomy…'}
              </span>
            </div>
          }
        >
          <BodySceneCanvas
            ref={sceneRef}
            profile={profile}
            layers={layers}
            onSelectOrgan={handleFocusOrgan}
            simConfig={simConfig}
            simActive={simActive}
            simProgress={simProgress}
            activeStage={activeStageId}
          />
        </Suspense>

        {/* Live Time & Condition Status Badges */}
        <div className="pointer-events-none absolute left-3 top-3 z-20 space-y-1.5">
          {currentStage && (
            <div className="rounded-2xl bg-white/95 px-3.5 py-2 shadow-sm ring-1 ring-[#C9C8C9]/60 backdrop-blur-xs">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#1A74FB]">
                {currentStage.timeLabel[locale]}
              </span>
              <span className="block text-xs font-extrabold text-[#111827]">
                {currentStage.bodyMetric[locale]}
              </span>
            </div>
          )}
          {monitorKidneys && (
            <div className="rounded-xl border border-amber-300 bg-amber-50/95 px-3 py-1.5 text-[11px] font-bold text-amber-900 shadow-xs">
              {locale === 'fil'
                ? 'Kidneys: I-monitor kasama ng doktor'
                : 'Kidneys: Monitor with doctor'}
            </div>
          )}
        </div>

        {/* Right Floating Deep-Zoom Toolbar */}
        <div
          role="group"
          aria-label="Viewer zoom controls"
          className="absolute bottom-3 right-3 z-20 flex flex-col gap-1.5 rounded-2xl bg-white/95 p-1.5 shadow-md ring-1 ring-[#C9C8C9]/60 backdrop-blur-xs"
        >
          <button
            type="button"
            onClick={() => sceneRef.current?.zoomIn()}
            aria-label="Zoom in"
            style={{ minHeight: '34px' }}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1A74FB] text-base font-bold text-white hover:bg-[#1562d6]"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => sceneRef.current?.zoomOut()}
            aria-label="Zoom out"
            style={{ minHeight: '34px' }}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F0F0F0] text-base font-bold text-[#111827] hover:bg-[#e5e5e5]"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => sceneRef.current?.resetCamera()}
            aria-label="Reset full-body view"
            style={{ minHeight: '34px' }}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F0F0F0] text-[11px] font-extrabold text-[#374151] hover:bg-[#e5e5e5]"
          >
            1x
          </button>
        </div>
      </div>

      {/* Bottom Time-Based Medicine Simulation Controls & Deep-Zoom Organ Pills */}
      <div className="mt-3 space-y-2.5">
        {!isWarningMode && (
          <div className="rounded-2xl bg-[#F8F9FA] p-3 ring-1 ring-[#C9C8C9]/45">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handlePlayToggle}
                style={{ minHeight: '38px' }}
                className="inline-flex items-center gap-2 rounded-full bg-[#1A74FB] px-4 py-1.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#1562d6]"
              >
                <span>{simPlaying ? '❚❚' : '▶'}</span>
                <span>
                  {simPlaying
                    ? locale === 'fil'
                      ? 'I-pause'
                      : 'Pause'
                    : simProgress >= 1
                      ? locale === 'fil'
                        ? 'Ulitin'
                        : 'Replay'
                      : locale === 'fil'
                        ? 'I-play: Inumin ang Gamot'
                        : 'Play: Take Medicine'}
                </span>
              </button>

              {/* Click any organ pill to deep-zoom straight to that real 3D organ! */}
              <div className="flex items-center gap-1.5">
                {(['heart', 'vessels', 'kidneys'] as OrganKey[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => handleFocusOrgan(k)}
                    style={{ minHeight: '32px' }}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                      !simActive && selectedOrgan === k
                        ? 'bg-[#111827] text-white'
                        : 'bg-white text-[#4B5563] ring-1 ring-[#C9C8C9]/60 hover:text-[#111827]'
                    }`}
                  >
                    {activeMap[k].label[locale]}
                  </button>
                ))}
                {simActive && (
                  <button
                    type="button"
                    onClick={handleStopSimulation}
                    style={{ minHeight: '32px' }}
                    className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#6B7280] ring-1 ring-[#C9C8C9]/60"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(simProgress * 100)}
              onChange={(e) => {
                setSimActive(true);
                setSimPlaying(false);
                setSimProgress(Number(e.target.value) / 100);
              }}
              aria-label="Simulation timeline over 24 hours"
              style={{ minHeight: '22px' }}
              className="mt-2.5 w-full cursor-pointer accent-[#1A74FB]"
            />

            <div className="mt-1.5 grid grid-cols-4 gap-1.5">
              {simConfig.stages.map((stage, idx) => {
                const isCurrent = activeStageId === stage.id;
                const isPassed = simActive && simProgress >= (idx + 1) * 0.25;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => handleJumpStage(idx)}
                    style={{ minHeight: '36px' }}
                    className={`rounded-xl px-1.5 py-1 text-center transition-colors ${
                      isCurrent
                        ? 'bg-[#1A74FB] text-white'
                        : isPassed
                          ? 'bg-[#1A74FB]/15 text-[#1A74FB]'
                          : 'bg-white text-[#4B5563] ring-1 ring-[#C9C8C9]/40 hover:text-[#111827]'
                    }`}
                  >
                    <span className="block text-[10px] font-extrabold leading-tight">
                      {stage.timeLabel[locale]}
                    </span>
                    <span className="block text-[10px] opacity-85">
                      {stage.label[locale]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Concise Live Caption + CC BY 4.0 Attribution */}
        <div className="rounded-2xl border border-[#C9C8C9]/45 bg-white px-4 py-3">
          {currentStage ? (
            <p className="text-sm leading-snug text-[#111827]">
              <strong className="text-[#1A74FB]">
                {currentStage.timeLabel[locale]} ({currentStage.label[locale]}):{' '}
              </strong>
              {currentStage.caption[locale]}
            </p>
          ) : (
            <p className="text-sm leading-snug text-[#111827]">
              <strong
                className={
                  currentOrgan.color === 'blue' ? 'text-[#1A74FB]' : 'text-[#E72638]'
                }
              >
                {currentOrgan.label[locale]}:{' '}
              </strong>
              {currentOrgan.effect[locale]}
            </p>
          )}
          <p className="mt-1.5 text-[10px] text-[#A0A0A0]">
            3D Reference Anatomy: NIH HuBMAP Human Reference Atlas (CC BY 4.0) · Drag anywhere to orbit, scroll to deep-zoom.
          </p>
        </div>
      </div>
    </section>
  );
}
