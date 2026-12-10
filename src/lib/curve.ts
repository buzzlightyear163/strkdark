import { CURVE } from '../config'
import type { Trade } from './types'

// Price model for the bonding curve. Market cap grows from START_MCAP to the
// graduation cap as the curve supply sells out. The real contract will expose
// the same numbers; the frontend only needs price(sold) and its inverse.
export const START_MCAP = 4_500

export function mcapAt(sold: number): number {
  const f = Math.max(0, Math.min(1, sold / CURVE.curveSupply))
  return START_MCAP * Math.pow(CURVE.graduationUsd / START_MCAP, f)
}

export function priceAt(sold: number): number {
  return mcapAt(sold) / CURVE.supply
}

// Tokens received for spending `usd` when `sold` tokens are already out.
// Integrates the price curve in small slices so big buys pay the slope.
export function tokensForUsd(sold: number, usd: number): number {
  let left = usd
  let s = sold
  const slice = CURVE.curveSupply / 4000
  while (left > 0 && s < CURVE.curveSupply) {
    const p = priceAt(s)
    const cost = p * slice
    if (cost >= left) {
      s += left / p
      left = 0
    } else {
      s += slice
      left -= cost
    }
  }
  return s - sold
}

export function usdForTokens(sold: number, tokens: number): number {
  let left = tokens
  let s = sold
  let usd = 0
  const slice = CURVE.curveSupply / 4000
  while (left > 0 && s > 0) {
    const take = Math.min(slice, left, s)
    s -= take
    usd += priceAt(s) * take
    left -= take
  }
  return usd
}

// Bundle meter. Uses only public curve data: when buys landed and how big
// they were. Buyers stay private; clustering of size and timing does not.
export interface BundleReading {
  score: number // 0..100
  earlyShare: number // share of bought tokens in the first 2 minutes
  clusterShare: number // share bought in buys landing within 2s of another buy
  label: 'clean' | 'watch' | 'heavy'
}

export function readBundle(trades: Trade[], createdAt: number): BundleReading {
  const buys = trades.filter((t) => t.side === 'buy' && t.actor !== 'dev').sort((a, b) => a.at - b.at)
  const total = buys.reduce((s, t) => s + t.tokens, 0)
  if (!total) return { score: 0, earlyShare: 0, clusterShare: 0, label: 'clean' }
  const early = buys.filter((t) => t.at - createdAt < 120_000).reduce((s, t) => s + t.tokens, 0)
  let clustered = 0
  for (let i = 0; i < buys.length; i++) {
    const prev = buys[i - 1]
    const next = buys[i + 1]
    const near = (prev && buys[i].at - prev.at < 2000) || (next && next.at - buys[i].at < 2000)
    if (near) clustered += buys[i].tokens
  }
  const earlyShare = early / total
  const clusterShare = clustered / total
  const score = Math.round(Math.min(100, 100 * (0.6 * earlyShare + 0.4 * clusterShare) * 1.6))
  const label = score < 25 ? 'clean' : score < 55 ? 'watch' : 'heavy'
  return { score, earlyShare, clusterShare, label }
}
