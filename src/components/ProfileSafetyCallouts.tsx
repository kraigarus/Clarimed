import { AlertTriangleIcon, InfoIcon } from './Icons';
import type {
  BodyProfile,
  MedicineRecord,
  ProfileSafetyNote,
  SupportedLocale,
} from '../types/medicine';

interface ProfileSafetyCalloutsProps {
  medicine: MedicineRecord;
  profile: BodyProfile;
  locale: SupportedLocale;
}

function noteMatchesProfile(note: ProfileSafetyNote, profile: BodyProfile): boolean {
  const { sex, minAge, maxAge, condition } = note.appliesTo;
  if (sex && profile.sex !== sex) return false;
  if (minAge !== undefined && profile.age < minAge) return false;
  if (maxAge !== undefined && profile.age > maxAge) return false;
  if (condition && !profile.conditions.includes(condition)) return false;
  return true;
}

export function ProfileSafetyCallouts({
  medicine,
  profile,
  locale,
}: ProfileSafetyCalloutsProps) {
  const notes = (medicine.profileSafetyNotes ?? []).filter((n) =>
    noteMatchesProfile(n, profile)
  );

  if (notes.length === 0) return null;

  return (
    <section
      aria-label="Questions to ask your doctor based on your profile"
      className="space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="text-xs font-bold uppercase tracking-wider text-[#1A74FB]">
          {locale === 'fil'
            ? 'Mga Tanong para sa Iyong Doktor (Base sa Profile Mo)'
            : 'Questions to Ask Your Doctor (Based on Your Profile)'}
        </p>
        <span className="rounded-full bg-[#F77E8E]/20 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#E72638]">
          {medicine.reviewStatus === 'draft'
            ? 'DRAFT · Not an interaction check'
            : 'Educational reminder only'}
        </span>
      </div>

      {notes.map((note) => {
        const isUrgent = note.severity === 'urgent';
        return (
          <div
            key={note.id}
            role={isUrgent ? 'alert' : 'note'}
            className={`rounded-3xl border p-4 shadow-xs ${
              isUrgent
                ? 'border-2 border-[#E72638] bg-[#E72638]/5'
                : 'border-[#1A74FB]/35 bg-white'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl ${
                  isUrgent
                    ? 'bg-[#E72638] text-white'
                    : 'bg-[#1A74FB]/10 text-[#1A74FB]'
                }`}
              >
                {isUrgent ? (
                  <AlertTriangleIcon className="h-5 w-5" />
                ) : (
                  <InfoIcon className="h-5 w-5" />
                )}
              </div>
              <div>
                <p
                  className={`text-sm font-extrabold ${
                    isUrgent ? 'text-[#991b1b]' : 'text-[#111827]'
                  }`}
                >
                  {note.title[locale]}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#374151]">
                  {note.body[locale]}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}
