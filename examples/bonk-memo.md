# TailScope due-diligence memo — Bonk (BONK)

- **Mint:** `DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263`
- **Generated:** 2026-12-11T07:53:51.363Z (UTC) — a point-in-time snapshot; figures move.
- **Verdict: LOWER RISK (risk score 14/100)** — No major red flags in the checks performed. This is not a safety guarantee — see limitations.

> Research tooling, not financial advice. Verify independently before risking money.

## Risk flags

- 🟢 **Mint authority renounced** — Supply cannot be inflated by a mint authority.
- 🟢 **No freeze authority** — Token accounts cannot be frozen by an authority.
- 🟢 **Deep liquidity** — Effective DEX reserve is $1.30M.
- 🟡 **High holder concentration** (+10) — Top 10 holders own 40.4% of supply (GeckoTerminal distribution).
- 🟢 **Established liquidity** — Oldest returned pool created 2023-01-05T08:16:55Z (1435 days ago).
- 🟢 **Balanced order flow** — 7,871 buys vs 8,580 sells in 24h across returned pools.
- 🟡 **Down >90% from all-time high** (+4) — Price is -96.8% from its CoinGecko ATH ($0.0000582).
- 🟢 **Listed on CoinGecko** — CoinGecko id "bonk", market-cap rank #160.

## Market data

| Metric | Value | Source |
|---|---|---|
| Price | $0.00000183 | GeckoTerminal token endpoint |
| Price (CoinGecko) | $0.00000184 | CoinGecko coin-by-contract |
| Market cap | $161.65M | CoinGecko |
| FDV | $161.65M | CoinGecko |
| 24h volume (DEX) | $412.2K | GeckoTerminal token endpoint |
| 24h volume (all venues) | $13.95M | CoinGecko |
| Price change 24h | -4.2% | CoinGecko |
| Price change 7d / 30d | -9.5% / -34.6% | CoinGecko |
| All-time high | $0.0000582 (-96.8% from ATH) | CoinGecko |
| Market-cap rank | #160 | CoinGecko |
| Categories | BNB Chain Ecosystem, Solana Ecosystem, Polygon Ecosystem, Meme, Arbitrum Ecosystem, Ethereum Ecosystem, Aptos Ecosystem, Dog-Themed, Solana Meme, Neon Ecosystem, GMCI Meme Index, GMCI Index, Made in USA, Unichain Ecosystem, Coinbase 50 Index, 4chan-Themed | CoinGecko |

## Liquidity & trading (GeckoTerminal)

| Metric | Value | Source |
|---|---|---|
| Total DEX reserve (reported) | $1.30M | GeckoTerminal token endpoint |
| Pools returned (page 1) | 20 | GeckoTerminal pools endpoint |
| Top pool | Bonk / USDC — $185.9K reserve | GeckoTerminal pools endpoint |
| Top-3 pools reserve | $441.4K | GeckoTerminal pools endpoint (computed) |
| Oldest returned pool created | 2023-01-05T08:16:55Z | GeckoTerminal pools endpoint |
| Buys / sells 24h (returned pools) | 7,871 / 8,580 | GeckoTerminal pools endpoint (computed; inverted where token is quote side) |
| Buyers / sellers 24h (returned pools) | 3,506 / 3,939 | GeckoTerminal pools endpoint (computed; may double-count across pools) |

## On-chain checks (Solana RPC)

| Check | Value | Source |
|---|---|---|
| Token program | SPL Token | Solana RPC getAccountInfo |
| Decimals | 5 | Solana RPC getAccountInfo |
| Mint authority | none (renounced) | Solana RPC getAccountInfo |
| Freeze authority | none | Solana RPC getAccountInfo |
| Holder concentration | not available from source | Solana RPC getTokenLargestAccounts |
| Holder count | 1,015,527 | GeckoTerminal token info |
| Holder distribution (top10 / 11-20 / 21-40 / rest) | 40.4% / 9.8% / 11.5% / 38.4% | GeckoTerminal token info (updated 2026-12-11T07:42:22Z) |
| GeckoTerminal GT score | 58.9/100 (verified) | GeckoTerminal token info |
| Honeypot flag | unknown | GeckoTerminal token info |
| Developer holding | 0.00% of supply | GeckoTerminal token info |
| Token age (mint creation) | not available from source | not derivable from a single RPC read; oldest pool date above is the liquidity-age proxy |

## Same-category comparables (4chan-Themed, by market cap)

| Token | Price | Market cap | 24h volume | 24h change |
|---|---|---|---|---|
| Dogecoin (DOGE) | $0.0469 | $7.37B | $378.99M | -4.3% |
| Pepe (PEPE) | $0.00000358 | $1.51B | $229.03M | -0.9% |
| SPX6900 (SPX) | $0.237 | $221.00M | $2.93M | -7.7% |
| Bonk (BONK) | $0.00000184 | $161.95M | $13.90M | -4.1% |
| Non-Playable Coin (NPC) | $0.00809 | $65.12M | $852.1K | -2.7% |

Source: CoinGecko coins/markets, category filter.

## Project links & description

> Bonk is a dog-themed memecoin on the Solana blockchain, launched on Christmas Day 2022 to revitalize the Solana community following the FTX collapse. Created by an anonymous team of 22 Solana developers and builders, Bonk distributed 50% of its total 100 trillion token supply via airdrop to community members including NFT collectors, developers, and artists. The project positions itself as "the fi
- Websites: https://www.bonkcoin.com · https://www.bonkcoin.com/
- X/Twitter: @bonk_inu
- Source: GeckoTerminal token info / CoinGecko listing. Unverified — treat as project claims.

## Sources & attribution

- GeckoTerminal token: https://api.geckoterminal.com/api/v2/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263 (cached ≤5 min)
- GeckoTerminal token info: https://api.geckoterminal.com/api/v2/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/info
- CoinGecko coin-by-contract: https://api.coingecko.com/api/v3/coins/solana/contract/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263 (cached ≤5 min)
- GeckoTerminal pools: https://api.geckoterminal.com/api/v2/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/pools?page=1 (cached ≤5 min)
- Solana RPC getAccountInfo: https://api.mainnet-beta.solana.com (getAccountInfo)
- Solana RPC getTokenLargestAccounts: FAILED (HTTP 429 from https://api.mainnet-beta.solana.com: {"jsonrpc":"2.0","error":{"code": 429,"message":"Too many requests for a specific RPC call"}, "id": 1 } )
- CoinGecko category comparables (4chan-Themed): https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&category=4chan-themed&order=market_cap_desc&per_page=5&page=1&sparkline=false

Market and on-chain DEX data by [CoinGecko](https://www.coingecko.com) / [GeckoTerminal](https://www.geckoterminal.com). On-chain account data via Solana JSON-RPC. Figures are snapshots at generation time and may be stale or incomplete; absence of a red flag is not proof of safety.

*Generated by TailScope. Research tooling, not financial advice.*
