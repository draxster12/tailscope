// Risk analysis: turns sourced metrics into red/yellow/green flags and an
// overall risk score (0 = lowest risk, 100 = highest). Pure functions —
// unit-tested offline, no network. Every flag states the figure behind it;
// nothing here invents data. Missing data produces an explicit "unknown"
// flag rather than a silent pass.

export const fmtUsd = (n) => {
  if (n === null || n === undefined || !Number.isFinite(n)) return 'n/a';
  const abs = Math.abs(n);
  if (abs >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  if (abs >= 1) return `$${n.toFixed(2)}`;
  if (abs === 0) return '$0';
  return `$${n.toPrecision(3)}`;
};

export const fmtPct = (n, digits = 1) =>
  n === null || n === undefined || !Number.isFinite(n) ? 'n/a' : `${n >= 0 ? '+' : ''}${n.toFixed(digits)}%`;

export const fmtNum = (n) =>
  n === null || n === undefined || !Number.isFinite(n) ? 'n/a' : Math.round(n).toLocaleString('en-US');

/**
 * Aggregate pool-level figures. `pools` is GeckoTerminal page 1 (≤20 pools),
 * so counts are labelled "returned pools", never "all pools".
 */
export function aggregatePools(pools) {
  if (!pools?.length) return null;
  const sum = (k) => pools.reduce((acc, p) => acc + (p[k] ?? 0), 0);
  const sortedByReserve = [...pools].sort((a, b) => (b.reserveUsd ?? 0) - (a.reserveUsd ?? 0));
  const created = pools.map((p) => p.createdAt).filter(Boolean).sort();
  return {
    returnedCount: pools.length,
    topPool: sortedByReserve[0],
    top3ReserveUsd: sortedByReserve.slice(0, 3).reduce((a, p) => a + (p.reserveUsd ?? 0), 0),
    buys24h: sum('buys24h'),
    sells24h: sum('sells24h'),
    buyers24h: sum('buyers24h'),
    sellers24h: sum('sellers24h'),
    oldestPoolCreatedAt: created[0] ?? null,
    newestPoolCreatedAt: created[created.length - 1] ?? null,
  };
}

/** Holder concentration from largest token accounts vs total supply. */
export function holderConcentration(largestAccounts, totalSupplyUi) {
  if (!largestAccounts?.length || !totalSupplyUi) return null;
  const pct = (n) => largestAccounts.slice(0, n)
    .reduce((acc, a) => acc + (a.uiAmount ?? 0), 0) / totalSupplyUi * 100;
  return {
    top1Pct: pct(1), top5Pct: pct(5), top10Pct: pct(10),
    accountsReturned: largestAccounts.length,
    largest: largestAccounts.slice(0, 10),
  };
}

const flag = (level, points, title, detail) => ({ level, points, title, detail });

/**
 * Build risk flags from the collected metrics object.
 * metrics: { mintInfo, gt, poolAgg, holders, cg }
 */
export function buildFlags(metrics) {
  const flags = [];
  const { mintInfo, gt, gtInfo, poolAgg, holders, cg } = metrics;

  // --- On-chain authority (Solana RPC) ---
  if (mintInfo?.isMint) {
    if (mintInfo.mintAuthority) {
      flags.push(flag('red', 20, 'Mint authority is live',
        `Mint authority ${mintInfo.mintAuthority} can create new supply at any time.`));
    } else {
      flags.push(flag('green', 0, 'Mint authority renounced', 'Supply cannot be inflated by a mint authority.'));
    }
    if (mintInfo.freezeAuthority) {
      flags.push(flag('yellow', 10, 'Freeze authority is live',
        `Freeze authority ${mintInfo.freezeAuthority} can freeze token accounts, which can block selling.`));
    } else {
      flags.push(flag('green', 0, 'No freeze authority', 'Token accounts cannot be frozen by an authority.'));
    }
    if (mintInfo.program === 'Token-2022') {
      flags.push(flag('yellow', 5, 'Token-2022 program',
        'Token-2022 mints can carry extensions (transfer fees, hooks, etc.). This check does not enumerate extensions — verify before trading.'));
    }
  } else {
    flags.push(flag('unknown', 10, 'Mint account not verified',
      'Could not confirm mint/freeze authority on-chain. Treat authority risk as unknown.'));
  }

  // --- Honeypot / developer holding (GeckoTerminal token info) ---
  if (gtInfo?.isHoneypot === 'yes') {
    flags.push(flag('red', 40, 'Flagged as honeypot',
      'GeckoTerminal marks this token as a honeypot (buyable, not sellable). Do not touch.'));
  }
  if (gtInfo?.developerHoldingPct != null && gtInfo.developerHoldingPct > 20) {
    flags.push(flag('red', 15, 'Developer holds a large share',
      `Developer wallet holds ${gtInfo.developerHoldingPct.toFixed(1)}% of supply (GeckoTerminal).`));
  } else if (gtInfo?.developerHoldingPct != null && gtInfo.developerHoldingPct > 10) {
    flags.push(flag('yellow', 8, 'Developer holding is material',
      `Developer wallet holds ${gtInfo.developerHoldingPct.toFixed(1)}% of supply (GeckoTerminal).`));
  }
  if (gtInfo?.holderCount != null && gtInfo.holderCount < 100) {
    flags.push(flag('red', 12, 'Almost no holders',
      `Only ${fmtNum(gtInfo.holderCount)} holders (GeckoTerminal).`));
  } else if (gtInfo?.holderCount != null && gtInfo.holderCount < 1000) {
    flags.push(flag('yellow', 6, 'Small holder base',
      `${fmtNum(gtInfo.holderCount)} holders (GeckoTerminal).`));
  }

  // --- Liquidity (GeckoTerminal) ---
  // GT's token-level total reserve and per-pool reserves don't always agree;
  // use the larger of the reported total and the top-3 pools sum, and say so.
  const reserve = Math.max(gt?.totalReserveUsd ?? 0, poolAgg?.top3ReserveUsd ?? 0) || null;
  if (reserve === null) {
    flags.push(flag('unknown', 15, 'Liquidity unknown', 'No DEX reserve data returned for this token.'));
  } else if (reserve < 10_000) {
    flags.push(flag('red', 25, 'Very thin liquidity',
      `Effective DEX reserve is ${fmtUsd(reserve)}. Small trades can move the price violently, and exiting may be impossible.`));
  } else if (reserve < 100_000) {
    flags.push(flag('yellow', 12, 'Thin liquidity',
      `Effective DEX reserve is ${fmtUsd(reserve)}. Expect large slippage beyond small trade sizes.`));
  } else if (reserve < 1_000_000) {
    flags.push(flag('yellow', 5, 'Modest liquidity', `Effective DEX reserve is ${fmtUsd(reserve)}.`));
  } else {
    flags.push(flag('green', 0, 'Deep liquidity', `Effective DEX reserve is ${fmtUsd(reserve)}.`));
  }

  // --- Volume vs liquidity (wash-trading / churn signal) ---
  if (gt?.volume24hUsd != null && reserve) {
    const ratio = gt.volume24hUsd / reserve;
    if (ratio > 10) {
      flags.push(flag('yellow', 8, 'Volume dwarfs liquidity',
        `24h volume ${fmtUsd(gt.volume24hUsd)} is ${ratio.toFixed(1)}x effective reserve — a churn/wash-trading pattern worth questioning.`));
    } else if (ratio > 3) {
      flags.push(flag('yellow', 4, 'High volume-to-liquidity ratio',
        `24h volume is ${ratio.toFixed(1)}x effective reserve.`));
    }
  }

  // --- Holder concentration ---
  // Primary: Solana RPC largest accounts (on-chain, includes pool vaults).
  // Fallback: GeckoTerminal holder distribution (public RPC rate-limits
  // getTokenLargestAccounts hard, so the fallback is the common path).
  const gtTop10 = gtInfo?.holderDistribution?.top10Pct ?? null;
  if (!holders && gtTop10 !== null) {
    if (gtTop10 > 60) {
      flags.push(flag('red', 18, 'Extreme holder concentration',
        `Top 10 holders own ${gtTop10.toFixed(1)}% of supply (GeckoTerminal distribution).`));
    } else if (gtTop10 > 40) {
      flags.push(flag('yellow', 10, 'High holder concentration',
        `Top 10 holders own ${gtTop10.toFixed(1)}% of supply (GeckoTerminal distribution).`));
    } else if (gtTop10 > 25) {
      flags.push(flag('yellow', 5, 'Moderate holder concentration',
        `Top 10 holders own ${gtTop10.toFixed(1)}% of supply (GeckoTerminal distribution).`));
    } else {
      flags.push(flag('green', 0, 'Holder concentration looks distributed',
        `Top 10 holders own ${gtTop10.toFixed(1)}% of supply (GeckoTerminal distribution).`));
    }
  } else if (!holders) {
    flags.push(flag('unknown', 8, 'Holder concentration unknown',
      'Neither RPC largest-account data nor GeckoTerminal distribution was available.'));
  } else if (holders.top10Pct > 60) {
    flags.push(flag('red', 18, 'Extreme holder concentration',
      `Top 10 token accounts hold ${holders.top10Pct.toFixed(1)}% of supply (top 1: ${holders.top1Pct.toFixed(1)}%). Note: pool vaults/LP accounts are included, so this is an upper bound.`));
  } else if (holders.top10Pct > 40) {
    flags.push(flag('yellow', 10, 'High holder concentration',
      `Top 10 token accounts hold ${holders.top10Pct.toFixed(1)}% of supply (includes pool vaults; upper bound).`));
  } else if (holders.top10Pct > 25) {
    flags.push(flag('yellow', 5, 'Moderate holder concentration',
      `Top 10 token accounts hold ${holders.top10Pct.toFixed(1)}% of supply (includes pool vaults; upper bound).`));
  } else {
    flags.push(flag('green', 0, 'Holder concentration looks distributed',
      `Top 10 token accounts hold ${holders.top10Pct.toFixed(1)}% of supply (includes pool vaults; upper bound).`));
  }

  // --- Pool age (GeckoTerminal) ---
  if (poolAgg?.oldestPoolCreatedAt) {
    const ageDays = (Date.now() - Date.parse(poolAgg.oldestPoolCreatedAt)) / 86_400_000;
    if (ageDays < 1) {
      flags.push(flag('red', 15, 'Liquidity is brand new',
        `Oldest returned pool was created ${poolAgg.oldestPoolCreatedAt} (<1 day ago). New pools carry the highest rug/scam base rate.`));
    } else if (ageDays < 7) {
      flags.push(flag('yellow', 8, 'Liquidity is less than a week old',
        `Oldest returned pool created ${poolAgg.oldestPoolCreatedAt}.`));
    } else if (ageDays < 30) {
      flags.push(flag('yellow', 3, 'Liquidity under a month old',
        `Oldest returned pool created ${poolAgg.oldestPoolCreatedAt}.`));
    } else {
      flags.push(flag('green', 0, 'Established liquidity',
        `Oldest returned pool created ${poolAgg.oldestPoolCreatedAt} (${Math.floor(ageDays)} days ago).`));
    }
  }

  // --- Buy/sell pressure (GeckoTerminal, returned pools) ---
  if (poolAgg && (poolAgg.buys24h + poolAgg.sells24h) > 0) {
    const total = poolAgg.buys24h + poolAgg.sells24h;
    const buyShare = poolAgg.buys24h / total * 100;
    if (total < 20) {
      flags.push(flag('yellow', 6, 'Almost no trading activity',
        `Only ${fmtNum(total)} buy+sell transactions in 24h across returned pools.`));
    } else if (buyShare < 35) {
      flags.push(flag('yellow', 6, 'Sell-heavy order flow',
        `${fmtNum(poolAgg.sells24h)} sells vs ${fmtNum(poolAgg.buys24h)} buys in 24h across returned pools (${buyShare.toFixed(0)}% buys).`));
    } else if (buyShare > 65) {
      flags.push(flag('yellow', 3, 'Buy-heavy order flow',
        `${fmtNum(poolAgg.buys24h)} buys vs ${fmtNum(poolAgg.sells24h)} sells in 24h across returned pools (${buyShare.toFixed(0)}% buys) — momentum can reverse fast in thin books.`));
    } else {
      flags.push(flag('green', 0, 'Balanced order flow',
        `${fmtNum(poolAgg.buys24h)} buys vs ${fmtNum(poolAgg.sells24h)} sells in 24h across returned pools.`));
    }
  }

  // --- FDV vs market cap gap (unlock/inflation overhang) ---
  const fdv = cg?.fdvUsd ?? gt?.fdvUsd ?? null;
  const mcap = cg?.marketCapUsd ?? gt?.marketCapUsd ?? null;
  if (fdv && mcap && mcap > 0) {
    const ratio = fdv / mcap;
    if (ratio > 5) {
      flags.push(flag('yellow', 8, 'Large FDV overhang',
        `FDV ${fmtUsd(fdv)} is ${ratio.toFixed(1)}x market cap ${fmtUsd(mcap)} — most supply is not yet in the float.`));
    } else if (ratio > 2) {
      flags.push(flag('yellow', 4, 'Noticeable FDV overhang',
        `FDV is ${ratio.toFixed(1)}x market cap.`));
    }
  }

  // --- Price extremes (CoinGecko if listed, else top pool) ---
  const change24h = cg?.priceChange24hPct ?? poolAgg?.topPool?.priceChange24hPct ?? null;
  if (change24h !== null && Math.abs(change24h) > 50) {
    flags.push(flag('yellow', 6, 'Extreme 24h price move',
      `Price moved ${fmtPct(change24h)} in 24h. Moves this size in long-tail tokens frequently retrace.`));
  }
  if (cg?.athChangePct != null && cg.athChangePct < -90) {
    flags.push(flag('yellow', 4, 'Down >90% from all-time high',
      `Price is ${fmtPct(cg.athChangePct)} from its CoinGecko ATH (${fmtUsd(cg.athUsd)}).`));
  }

  // --- Listing status ---
  if (cg && !cg.listed) {
    flags.push(flag('yellow', 5, 'Not listed on CoinGecko',
      'No CoinGecko listing found for this mint. Normal for true long-tail tokens, but it means less third-party scrutiny and no category comparables.'));
  } else if (cg?.listed) {
    flags.push(flag('green', 0, 'Listed on CoinGecko',
      `CoinGecko id "${cg.id}"${cg.marketCapRank ? `, market-cap rank #${cg.marketCapRank}` : ''}.`));
  }

  return flags;
}

export function riskScore(flags) {
  return Math.min(100, flags.reduce((acc, f) => acc + f.points, 0));
}

export function verdict(score) {
  if (score < 25) return { label: 'LOWER RISK', summary: 'No major red flags in the checks performed. This is not a safety guarantee — see limitations.' };
  if (score < 50) return { label: 'MODERATE RISK', summary: 'Some yellow flags. Size and slippage discipline matter; read each flag before acting.' };
  if (score < 75) return { label: 'ELEVATED RISK', summary: 'Multiple material risks. Only proceed with eyes open and money you can afford to lose entirely.' };
  return { label: 'HIGH RISK', summary: 'Severe red flags (authority, liquidity, concentration, or age). The default answer should be no.' };
}
