import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aggregatePools, holderConcentration, buildFlags, riskScore, verdict } from '../src/analyze.js';
import { isValidSolanaAddress } from '../src/solana.js';

test('address validation', () => {
  assert.equal(isValidSolanaAddress('DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263'), true);
  assert.equal(isValidSolanaAddress('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'), true);
  assert.equal(isValidSolanaAddress('not-an-address'), false);
  assert.equal(isValidSolanaAddress('0OIl-invalid-base58-chars-0000000000'), false);
  assert.equal(isValidSolanaAddress(''), false);
});

test('holder concentration math', () => {
  const accounts = Array.from({ length: 10 }, () => ({ uiAmount: 5 }));
  const h = holderConcentration(accounts, 100);
  assert.equal(h.top1Pct, 5);
  assert.equal(h.top5Pct, 25);
  assert.equal(h.top10Pct, 50);
  assert.equal(holderConcentration([], 100), null);
  assert.equal(holderConcentration(accounts, 0), null);
});

test('pool aggregation', () => {
  const agg = aggregatePools([
    { name: 'A/SOL', reserveUsd: 300, buys24h: 10, sells24h: 5, buyers24h: 8, sellers24h: 4, createdAt: '2026-01-02T00:00:00Z' },
    { name: 'B/SOL', reserveUsd: 100, buys24h: 2, sells24h: 7, buyers24h: 2, sellers24h: 6, createdAt: '2025-06-01T00:00:00Z' },
  ]);
  assert.equal(agg.returnedCount, 2);
  assert.equal(agg.topPool.name, 'A/SOL');
  assert.equal(agg.buys24h, 12);
  assert.equal(agg.sells24h, 12);
  assert.equal(agg.oldestPoolCreatedAt, '2025-06-01T00:00:00Z');
  assert.equal(aggregatePools([]), null);
});

test('a textbook rug profile scores high risk', () => {
  const flags = buildFlags({
    mintInfo: { isMint: true, mintAuthority: 'SomeAuthority1111111111111111111111111111', freezeAuthority: 'SomeFreezer111111111111111111111111111111', program: 'SPL Token' },
    gt: { totalReserveUsd: 2_000, volume24hUsd: 50_000, fdvUsd: 5_000_000, marketCapUsd: 100_000 },
    poolAgg: {
      returnedCount: 1, buys24h: 30, sells24h: 90,
      oldestPoolCreatedAt: new Date(Date.now() - 3600_000).toISOString(),
      topPool: { name: 'RUG/SOL', reserveUsd: 2_000, priceChange24hPct: -80 },
    },
    holders: { top1Pct: 45, top5Pct: 70, top10Pct: 85 },
    cg: { listed: false },
  });
  const score = riskScore(flags);
  assert.ok(score >= 75, `expected >=75, got ${score}`);
  assert.equal(verdict(score).label, 'HIGH RISK');
  assert.ok(flags.some((f) => f.level === 'red' && f.title.includes('Mint authority')));
});

test('a blue-chip profile scores low risk', () => {
  const flags = buildFlags({
    mintInfo: { isMint: true, mintAuthority: null, freezeAuthority: null, program: 'SPL Token' },
    gt: { totalReserveUsd: 50_000_000, volume24hUsd: 20_000_000, fdvUsd: 1_000_000_000, marketCapUsd: 900_000_000 },
    poolAgg: {
      returnedCount: 20, buys24h: 5000, sells24h: 4800,
      oldestPoolCreatedAt: '2023-01-01T00:00:00Z',
      topPool: { name: 'BLUE/SOL', reserveUsd: 20_000_000, priceChange24hPct: 2 },
    },
    holders: { top1Pct: 3, top5Pct: 9, top10Pct: 14 },
    cg: { listed: true, id: 'blue', marketCapRank: 50, fdvUsd: 1_000_000_000, marketCapUsd: 900_000_000, priceChange24hPct: 2, athChangePct: -40 },
  });
  const score = riskScore(flags);
  assert.ok(score < 25, `expected <25, got ${score}`);
  assert.equal(verdict(score).label, 'LOWER RISK');
});

test('missing data yields unknown flags, not silent passes', () => {
  const flags = buildFlags({ mintInfo: null, gt: null, poolAgg: null, holders: null, cg: null });
  assert.ok(flags.some((f) => f.level === 'unknown'));
  assert.ok(riskScore(flags) > 0);
});
