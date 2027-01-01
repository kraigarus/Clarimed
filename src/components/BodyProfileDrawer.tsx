import type {
  BodyProfile,
  HealthCondition,
  SupportedLocale,
} from '../types/medicine';

interface BodyProfileDrawerProps {
  profile: BodyProfile;
  locale: SupportedLocale;
  onChange: (next: BodyProfile) => void;
  onClose: () => void;
}

const CONDITION_OPTIONS: {
  id: HealthCondition;
  label: Record<SupportedLocale, string>;
}[] = [
  { id: 'hypertension', label: { en: 'Hypertension', fil: 'High Blood' } },
  { id: 'diabetes', label: { en: 'Diabetes', fil: 'Diabetes' } },
  { id: 'kidney_disease', label: { en: 'Kidney Disease', fil: 'Sakit sa Bato' } },
  { id: 'gout', label: { en: 'Gout', fil: 'Gout' } },
  {
    id: 'pregnant_or_breastfeeding',
    label: { en: 'Pregnant / Breastfeeding', fil: 'Buntis / Nagpapasuso' },
  },
];

function cmToFeetInches(cm: number): string {
  const totalInches = Math.round(cm / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return `${feet}'${inches}"`;
}

export function BodyProfileDrawer({
  profile,
  locale,
  onChange,
  onClose,
}: BodyProfileDrawerProps) {
  const toggleCondition = (cond: HealthCondition) => {
    const exists = profile.conditions.includes(cond);
    const nextConditions = exists
      ? profile.conditions.filter((c) => c !== cond)
      : [...profile.conditions, cond];
    onChange({ ...profile, conditions: nextConditions });
  };

  return (
    <div className="mb-3 rounded-2xl border border-[#1A74FB]/30 bg-[#F8FAFC] p-3.5 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#1A74FB]">
            {locale === 'fil' ? 'Aking Body Profile (Opsyonal)' : 'My Body Profile (Optional)'}
          </p>
          <p className="text-[11px] text-[#6B7280]">
            {locale === 'fil'
              ? 'Naka-save lang sa device mo · Visual guide lamang, hindi nagko-compute ng dose'
              : 'Saved only on this device · Visual guide only, never calculates doses'}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          style={{ minHeight: '32px' }}
          className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-[#4B5563] ring-1 ring-[#C9C8C9]/60 hover:text-[#111827]"
        >
          {locale === 'fil' ? 'Isara' : 'Done'}
        </button>
      </div>

      {/* Sex Selector */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        {(['male', 'female'] as const).map((sex) => (
          <button
            key={sex}
            type="button"
            onClick={() => onChange({ ...profile, sex })}
            aria-pressed={profile.sex === sex}
            style={{ minHeight: '36px' }}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
              profile.sex === sex
                ? 'bg-[#1A74FB] text-white'
                : 'bg-white text-[#4B5563] ring-1 ring-[#C9C8C9]/60 hover:text-[#111827]'
            }`}
          >
            {sex === 'male'
              ? locale === 'fil'
                ? 'Lalaki (Male)'
                : 'Male'
              : locale === 'fil'
                ? 'Babae (Female)'
                : 'Female'}
          </button>
        ))}
      </div>

      {/* Age, Height, Weight Sliders */}
      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <label className="block rounded-xl bg-white p-2.5 ring-1 ring-[#C9C8C9]/45">
          <span className="flex items-center justify-between text-[11px] font-bold text-[#4B5563]">
            <span>{locale === 'fil' ? 'Edad' : 'Age'}</span>
            <span className="text-[#111827]">{profile.age} yrs</span>
          </span>
          <input
            type="range"
            min={18}
            max={90}
            value={profile.age}
            onChange={(e) =>
              onChange({ ...profile, age: Number(e.target.value) })
            }
            style={{ minHeight: '22px' }}
            className="mt-1 w-full cursor-pointer accent-[#1A74FB]"
          />
        </label>

        <label className="block rounded-xl bg-white p-2.5 ring-1 ring-[#C9C8C9]/45">
          <span className="flex items-center justify-between text-[11px] font-bold text-[#4B5563]">
            <span>{locale === 'fil' ? 'Tangkad' : 'Height'}</span>
            <span className="text-[#111827]">
              {profile.heightCm} cm ({cmToFeetInches(profile.heightCm)})
            </span>
          </span>
          <input
            type="range"
            min={135}
            max={210}
            value={profile.heightCm}
            onChange={(e) =>
              onChange({ ...profile, heightCm: Number(e.target.value) })
            }
            style={{ minHeight: '22px' }}
            className="mt-1 w-full cursor-pointer accent-[#1A74FB]"
          />
        </label>

        <label className="block rounded-xl bg-white p-2.5 ring-1 ring-[#C9C8C9]/45">
          <span className="flex items-center justify-between text-[11px] font-bold text-[#4B5563]">
            <span>{locale === 'fil' ? 'Timbang' : 'Weight'}</span>
            <span className="text-[#111827]">{profile.weightKg} kg</span>
          </span>
          <input
            type="range"
            min={38}
            max={160}
            value={profile.weightKg}
            onChange={(e) =>
              onChange({ ...profile, weightKg: Number(e.target.value) })
            }
            style={{ minHeight: '22px' }}
            className="mt-1 w-full cursor-pointer accent-[#1A74FB]"
          />
        </label>
      </div>

      {/* Optional Conditions Checklist */}
      <div className="mt-3">
        <p className="text-[11px] font-bold text-[#4B5563]">
          {locale === 'fil'
            ? 'Mga kasalukuyang kondisyon (opsyonal):'
            : 'Health conditions (optional):'}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {CONDITION_OPTIONS.filter(
            (c) =>
              !(
                c.id === 'pregnant_or_breastfeeding' && profile.sex === 'male'
              )
          ).map((cond) => {
            const active = profile.conditions.includes(cond.id);
            return (
              <button
                key={cond.id}
                type="button"
                onClick={() => toggleCondition(cond.id)}
                aria-pressed={active}
                style={{ minHeight: '30px' }}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  active
                    ? 'bg-[#111827] text-white'
                    : 'bg-white text-[#4B5563] ring-1 ring-[#C9C8C9]/60 hover:text-[#111827]'
                }`}
              >
                {cond.label[locale]}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
