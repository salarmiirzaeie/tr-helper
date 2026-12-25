import { Decimal } from '@/shared/money/decimal';

export type PositionSizeInput = {
  capital: Decimal;
  riskPercent: Decimal;
  entry: Decimal;
  stop: Decimal;
  /** Fee per side, in percent of the traded value. */
  feePercent: Decimal;
};

export type PositionSizeError = 'capital' | 'riskPercent' | 'entry' | 'stop' | 'feePercent';

export type PositionSizeResult =
  | { ok: false; error: PositionSizeError }
  | {
      ok: true;
      quantity: Decimal;
      positionValue: Decimal;
      riskAmount: Decimal;
      exceedsCapital: boolean;
    };

export function calculatePositionSize(input: PositionSizeInput): PositionSizeResult {
  const { capital, riskPercent, entry, stop, feePercent } = input;
  if (capital.lte(0)) return { ok: false, error: 'capital' };
  if (riskPercent.lte(0) || riskPercent.gt(100)) return { ok: false, error: 'riskPercent' };
  if (entry.lte(0)) return { ok: false, error: 'entry' };
  if (stop.lte(0) || stop.eq(entry)) return { ok: false, error: 'stop' };
  if (feePercent.lt(0) || feePercent.gte(100)) return { ok: false, error: 'feePercent' };

  const riskAmount = capital.times(riskPercent).div(100);
  const feesPerUnit = entry.plus(stop).times(feePercent).div(100);
  const lossPerUnit = entry.minus(stop).abs().plus(feesPerUnit);
  // Round down so the real loss never exceeds the chosen risk.
  const quantity = riskAmount.div(lossPerUnit).toDecimalPlaces(8, Decimal.ROUND_DOWN);
  const positionValue = quantity.times(entry);

  return {
    ok: true,
    quantity,
    positionValue,
    riskAmount,
    exceedsCapital: positionValue.gt(capital),
  };
}
