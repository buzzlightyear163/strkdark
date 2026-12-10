// Demo backend. Generates believable launches, trades and notes so the
// whole frontend can run before the Starknet backend exists. Replace by
// implementing the same Backend interface in src/lib/backend.ts.

import { CURVE } from '../config'
import { mcapAt, priceAt, readBundle, tokensForUsd } from './curve'
import type { Coin, CreatorFee, LaunchInput, Note, PricePoint, Trade } from './types'

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hex(r: () => number, n: number) {
  let s = ''
  for (let i = 0; i < n; i++) s += Math.floor(r() * 16).toString(16)
  return s
}

export function starkAddress(r: () => number) {
  return '0x0' + hex(r, 63)
}

const SEEDS: Array<[string, string, string, string]> = [
  ['Felt', 'FELT', 'Every number on Starknet is a felt. This one is yours.', 'felt'],
  ['Cairo', 'CAIRO', 'Named after the language every Starknet contract speaks.', 'pyramid'],
  ['Nonce', 'NONCE', 'Goes up by one. Never goes back.', 'stack'],
  ['Prover', 'PROVE', 'Proves everything. Explains nothing.', 'prism'],
  ['Eight Users', 'EIGHT', 'They said Starknet had eight users. We are the eight.', 'eight'],
  ['Blake', 'BLAKE', 'Hashed with BLAKE2s. Built for the quantum years.', 'crystal'],
  ['Vault', 'VAULT', 'Lives on the vault chain. Does not come out.', 'vault'],
  ['Q-Day', 'QDAY', 'The day elliptic curves stop working. Be early.', 'eclipse'],
  ['Dark Note', 'NOTE', 'An encrypted note with a coin attached.', 'card'],
  ['Calldata', 'CALL', 'Pure calldata. No context.', 'brackets'],
  ['Watchtower', 'WATCH', 'Sees the attack. Delays the transfer.', 'eye'],
  ['Stwo', 'STWO', 'Named after the prover. Fast on purpose.', 'twin'],
  ['Paymaster', 'PAYM', 'Pays your gas, keeps your secrets.', 'coin'],
  ['Pool', 'POOL', 'One pool. Every shielded asset. Deep water.', 'drop'],
  ['Sequencer', 'SEQ', 'Orders every trade on Starknet. Not your life.', 'bars'],
  ['Shadow', 'SHDW', 'One shadow account per dApp. One coin per shadow.', 'orb'],
]

interface CoinState {
  coin: Coin
  trades: Trade[]
  sold: number // tokens sold on the curve (includes dev buy)
}

const NOW = Date.now()
const state = new Map<string, CoinState>()
const listeners = new Set<(t: Trade) => void>()

function makeHistory(r: () => number, createdAt: number, targetFrac: number, graduated: boolean, bundleProb: number, devPct: number) {
  const trades: Trade[] = []
  const devTokens = (devPct / 100) * CURVE.supply
  let sold = devTokens
  trades.push({
    id: 'd' + hex(r, 10),
    coinId: '',
    at: createdAt + 4000,
    side: 'buy',
    usd: devTokens * priceAt(devTokens / 2),
    tokens: devTokens,
    priceUsd: priceAt(devTokens),
    actor: 'dev',
    noteTag: hex(r, 6),
  })
  const end = Math.min(NOW - 5000, createdAt + (graduated ? 0.7 : 1) * (NOW - createdAt))
  const target = (graduated ? 1 : targetFrac) * CURVE.curveSupply
  const n = 50 + Math.floor(r() * 120)
  // raw token deltas, later scaled so the curve lands on target
  const raw: Array<{ at: number; d: number }> = []
  let t = createdAt + 8000
  const span = end - t
  for (let i = 0; i < n; i++) {
    const early = i < n * 0.15
    const bundled = early && r() < bundleProb
    const gap = bundled ? 300 + r() * 1200 : (span / n) * (0.2 + r() * 1.6)
    t = Math.min(end, t + gap)
    const isSell = !early && r() < 0.27
    const size = Math.pow(r(), 2.2) * (bundled ? 2.5 : 1) + 0.05
    raw.push({ at: t, d: isSell ? -size * 0.7 : size })
  }
  const net = raw.reduce((s, x) => s + x.d, 0)
  const scale = Math.max(target - devTokens, CURVE.curveSupply * 0.01) / Math.max(net, 0.0001)
  for (const x of raw) {
    let d = x.d * scale
    if (sold + d < devTokens * 0.5) d = Math.abs(d) * 0.3
    if (sold + d > CURVE.curveSupply) d = CURVE.curveSupply - sold
    if (Math.abs(d) < 1) continue
    const before = sold
    sold += d
    const p = priceAt((before + sold) / 2)
    trades.push({
      id: hex(r, 12),
      coinId: '',
      at: x.at,
      side: d > 0 ? 'buy' : 'sell',
      usd: Math.abs(d) * p,
      tokens: Math.abs(d),
      priceUsd: priceAt(sold),
      actor: 'private',
      noteTag: hex(r, 6),
    })
  }
  return { trades, sold }
}

function buildCoin(i: number, name: string, ticker: string, description: string, art: string): CoinState {
  const seed = 1000 + i * 7919
  const r = rng(seed)
  const ageH = 0.4 + Math.pow(r(), 1.6) * 70
  const createdAt = NOW - ageH * 3_600_000
  const graduated = i === 0 || i === 4 || i === 9
  const targetFrac = graduated ? 1 : 0.06 + r() * 0.9
  const bundleProb = r() < 0.3 ? 0.7 : r() * 0.25
  const devPct = 0.8 + Math.round(r() * 30) / 10
  const id = starkAddress(r)
  const { trades, sold } = makeHistory(r, createdAt, targetFrac, graduated, bundleProb, devPct)
  trades.forEach((t) => (t.coinId = id))

  // graduated coins keep trading on Ekubo after the curve fills
  let priceUsd = priceAt(sold)
  if (graduated) {
    const gradAt = trades[trades.length - 1].at
    let p = priceAt(CURVE.curveSupply)
    let at = gradAt
    const steps = 40 + Math.floor(r() * 40)
    for (let k = 0; k < steps; k++) {
      at += (NOW - gradAt) / steps
      const drift = (r() - 0.42) * 0.09
      p = Math.max(p * 0.4, p * (1 + drift))
      const usd = 50 + Math.pow(r(), 2) * 2400
      trades.push({
        id: hex(r, 12),
        coinId: id,
        at: Math.min(at, NOW - 2000),
        side: drift >= 0 ? 'buy' : 'sell',
        usd,
        tokens: usd / p,
        priceUsd: p,
        actor: 'private',
        noteTag: hex(r, 6),
      })
    }
    priceUsd = p
  }

  const coin: Coin = {
    id,
    name,
    ticker,
    description,
    createdAt,
    creator: starkAddress(r),
    priceUsd,
    mcapUsd: priceUsd * CURVE.supply,
    vol24hUsd: 0,
    change24h: 0,
    curvePct: graduated ? 100 : (sold / CURVE.curveSupply) * 100,
    status: graduated ? 'graduated' : 'curve',
    privateHolders: 20 + Math.floor((sold / CURVE.curveSupply) * 600 + r() * 80),
    trades24h: 0,
    bundleScore: 0,
    devPct,
    devUnlockAt: createdAt + CURVE.devLockDays * 86_400_000,
    hue: Math.floor(r() * 360),
    seed,
    art,
    x: 'https://x.com/',
  }
  const st: CoinState = { coin, trades, sold }
  refreshStats(st)
  return st
}

function refreshStats(st: CoinState) {
  const c = st.coin
  const dayAgo = Date.now() - 86_400_000
  const recent = st.trades.filter((t) => t.at >= dayAgo)
  c.vol24hUsd = recent.reduce((s, t) => s + t.usd, 0)
  c.trades24h = recent.length
  const first = st.trades.find((t) => t.at >= dayAgo) ?? st.trades[0]
  const startP = first ? first.priceUsd : c.priceUsd
  c.change24h = ((c.priceUsd - startP) / startP) * 100
  c.mcapUsd = c.priceUsd * CURVE.supply
  c.bundleScore = readBundle(st.trades, c.createdAt).score
}

SEEDS.forEach(([n, t, d, a], i) => {
  const st = buildCoin(i, n, t, d, a)
  state.set(st.coin.id, st)
})

// user-launched coins survive reloads in demo mode
const LS_COINS = 'strkdark.demo.coins'
const LS_NOTES = 'strkdark.demo.notes'
const LS_FEES = 'strkdark.demo.fees'

function load<T>(k: string, fallback: T): T {
  try {
    const v = localStorage.getItem(k)
    return v ? (JSON.parse(v) as T) : fallback
  } catch {
    return fallback
  }
}
function save(k: string, v: unknown) {
  try {
    localStorage.setItem(k, JSON.stringify(v))
  } catch {
    /* storage can be unavailable; demo keeps working in memory */
  }
}

for (const saved of load<CoinState[]>(LS_COINS, [])) state.set(saved.coin.id, saved)

// live ticks
function tick() {
  const all = [...state.values()]
  const weights = all.map((s) => (s.coin.status === 'curve' ? 1 + s.coin.curvePct / 30 : 0.6))
  const sum = weights.reduce((a, b) => a + b, 0)
  let pick = Math.random() * sum
  let st = all[0]
  for (let i = 0; i < all.length; i++) {
    pick -= weights[i]
    if (pick <= 0) {
      st = all[i]
      break
    }
  }
  const isSell = Math.random() < 0.3
  const usd = 15 + Math.pow(Math.random(), 2.4) * 900
  const c = st.coin
  let tokens: number
  if (c.status === 'curve') {
    tokens = isSell ? Math.min(usd / c.priceUsd, st.sold * 0.02) : tokensForUsd(st.sold, usd)
    st.sold = Math.max(0, Math.min(CURVE.curveSupply, st.sold + (isSell ? -tokens : tokens)))
    c.priceUsd = priceAt(st.sold)
    c.curvePct = (st.sold / CURVE.curveSupply) * 100
    if (st.sold >= CURVE.curveSupply) c.status = 'graduated'
  } else {
    tokens = usd / c.priceUsd
    c.priceUsd *= 1 + (isSell ? -1 : 1) * (usd / (c.mcapUsd * 0.08))
  }
  if (!isSell && Math.random() < 0.35) c.privateHolders += 1
  const trade: Trade = {
    id: Math.random().toString(16).slice(2, 14),
    coinId: c.id,
    at: Date.now(),
    side: isSell ? 'sell' : 'buy',
    usd,
    tokens,
    priceUsd: c.priceUsd,
    actor: 'private',
    noteTag: Math.random().toString(16).slice(2, 8),
  }
  st.trades.push(trade)
  refreshStats(st)
  listeners.forEach((fn) => fn(trade))
}

let timer: ReturnType<typeof setTimeout> | undefined
function loop() {
  tick()
  timer = setTimeout(loop, 1400 + Math.random() * 2600)
}

export const mock = {
  start() {
    if (!timer) timer = setTimeout(loop, 1200)
  },
  subscribe(fn: (t: Trade) => void) {
    listeners.add(fn)
    return () => listeners.delete(fn)
  },
  coins(): Coin[] {
    return [...state.values()].map((s) => ({ ...s.coin }))
  },
  coin(id: string): Coin | undefined {
    const s = state.get(id)
    return s ? { ...s.coin } : undefined
  },
  trades(id?: string, limit = 60): Trade[] {
    const list = id
      ? [...(state.get(id)?.trades ?? [])]
      : [...state.values()].flatMap((s) => s.trades.slice(-3))
    return list.sort((a, b) => b.at - a.at).slice(0, limit)
  },
  allTrades(id: string): Trade[] {
    return [...(state.get(id)?.trades ?? [])]
  },
  series(id: string): PricePoint[] {
    const s = state.get(id)
    if (!s) return []
    return s.trades.map((t) => ({ t: t.at, p: t.priceUsd }))
  },
  sold(id: string) {
    return state.get(id)?.sold ?? 0
  },
  addTrade(id: string, side: 'buy' | 'sell', usd: number, tokens: number) {
    const st = state.get(id)
    if (!st) return
    const c = st.coin
    if (c.status === 'curve') {
      st.sold = Math.max(0, Math.min(CURVE.curveSupply, st.sold + (side === 'buy' ? tokens : -tokens)))
      c.priceUsd = priceAt(st.sold)
      c.curvePct = (st.sold / CURVE.curveSupply) * 100
    }
    const trade: Trade = {
      id: Math.random().toString(16).slice(2, 14),
      coinId: id,
      at: Date.now(),
      side,
      usd,
      tokens,
      priceUsd: c.priceUsd,
      actor: 'private',
      noteTag: Math.random().toString(16).slice(2, 8),
    }
    st.trades.push(trade)
    refreshStats(st)
    listeners.forEach((fn) => fn(trade))
    persistUserCoin(id)
  },
  launch(input: LaunchInput, solUsd: number): Coin {
    const r = rng(Math.floor(Math.random() * 1e9))
    const id = starkAddress(r)
    const createdAt = Date.now()
    const devUsd = input.devBuySol * solUsd
    const devTokens = devUsd > 0 ? tokensForUsd(0, devUsd) : 0
    const coin: Coin = {
      id,
      name: input.name,
      ticker: input.ticker.toUpperCase(),
      description: input.description,
      createdAt,
      creator: starkAddress(r),
      priceUsd: priceAt(devTokens),
      mcapUsd: mcapAt(devTokens),
      vol24hUsd: devUsd,
      change24h: 0,
      curvePct: (devTokens / CURVE.curveSupply) * 100,
      status: 'curve',
      privateHolders: 0,
      trades24h: devTokens ? 1 : 0,
      bundleScore: 0,
      devPct: (devTokens / CURVE.supply) * 100,
      devUnlockAt: createdAt + CURVE.devLockDays * 86_400_000,
      hue: Math.floor(r() * 360),
      seed: Math.floor(r() * 1e6),
      x: input.x,
      web: input.web,
      tg: input.tg,
    }
    const trades: Trade[] = devTokens
      ? [{ id: hex(r, 12), coinId: id, at: createdAt, side: 'buy', usd: devUsd, tokens: devTokens, priceUsd: coin.priceUsd, actor: 'dev', noteTag: hex(r, 6) }]
      : []
    const st: CoinState = { coin, trades, sold: devTokens }
    state.set(id, st)
    if (input.image) imageCache.set(id, input.image)
    persistUserCoin(id)
    const fees = load<CreatorFee[]>(LS_FEES, [])
    fees.push({ coinId: id, unclaimedUsd: 0, claimedUsd: 0 })
    save(LS_FEES, fees)
    return { ...coin }
  },
  image(id: string) {
    return imageCache.get(id) ?? load<Record<string, string>>('strkdark.demo.images', {})[id]
  },
  notes(): Note[] {
    return load<Note[]>(LS_NOTES, [])
  },
  saveNotes(n: Note[]) {
    save(LS_NOTES, n)
  },
  fees(): CreatorFee[] {
    const list = load<CreatorFee[]>(LS_FEES, [])
    // fees accrue from public volume on coins you created
    return list.map((f) => {
      const st = state.get(f.coinId)
      const earned = st ? st.trades.filter((t) => t.actor !== 'dev').reduce((s, t) => s + t.usd, 0) * 0.005 : 0
      return { ...f, unclaimedUsd: Math.max(0, earned - f.claimedUsd) }
    })
  },
  claimFees(coinId: string) {
    const list = load<CreatorFee[]>(LS_FEES, [])
    const live = this.fees()
    const f = list.find((x) => x.coinId === coinId)
    const l = live.find((x) => x.coinId === coinId)
    if (f && l) f.claimedUsd += l.unclaimedUsd
    save(LS_FEES, list)
  },
}

const imageCache = new Map<string, string>()

function persistUserCoin(id: string) {
  const isUser = load<CoinState[]>(LS_COINS, []).some((s) => s.coin.id === id) || !SEEDS.some(([, t]) => t === state.get(id)?.coin.ticker)
  if (!isUser) return
  const list = load<CoinState[]>(LS_COINS, []).filter((s) => s.coin.id !== id)
  const st = state.get(id)
  if (st) list.push({ ...st, trades: st.trades.slice(-200) })
  save(LS_COINS, list)
  const img = imageCache.get(id)
  if (img) {
    const imgs = load<Record<string, string>>('strkdark.demo.images', {})
    imgs[id] = img
    save('strkdark.demo.images', imgs)
  }
}
