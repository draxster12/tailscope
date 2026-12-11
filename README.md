# TailScope — Solana token due-diligence agent

**Give TailScope a Solana mint address. It writes you a 2-minute due-diligence memo in which every figure is traceable to its source — price, liquidity, holder concentration, mint/freeze authority, honeypot and developer-holding flags, buy/sell pressure, same-category comparables — ending in a red/yellow/green risk verdict.**

Built for the **Long Tail hackathon** (CoinGecko × Superteam), AI Agents track, during the 1–15 Dec 2026 build window. It is the "token due-diligence agent" idea from the track listing, built end to end: the long tail is exactly where due diligence is hardest — most tokens have no listing page, thin liquidity, and a mint authority nobody checked. TailScope checks all of it in one command, and says "not available from source" instead of inventing a number when data is missing.

![TailScope analysing a long-tail token](docs/screenshot-long-tail.png)

![TailScope demo mode (BONK)](docs/screenshot-bonk.png)

## Quick start

Requires Node.js ≥ 18. No dependencies to install.

```bash
git clone <this-repo>
cd tailscope

# Demo mode — analyses BONK, works immediately, no API key needed
node agent.js --demo

# Any Solana token by mint address
node agent.js DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263

# Or search CoinGecko by ticker/name (resolves to the Solana mint)
node agent.js --search jupiter
```

Each run prints a terminal summary and writes a Markdown memo to `memos/<symbol>-<date>.md` (override with `--out <path>`, skip with `--no-write`, or get the full structured report with `--json`).

### Sample output (real run, 11 Dec 2026)

```text
$ node agent.js 7jHGjfwer6d7eMjvPuHJdxpRxsQk7TDZ7BxVyHEFpump

TailScope — TwoStrangers (TWO)
Mint: 7jHGjfwer6d7eMjvPuHJdxpRxsQk7TDZ7BxVyHEFpump
Verdict: MODERATE RISK (risk score 32/100)

Price $0.00119 · MCap $1.17M · FDV $1.17M · DEX reserve $62.0K · 24h DEX volume $4.72M
Pools returned: 20 · top pool TWO / SOL ($97.4K) · buys/sells 24h 46,966/44,260
Mint authority: none · Freeze authority: none · Program: Token-2022

🟢 Mint authority renounced — Supply cannot be inflated by a mint authority.
🟢 No freeze authority — Token accounts cannot be frozen by an authority.
🟡 Token-2022 program (+5) — Token-2022 mints can carry extensions (transfer fees, hooks, etc.).
🟡 Modest liquidity (+5) — Effective DEX reserve is $204.1K.
🟡 Volume dwarfs liquidity (+8) — 24h volume $4.72M is 23.1x effective reserve — a churn/wash-trading pattern worth questioning.
🟢 Holder concentration looks distributed — Top 10 holders own 19.9% of supply (GeckoTerminal distribution).
🟡 Liquidity is less than a week old (+8) — Oldest returned pool created 2026-12-09T12:10:13Z.
🟢 Balanced order flow — 46,966 buys vs 44,260 sells in 24h across returned pools.
🟡 Extreme 24h price move (+6) — Price moved +68.7% in 24h.
🟢 Listed on CoinGecko — CoinGecko id "twostrangers", market-cap rank #2494.

Data by CoinGecko / GeckoTerminal + Solana RPC. Not financial advice.
```

Full generated memos are in [`examples/`](examples/) — [BONK](examples/bonk-memo.md) (major token, LOWER RISK 14/100) and a [long-tail pump.fun token](examples/long-tail-example-memo.md) (MODERATE RISK 32/100), both generated from live data on 11 Dec 2026.

## Setup

TailScope runs with **zero configuration** in free mode. Optional environment variables (see [`.env.example`](.env.example) — `cp .env.example .env` and fill it in, or export them in your shell; a `.env` file next to `agent.js` is loaded automatically, and shell variables win. Never commit a real key):

| Variable | Purpose |
|---|---|
| `COINGECKO_API_KEY` | Optional. Higher CoinGecko rate limits. Hackathon builders get complimentary Analyst access — claim it via the form on the [listing page](https://superteam.fun/earn/listing/long-tail-ai-agents-with-coingecko-data/) before 12 Dec 23:59 UTC. |
| `COINGECKO_PLAN` | `pro` (default; Analyst/Lite keys → `pro-api.coingecko.com`) or `demo` (free demo keys). |
| `SOLANA_RPC_URL` | Optional. Defaults to the public `https://api.mainnet-beta.solana.com`. Your own RPC provider avoids public rate limits (notably on `getTokenLargestAccounts`). |

The API key is read from the environment only — never hardcoded, never logged, never written to the memo.

## How CoinGecko API is used

CoinGecko data is the core of the product, in both modes:

- **CoinGecko REST API** (`/coins/solana/contract/{mint}`) — listing status, categories, market cap, FDV, all-venue volume, 24h/7d/30d price change, ATH distance, market-cap rank, links. A 404 is meaningful data: the memo flags "not listed on CoinGecko" instead of pretending otherwise.
- **CoinGecko search + coin platforms** (`/search`, `/coins/{id}`) — resolves a ticker/name to its Solana mint for `--search`.
- **CoinGecko categories + markets** (`/coins/categories/list`, `/coins/markets?category=…`) — same-category comparables table (top 5 by market cap) so a token's size is judged against its peers, not in a vacuum.
- **GeckoTerminal API** (CoinGecko's on-chain DEX data, `api.geckoterminal.com`, no key required) — this is what covers the true long tail: on-chain price, FDV, total DEX reserve, pool list with per-pool reserve/volume/buy-sell counts (normalised when the token is the quote side), oldest-pool age, holder count and distribution, GT score, honeypot flag, and developer holding percentage.

With an Analyst key the same code paths run against `pro-api.coingecko.com` at Analyst rate limits; without one it degrades gracefully to the public endpoint plus GeckoTerminal. Responses are cached for 5 minutes and retried with backoff on 429/5xx, so repeated runs don't burn quota. The example memos in [`examples/`](examples/) were generated with a complimentary Analyst key — their source footers cite `pro-api.coingecko.com` URLs, so judges can see exactly which endpoints produced each figure.

Data attribution: market and on-chain DEX data by [CoinGecko](https://www.coingecko.com) / [GeckoTerminal](https://www.geckoterminal.com), credited in every terminal summary and memo.

## How Solana is used

TailScope reads Solana mainnet state directly via JSON-RPC (read-only — no wallet connection, no signing, no transactions):

- **`getAccountInfo` (jsonParsed)** on the mint account — verifies the account really is a mint, and reads mint authority, freeze authority, decimals, supply, and whether it is SPL Token or Token-2022. A live mint authority is the single most important rug vector, and only the chain can answer it.
- **`getTokenLargestAccounts`** — top token-account concentration vs total supply, cross-checking GeckoTerminal's holder distribution. (The public RPC rate-limits this method hard; TailScope falls back to the GeckoTerminal distribution and labels which source each figure came from. Point `SOLANA_RPC_URL` at your own provider to get the on-chain read every time.)
- Address validation is done locally (base58 → exactly 32 bytes) before any network call.

## How the risk score works

Flags are deterministic rules over sourced figures (`src/analyze.js`, unit-tested offline). Points add up to a 0–100 score: live mint authority +20, honeypot +40, very thin liquidity (<$10K effective reserve) +25, top-10 holders >60% +18, brand-new liquidity (<1 day) +15, live freeze authority +10, and so on. Verdict bands: <25 LOWER RISK, <50 MODERATE, <75 ELEVATED, ≥75 HIGH. Missing data produces an explicit ⚪ "unknown" flag with points — never a silent pass. Every flag states the figure behind it, and every memo table has a Source column with the exact endpoint; the memo footer lists full source URLs.

## Architecture

```text
agent.js              CLI: arg parsing, orchestration, memo writing
src/coingecko.js      CoinGecko REST (keyed pro/demo + free mode), search, comparables
src/geckoterminal.js  GeckoTerminal token / pools / token-info (holders, honeypot, GT score)
src/solana.js         Solana JSON-RPC reads + base58 address validation
src/analyze.js        Pure risk-flag + scoring logic (no network, unit-tested)
src/memo.js           Markdown memo + terminal summary rendering
src/http.js           Fetch with timeout, 429/5xx backoff, 5-minute disk cache
test/                 node:test suite (offline fixtures)
examples/             Real memos generated from live data
```

Independent data reads run in parallel; any single source failing degrades that section to "unknown" with a warning, instead of aborting the report. The only hard errors are an invalid address, or a mint with neither an on-chain account nor any market data.

## Tests

```bash
npm test
```

Offline unit tests cover address validation, holder-concentration math, pool aggregation, a textbook-rug profile scoring HIGH RISK, a blue-chip profile scoring LOWER RISK, and missing-data handling.

## Limitations (honest list)

- **Not financial advice.** A low score means "no major red flags in these checks", not "safe". TailScope cannot detect social-engineering rugs, fake volume beyond the volume/liquidity heuristic, or off-chain team risk.
- Holder concentration from largest token accounts includes pool vaults and LP locks, so it is an upper bound; the memo labels it as such. GeckoTerminal's distribution is the fallback when public RPC rate-limits.
- Pool figures cover the first GeckoTerminal page (up to 20 pools); counts are labelled "returned pools", never "all pools". Buyers/sellers summed across pools may double-count.
- Token-2022 extensions (transfer fees, transfer hooks) are flagged but not enumerated.
- Token age (mint creation time) is not derivable from a single RPC read; oldest-pool creation is used as the liquidity-age proxy and labelled that way.
- Free-mode CoinGecko rate limits are low; the 5-minute cache and backoff keep normal use within them. An Analyst key removes this constraint.

## License

MIT. Market data by CoinGecko / GeckoTerminal; on-chain data via Solana JSON-RPC.
