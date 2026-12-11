# TailScope due-diligence memo — TwoStrangers (TWO)

- **Mint:** `7jHGjfwer6d7eMjvPuHJdxpRxsQk7TDZ7BxVyHEFpump`
- **Generated:** 2026-12-11T11:01:40.912Z (UTC) — a point-in-time snapshot; figures move.
- **Verdict: MODERATE RISK (risk score 26/100)** — Some yellow flags. Size and slippage discipline matter; read each flag before acting.

> Research tooling, not financial advice. Verify independently before risking money.

## Risk flags

- 🟢 **Mint authority renounced** — Supply cannot be inflated by a mint authority.
- 🟢 **No freeze authority** — Token accounts cannot be frozen by an authority.
- 🟡 **Token-2022 program** (+5) — Token-2022 mints can carry extensions (transfer fees, hooks, etc.). This check does not enumerate extensions — verify before trading.
- 🟡 **Modest liquidity** (+5) — Effective DEX reserve is $150.0K.
- 🟡 **Volume dwarfs liquidity** (+8) — 24h volume $4.32M is 28.8x effective reserve — a churn/wash-trading pattern worth questioning.
- 🟢 **Holder concentration looks distributed** — Top 10 holders own 19.9% of supply (GeckoTerminal distribution).
- 🟡 **Liquidity is less than a week old** (+8) — Oldest returned pool created 2026-12-09T12:10:13Z.
- 🟢 **Balanced order flow** — 41,857 buys vs 39,810 sells in 24h across returned pools.
- 🟢 **Listed on CoinGecko** — CoinGecko id "twostrangers", market-cap rank #2974.

## Market data

| Metric | Value | Source |
|---|---|---|
| Price | $0.000795 | GeckoTerminal token endpoint |
| Price (CoinGecko) | $0.000781 | CoinGecko coin-by-contract |
| Market cap | $748.6K | CoinGecko |
| FDV | $748.6K | CoinGecko |
| 24h volume (DEX) | $4.32M | GeckoTerminal token endpoint |
| 24h volume (all venues) | $2.25M | CoinGecko |
| Price change 24h | +9.4% | CoinGecko |
| Price change 7d / 30d | not available from source / not available from source | CoinGecko |
| All-time high | $0.00238 (-67.2% from ATH) | CoinGecko |
| Market-cap rank | #2974 | CoinGecko |
| Categories | Solana Ecosystem, Pump.fun Ecosystem | CoinGecko |

## Liquidity & trading (GeckoTerminal)

| Metric | Value | Source |
|---|---|---|
| Total DEX reserve (reported) | $58.8K | GeckoTerminal token endpoint |
| Pools returned (page 1) | 20 | GeckoTerminal pools endpoint |
| Top pool | TWO / SOL — $70.5K reserve | GeckoTerminal pools endpoint |
| Top-3 pools reserve | $150.0K | GeckoTerminal pools endpoint (computed) |
| Oldest returned pool created | 2026-12-09T12:10:13Z | GeckoTerminal pools endpoint |
| Buys / sells 24h (returned pools) | 41,857 / 39,810 | GeckoTerminal pools endpoint (computed; inverted where token is quote side) |
| Buyers / sellers 24h (returned pools) | 14,027 / 14,300 | GeckoTerminal pools endpoint (computed; may double-count across pools) |

## On-chain checks (Solana RPC)

| Check | Value | Source |
|---|---|---|
| Token program | Token-2022 | Solana RPC getAccountInfo |
| Decimals | 6 | Solana RPC getAccountInfo |
| Mint authority | none (renounced) | Solana RPC getAccountInfo |
| Freeze authority | none | Solana RPC getAccountInfo |
| Holder concentration | not available from source | Solana RPC getTokenLargestAccounts |
| Holder count | 7,480 | GeckoTerminal token info |
| Holder distribution (top10 / 11-20 / 21-40 / rest) | 19.9% / 8.3% / 10.5% / 61.2% | GeckoTerminal token info (updated 2026-12-11T11:01:14Z) |
| GeckoTerminal GT score | 81.8/100 (verified) | GeckoTerminal token info |
| Honeypot flag | unknown | GeckoTerminal token info |
| Developer holding | 0.04% of supply | GeckoTerminal token info |
| Token age (mint creation) | not available from source | not derivable from a single RPC read; oldest pool date above is the liquidity-age proxy |

## Same-category comparables (Pump.fun Ecosystem, by market cap)

| Token | Price | Market cap | 24h volume | 24h change |
|---|---|---|---|---|
| Fartcoin (FARTCOIN) | $0.0558 | $55.84M | $7.53M | -3.5% |
| Jelly-My-Jelly (JELLYJELLY) | $0.0519 | $51.91M | $6.22M | +12.4% |
| Comedian (BAN) | $0.0519 | $51.87M | $1.59M | -4.2% |
| AI Rig Complex (ARC) | $0.0264 | $26.36M | $1.78M | -5.1% |
| Moo Deng (MOODENG) | $0.0257 | $25.48M | $3.74M | -1.5% |

Source: CoinGecko coins/markets, category filter.

## Project links & description

- Websites: https://twostrangers.pages.dev
- X/Twitter: @imadvay
- Telegram: @TwoStrangers_Updates
- Source: GeckoTerminal token info / CoinGecko listing. Unverified — treat as project claims.

## Sources & attribution

- Solana RPC getAccountInfo: https://api.mainnet-beta.solana.com (getAccountInfo)
- GeckoTerminal token: https://api.geckoterminal.com/api/v2/networks/solana/tokens/7jHGjfwer6d7eMjvPuHJdxpRxsQk7TDZ7BxVyHEFpump
- CoinGecko coin-by-contract: https://pro-api.coingecko.com/api/v3/coins/solana/contract/7jHGjfwer6d7eMjvPuHJdxpRxsQk7TDZ7BxVyHEFpump
- GeckoTerminal pools: https://api.geckoterminal.com/api/v2/networks/solana/tokens/7jHGjfwer6d7eMjvPuHJdxpRxsQk7TDZ7BxVyHEFpump/pools?page=1
- GeckoTerminal token info: https://api.geckoterminal.com/api/v2/networks/solana/tokens/7jHGjfwer6d7eMjvPuHJdxpRxsQk7TDZ7BxVyHEFpump/info
- Solana RPC getTokenLargestAccounts: FAILED (HTTP 429 from https://api.mainnet-beta.solana.com: {"jsonrpc":"2.0","error":{"code": 429,"message":"Too many requests for a specific RPC call"}, "id": 1 } )
- CoinGecko category comparables (Pump.fun Ecosystem): https://pro-api.coingecko.com/api/v3/coins/markets?vs_currency=usd&category=pump-fun&order=market_cap_desc&per_page=5&page=1&sparkline=false

Market and on-chain DEX data by [CoinGecko](https://www.coingecko.com) / [GeckoTerminal](https://www.geckoterminal.com). On-chain account data via Solana JSON-RPC. Figures are snapshots at generation time and may be stale or incomplete; absence of a red flag is not proof of safety.

*Generated by TailScope. Research tooling, not financial advice.*
