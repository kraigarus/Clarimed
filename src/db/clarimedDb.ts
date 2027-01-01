import Dexie, { type EntityTable } from 'dexie';
import type { SupportedLocale } from '../types/medicine';

export interface UserPreference {
  key: 'language' | 'disclaimerAccepted';
  value: string;
}

export interface RecentMedicineView {
  medicineId: string;
  viewedAt: number;
}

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

export async function recordRecentView(medicineId: string): Promise<void> {
  await db.recentViews.put({ medicineId, viewedAt: Date.now() });
}

export async function clearAllUserData(): Promise<void> {
  await db.transaction('rw', db.preferences, db.recentViews, async () => {
    await db.preferences.clear();
    await db.recentViews.clear();
  });
}
