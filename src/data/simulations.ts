import type { SupportedLocale } from '../types/medicine';

export type SimulationStageId = 'swallow' | 'absorb' | 'circulate' | 'react';
export type OrganKey = 'heart' | 'vessels' | 'kidneys';
export type PillShape = 'round-scored' | 'oval-coated' | 'combo-capsule';

export interface SimulationStage {
  id: SimulationStageId;
  stepNumber: number;
  timeLabel: Record<SupportedLocale, string>;
  label: Record<SupportedLocale, string>;
  caption: Record<SupportedLocale, string>;
  bodyMetric: Record<SupportedLocale, string>;
  focusOrgan?: OrganKey;
}

export interface MedicineSimulationConfig {
  medicineId: string;
  pillType: 'single' | 'combination';
  pillShape: PillShape;
  pillPrimaryColor: string;
  pillSecondaryColor?: string;
  effects: {
    vasodilation: boolean;
    heartCalm: boolean;
    kidneyFlush: boolean;
    potassiumNote: boolean;
  };
  stages: SimulationStage[];
}

export const SIMULATIONS: Record<string, MedicineSimulationConfig> = {
  amlodipine: {
    medicineId: 'amlodipine',
    pillType: 'single',
    pillShape: 'round-scored',
    pillPrimaryColor: '#f8fafc',
    pillSecondaryColor: '#1A74FB',
    effects: {
      vasodilation: true,
      heartCalm: true,
      kidneyFlush: false,
      potassiumNote: false,
    },
    stages: [
      {
        id: 'swallow',
        stepNumber: 1,
        timeLabel: { en: '0 min', fil: '0 min' },
        label: { en: 'Swallow', fil: 'Inumin' },
        bodyMetric: { en: 'Tablet entering stomach', fil: 'Papasok sa tiyan' },
        caption: {
          en: 'At 0 min: You swallow your prescribed Amlodipine tablet with water; it moves down the esophagus to your stomach.',
          fil: '0 min: Iniinom ang niresetang Amlodipine nang may tubig; dumadaan ito sa lalamunan papunta sa tiyan.',
        },
      },
      {
        id: 'absorb',
        stepNumber: 2,
        timeLabel: { en: '30–60 min', fil: '30–60 min' },
        label: { en: 'Absorb', fil: 'Natutunaw' },
        bodyMetric: { en: 'Entering bloodstream', fil: 'Pumapasok sa dugo' },
        caption: {
          en: '30–60 min: The tablet dissolves gradually and enters your bloodstream.',
          fil: '30–60 min: Unti-unting natutunaw ang tableta at pumapasok sa daluyan ng dugo.',
        },
      },
      {
        id: 'circulate',
        stepNumber: 3,
        timeLabel: { en: '6–12 hrs', fil: '6–12 oras' },
        label: { en: 'Peak Flow', fil: 'Peak na Epekto' },
        bodyMetric: { en: 'Blood vessels relaxing', fil: 'Lumuluwag ang ugat' },
        caption: {
          en: '6–12 hrs: Amlodipine reaches peak levels in the blood and steadily relaxes and widens blood vessels.',
          fil: '6–12 oras: Umaabot sa peak level ang Amlodipine at unti-unting pinapaluwag ang mga ugat ng dugo.',
        },
        focusOrgan: 'vessels',
      },
      {
        id: 'react',
        stepNumber: 4,
        timeLabel: { en: 'Up to 24 hrs', fil: 'Hanggang 24 oras' },
        label: { en: '24h Control', fil: '24h Kontrol' },
        bodyMetric: { en: 'Steady lower BP', fil: 'Mas kontroladong BP' },
        caption: {
          en: 'Up to 24 hrs: Smooth, all-day blood pressure lowering helps protect your heart until your next daily dose.',
          fil: 'Hanggang 24 oras: Tuloy-tuloy na pagkontrol ng blood pressure buong araw hanggang sa susunod na dose.',
        },
        focusOrgan: 'heart',
      },
    ],
  },
  losartan: {
    medicineId: 'losartan',
    pillType: 'single',
    pillShape: 'oval-coated',
    pillPrimaryColor: '#e2f2e9',
    pillSecondaryColor: '#1A74FB',
    effects: {
      vasodilation: true,
      heartCalm: true,
      kidneyFlush: false,
      potassiumNote: true,
    },
    stages: [
      {
        id: 'swallow',
        stepNumber: 1,
        timeLabel: { en: '0 min', fil: '0 min' },
        label: { en: 'Swallow', fil: 'Inumin' },
        bodyMetric: { en: 'Tablet entering stomach', fil: 'Papasok sa tiyan' },
        caption: {
          en: 'At 0 min: You swallow your prescribed Losartan film-coated tablet with water.',
          fil: '0 min: Iniinom ang niresetang Losartan tablet nang may tubig.',
        },
      },
      {
        id: 'absorb',
        stepNumber: 2,
        timeLabel: { en: '30–60 min', fil: '30–60 min' },
        label: { en: 'Absorb', fil: 'Natutunaw' },
        bodyMetric: { en: 'Reaching bloodstream', fil: 'Pumapasok sa dugo' },
        caption: {
          en: '30–60 min: Losartan dissolves and is absorbed into your circulation.',
          fil: '30–60 min: Natutunaw ang Losartan at pumapasok sa daluyan ng dugo.',
        },
      },
      {
        id: 'circulate',
        stepNumber: 3,
        timeLabel: { en: '1–4 hrs', fil: '1–4 oras' },
        label: { en: 'Peak Block', fil: 'Peak na Epekto' },
        bodyMetric: { en: 'Vessels stay relaxed', fil: 'Maluwag ang ugat' },
        caption: {
          en: '1–4 hrs: Active medicine blocks vessel-tightening signals so arteries stay open and relaxed.',
          fil: '1–4 oras: Hinaharangan nito ang kemikal na nagpapasikip ng ugat para manatiling maluwag ang daloy ng dugo.',
        },
        focusOrgan: 'vessels',
      },
      {
        id: 'react',
        stepNumber: 4,
        timeLabel: { en: 'Up to 24 hrs', fil: 'Hanggang 24 oras' },
        label: { en: '24h Shield', fil: '24h Proteksyon' },
        bodyMetric: { en: 'Heart & kidney support', fil: 'Proteksyon sa puso at kidney' },
        caption: {
          en: 'Up to 24 hrs: Keeps blood pressure steady and helps protect your heart and kidneys (check potassium with your doctor).',
          fil: 'Hanggang 24 oras: Pinapanatiling kontrolado ang BP at tinutulungang protektahan ang puso at kidneys.',
        },
        focusOrgan: 'kidneys',
      },
    ],
  },
  'losartan-hctz': {
    medicineId: 'losartan-hctz',
    pillType: 'combination',
    pillShape: 'combo-capsule',
    pillPrimaryColor: '#1A74FB',
    pillSecondaryColor: '#fde047',
    effects: {
      vasodilation: true,
      heartCalm: true,
      kidneyFlush: true,
      potassiumNote: true,
    },
    stages: [
      {
        id: 'swallow',
        stepNumber: 1,
        timeLabel: { en: '0 min', fil: '0 min' },
        label: { en: 'Swallow', fil: 'Inumin' },
        bodyMetric: { en: '2-in-1 pill swallowed', fil: '2-in-1 pill na ininom' },
        caption: {
          en: 'At 0 min: You swallow one combination pill containing both Losartan and Hydrochlorothiazide.',
          fil: '0 min: Iniinom ang isang combination pill na may parehong Losartan at Hydrochlorothiazide.',
        },
      },
      {
        id: 'absorb',
        stepNumber: 2,
        timeLabel: { en: '30–60 min', fil: '30–60 min' },
        label: { en: 'Absorb', fil: 'Natutunaw' },
        bodyMetric: { en: 'Both drugs entering blood', fil: 'Sabay pumapasok sa dugo' },
        caption: {
          en: '30–60 min: Both active ingredients dissolve in the stomach and enter the bloodstream together.',
          fil: '30–60 min: Parehong natutunaw ang dalawang gamot at sabay na pumapasok sa dugo.',
        },
      },
      {
        id: 'circulate',
        stepNumber: 3,
        timeLabel: { en: '2–4 hrs', fil: '2–4 oras' },
        label: { en: 'Dual Action', fil: 'Sabay na Epekto' },
        bodyMetric: { en: 'Vessels widen + fluid flush', fil: 'Maluwag na ugat + pag-ihi' },
        caption: {
          en: '2–4 hrs: Losartan relaxes arteries while Hydrochlorothiazide helps the kidneys flush extra salt and water (more urination).',
          fil: '2–4 oras: Pinapaluwag ng Losartan ang ugat habang tinutulungan ng Hydrochlorothiazide ang kidneys maglabas ng sobrang asin at tubig.',
        },
        focusOrgan: 'kidneys',
      },
      {
        id: 'react',
        stepNumber: 4,
        timeLabel: { en: '12–24 hrs', fil: '12–24 oras' },
        label: { en: '24h Control', fil: '24h Kontrol' },
        bodyMetric: { en: 'Lower fluid & BP load', fil: 'Mas magaang BP buong araw' },
        caption: {
          en: '12–24 hrs: Wider blood vessels and lower excess fluid keep blood pressure controlled across the day.',
          fil: '12–24 oras: Mas maluwag na ugat at mas kaunting sobrang tubig ang nagpapanatiling mababa ang BP buong araw.',
        },
        focusOrgan: 'heart',
      },
    ],
  },
};

export function getSimulationForMedicine(medicineId?: string): MedicineSimulationConfig {
  if (medicineId && SIMULATIONS[medicineId]) {
    return SIMULATIONS[medicineId];
  }
  return SIMULATIONS.amlodipine;
}
