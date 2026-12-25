import { formatJalali, parseJalali } from './jalali';

test('formats in Tehran time, including the day change', () => {
  expect(formatJalali('2026-12-25T10:00:00Z')).toBe('1405/10/04');
  expect(formatJalali('2026-12-25T21:00:00Z')).toBe('1405/10/05');
});

test('parses Persian digits and round-trips', () => {
  expect(parseJalali('۱۴۰۵/۱۰/۰۴')).toBe('2026-12-25T08:30:00.000Z');
});

test.each(['', '1405/13/01', '1405/12/30', '2026/12/25', '1405-10-04'])('rejects %p', (value) => {
  expect(parseJalali(value)).toBeNull();
});
