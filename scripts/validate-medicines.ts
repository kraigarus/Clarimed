import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { MedicineRecord, SupportedLocale } from '../src/types/medicine';

const MEDICINES_DIR = resolve(process.cwd(), 'data', 'medicines');
const LOCALES: SupportedLocale[] = ['en', 'fil'];

function assertNonEmptyString(value: unknown, path: string, errors: string[]) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    errors.push(`${path} must be a non-empty string`);
  }
}

function assertNonEmptyStringArray(value: unknown, path: string, errors: string[]) {
  if (!Array.isArray(value) || value.length === 0) {
    errors.push(`${path} must be a non-empty array of strings`);
    return;
  }
  value.forEach((item, index) => {
    assertNonEmptyString(item, `${path}[${index}]`, errors);
  });
}

function validateRecord(fileName: string, record: MedicineRecord): string[] {
  const errors: string[] = [];
  const prefix = `${fileName}`;

  assertNonEmptyString(record.id, `${prefix}.id`, errors);
  assertNonEmptyString(record.genericName, `${prefix}.genericName`, errors);
  assertNonEmptyString(record.drugClass, `${prefix}.drugClass`, errors);
  assertNonEmptyStringArray(record.commonBrandNames, `${prefix}.commonBrandNames`, errors);

  if (typeof record.isCombination !== 'boolean') {
    errors.push(`${prefix}.isCombination must be a boolean`);
  }

  if (record.reviewStatus !== 'draft' && record.reviewStatus !== 'approved') {
    errors.push(`${prefix}.reviewStatus must be "draft" or "approved"`);
  }

  assertNonEmptyString(record.reviewer?.name, `${prefix}.reviewer.name`, errors);
  if (record.reviewStatus === 'approved') {
    assertNonEmptyString(
      record.reviewer?.credentials,
      `${prefix}.reviewer.credentials (required when approved)`,
      errors
    );
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(record.lastReviewedDate ?? '')) {
    errors.push(`${prefix}.lastReviewedDate must be YYYY-MM-DD`);
  }

  assertNonEmptyStringArray(record.sources, `${prefix}.sources`, errors);

  if (record.profileSafetyNotes !== undefined) {
    if (!Array.isArray(record.profileSafetyNotes)) {
      errors.push(`${prefix}.profileSafetyNotes must be an array`);
    } else {
      record.profileSafetyNotes.forEach((note, idx) => {
        const notePrefix = `${prefix}.profileSafetyNotes[${idx}]`;
        assertNonEmptyString(note?.id, `${notePrefix}.id`, errors);
        if (note?.severity !== 'urgent' && note?.severity !== 'caution') {
          errors.push(`${notePrefix}.severity must be "urgent" or "caution"`);
        }
        for (const locale of LOCALES) {
          assertNonEmptyString(note?.title?.[locale], `${notePrefix}.title.${locale}`, errors);
          assertNonEmptyString(note?.body?.[locale], `${notePrefix}.body.${locale}`, errors);
        }
      });
    }
  }

  for (const locale of LOCALES) {
    const loc = record.content?.[locale];
    if (!loc) {
      errors.push(`${prefix}.content.${locale} is missing`);
      continue;
    }
    assertNonEmptyString(loc.purpose, `${prefix}.content.${locale}.purpose`, errors);
    assertNonEmptyString(loc.howItWorks, `${prefix}.content.${locale}.howItWorks`, errors);
    assertNonEmptyStringArray(loc.howToTake, `${prefix}.content.${locale}.howToTake`, errors);
    assertNonEmptyStringArray(
      loc.commonSideEffects,
      `${prefix}.content.${locale}.commonSideEffects`,
      errors
    );
    assertNonEmptyStringArray(
      loc.urgentWarnings,
      `${prefix}.content.${locale}.urgentWarnings`,
      errors
    );
    assertNonEmptyStringArray(
      loc.whenToSeeDoctor,
      `${prefix}.content.${locale}.whenToSeeDoctor`,
      errors
    );

    if (loc.foodAndMineralCautions !== undefined) {
      assertNonEmptyStringArray(
        loc.foodAndMineralCautions,
        `${prefix}.content.${locale}.foodAndMineralCautions`,
        errors
      );
    }

    if (loc.mythFactChecks !== undefined) {
      if (!Array.isArray(loc.mythFactChecks)) {
        errors.push(`${prefix}.content.${locale}.mythFactChecks must be an array`);
      } else {
        loc.mythFactChecks.forEach((item, idx) => {
          assertNonEmptyString(
            item?.claim,
            `${prefix}.content.${locale}.mythFactChecks[${idx}].claim`,
            errors
          );
          assertNonEmptyString(
            item?.fact,
            `${prefix}.content.${locale}.mythFactChecks[${idx}].fact`,
            errors
          );
        });
      }
    }
  }

  return errors;
}

const files = readdirSync(MEDICINES_DIR).filter((f) => f.endsWith('.json'));
if (files.length === 0) {
  console.error('No medicine JSON files found in data/medicines/.');
  process.exit(1);
}

const allErrors: string[] = [];
for (const file of files) {
  const raw = readFileSync(join(MEDICINES_DIR, file), 'utf-8');
  const parsed = JSON.parse(raw) as MedicineRecord;
  allErrors.push(...validateRecord(file, parsed));
}

if (allErrors.length > 0) {
  console.error('Medicine data validation failed:\n' + allErrors.map((e) => ` - ${e}`).join('\n'));
  process.exit(1);
}

console.log(`Validated ${files.length} medicine record(s) successfully.`);
