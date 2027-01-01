import type { MedicineRecord } from '../../src/types/medicine';
import amlodipine from './amlodipine.json';
import losartan from './losartan.json';
import losartanHctz from './losartan-hctz.json';

export const MEDICINES: MedicineRecord[] = [
  amlodipine as MedicineRecord,
  losartan as MedicineRecord,
  losartanHctz as MedicineRecord,
];

export function findMedicineById(id: string): MedicineRecord | undefined {
  return MEDICINES.find((m) => m.id === id);
}

export function searchMedicines(query: string): MedicineRecord[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return MEDICINES;

  return MEDICINES.filter((med) => {
    const inGeneric = med.genericName.toLowerCase().includes(normalized);
    const inClass = med.drugClass.toLowerCase().includes(normalized);
    const inBrands = med.commonBrandNames.some((brand) =>
      brand.toLowerCase().includes(normalized)
    );
    return inGeneric || inClass || inBrands;
  });
}
