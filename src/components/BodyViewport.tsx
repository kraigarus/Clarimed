import { useState } from 'react';
import { ArrowRightIcon } from './Icons';
import type { MedicineRecord, SupportedLocale } from '../types/medicine';

type OrganKey = 'heart' | 'vessels' | 'kidneys';
type LayerKey = 'full' | 'organs' | 'vascular';

interface OrganDetail {
  label: Record<SupportedLocale, string>;
  short: Record<SupportedLocale, string>;
  effect: Record<SupportedLocale, string>;
  pinX: string;
  pinY: string;
  color: 'crimson' | 'blue';
  layer: LayerKey;
}

const ORGAN_DATA: Record<string, Record<OrganKey, OrganDetail>> = {
  amlodipine: {
    heart: {
      label: { en: 'My Heart', fil: 'Puso' },
      short: { en: 'Lower strain', fil: 'Mas magaan' },
      effect: {
        en: 'Makes it easier for your heart to pump blood without extra strain.',
        fil: 'Pinapagaan ang trabaho ng puso para mas madaling makapag-pump ng dugo.',
      },
      pinX: '51.5%',
      pinY: '44.5%',
      color: 'crimson',
      layer: 'organs',
    },
    vessels: {
      label: { en: 'Blood Vessels', fil: 'Mga Ugat' },
      short: { en: 'Primary target', fil: 'Pangunahing target' },
      effect: {
        en: 'Gently relaxes and widens blood vessels so blood flows with less pressure.',
        fil: 'Pinaparelax at pinapaluwag ang mga ugat ng dugo para bumaba ang blood pressure.',
      },
      pinX: '29.5%',
      pinY: '47%',
      color: 'crimson',
      layer: 'vascular',
    },
    kidneys: {
      label: { en: 'Kidneys', fil: 'Kidneys' },
      short: { en: 'Protected', fil: 'Protektado' },
      effect: {
        en: 'Controlled blood pressure helps protect delicate kidney blood vessels over time.',
        fil: 'Ang kontroladong blood pressure ay tumutulong magprotekta sa mga ugat ng bato.',
      },
      pinX: '58%',
      pinY: '59.5%',
      color: 'blue',
      layer: 'organs',
    },
  },
  losartan: {
    heart: {
      label: { en: 'My Heart', fil: 'Puso' },
      short: { en: 'Lower risk', fil: 'Mas mababa ang risk' },
      effect: {
        en: 'Lowers strain on the heart and helps reduce long-term risk of stroke.',
        fil: 'Pinapagaan ang pressure sa puso at nakakatulong pababain ang risk ng stroke.',
      },
      pinX: '51.5%',
      pinY: '44.5%',
      color: 'crimson',
      layer: 'organs',
    },
    vessels: {
      label: { en: 'Blood Vessels', fil: 'Mga Ugat' },
      short: { en: 'Relaxes vessels', fil: 'Maluwag na ugat' },
      effect: {
        en: 'Blocks a body chemical that tightens vessels, helping them stay open and relaxed.',
        fil: 'Hinaharangan ang kemikal na nagpapasikip ng ugat ng dugo para manatiling maluwag.',
      },
      pinX: '29.5%',
      pinY: '47%',
      color: 'crimson',
      layer: 'vascular',
    },
    kidneys: {
      label: { en: 'Kidneys', fil: 'Kidneys' },
      short: { en: 'Check potassium', fil: 'I-check ang potassium' },
      effect: {
        en: 'Helps protect kidney function; attend any lab tests your doctor orders for potassium.',
        fil: 'Tumutulong magprotekta sa kidneys; ipa-check sa doktor ang potassium level mo.',
      },
      pinX: '58%',
      pinY: '59.5%',
      color: 'blue',
      layer: 'organs',
    },
  },
  'losartan-hctz': {
    heart: {
      label: { en: 'My Heart', fil: 'Puso' },
      short: { en: 'Dual support', fil: 'Dalawang tulong' },
      effect: {
        en: 'Less excess fluid plus wider blood vessels makes every heartbeat easier.',
        fil: 'Mas kaunting sobrang tubig + mas maluwag na ugat = mas magaan ang trabaho ng puso.',
      },
      pinX: '51.5%',
      pinY: '44.5%',
      color: 'crimson',
      layer: 'organs',
    },
    vessels: {
      label: { en: 'Blood Vessels', fil: 'Mga Ugat' },
      short: { en: 'Widens flow', fil: 'Mas maluwag' },
      effect: {
        en: 'Losartan widens blood vessels to gently lower pressure throughout the body.',
        fil: 'Pinapaluwag ng Losartan ang ugat ng dugo para bumaba ang blood pressure.',
      },
      pinX: '29.5%',
      pinY: '47%',
      color: 'crimson',
      layer: 'vascular',
    },
    kidneys: {
      label: { en: 'Kidneys', fil: 'Kidneys' },
      short: { en: 'Flushes salt', fil: 'Naglalabas ng asin' },
      effect: {
        en: 'Hydrochlorothiazide helps the kidneys remove extra salt and water (more urination at first).',
        fil: 'Tinutulungan ng Hydrochlorothiazide ang kidneys na ilabas ang sobrang asin at tubig.',
      },
      pinX: '58%',
      pinY: '59.5%',
      color: 'blue',
      layer: 'organs',
    },
  },
};

interface BodyViewportProps {
  medicine?: MedicineRecord;
  locale: SupportedLocale;
  mode?: 'mechanism' | 'warnings';
}

export function BodyViewport({
  medicine,
  locale,
  mode = 'mechanism',
}: BodyViewportProps) {
  const [selectedOrgan, setSelectedOrgan] = useState<OrganKey>('heart');
  const [layer, setLayer] = useState<LayerKey>('full');
  const [zoom, setZoom] = useState<number>(1);

  const activeMap = medicine
    ? ORGAN_DATA[medicine.id] ?? ORGAN_DATA.amlodipine
    : ORGAN_DATA.amlodipine;
  const currentOrgan = activeMap[selectedOrgan];
  const isWarningMode = mode === 'warnings';

  const visibleOrgans = (['heart', 'vessels', 'kidneys'] as OrganKey[]).filter(
    (key) => layer === 'full' || activeMap[key].layer === layer
  );

  const handleLayerChange = (nextLayer: LayerKey) => {
    setLayer(nextLayer);
    if (nextLayer === 'vascular') setSelectedOrgan('vessels');
    if (nextLayer === 'organs' && selectedOrgan === 'vessels') {
      setSelectedOrgan('heart');
    }
  };

  const handleZoomIn = () => setZoom((z) => Math.min(1.5, Number((z + 0.25).toFixed(2))));
  const handleZoomOut = () => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))));
  const handleReset = () => {
    setZoom(1);
    setLayer('full');
  };

  return (
    <section
      aria-label="Interactive 3D anatomical medicine guide"
      className="space-y-4"
    >
      {/* Main Studio Anatomy Viewer Card */}
      <div className="studio-card relative overflow-hidden rounded-[2rem] bg-[#F0F0F0] p-4 sm:p-5">
        {/* Top Layer Bar (matching reference: Full body | Organs | Vascular) */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Anatomy layer"
            className="inline-flex rounded-full bg-white/80 p-1 shadow-xs ring-1 ring-[#C9C8C9]/50"
          >
            {(
              [
                { id: 'full', en: 'Full body', fil: 'Buong katawan' },
                { id: 'organs', en: 'Organs', fil: 'Mga Organ' },
                { id: 'vascular', en: 'Vascular', fil: 'Mga Ugat' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLayerChange(item.id)}
                aria-pressed={layer === item.id}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                  layer === item.id
                    ? 'bg-[#1A74FB] text-white shadow-xs'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {item[locale]}
              </button>
            ))}
          </div>

          <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#6B7280] ring-1 ring-[#C9C8C9]/60">
            {medicine ? medicine.genericName : 'Clarimed 3D'}
          </span>
        </div>

        {/* Anatomical 3D Render Stage + Floating Hotspots + Right Zoom Toolbar */}
        <div className="relative mt-3 overflow-hidden rounded-3xl bg-[#F0F0F0] ring-1 ring-[#C9C8C9]/40">
          <div
            className="relative mx-auto aspect-[3/4] max-h-[420px] w-full overflow-hidden"
          >
            <div
              className="relative h-full w-full transition-transform duration-200 ease-out"
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: `${currentOrgan.pinX} ${currentOrgan.pinY}`,
              }}
            >
              <img
                src="/anatomy-body.jpg"
                alt="3D medical anatomical human body showing heart, blood vessels, and kidneys"
                className="h-full w-full object-contain select-none"
                draggable={false}
              />

              {/* Interactive Anatomical Hotspot Pins */}
              {visibleOrgans.map((key) => {
                const org = activeMap[key];
                const isSelected = selectedOrgan === key;
                const isBlue = org.color === 'blue';

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedOrgan(key)}
                    aria-label={org.label[locale]}
                    aria-pressed={isSelected}
                    style={{
                      left: org.pinX,
                      top: org.pinY,
                      minHeight: '36px',
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-150 ${
                      isSelected ? 'z-20 scale-110' : 'z-10 hover:scale-105'
                    }`}
                  >
                    {/* Outer translucent halo */}
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-full border-2 shadow-md backdrop-blur-xs ${
                        isSelected
                          ? isBlue
                            ? 'border-[#1A74FB] bg-[#1A74FB]/20'
                            : 'border-[#E72638] bg-[#E72638]/20'
                          : 'border-white bg-white/75'
                      }`}
                    >
                      <span
                        className={`h-3.5 w-3.5 rounded-full border-2 border-white ${
                          isBlue ? 'bg-[#1A74FB]' : 'bg-[#E72638]'
                        }`}
                      />
                    </span>

                    {/* Compact floating label on active pin */}
                    {isSelected && (
                      <span className="pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#111827]/90 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
                        {org.label[locale]}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Vertical Floating Viewer Toolbar (matching reference!) */}
          <div
            role="group"
            aria-label="Viewer zoom controls"
            className="absolute bottom-3 right-3 z-20 flex flex-col gap-1.5 rounded-2xl bg-white/95 p-1.5 shadow-md ring-1 ring-[#C9C8C9]/60 backdrop-blur-xs"
          >
            <button
              type="button"
              onClick={handleZoomIn}
              aria-label="Zoom in"
              disabled={zoom >= 1.5}
              style={{ minHeight: '36px' }}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1A74FB] text-base font-bold text-white transition-colors hover:bg-[#1562d6] disabled:bg-[#F0F0F0] disabled:text-[#A0A0A0]"
            >
              +
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              aria-label="Zoom out"
              disabled={zoom <= 1}
              style={{ minHeight: '36px' }}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0F0F0] text-base font-bold text-[#111827] transition-colors hover:bg-[#e5e5e5] disabled:text-[#A0A0A0]"
            >
              −
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset view"
              style={{ minHeight: '36px' }}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0F0F0] text-[11px] font-extrabold text-[#374151] transition-colors hover:bg-[#e5e5e5]"
            >
              1x
            </button>
          </div>
        </div>

        {/* Floating Info Card */}
        <div
          className={`mt-3 rounded-2xl border p-4 shadow-xs ${
            isWarningMode
              ? 'border-[#F77E8E] bg-white'
              : 'border-[#C9C8C9]/50 bg-white'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-extrabold text-[#111827]">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  currentOrgan.color === 'blue' ? 'bg-[#1A74FB]' : 'bg-[#E72638]'
                }`}
              />
              {currentOrgan.label[locale]}
            </span>
            <span className="rounded-full bg-[#1A74FB]/10 px-2.5 py-0.5 text-xs font-bold text-[#1A74FB]">
              {currentOrgan.short[locale]}
            </span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-[#374151]">
            {currentOrgan.effect[locale]}
          </p>
        </div>
      </div>

      {/* Bottom Body System Cards */}
      <div>
        <p className="mb-2.5 flex items-center gap-2 px-1 text-xs font-bold uppercase tracking-wider text-[#6B7280]">
          <span className="h-2 w-2 rounded-full bg-[#1A74FB]" />
          {locale === 'fil' ? 'Mga Bahagi ng Katawan' : 'Body Systems Affected'}
        </p>
        <div className="grid grid-cols-3 gap-2.5">
          {(['heart', 'vessels', 'kidneys'] as OrganKey[]).map((key) => {
            const active = selectedOrgan === key;
            const org = activeMap[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setLayer('full');
                  setSelectedOrgan(key);
                }}
                aria-pressed={active}
                className={`flex flex-col justify-between rounded-2xl p-3 text-left transition-all ${
                  active
                    ? 'bg-white shadow-md ring-2 ring-[#1A74FB]'
                    : 'bg-white/80 ring-1 ring-[#C9C8C9]/50 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`h-3 w-3 rounded-full ${
                      org.color === 'blue'
                        ? active
                          ? 'bg-[#1A74FB]'
                          : 'bg-[#C9C8C9]'
                        : active
                          ? 'bg-[#E72638]'
                          : 'bg-[#F77E8E]'
                    }`}
                  />
                  {active && (
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#1A74FB] text-white">
                      <ArrowRightIcon className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
                <div className="mt-3">
                  <span className="block text-sm font-bold text-[#111827]">
                    {org.label[locale]}
                  </span>
                  <span className="block text-[11px] text-[#6B7280]">
                    {org.short[locale]}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
