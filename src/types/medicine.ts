export type ReviewStatus = 'draft' | 'approved';
export type SupportedLocale = 'en' | 'fil';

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
  content: Record<SupportedLocale, MedicineLocalizedContent>;
}
