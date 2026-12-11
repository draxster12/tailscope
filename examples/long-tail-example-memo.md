# TailScope due-diligence memo — TwoStrangers (TWO)

- **Mint:** `7jHGjfwer6d7eMjvPuHJdxpRxsQk7TDZ7BxVyHEFpump`
- **Generated:** 2026-12-11T07:53:55.380Z (UTC) — a point-in-time snapshot; figures move.
- **Verdict: MODERATE RISK (risk score 32/100)** — Some yellow flags. Size and slippage discipline matter; read each flag before acting.

> Research tooling, not financial advice. Verify independently before risking money.

## Risk flags

- 🟢 **Mint authority renounced** — Supply cannot be inflated by a mint authority.
- 🟢 **No freeze authority** — Token accounts cannot be frozen by an authority.
- 🟡 **Token-2022 program** (+5) — Token-2022 mints can carry extensions (transfer fees, hooks, etc.). This check does not enumerate extensions — verify before trading.
- 🟡 **Modest liquidity** (+5) — Effective DEX reserve is $204.1K.
- 🟡 **Volume dwarfs liquidity** (+8) — 24h volume $4.72M is 23.1x effective reserve — a churn/wash-trading pattern worth questioning.
- 🟢 **Holder concentration looks distributed** — Top 10 holders own 19.9% of supply (GeckoTerminal distribution).
- 🟡 **Liquidity is less than a week old** (+8) — Oldest returned pool created 2026-12-09T12:10:13Z.
- 🟢 **Balanced order flow** — 46,966 buys vs 44,260 sells in 24h across returned pools.
- 🟡 **Extreme 24h price move** (+6) — Price moved +68.7% in 24h. Moves this size in long-tail tokens frequently retrace.
- 🟢 **Listed on CoinGecko** — CoinGecko id "twostrangers", market-cap rank #2494.

## Market data

| Metric | Value | Source |
|---|---|---|
| Price | $0.00119 | GeckoTerminal token endpoint |
| Price (CoinGecko) | $0.00120 | CoinGecko coin-by-contract |
| Market cap | $1.17M | CoinGecko |
| FDV | $1.17M | CoinGecko |
| 24h volume (DEX) | $4.72M | GeckoTerminal token endpoint |
| 24h volume (all venues) | $3.11M | CoinGecko |
| Price change 24h | +68.7% | CoinGecko |
| Price change 7d / 30d | not available from source / not available from source | CoinGecko |
| All-time high | $0.00238 (-49.4% from ATH) | CoinGecko |
| Market-cap rank | #2494 | CoinGecko |
| Categories | Solana Ecosystem, Pump.fun Ecosystem | CoinGecko |

## Liquidity & trading (GeckoTerminal)

| Metric | Value | Source |
|---|---|---|
| Total DEX reserve (reported) | $62.0K | GeckoTerminal token endpoint |
| Pools returned (page 1) | 20 | GeckoTerminal pools endpoint |
| Top pool | TWO / SOL — $97.4K reserve | GeckoTerminal pools endpoint |
| Top-3 pools reserve | $204.1K | GeckoTerminal pools endpoint (computed) |
| Oldest returned pool created | 2026-12-09T12:10:13Z | GeckoTerminal pools endpoint |
| Buys / sells 24h (returned pools) | 46,966 / 44,260 | GeckoTerminal pools endpoint (computed; inverted where token is quote side) |
| Buyers / sellers 24h (returned pools) | 15,688 / 15,372 | GeckoTerminal pools endpoint (computed; may double-count across pools) |

## On-chain checks (Solana RPC)

| Check | Value | Source |
|---|---|---|
| Token program | Token-2022 | Solana RPC getAccountInfo |
| Decimals | 6 | Solana RPC getAccountInfo |
| Mint authority | none (renounced) | Solana RPC getAccountInfo |
| Freeze authority | none | Solana RPC getAccountInfo |
| Holder concentration | not available from source | Solana RPC getTokenLargestAccounts |
| Holder count | 7,480 | GeckoTerminal token info |
| Holder distribution (top10 / 11-20 / 21-40 / rest) | 19.9% / 8.3% / 10.5% / 61.2% | GeckoTerminal token info (updated 2026-12-11T07:48:03Z) |
| GeckoTerminal GT score | 81.8/100 (verified) | GeckoTerminal token info |
| Honeypot flag | unknown | GeckoTerminal token info |
| Developer holding | 0.04% of supply | GeckoTerminal token info |
| Token age (mint creation) | not available from source | not derivable from a single RPC read; oldest pool date above is the liquidity-age proxy |

## Same-category comparables (Pump.fun Ecosystem, by market cap)

| Token | Price | Market cap | 24h volume | 24h change |
|---|---|---|---|---|
| Fartcoin (FARTCOIN) | $0.0548 | $54.80M | $7.65M | -7.3% |
| Comedian (BAN) | $0.0536 | $53.56M | $1.89M | -6.8% |
| Jelly-My-Jelly (JELLYJELLY) | $0.0535 | $53.54M | $6.68M | +11.8% |
| AI Rig Complex (ARC) | $0.0266 | $26.59M | $1.83M | -7.8% |
| Moo Deng (MOODENG) | $0.0254 | $25.10M | $3.74M | -5.2% |

Source: CoinGecko coins/markets, category filter.

## Project links & description

- Websites: https://twostrangers.pages.dev
- X/Twitter: @imadvay
- Telegram: @TwoStrangers_Updates
- Source: GeckoTerminal token info / CoinGecko listing. Unverified — treat as project claims.

## Sources & attribution

- GeckoTerminal token: https://api.geckoterminal.com/api/v2/networks/solana/tokens/7jHGjfwer6d7eMjvPuHJdxpRxsQk7TDZ7BxVyHEFpump (cached ≤5 min)
- GeckoTerminal token info: https://api.geckoterminal.com/api/v2/networks/solana/tokens/7jHGjfwer6d7eMjvPuHJdxpRxsQk7TDZ7BxVyHEFpump/info
- CoinGecko coin-by-contract: https://api.coingecko.com/api/v3/coins/solana/contract/7jHGjfwer6d7eMjvPuHJdxpRxsQk7TDZ7BxVyHEFpump (cached ≤5 min)
- GeckoTerminal pools: https://api.geckoterminal.com/api/v2/networks/solana/tokens/7jHGjfwer6d7eMjvPuHJdxpRxsQk7TDZ7BxVyHEFpump/pools?page=1 (cached ≤5 min)
- Solana RPC getAccountInfo: https://api.mainnet-beta.solana.com (getAccountInfo)
- Solana RPC getTokenLargestAccounts: FAILED (HTTP 429 from https://api.mainnet-beta.solana.com: {"jsonrpc":"2.0","error":{"code": 429,"message":"Too many requests for a specific RPC call"}, "id": 1 } )
- CoinGecko category comparables (Pump.fun Ecosystem): https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&category=pump-fun&order=market_cap_desc&per_page=5&page=1&sparkline=false

Market and on-chain DEX data by [CoinGecko](https://www.coingecko.com) / [GeckoTerminal](https://www.geckoterminal.com). On-chain account data via Solana JSON-RPC. Figures are snapshots at generation time and may be stale or incomplete; absence of a red flag is not proof of safety.

*Generated by TailScope. Research tooling, not financial advice.*
