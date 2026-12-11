// GeckoTerminal public API (CoinGecko's on-chain DEX data). No key needed —
// this is what makes TailScope work in free mode for long-tail tokens that
// have no CoinGecko listing yet: price, liquidity, pools, trade pressure.
import { fetchJson, HttpError } from './http.js';

const BASE = 'https://api.geckoterminal.com/api/v2';
const num = (v) => {
  const n = typeof v === 'string' ? Number(v) : v;
  return typeof n === 'number' && Number.isFinite(n) ? n : null;
};

/** Token-level on-chain market data, or null when GeckoTerminal has no pools for it. */
export async function getToken(mint, opts = {}) {
  const url = `${BASE}/networks/solana/tokens/${mint}`;
  try {
    const { data, source, fetchedAt, cached } = await fetchJson(url, opts);
    const a = data.data?.attributes ?? {};
    return {
      found: true,
      name: a.name, symbol: a.symbol, decimals: a.decimals,
      coingeckoCoinId: a.coingecko_coin_id ?? null,
      priceUsd: num(a.price_usd),
      fdvUsd: num(a.fdv_usd),
      marketCapUsd: num(a.market_cap_usd),
      totalReserveUsd: num(a.total_reserve_in_usd),
      volume24hUsd: num(a.volume_usd?.h24),
      totalSupply: num(a.normalized_total_supply),
      topPoolIds: (data.data?.relationships?.top_pools?.data ?? []).map((p) => p.id.replace(/^solana_/, '')),
      source, fetchedAt, cached,
    };
  } catch (err) {
    if (err instanceof HttpError && err.status === 404) {
      return { found: false, source: url, fetchedAt: Date.now(), cached: false };
    }
    throw err;
  }
}

/** Token metadata (description, links) when GeckoTerminal has it. */
export async function getTokenInfo(mint, opts = {}) {
  const url = `${BASE}/networks/solana/tokens/${mint}/info`;
  try {
    const { data, source, fetchedAt } = await fetchJson(url, opts);
    const a = data.data?.attributes ?? {};
    const dist = a.holders?.distribution_percentage ?? {};
    return {
      found: true,
      description: a.description || null,
      websites: a.websites ?? [],
      twitterHandle: a.twitter_handle || null,
      telegramHandle: a.telegram_handle || null,
      gtScore: num(a.gt_score),
      gtVerified: a.gt_verified ?? null,
      categories: a.categories ?? [],
      holderCount: num(a.holders?.count),
      holderDistribution: {
        top10Pct: num(dist.top_10), pct11to20: num(dist['11_20']),
        pct21to40: num(dist['21_40']), restPct: num(dist.rest),
        lastUpdated: a.holders?.last_updated ?? null,
      },
      mintAuthorityFlag: a.mint_authority ?? null, // "yes" | "no"
      freezeAuthorityFlag: a.freeze_authority ?? null,
      isHoneypot: a.is_honeypot ?? null, // "yes" | "no" | "unknown"
      developerHoldingPct: num(a.developer_holding_percentage),
      source, fetchedAt,
    };
  } catch (err) {
    if (err instanceof HttpError && err.status === 404) return { found: false, source: url, fetchedAt: Date.now() };
    throw err;
  }
}

/**
 * Pools for the token (first page, up to 20), normalised relative to *this*
 * token: when the token is the pool's quote side, buy/sell counts are
 * inverted so "buys" always means buying this token.
 */
export async function getPools(mint, opts = {}) {
  const url = `${BASE}/networks/solana/tokens/${mint}/pools?page=1`;
  const { data, source, fetchedAt, cached } = await fetchJson(url, opts);
  const pools = (data.data ?? []).map((p) => {
    const a = p.attributes ?? {};
    const baseId = p.relationships?.base_token?.data?.id?.replace(/^solana_/, '');
    const quoteId = p.relationships?.quote_token?.data?.id?.replace(/^solana_/, '');
    const isBase = baseId === mint;
    const tx = a.transactions?.h24 ?? {};
    return {
      address: a.address,
      name: a.name,
      dex: p.relationships?.dex?.data?.id ?? null,
      createdAt: a.pool_created_at ?? null,
      reserveUsd: num(a.reserve_in_usd),
      volume24hUsd: num(a.volume_usd?.h24),
      priceChange24hPct: num(a.price_change_percentage?.h24),
      priceChange1hPct: num(a.price_change_percentage?.h1),
      buys24h: isBase ? (tx.buys ?? null) : (tx.sells ?? null),
      sells24h: isBase ? (tx.sells ?? null) : (tx.buys ?? null),
      buyers24h: isBase ? (tx.buyers ?? null) : (tx.sellers ?? null),
      sellers24h: isBase ? (tx.sellers ?? null) : (tx.buyers ?? null),
      baseMint: baseId, quoteMint: quoteId,
    };
  });
  return { pools, source, fetchedAt, cached };
}
