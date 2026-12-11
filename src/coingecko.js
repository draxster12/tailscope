// CoinGecko API access.
//
// Two modes:
//  - Keyed (COINGECKO_API_KEY set): Analyst/Lite/Pro keys go to
//    pro-api.coingecko.com with x-cg-pro-api-key; demo keys go to
//    api.coingecko.com with x-cg-demo-api-key (COINGECKO_PLAN=demo|pro).
//  - Free (no key): public api.coingecko.com endpoint at free rate limits.
// The key is read from the environment only — never hardcoded, never logged.
import { fetchJson, HttpError } from './http.js';

export function coingeckoConfig(env = process.env) {
  const key = env.COINGECKO_API_KEY?.trim() || null;
  const plan = (env.COINGECKO_PLAN || 'pro').toLowerCase();
  if (!key) return { mode: 'free', base: 'https://api.coingecko.com/api/v3', headers: {} };
  if (plan === 'demo') {
    return { mode: 'demo', base: 'https://api.coingecko.com/api/v3', headers: { 'x-cg-demo-api-key': key } };
  }
  return { mode: 'pro', base: 'https://pro-api.coingecko.com/api/v3', headers: { 'x-cg-pro-api-key': key } };
}

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/**
 * CoinGecko listing for a Solana mint, or null when the token is not listed
 * (the normal case for true long-tail tokens — the memo says so explicitly).
 */
export async function getCoinBySolanaContract(cfg, mint, opts = {}) {
  const url = `${cfg.base}/coins/solana/contract/${mint}`;
  try {
    const { data, source, fetchedAt, cached } = await fetchJson(url, { headers: cfg.headers, ...opts });
    const md = data.market_data ?? {};
    return {
      listed: true,
      id: data.id,
      symbol: data.symbol?.toUpperCase(),
      name: data.name,
      categories: (data.categories ?? []).filter(Boolean),
      genesisDate: data.genesis_date ?? null,
      marketCapRank: num(data.market_cap_rank),
      priceUsd: num(md.current_price?.usd),
      marketCapUsd: num(md.market_cap?.usd),
      fdvUsd: num(md.fully_diluted_valuation?.usd),
      volume24hUsd: num(md.total_volume?.usd),
      priceChange24hPct: num(md.price_change_percentage_24h),
      priceChange7dPct: num(md.price_change_percentage_7d),
      priceChange30dPct: num(md.price_change_percentage_30d),
      athUsd: num(md.ath?.usd),
      athChangePct: num(md.ath_change_percentage?.usd),
      circulatingSupply: num(md.circulating_supply),
      totalSupply: num(md.total_supply),
      sentimentUpPct: num(data.sentiment_votes_up_percentage),
      homepage: data.links?.homepage?.find(Boolean) ?? null,
      twitter: data.links?.twitter_screen_name || null,
      source, fetchedAt, cached,
    };
  } catch (err) {
    if (err instanceof HttpError && err.status === 404) {
      return { listed: false, source: url, fetchedAt: Date.now(), cached: false };
    }
    throw err;
  }
}

/** Search CoinGecko by name/ticker; returns candidate coins (id, symbol, name, rank). */
export async function searchCoins(cfg, query, opts = {}) {
  const url = `${cfg.base}/search?query=${encodeURIComponent(query)}`;
  const { data, source, fetchedAt } = await fetchJson(url, { headers: cfg.headers, ...opts });
  return {
    coins: (data.coins ?? []).slice(0, 10).map((c) => ({
      id: c.id, symbol: c.symbol?.toUpperCase(), name: c.name, marketCapRank: c.market_cap_rank ?? null,
    })),
    source, fetchedAt,
  };
}

/** Resolve a CoinGecko coin id to its Solana mint address, if it has one. */
export async function getSolanaMintForCoin(cfg, coinId, opts = {}) {
  const url = `${cfg.base}/coins/${encodeURIComponent(coinId)}?localization=false&tickers=false&market_data=false&community_data=false&developer_data=false`;
  const { data, source, fetchedAt } = await fetchJson(url, { headers: cfg.headers, ...opts });
  return { mint: data.platforms?.solana || null, name: data.name, symbol: data.symbol?.toUpperCase(), source, fetchedAt };
}

/**
 * Same-category comparables: top coins by market cap in a CoinGecko category.
 * Used to ground "is this token big or small for its category?" in data.
 */
export async function getCategoryTop(cfg, categoryId, { limit = 5, ...opts } = {}) {
  const url = `${cfg.base}/coins/markets?vs_currency=usd&category=${encodeURIComponent(categoryId)}&order=market_cap_desc&per_page=${limit}&page=1&sparkline=false`;
  const { data, source, fetchedAt } = await fetchJson(url, { headers: cfg.headers, ...opts });
  return {
    coins: (Array.isArray(data) ? data : []).map((c) => ({
      id: c.id, symbol: c.symbol?.toUpperCase(), name: c.name,
      priceUsd: num(c.current_price), marketCapUsd: num(c.market_cap),
      volume24hUsd: num(c.total_volume), priceChange24hPct: num(c.price_change_percentage_24h),
    })),
    source, fetchedAt,
  };
}

/** CoinGecko category list (id + name), to map a coin's category names to ids. */
export async function getCategories(cfg, opts = {}) {
  const url = `${cfg.base}/coins/categories/list`;
  const { data, source, fetchedAt } = await fetchJson(url, { headers: cfg.headers, ttlMs: 24 * 3600 * 1000, ...opts });
  return { categories: Array.isArray(data) ? data : [], source, fetchedAt };
}
