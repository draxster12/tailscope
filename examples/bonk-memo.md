# TailScope due-diligence memo — Bonk (BONK)

- **Mint:** `DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263`
- **Generated:** 2026-12-11T11:01:29.655Z (UTC) — a point-in-time snapshot; figures move.
- **Verdict: LOWER RISK (risk score 14/100)** — No major red flags in the checks performed. This is not a safety guarantee — see limitations.

> Research tooling, not financial advice. Verify independently before risking money.

## Risk flags

- 🟢 **Mint authority renounced** — Supply cannot be inflated by a mint authority.
- 🟢 **No freeze authority** — Token accounts cannot be frozen by an authority.
- 🟢 **Deep liquidity** — Effective DEX reserve is $1.30M.
- 🟡 **High holder concentration** (+10) — Top 10 holders own 40.4% of supply (GeckoTerminal distribution).
- 🟢 **Established liquidity** — Oldest returned pool created 2023-01-05T08:16:55Z (1436 days ago).
- 🟢 **Balanced order flow** — 8,335 buys vs 8,665 sells in 24h across returned pools.
- 🟡 **Down >90% from all-time high** (+4) — Price is -96.8% from its CoinGecko ATH ($0.0000582).
- 🟢 **Listed on CoinGecko** — CoinGecko id "bonk", market-cap rank #159.

## Market data

| Metric | Value | Source |
|---|---|---|
| Price | $0.00000186 | GeckoTerminal token endpoint |
| Price (CoinGecko) | $0.00000186 | CoinGecko coin-by-contract |
| Market cap | $163.84M | CoinGecko |
| FDV | $163.84M | CoinGecko |
| 24h volume (DEX) | $420.9K | GeckoTerminal token endpoint |
| 24h volume (all venues) | $14.06M | CoinGecko |
| Price change 24h | -0.9% | CoinGecko |
| Price change 7d / 30d | -6.6% / -34.2% | CoinGecko |
| All-time high | $0.0000582 (-96.8% from ATH) | CoinGecko |
| Market-cap rank | #159 | CoinGecko |
| Categories | BNB Chain Ecosystem, Solana Ecosystem, Polygon Ecosystem, Meme, Arbitrum Ecosystem, Ethereum Ecosystem, Aptos Ecosystem, Dog-Themed, Solana Meme, Neon Ecosystem, GMCI Meme Index, GMCI Index, Made in USA, Unichain Ecosystem, Coinbase 50 Index, 4chan-Themed | CoinGecko |

## Liquidity & trading (GeckoTerminal)

| Metric | Value | Source |
|---|---|---|
| Total DEX reserve (reported) | $1.30M | GeckoTerminal token endpoint |
| Pools returned (page 1) | 20 | GeckoTerminal pools endpoint |
| Top pool | Bonk / USDC — $188.5K reserve | GeckoTerminal pools endpoint |
| Top-3 pools reserve | $446.4K | GeckoTerminal pools endpoint (computed) |
| Oldest returned pool created | 2023-01-05T08:16:55Z | GeckoTerminal pools endpoint |
| Buys / sells 24h (returned pools) | 8,335 / 8,665 | GeckoTerminal pools endpoint (computed; inverted where token is quote side) |
| Buyers / sellers 24h (returned pools) | 3,653 / 4,038 | GeckoTerminal pools endpoint (computed; may double-count across pools) |

## On-chain checks (Solana RPC)

| Check | Value | Source |
|---|---|---|
| Token program | SPL Token | Solana RPC getAccountInfo |
| Decimals | 5 | Solana RPC getAccountInfo |
| Mint authority | none (renounced) | Solana RPC getAccountInfo |
| Freeze authority | none | Solana RPC getAccountInfo |
| Holder concentration | not available from source | Solana RPC getTokenLargestAccounts |
| Holder count | 1,015,527 | GeckoTerminal token info |
| Holder distribution (top10 / 11-20 / 21-40 / rest) | 40.4% / 9.8% / 11.5% / 38.4% | GeckoTerminal token info (updated 2026-12-11T10:43:57Z) |
| GeckoTerminal GT score | 58.9/100 (verified) | GeckoTerminal token info |
| Honeypot flag | unknown | GeckoTerminal token info |
| Developer holding | 0.00% of supply | GeckoTerminal token info |
| Token age (mint creation) | not available from source | not derivable from a single RPC read; oldest pool date above is the liquidity-age proxy |

## Same-category comparables (4chan-Themed, by market cap)

| Token | Price | Market cap | 24h volume | 24h change |
|---|---|---|---|---|
| Dogecoin (DOGE) | $0.0476 | $7.47B | $367.88M | -1.2% |
| Pepe (PEPE) | $0.00000362 | $1.52B | $239.96M | +0.7% |
| SPX6900 (SPX) | $0.240 | $223.40M | $3.08M | -5.7% |
| Bonk (BONK) | $0.00000187 | $164.26M | $14.11M | -0.6% |
| Non-Playable Coin (NPC) | $0.00823 | $66.23M | $908.5K | -0.2% |

Source: CoinGecko coins/markets, category filter.

## Project links & description

> Bonk is a dog-themed memecoin on the Solana blockchain, launched on Christmas Day 2022 to revitalize the Solana community following the FTX collapse. Created by an anonymous team of 22 Solana developers and builders, Bonk distributed 50% of its total 100 trillion token supply via airdrop to community members including NFT collectors, developers, and artists. The project positions itself as "the fi
- Websites: https://www.bonkcoin.com · https://www.bonkcoin.com/
- X/Twitter: @bonk_inu
- Source: GeckoTerminal token info / CoinGecko listing. Unverified — treat as project claims.

## Sources & attribution

- Solana RPC getAccountInfo: https://api.mainnet-beta.solana.com (getAccountInfo)
- GeckoTerminal token: https://api.geckoterminal.com/api/v2/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263
- GeckoTerminal pools: https://api.geckoterminal.com/api/v2/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/pools?page=1
- CoinGecko coin-by-contract: https://pro-api.coingecko.com/api/v3/coins/solana/contract/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263
- GeckoTerminal token info: https://api.geckoterminal.com/api/v2/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/info
- Solana RPC getTokenLargestAccounts: FAILED (HTTP 429 from https://api.mainnet-beta.solana.com: {"jsonrpc":"2.0","error":{"code": 429,"message":"Too many requests for a specific RPC call"}, "id": 1 } )
- CoinGecko category comparables (4chan-Themed): https://pro-api.coingecko.com/api/v3/coins/markets?vs_currency=usd&category=4chan-themed&order=market_cap_desc&per_page=5&page=1&sparkline=false

Market and on-chain DEX data by [CoinGecko](https://www.coingecko.com) / [GeckoTerminal](https://www.geckoterminal.com). On-chain account data via Solana JSON-RPC. Figures are snapshots at generation time and may be stale or incomplete; absence of a red flag is not proof of safety.

*Generated by TailScope. Research tooling, not financial advice.*
