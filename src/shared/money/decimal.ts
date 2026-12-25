import { Decimal } from 'decimal.js';

import { normalizeNumberInput } from '@/shared/i18n/digits';

/** Returns null for anything that is not a finite decimal number. */
export function parseDecimal(input: string): Decimal | null {
  const normalized = normalizeNumberInput(input);
  if (!/^\d+(\.\d+)?$/.test(normalized)) return null;
  return new Decimal(normalized);
}

export { Decimal };
