import { Decimal, parseDecimal } from '@/shared/money/decimal';

export const MARKETS = ['crypto', 'gold_fx', 'iran_stock'] as const;
export const SIDES = ['long', 'short'] as const;
export const CURRENCIES = ['IRT', 'IRR', 'USD', 'USDT'] as const;

export type Market = (typeof MARKETS)[number];
export type Side = (typeof SIDES)[number];
export type Currency = (typeof CURRENCIES)[number];

/** Decimal values are kept as strings so nothing passes through floating point. */
export type Trade = {
  id: string;
  symbol: string;
  market: Market;
  side: Side;
  quantity: string;
  entryPrice: string;
  /** null while the trade is open. */
  exitPrice: string | null;
  fee: string;
  currency: Currency;
  openedAt: string;
  closedAt: string | null;
  note: string;
};

export type TradeDetails = Pick<
  Trade,
  | 'symbol'
  | 'market'
  | 'side'
  | 'quantity'
  | 'entryPrice'
  | 'exitPrice'
  | 'fee'
  | 'currency'
  | 'note'
>;

export type TradeField = 'symbol' | 'quantity' | 'entryPrice' | 'exitPrice' | 'fee';

export type TradeInput = Omit<TradeDetails, 'exitPrice'> & { exitPrice: string };

export type TradeValidation =
  { ok: true; details: TradeDetails } | { ok: false; errors: TradeField[] };

const positive = (input: string) => {
  const value = parseDecimal(input);
  return value?.gt(0) ? value.toFixed() : null;
};

export function validateTrade(input: TradeInput): TradeValidation {
  const symbol = input.symbol.trim().toUpperCase();
  const quantity = positive(input.quantity);
  const entryPrice = positive(input.entryPrice);
  const isOpen = input.exitPrice.trim() === '';
  const exitPrice = isOpen ? null : positive(input.exitPrice);
  const fee = input.fee.trim() === '' ? '0' : (parseDecimal(input.fee)?.toFixed() ?? null);

  const errors: TradeField[] = [];
  if (!symbol) errors.push('symbol');
  if (!quantity) errors.push('quantity');
  if (!entryPrice) errors.push('entryPrice');
  if (!isOpen && !exitPrice) errors.push('exitPrice');
  if (fee === null) errors.push('fee');

  if (!quantity || !entryPrice || fee === null || errors.length > 0) return { ok: false, errors };
  return {
    ok: true,
    details: { ...input, symbol, quantity, entryPrice, exitPrice, fee, note: input.note.trim() },
  };
}

/** Realized profit after fees, in the trade's currency; null while open. */
export function netProfit(trade: Trade): Decimal | null {
  if (trade.exitPrice === null) return null;
  const move = new Decimal(trade.exitPrice).minus(trade.entryPrice);
  const direction = trade.side === 'long' ? 1 : -1;
  return move.times(trade.quantity).times(direction).minus(trade.fee);
}
