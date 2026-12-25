import type { Currency, Market, Side } from '../domain/trade';

export const MARKET_LABELS: Record<Market, string> = {
  crypto: 'رمزارز',
  gold_fx: 'طلا و ارز',
  iran_stock: 'بورس',
};

export const SIDE_LABELS: Record<Side, string> = { long: 'خرید (Long)', short: 'فروش (Short)' };

export const CURRENCY_LABELS: Record<Currency, string> = {
  IRT: 'تومان',
  IRR: 'ریال',
  USD: 'دلار',
  USDT: 'تتر',
};
