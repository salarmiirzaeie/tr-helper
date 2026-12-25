import { netProfit, validateTrade, type Trade, type TradeInput } from './trade';

const input: TradeInput = {
  symbol: ' btc ',
  market: 'crypto',
  side: 'long',
  quantity: '۰٫۱',
  entryPrice: '100',
  exitPrice: '',
  fee: '',
  currency: 'USDT',
  note: '',
};

const trade: Trade = {
  ...input,
  id: '1',
  symbol: 'BTC',
  quantity: '0.1',
  exitPrice: '100.3',
  fee: '0.01',
  openedAt: '2026-01-01T00:00:00Z',
  closedAt: null,
};

test('normalizes a valid open trade', () => {
  expect(validateTrade(input)).toMatchObject({
    ok: true,
    details: { symbol: 'BTC', quantity: '0.1', exitPrice: null, fee: '0' },
  });
});

test('reports every invalid field', () => {
  expect(
    validateTrade({
      ...input,
      symbol: '',
      quantity: '0',
      entryPrice: 'x',
      exitPrice: '0',
      fee: '-1',
    }),
  ).toEqual({ ok: false, errors: ['symbol', 'quantity', 'entryPrice', 'exitPrice', 'fee'] });
});

test('computes exact profit after fees for both sides', () => {
  expect(netProfit(trade)?.toString()).toBe('0.02');
  expect(netProfit({ ...trade, side: 'short' })?.toString()).toBe('-0.04');
  expect(netProfit({ ...trade, exitPrice: null })).toBeNull();
});
