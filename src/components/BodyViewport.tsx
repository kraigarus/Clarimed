import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
  getSimulationForMedicine,
  type OrganKey,
  type SimulationStageId,
} from '../data/simulations';
import type { BodySceneHandle } from './three/BodySceneCanvas';
import type { MedicineRecord, SupportedLocale } from '../types/medicine';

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
  mode = 'mechanism',
}: BodyViewportProps) {
  const sceneRef = useRef<BodySceneHandle>(null);
  const [selectedOrgan, setSelectedOrgan] = useState<OrganKey>('heart');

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

  const handlePlayToggle = () => {
    if (simPlaying) {
      setSimPlaying(false);
      return;
    }
    if (simProgress >= 1) setSimProgress(0);
    setSimActive(true);
    setSimPlaying(true);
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
      aria-label="Unified full-body 3D medicine simulation viewer"
      className="flex flex-col justify-between rounded-[2rem] bg-white p-4 shadow-sm ring-1 ring-[#C9C8C9]/50 lg:h-[calc(100vh-6rem)]"
    >
      {/* Clean Single-Model Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div>
          <span className="text-sm font-extrabold text-[#111827]">
            {medicine ? medicine.genericName : 'Clarimed'}
          </span>
          <span className="ml-2 text-xs font-medium text-[#6B7280]">
            {locale === 'fil' ? 'Full-Body 3D Guide' : 'Full-Body 3D Guide'}
          </span>
        </div>

        <span className="rounded-full bg-[#F0F0F0] px-3 py-1 text-xs font-bold text-[#6B7280]">
          {locale === 'fil' ? 'I-drag at I-zoom' : 'Drag & Zoom'}
        </span>
      </div>

      {/* UNIFIED FULL-HEIGHT 3D BODY STAGE (No floating circles!) */}
      <div className="relative min-h-[430px] flex-1 overflow-hidden rounded-3xl bg-[#F0F0F0] ring-1 ring-[#C9C8C9]/45">
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center bg-[#F0F0F0] p-2">
              <img
                src="/anatomy-fullbody.jpg"
                alt="Loading full-body 3D anatomy"
                className="h-full w-full object-contain"
              />
            </div>
          }
        >
          <BodySceneCanvas
            ref={sceneRef}
            simConfig={simConfig}
            simActive={simActive}
            simProgress={simProgress}
          />
        </Suspense>

        {/* Live Time Badge during simulation */}
        {currentStage && (
          <div className="pointer-events-none absolute left-3 top-3 z-20 rounded-2xl bg-white/95 px-3.5 py-2 shadow-sm ring-1 ring-[#C9C8C9]/60 backdrop-blur-xs">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#1A74FB]">
              {currentStage.timeLabel[locale]}
            </span>
            <span className="block text-xs font-extrabold text-[#111827]">
              {currentStage.bodyMetric[locale]}
            </span>
          </div>
        )}

        {/* Right Floating Zoom Toolbar */}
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
            aria-label="Reset view"
            style={{ minHeight: '34px' }}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F0F0F0] text-[11px] font-extrabold text-[#374151] hover:bg-[#e5e5e5]"
          >
            1x
          </button>
        </div>
      </div>

      {/* Bottom Time-Based Medicine Simulation Controls & Live Caption */}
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

              <div className="flex items-center gap-1.5">
                {(['heart', 'vessels', 'kidneys'] as OrganKey[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      setSimActive(false);
                      setSimPlaying(false);
                      setSelectedOrgan(k);
                    }}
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

            {/* Interactive Time Scrubber */}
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
              style={{ minHeight: '24px' }}
              className="mt-2.5 w-full cursor-pointer accent-[#1A74FB]"
            />

            {/* 4 Time-Based Milestones */}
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

        {/* Concise Live Caption */}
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
        </div>
      </div>
    </section>
  );
}
