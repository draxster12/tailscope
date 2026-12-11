// Memo rendering: a 2-minute Markdown due-diligence memo plus a compact
// terminal summary. Every figure carries its source; unavailable data is
// stated as unavailable, never filled in.
import { fmtUsd, fmtPct, fmtNum } from './analyze.js';

const LEVEL_ICON = { red: '🔴', yellow: '🟡', green: '🟢', unknown: '⚪' };
const na = 'not available from source';

function row(label, value, source) {
  return `| ${label} | ${value ?? na} | ${source} |`;
}

export function renderMemo(report) {
  const { mint, name, symbol, generatedAt, cg, gt, gtInfo, mintInfo, poolAgg, holders, comparables, flags, score, verdict } = report;
  const title = `${name ?? 'Unknown token'}${symbol ? ` (${symbol})` : ''}`;
  const lines = [];

  lines.push(`# TailScope due-diligence memo — ${title}`);
  lines.push('');
  lines.push(`- **Mint:** \`${mint}\``);
  lines.push(`- **Generated:** ${generatedAt} (UTC) — a point-in-time snapshot; figures move.`);
  lines.push(`- **Verdict: ${verdict.label} (risk score ${score}/100)** — ${verdict.summary}`);
  lines.push('');
  lines.push('> Research tooling, not financial advice. Verify independently before risking money.');
  lines.push('');

  lines.push('## Risk flags');
  lines.push('');
  for (const f of flags) {
    lines.push(`- ${LEVEL_ICON[f.level]} **${f.title}**${f.points ? ` (+${f.points})` : ''} — ${f.detail}`);
  }
  lines.push('');

  lines.push('## Market data');
  lines.push('');
  lines.push('| Metric | Value | Source |');
  lines.push('|---|---|---|');
  lines.push(row('Price', gt?.priceUsd != null ? fmtUsd(gt.priceUsd) : null, 'GeckoTerminal token endpoint'));
  if (cg?.listed) lines.push(row('Price (CoinGecko)', cg.priceUsd != null ? fmtUsd(cg.priceUsd) : null, 'CoinGecko coin-by-contract'));
  lines.push(row('Market cap', (cg?.marketCapUsd ?? gt?.marketCapUsd) != null ? fmtUsd(cg?.marketCapUsd ?? gt?.marketCapUsd) : null,
    cg?.marketCapUsd != null ? 'CoinGecko' : 'GeckoTerminal'));
  lines.push(row('FDV', (cg?.fdvUsd ?? gt?.fdvUsd) != null ? fmtUsd(cg?.fdvUsd ?? gt?.fdvUsd) : null,
    cg?.fdvUsd != null ? 'CoinGecko' : 'GeckoTerminal'));
  lines.push(row('24h volume (DEX)', gt?.volume24hUsd != null ? fmtUsd(gt.volume24hUsd) : null, 'GeckoTerminal token endpoint'));
  if (cg?.listed) lines.push(row('24h volume (all venues)', cg.volume24hUsd != null ? fmtUsd(cg.volume24hUsd) : null, 'CoinGecko'));
  const change24h = cg?.priceChange24hPct ?? poolAgg?.topPool?.priceChange24hPct ?? null;
  lines.push(row('Price change 24h', change24h != null ? fmtPct(change24h) : null,
    cg?.priceChange24hPct != null ? 'CoinGecko' : 'GeckoTerminal top pool'));
  if (cg?.listed) {
    lines.push(row('Price change 7d / 30d',
      `${cg.priceChange7dPct != null ? fmtPct(cg.priceChange7dPct) : na} / ${cg.priceChange30dPct != null ? fmtPct(cg.priceChange30dPct) : na}`, 'CoinGecko'));
    lines.push(row('All-time high', cg.athUsd != null ? `${fmtUsd(cg.athUsd)} (${fmtPct(cg.athChangePct)} from ATH)` : null, 'CoinGecko'));
    lines.push(row('Market-cap rank', cg.marketCapRank != null ? `#${cg.marketCapRank}` : null, 'CoinGecko'));
    lines.push(row('Categories', cg.categories?.length ? cg.categories.join(', ') : null, 'CoinGecko'));
  } else {
    lines.push(row('CoinGecko listing', 'not listed', 'CoinGecko coin-by-contract (404)'));
  }
  lines.push('');

  lines.push('## Liquidity & trading (GeckoTerminal)');
  lines.push('');
  lines.push('| Metric | Value | Source |');
  lines.push('|---|---|---|');
  lines.push(row('Total DEX reserve (reported)', gt?.totalReserveUsd != null ? fmtUsd(gt.totalReserveUsd) : null, 'GeckoTerminal token endpoint'));
  if (poolAgg) {
    lines.push(row('Pools returned (page 1)', String(poolAgg.returnedCount), 'GeckoTerminal pools endpoint'));
    lines.push(row('Top pool', `${poolAgg.topPool.name} — ${fmtUsd(poolAgg.topPool.reserveUsd)} reserve`, 'GeckoTerminal pools endpoint'));
    lines.push(row('Top-3 pools reserve', fmtUsd(poolAgg.top3ReserveUsd), 'GeckoTerminal pools endpoint (computed)'));
    lines.push(row('Oldest returned pool created', poolAgg.oldestPoolCreatedAt, 'GeckoTerminal pools endpoint'));
    lines.push(row('Buys / sells 24h (returned pools)', `${fmtNum(poolAgg.buys24h)} / ${fmtNum(poolAgg.sells24h)}`, 'GeckoTerminal pools endpoint (computed; inverted where token is quote side)'));
    lines.push(row('Buyers / sellers 24h (returned pools)', `${fmtNum(poolAgg.buyers24h)} / ${fmtNum(poolAgg.sellers24h)}`, 'GeckoTerminal pools endpoint (computed; may double-count across pools)'));
  } else {
    lines.push(row('Pools', 'no pools returned', 'GeckoTerminal pools endpoint'));
  }
  lines.push('');

  lines.push('## On-chain checks (Solana RPC)');
  lines.push('');
  lines.push('| Check | Value | Source |');
  lines.push('|---|---|---|');
  if (mintInfo?.isMint) {
    lines.push(row('Token program', mintInfo.program, 'Solana RPC getAccountInfo'));
    lines.push(row('Decimals', String(mintInfo.decimals), 'Solana RPC getAccountInfo'));
    lines.push(row('Mint authority', mintInfo.mintAuthority ?? 'none (renounced)', 'Solana RPC getAccountInfo'));
    lines.push(row('Freeze authority', mintInfo.freezeAuthority ?? 'none', 'Solana RPC getAccountInfo'));
  } else {
    lines.push(row('Mint account', mintInfo?.exists ? 'exists but not a mint account' : 'not found', 'Solana RPC getAccountInfo'));
  }
  if (holders) {
    lines.push(row('Top 1 / 5 / 10 accounts share of supply',
      `${holders.top1Pct.toFixed(1)}% / ${holders.top5Pct.toFixed(1)}% / ${holders.top10Pct.toFixed(1)}%`,
      'Solana RPC getTokenLargestAccounts (includes pool vaults — upper bound)'));
  } else {
    lines.push(row('Holder concentration', null, 'Solana RPC getTokenLargestAccounts'));
  }
  lines.push(row('Holder count', gtInfo?.holderCount != null ? fmtNum(gtInfo.holderCount) : null, 'GeckoTerminal token info'));
  if (gtInfo?.holderDistribution?.top10Pct != null) {
    const d = gtInfo.holderDistribution;
    lines.push(row('Holder distribution (top10 / 11-20 / 21-40 / rest)',
      `${d.top10Pct.toFixed(1)}% / ${d.pct11to20?.toFixed(1) ?? 'n/a'}% / ${d.pct21to40?.toFixed(1) ?? 'n/a'}% / ${d.restPct?.toFixed(1) ?? 'n/a'}%`,
      `GeckoTerminal token info${d.lastUpdated ? ` (updated ${d.lastUpdated})` : ''}`));
  }
  if (gtInfo?.gtScore != null) lines.push(row('GeckoTerminal GT score', `${gtInfo.gtScore.toFixed(1)}/100${gtInfo.gtVerified ? ' (verified)' : ''}`, 'GeckoTerminal token info'));
  if (gtInfo?.isHoneypot) lines.push(row('Honeypot flag', gtInfo.isHoneypot, 'GeckoTerminal token info'));
  if (gtInfo?.developerHoldingPct != null) lines.push(row('Developer holding', `${gtInfo.developerHoldingPct.toFixed(2)}% of supply`, 'GeckoTerminal token info'));
  lines.push(row('Token age (mint creation)', null, 'not derivable from a single RPC read; oldest pool date above is the liquidity-age proxy'));
  lines.push('');

  if (comparables?.coins?.length) {
    lines.push(`## Same-category comparables (${comparables.categoryName}, by market cap)`);
    lines.push('');
    lines.push('| Token | Price | Market cap | 24h volume | 24h change |');
    lines.push('|---|---|---|---|---|');
    for (const c of comparables.coins) {
      lines.push(`| ${c.name} (${c.symbol}) | ${fmtUsd(c.priceUsd)} | ${fmtUsd(c.marketCapUsd)} | ${fmtUsd(c.volume24hUsd)} | ${fmtPct(c.priceChange24hPct)} |`);
    }
    lines.push('');
    lines.push('Source: CoinGecko coins/markets, category filter.');
    lines.push('');
  }

  if (gtInfo?.description || cg?.homepage || gtInfo?.websites?.length) {
    lines.push('## Project links & description');
    lines.push('');
    if (gtInfo?.description) lines.push(`> ${gtInfo.description.replace(/\s+/g, ' ').slice(0, 400)}`);
    const links = [...new Set([...(gtInfo?.websites ?? []), cg?.homepage].filter(Boolean))];
    if (links.length) lines.push(`- Websites: ${links.join(' · ')}`);
    const twitter = gtInfo?.twitterHandle || cg?.twitter;
    if (twitter) lines.push(`- X/Twitter: @${twitter}`);
    if (gtInfo?.telegramHandle) lines.push(`- Telegram: @${gtInfo.telegramHandle}`);
    lines.push('- Source: GeckoTerminal token info / CoinGecko listing. Unverified — treat as project claims.');
    lines.push('');
  }

  lines.push('## Sources & attribution');
  lines.push('');
  for (const s of report.sources) lines.push(`- ${s}`);
  lines.push('');
  lines.push('Market and on-chain DEX data by [CoinGecko](https://www.coingecko.com) / [GeckoTerminal](https://www.geckoterminal.com). On-chain account data via Solana JSON-RPC. Figures are snapshots at generation time and may be stale or incomplete; absence of a red flag is not proof of safety.');
  lines.push('');
  lines.push('*Generated by TailScope. Research tooling, not financial advice.*');
  lines.push('');
  return lines.join('\n');
}

export function renderTerminal(report) {
  const { mint, name, symbol, gt, cg, poolAgg, holders, mintInfo, flags, score, verdict } = report;
  const lines = [];
  lines.push(`TailScope — ${name ?? 'Unknown token'}${symbol ? ` (${symbol})` : ''}`);
  lines.push(`Mint: ${mint}`);
  lines.push(`Verdict: ${verdict.label} (risk score ${score}/100)`);
  lines.push('');
  lines.push(`Price ${fmtUsd(gt?.priceUsd)} · MCap ${fmtUsd(cg?.marketCapUsd ?? gt?.marketCapUsd)} · FDV ${fmtUsd(cg?.fdvUsd ?? gt?.fdvUsd)} · DEX reserve ${fmtUsd(gt?.totalReserveUsd)} · 24h DEX volume ${fmtUsd(gt?.volume24hUsd)}`);
  if (poolAgg) lines.push(`Pools returned: ${poolAgg.returnedCount} · top pool ${poolAgg.topPool.name} (${fmtUsd(poolAgg.topPool.reserveUsd)}) · buys/sells 24h ${fmtNum(poolAgg.buys24h)}/${fmtNum(poolAgg.sells24h)}`);
  if (mintInfo?.isMint) lines.push(`Mint authority: ${mintInfo.mintAuthority ?? 'none'} · Freeze authority: ${mintInfo.freezeAuthority ?? 'none'} · Program: ${mintInfo.program}`);
  if (holders) lines.push(`Top10 accounts: ${holders.top10Pct.toFixed(1)}% of supply (incl. pool vaults)`);
  lines.push('');
  for (const f of flags) lines.push(`${LEVEL_ICON[f.level]} ${f.title}${f.points ? ` (+${f.points})` : ''} — ${f.detail}`);
  lines.push('');
  lines.push('Data by CoinGecko / GeckoTerminal + Solana RPC. Not financial advice.');
  return lines.join('\n');
}
