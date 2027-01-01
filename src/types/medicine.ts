export type ReviewStatus = 'draft' | 'approved';
export type SupportedLocale = 'en' | 'fil';
export type BiologicalSex = 'male' | 'female';
export type HealthCondition =
  | 'hypertension'
  | 'diabetes'
  | 'kidney_disease'
  | 'gout'
  | 'pregnant_or_breastfeeding';

export interface BodyProfile {
  sex: BiologicalSex;
  age: number; // 18..90
  heightCm: number; // 135..210
  weightKg: number; // 38..160
  conditions: HealthCondition[];
}

export interface ProfileSafetyNote {
  id: string;
  appliesTo: {
    sex?: BiologicalSex;
    minAge?: number;
    maxAge?: number;
    condition?: HealthCondition;
  };
  severity: 'urgent' | 'caution';
  title: Record<SupportedLocale, string>;
  body: Record<SupportedLocale, string>;
}

export interface MythFactCheck {
  claim: string;
  fact: string;
}

export interface MedicineLocalizedContent {
  purpose: string;
  howItWorks: string;
  howToTake: string[];
  commonSideEffects: string[];
  urgentWarnings: string[];
  whenToSeeDoctor: string[];
  foodAndMineralCautions?: string[];
  mythFactChecks?: MythFactCheck[];
}

export interface MedicineRecord {
  id: string;
  genericName: string;
  commonBrandNames: string[];
  isCombination: boolean;
  drugClass: string;
  reviewStatus: ReviewStatus;
  reviewer: {
    name: string;
    credentials: string | null;
  };
  lastReviewedDate: string; // YYYY-MM-DD
  sources: string[];
  profileSafetyNotes?: ProfileSafetyNote[];
  content: Record<SupportedLocale, MedicineLocalizedContent>;
}
