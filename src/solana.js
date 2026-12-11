// Solana on-chain reads via JSON-RPC. Read-only: no wallet, no signing,
// no transactions. Defaults to the public mainnet-beta endpoint.
import { postJson } from './http.js';

export const DEFAULT_RPC = 'https://api.mainnet-beta.solana.com';
const TOKEN_PROGRAM = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
const TOKEN_2022_PROGRAM = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';

const BASE58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

/** Decode base58 to bytes; returns null on any invalid character. */
export function base58Decode(str) {
  const bytes = [0];
  for (const ch of str) {
    const idx = BASE58.indexOf(ch);
    if (idx === -1) return null;
    let carry = idx;
    for (let i = 0; i < bytes.length; i++) {
      carry += bytes[i] * 58;
      bytes[i] = carry & 0xff;
      carry >>= 8;
    }
    while (carry) { bytes.push(carry & 0xff); carry >>= 8; }
  }
  // Leading '1's are leading zero bytes.
  for (let i = 0; i < str.length && str[i] === '1'; i++) bytes.push(0);
  return Uint8Array.from(bytes.reverse());
}

/** A valid Solana address decodes to exactly 32 bytes. */
export function isValidSolanaAddress(addr) {
  if (typeof addr !== 'string' || addr.length < 32 || addr.length > 44) return false;
  const decoded = base58Decode(addr);
  return decoded !== null && decoded.length === 32;
}

async function rpc(rpcUrl, method, params, retries) {
  const { data, source, fetchedAt } = await postJson(rpcUrl, {
    jsonrpc: '2.0', id: 1, method, params,
  }, retries !== undefined ? { retries } : {});
  if (data.error) {
    const err = new Error(`Solana RPC ${method} error: ${data.error.message ?? JSON.stringify(data.error)}`);
    err.rpcError = data.error;
    throw err;
  }
  return { result: data.result, source: `${source} (${method})`, fetchedAt };
}

/**
 * Mint account facts: mint/freeze authority, supply, decimals, program.
 * Returns null when the account does not exist or is not a mint.
 */
export async function getMintInfo(rpcUrl, mint) {
  const { result, source, fetchedAt } = await rpc(rpcUrl, 'getAccountInfo', [
    mint, { encoding: 'jsonParsed' },
  ]);
  const value = result?.value;
  if (!value) return { exists: false, source, fetchedAt };
  const parsed = value.data?.parsed;
  const program = value.owner === TOKEN_2022_PROGRAM ? 'Token-2022'
    : value.owner === TOKEN_PROGRAM ? 'SPL Token' : value.owner;
  if (!parsed || parsed.type !== 'mint') {
    return { exists: true, isMint: false, program, owner: value.owner, source, fetchedAt };
  }
  const info = parsed.info;
  return {
    exists: true,
    isMint: true,
    program,
    decimals: info.decimals,
    supplyRaw: info.supply,
    mintAuthority: info.mintAuthority ?? null,
    freezeAuthority: info.freezeAuthority ?? null,
    isInitialized: info.isInitialized,
    source,
    fetchedAt,
  };
}

/**
 * Largest token accounts (up to 20). NOTE: these are token *accounts*, not
 * people — pool vaults, LP locks and exchange wallets appear here, so the
 * memo labels concentration as an upper bound, not "whale ownership".
 */
export async function getLargestAccounts(rpcUrl, mint) {
  const { result, source, fetchedAt } = await rpc(rpcUrl, 'getTokenLargestAccounts', [mint], 1);
  const accounts = (result?.value ?? []).map((a) => ({
    address: a.address,
    uiAmount: a.uiAmount,
    uiAmountString: a.uiAmountString,
  }));
  return { accounts, source, fetchedAt };
}
