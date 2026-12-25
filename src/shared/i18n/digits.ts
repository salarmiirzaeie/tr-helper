const PERSIAN = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC = '٠١٢٣٤٥٦٧٨٩';

/** Turns Persian or Arabic user input into a plain "1234.5" string. */
export function normalizeNumberInput(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String(PERSIAN.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(ARABIC.indexOf(d)))
    .replace(/٫/g, '.')
    .replace(/[٬,\s]/g, '');
}

export function toPersianDigits(value: string): string {
  return value.replace(/[0-9]/g, (d) => PERSIAN[Number(d)]);
}

/** Keeps a number or date left-to-right inside right-to-left text. */
export function isolateLtr(value: string): string {
  return `\u2066${value}\u2069`;
}

/** Persian digits with thousands separators; works on strings to avoid float rounding. */
export function formatNumber(value: string): string {
  const [integer, fraction] = value.split('.');
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
  return isolateLtr(toPersianDigits(fraction ? `${grouped}٫${fraction}` : grouped));
}
