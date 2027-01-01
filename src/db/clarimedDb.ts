import Dexie, { type EntityTable } from 'dexie';
import type { BodyProfile, SupportedLocale } from '../types/medicine';

export interface UserPreference {
  key: 'language' | 'disclaimerAccepted' | 'bodyProfile';
  value: string;
}

export interface RecentMedicineView {
  medicineId: string;
  viewedAt: number;
}

export const DEFAULT_BODY_PROFILE: BodyProfile = {
  sex: 'male',
  age: 45,
  heightCm: 168,
  weightKg: 68,
  conditions: ['hypertension'],
};

class ClarimedDatabase extends Dexie {
  preferences!: EntityTable<UserPreference, 'key'>;
  recentViews!: EntityTable<RecentMedicineView, 'medicineId'>;

  constructor() {
    super('ClarimedDB');
    this.version(1).stores({
      preferences: 'key',
      recentViews: 'medicineId, viewedAt',
    });
  }
}

export const db = new ClarimedDatabase();

export async function getSavedLanguage(): Promise<SupportedLocale> {
  const pref = await db.preferences.get('language');
  return pref?.value === 'fil' ? 'fil' : 'en';
}

export async function saveLanguage(locale: SupportedLocale): Promise<void> {
  await db.preferences.put({ key: 'language', value: locale });
}

export async function getDisclaimerAccepted(): Promise<boolean> {
  const pref = await db.preferences.get('disclaimerAccepted');
  return pref?.value === 'true';
}

export async function setDisclaimerAccepted(): Promise<void> {
  await db.preferences.put({ key: 'disclaimerAccepted', value: 'true' });
}

export async function getBodyProfile(): Promise<BodyProfile> {
  const pref = await db.preferences.get('bodyProfile');
  if (!pref?.value) return DEFAULT_BODY_PROFILE;
  try {
    const parsed = JSON.parse(pref.value) as Partial<BodyProfile>;
    return {
      sex: parsed.sex === 'female' ? 'female' : 'male',
      age:
        typeof parsed.age === 'number'
          ? Math.max(18, Math.min(90, Math.round(parsed.age)))
          : DEFAULT_BODY_PROFILE.age,
      heightCm:
        typeof parsed.heightCm === 'number'
          ? Math.max(135, Math.min(210, Math.round(parsed.heightCm)))
          : DEFAULT_BODY_PROFILE.heightCm,
      weightKg:
        typeof parsed.weightKg === 'number'
          ? Math.max(38, Math.min(160, Math.round(parsed.weightKg)))
          : DEFAULT_BODY_PROFILE.weightKg,
      conditions: Array.isArray(parsed.conditions)
        ? parsed.conditions
        : DEFAULT_BODY_PROFILE.conditions,
    };
  } catch {
    return DEFAULT_BODY_PROFILE;
  }
}

export async function saveBodyProfile(profile: BodyProfile): Promise<void> {
  await db.preferences.put({
    key: 'bodyProfile',
    value: JSON.stringify(profile),
  });
}

export async function recordRecentView(medicineId: string): Promise<void> {
  await db.recentViews.put({ medicineId, viewedAt: Date.now() });
}

export async function clearAllUserData(): Promise<void> {
  await db.transaction('rw', db.preferences, db.recentViews, async () => {
    await db.preferences.clear();
    await db.recentViews.clear();
  });
}
