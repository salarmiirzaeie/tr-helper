import { toGregorian, toJalaali, isValidJalaaliDate } from 'jalaali-js';

import { normalizeNumberInput } from '@/shared/i18n/digits';

/** Iran has had no daylight saving time since 2022. */
const TEHRAN_OFFSET_MS = 3.5 * 60 * 60 * 1000;

const pad = (n: number) => String(n).padStart(2, '0');

/** "1405/10/04" in Tehran time for a UTC instant. */
export function formatJalali(isoUtc: string): string {
  const local = new Date(Date.parse(isoUtc) + TEHRAN_OFFSET_MS);
  const { jy, jm, jd } = toJalaali(
    local.getUTCFullYear(),
    local.getUTCMonth() + 1,
    local.getUTCDate(),
  );
  return `${jy}/${pad(jm)}/${pad(jd)}`;
}

/** UTC instant of noon in Tehran on the given Jalali day, or null if the text is not a date. */
export function parseJalali(input: string): string | null {
  const parts = input.split('/').map(normalizeNumberInput);
  if (parts.length !== 3 || !parts.every((p) => /^\d+$/.test(p))) return null;
  const [jy, jm, jd] = parts.map(Number);
  if (jy < 1300 || jy > 1500 || !isValidJalaaliDate(jy, jm, jd)) return null;
  const { gy, gm, gd } = toGregorian(jy, jm, jd);
  return new Date(Date.UTC(gy, gm - 1, gd, 12) - TEHRAN_OFFSET_MS).toISOString();
}
