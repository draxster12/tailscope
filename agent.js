#!/usr/bin/env node
// TailScope — Solana token due-diligence agent.
//
// Give it a Solana mint address (or a ticker/name to search). It gathers
// CoinGecko listing data, GeckoTerminal on-chain DEX data (liquidity, pools,
// trade pressure) and Solana RPC on-chain checks (mint/freeze authority,
// holder concentration), then writes a sourced due-diligence memo with
// red/yellow/green risk flags. Read-only: no wallet, no signing, no trades.
//
// Usage:
//   node agent.js <mint-address> [--out memo.md] [--json] [--no-cache]
//   node agent.js --search bonk
//   node agent.js --demo
import { existsSync, readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { coingeckoConfig, getCoinBySolanaContract, searchCoins, getSolanaMintForCoin, getCategories, getCategoryTop } from './src/coingecko.js';
import { getToken, getTokenInfo, getPools } from './src/geckoterminal.js';
import { DEFAULT_RPC, isValidSolanaAddress, getMintInfo, getLargestAccounts } from './src/solana.js';
import { aggregatePools, holderConcentration, buildFlags, riskScore, verdict } from './src/analyze.js';
import { renderMemo, renderTerminal } from './src/memo.js';

const DEMO_MINT = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263'; // BONK
const ROOT = dirname(fileURLToPath(import.meta.url));

// Load a local .env (next to agent.js) if present, so `cp .env.example .env`
// works as documented. Zero-dependency KEY=VALUE parsing; variables already
// set in the shell win. Values are never logged.
function loadDotEnv() {
  const path = join(ROOT, '.env');
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!m || line.trimStart().startsWith('#')) continue;
    const [, name, raw] = m;
    if (process.env[name] !== undefined) continue;
    process.env[name] = raw.replace(/^(['"])(.*)\1$/, '$2');
  }
}
loadDotEnv();

function parseArgs(argv) {
  const args = { mint: null, search: null, demo: false, json: false, out: null, noCache: false, noWrite: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--demo') args.demo = true;
    else if (a === '--json') args.json = true;
    else if (a === '--no-cache') args.noCache = true;
    else if (a === '--no-write') args.noWrite = true;
    else if (a === '--help' || a === '-h') args.help = true;
    else if (a === '--search') args.search = argv[++i];
    else if (a === '--out') args.out = argv[++i];
    else if (!a.startsWith('-') && !args.mint) args.mint = a;
    else throw new Error(`Unknown argument: ${a}`);
  }
  return args;
}

const HELP = `TailScope — Solana token due-diligence agent (CoinGecko + GeckoTerminal + Solana RPC)

Usage:
  node agent.js <mint-address>     Analyse a Solana token by mint address
  node agent.js --search <query>   Search CoinGecko by ticker/name, analyse best Solana match
  node agent.js --demo             Analyse BONK (well-known Solana token)

Options:
  --out <path>    Write the Markdown memo to <path> (default: memos/<symbol>-<date>.md)
  --no-write      Print only, don't write a memo file
  --json          Print the full report as JSON instead of the terminal summary
  --no-cache      Bypass the 5-minute response cache

Environment (shell variables, or a .env file next to agent.js — see .env.example):
  COINGECKO_API_KEY   Optional. Without it, free mode (GeckoTerminal + public CoinGecko).
  COINGECKO_PLAN      "pro" (default, Analyst/Lite keys) or "demo".
  SOLANA_RPC_URL      Optional. Defaults to https://api.mainnet-beta.solana.com

Read-only research tooling. Not financial advice.`;

async function resolveSearch(cfg, query, opts) {
  const { coins } = await searchCoins(cfg, query, opts);
  if (!coins.length) throw new Error(`No CoinGecko matches for "${query}". Try the mint address directly.`);
  for (const coin of coins) {
    const { mint, name, symbol } = await getSolanaMintForCoin(cfg, coin.id, opts);
    if (mint) {
      console.error(`Search "${query}" -> ${name} (${symbol}), Solana mint ${mint}`);
      return mint;
    }
  }
  throw new Error(`Found CoinGecko matches for "${query}" (${coins.map((c) => c.symbol).join(', ')}) but none has a Solana mint. Pass the mint address directly.`);
}

async function collect(mint, { noCache }) {
  const opts = { useCache: !noCache };
  const cfg = coingeckoConfig();
  const rpcUrl = process.env.SOLANA_RPC_URL?.trim() || DEFAULT_RPC;
  const sources = [];
  const note = (label, r) => { if (r?.source) sources.push(`${label}: ${r.source}${r.cached ? ' (cached ≤5 min)' : ''}`); };

  // Independent reads in parallel; each failure degrades to "unknown"
  // in the memo instead of aborting the whole report — except a mint that
  // does not exist on-chain AND has no market data, which is a hard error.
  const settle = async (label, promise) => {
    try { const r = await promise; note(label, r); return r; }
    catch (err) { console.error(`Warning: ${label} failed: ${err.message}`); sources.push(`${label}: FAILED (${err.message.replace(/\s+/g, ' ').slice(0, 160)})`); return null; }
  };

  const [cg, gt, gtInfo, poolsRes, mintInfo] = await Promise.all([
    settle('CoinGecko coin-by-contract', getCoinBySolanaContract(cfg, mint, opts)),
    settle('GeckoTerminal token', getToken(mint, opts)),
    settle('GeckoTerminal token info', getTokenInfo(mint, opts)),
    settle('GeckoTerminal pools', getPools(mint, opts)),
    settle('Solana RPC getAccountInfo', getMintInfo(rpcUrl, mint)),
  ]);

  const poolAgg = poolsRes ? aggregatePools(poolsRes.pools) : null;

  let holders = null;
  if (mintInfo?.isMint) {
    const largest = await settle('Solana RPC getTokenLargestAccounts', getLargestAccounts(rpcUrl, mint));
    const supplyUi = Number(mintInfo.supplyRaw) / 10 ** mintInfo.decimals;
    if (largest) holders = holderConcentration(largest.accounts, supplyUi);
  }

  // Same-category comparables when CoinGecko lists the token with a category.
  let comparables = null;
  if (cg?.listed && cg.categories?.length) {
    try {
      const { categories } = await getCategories(cfg, opts);
      const match = categories.find((c) => cg.categories.includes(c.name));
      if (match) {
        const top = await getCategoryTop(cfg, match.category_id, { limit: 5, ...opts });
        note(`CoinGecko category comparables (${match.name})`, top);
        comparables = { categoryName: match.name, coins: top.coins };
      }
    } catch (err) {
      console.error(`Warning: category comparables failed: ${err.message}`);
    }
  }

  const name = cg?.name ?? gt?.name ?? null;
  const symbol = cg?.symbol ?? gt?.symbol ?? null;
  const flags = buildFlags({ mintInfo, gt: gt?.found ? gt : null, gtInfo: gtInfo?.found ? gtInfo : null, poolAgg, holders, cg });
  const score = riskScore(flags);

  return {
    mint, name, symbol,
    generatedAt: new Date().toISOString(),
    coingeckoMode: cfg.mode,
    cg, gt, gtInfo, mintInfo, poolAgg, holders, comparables,
    flags, score, verdict: verdict(score), sources,
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || (!args.mint && !args.search && !args.demo)) {
    console.log(HELP);
    process.exit(args.help ? 0 : 1);
  }
  const cfg = coingeckoConfig();
  let mint = args.demo ? DEMO_MINT : args.mint;
  if (args.search) mint = await resolveSearch(cfg, args.search, { useCache: !args.noCache });

  if (!isValidSolanaAddress(mint)) {
    console.error(`Error: "${mint}" is not a valid Solana address (base58, 32 bytes).`);
    process.exit(2);
  }

  const report = await collect(mint, args);

  const nothingFound = !report.mintInfo?.exists && !report.gt?.found && !report.cg?.listed;
  if (nothingFound) {
    console.error(`Error: no on-chain mint account and no market data found for ${mint}. Check the address.`);
    process.exit(3);
  }

  if (args.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(renderTerminal(report));
  }

  if (!args.noWrite) {
    const date = report.generatedAt.slice(0, 10);
    const slug = (report.symbol ?? 'token').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const outPath = args.out ?? join(ROOT, 'memos', `${slug}-${date}.md`);
    await mkdir(dirname(outPath), { recursive: true });
    await writeFile(outPath, renderMemo(report));
    console.error(`Memo written to ${outPath}`);
  }
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
