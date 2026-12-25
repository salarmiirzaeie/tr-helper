import { Decimal } from '@/shared/money/decimal';

import { calculatePositionSize, type PositionSizeInput } from './positionSize';

const input = (over: Partial<Record<keyof PositionSizeInput, string>> = {}): PositionSizeInput => {
  const v = {
    capital: '1000',
    riskPercent: '1',
    entry: '100',
    stop: '95',
    feePercent: '0',
    ...over,
  };
  return {
    capital: new Decimal(v.capital),
    riskPercent: new Decimal(v.riskPercent),
    entry: new Decimal(v.entry),
    stop: new Decimal(v.stop),
    feePercent: new Decimal(v.feePercent),
  };
};

const quantityOf = (i: PositionSizeInput) => {
  const r = calculatePositionSize(i);
  return r.ok ? r.quantity.toString() : r.error;
};

test('sizes a long and a short position', () => {
  expect(quantityOf(input())).toBe('2');
  expect(quantityOf(input({ stop: '105' }))).toBe('2');
});

test('fees reduce the size and rounding is downward', () => {
  // loss per unit = 5 + (100 + 95) * 0.1% = 5.195
  expect(quantityOf(input({ feePercent: '0.1' }))).toBe('1.92492781');
});

test('flags a position larger than capital', () => {
  const r = calculatePositionSize(input({ stop: '99.9' }));
  expect(r.ok && r.exceedsCapital).toBe(true);
});

test.each([
  [{ capital: '0' }, 'capital'],
  [{ riskPercent: '101' }, 'riskPercent'],
  [{ entry: '0' }, 'entry'],
  [{ stop: '100' }, 'stop'],
  [{ feePercent: '100' }, 'feePercent'],
])('rejects %p', (over, error) => {
  expect(quantityOf(input(over))).toBe(error);
});
