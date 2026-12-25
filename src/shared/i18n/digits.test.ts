import { normalizeNumberInput, toPersianDigits } from './digits';

test('normalizes Persian and Arabic digits and separators', () => {
  expect(normalizeNumberInput('۱٬۲۳۴٫۵')).toBe('1234.5');
  expect(normalizeNumberInput('٤٥,000')).toBe('45000');
});

test('formats Latin digits as Persian', () => {
  expect(toPersianDigits('1203.4')).toBe('۱۲۰۳.۴');
});
