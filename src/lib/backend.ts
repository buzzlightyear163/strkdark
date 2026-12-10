// The one seam between the frontend and the chain.
//
// Today every call goes to the demo backend (src/lib/mock.ts). When the
// Starknet backend is ready, implement `live` below with the same shapes and
// set SITE.demoMode = false in src/config.ts. Nothing in the UI changes.
// See BACKEND.md for what each call has to do on chain.

import { SITE, FEES } from '../config'
import { mock } from './mock'
import { tokensForUsd, usdForTokens } from './curve'
import type { Coin, CreatorFee, FlowProgress, FlowStep, LaunchInput, Note, PricePoint, Trade } from './types'

export interface Backend {
  start(): void
  subscribe(fn: (t: Trade) => void): () => void
  coins(): Promise<Coin[]>
  coin(id: string): Promise<Coin | undefined>
  trades(coinId?: string, limit?: number): Promise<Trade[]>
  allTrades(coinId: string): Promise<Trade[]>
  series(coinId: string): Promise<PricePoint[]>
  quoteBuy(coinId: string, usd: number): Promise<number> // tokens out
  quoteSell(coinId: string, tokens: number): Promise<number> // usd out
  buy(coinId: string, sol: number, onProgress: (p: FlowProgress) => void): Promise<Note>
  sell(noteId: string, tokens: number, onProgress: (p: FlowProgress) => void): Promise<Note>
  launch(input: LaunchInput, onProgress: (p: FlowProgress) => void): Promise<Coin>
  withdraw(noteId: string, solanaAddress: string, onProgress: (p: FlowProgress) => void): Promise<void>
  notes(owner: string): Promise<Note[]>
  fees(owner: string): Promise<CreatorFee[]>
  claim(coinId: string, onProgress: (p: FlowProgress) => void): Promise<void>
  image(coinId: string): string | undefined
  solUsd(): Promise<number>
}

export const BUY_STEPS: FlowStep[] = [
  { key: 'sign', label: 'Approve in Phantom', detail: 'You sign one transaction on Solana.' },
  { key: 'swap', label: 'Swap SOL to USDC', detail: 'Your SOL becomes USDC on Solana.' },
  { key: 'bridge', label: 'Send USDC to Starknet', detail: "Circle's bridge moves the USDC to Starknet." },
  { key: 'shield', label: 'Enter the privacy pool', detail: 'The USDC lands as a private note only you can open.' },
  { key: 'buy', label: 'Buy from the curve', detail: 'The pool buys from the curve. Your address never touches it.' },
  { key: 'done', label: 'Coin received', detail: 'Your coins sit in a new private note.' },
]

export const SELL_STEPS: FlowStep[] = [
  { key: 'sign', label: 'Approve', detail: 'Unlock your note with your Starknet key.' },
  { key: 'sell', label: 'Sell to the curve', detail: 'The pool sells for you. Only the trade is public.' },
  { key: 'note', label: 'USDC note created', detail: 'Proceeds land as a private USDC note.' },
]

export const LAUNCH_STEPS: FlowStep[] = [
  { key: 'sign', label: 'Approve in Phantom', detail: `You pay the ${FEES.launchSol} SOL launch fee plus your dev buy.` },
  { key: 'bridge', label: 'Send to Starknet', detail: "Circle's bridge carries the funds over." },
  { key: 'deploy', label: 'Deploy the coin', detail: 'The coin contract goes live on Starknet.' },
  { key: 'curve', label: 'Open the curve', detail: 'Trading opens on the bonding curve.' },
  { key: 'dev', label: 'Lock the dev buy', detail: 'Your dev buy is public and locked.' },
]

export const WITHDRAW_STEPS: FlowStep[] = [
  { key: 'sign', label: 'Approve', detail: 'Unlock your note with your Starknet key.' },
  { key: 'exit', label: 'Leave the pool', detail: 'USDC exits the pool to the bridge, not to your address.' },
  { key: 'bridge', label: 'Send USDC to Solana', detail: "Circle's bridge carries it back." },
  { key: 'done', label: 'Received in Phantom', detail: 'USDC arrives in your Phantom wallet.' },
]

export const CLAIM_STEPS: FlowStep[] = [
  { key: 'sign', label: 'Approve', detail: 'Sign the claim with your Starknet key.' },
  { key: 'claim', label: 'Claim creator fees', detail: 'Fees move into a private USDC note.' },
]

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function simulate(steps: FlowStep[], onProgress: (p: FlowProgress) => void, pace = 900) {
  for (let i = 0; i < steps.length; i++) {
    onProgress({ step: i, state: 'active' })
    await wait(pace + Math.random() * pace)
  }
  onProgress({ step: steps.length - 1, state: 'done' })
}

let cachedSol = 0
async function fetchSolUsd(): Promise<number> {
  if (cachedSol) return cachedSol
  try {
    const res = await fetch('https://lite-api.jup.ag/price/v3?ids=So11111111111111111111111111111111111111112')
    const j = await res.json()
    const p = j?.So11111111111111111111111111111111111111112?.usdPrice
    if (typeof p === 'number' && p > 0) cachedSol = p
  } catch {
    /* fall back below */
  }
  return cachedSol || 140
}

const demo: Backend = {
  start: () => mock.start(),
  subscribe: (fn) => {
    const off = mock.subscribe(fn)
    return () => void off()
  },
  coins: async () => mock.coins(),
  coin: async (id) => mock.coin(id),
  trades: async (id, limit) => mock.trades(id, limit),
  allTrades: async (id) => mock.allTrades(id),
  series: async (id) => mock.series(id),
  quoteBuy: async (id, usd) => {
    const c = mock.coin(id)
    if (!c) return 0
    const fee = usd * (FEES.tradePct / 100)
    return c.status === 'curve' ? tokensForUsd(mock.sold(id), usd - fee) : (usd - fee) / c.priceUsd
  },
  quoteSell: async (id, tokens) => {
    const c = mock.coin(id)
    if (!c) return 0
    const gross = c.status === 'curve' ? usdForTokens(mock.sold(id), tokens) : tokens * c.priceUsd
    return gross * (1 - FEES.tradePct / 100)
  },
  buy: async (id, sol, onProgress) => {
    const usd = sol * (await fetchSolUsd())
    const tokens = await demo.quoteBuy(id, usd)
    await simulate(BUY_STEPS, onProgress)
    mock.addTrade(id, 'buy', usd, tokens)
    const note: Note = { id: Math.random().toString(16).slice(2, 10), kind: 'coin', coinId: id, amount: tokens, usd, createdAt: Date.now() }
    mock.saveNotes([...mock.notes(), note])
    return note
  },
  sell: async (noteId, tokens, onProgress) => {
    const notes = mock.notes()
    const n = notes.find((x) => x.id === noteId)
    if (!n || !n.coinId) throw new Error('Note not found')
    const usd = await demo.quoteSell(n.coinId, tokens)
    await simulate(SELL_STEPS, onProgress)
    mock.addTrade(n.coinId, 'sell', usd, tokens)
    n.amount -= tokens
    n.usd = Math.max(0, n.usd * (n.amount / (n.amount + tokens)))
    const out: Note = { id: Math.random().toString(16).slice(2, 10), kind: 'usdc', amount: usd, usd, createdAt: Date.now() }
    mock.saveNotes([...notes.filter((x) => x.amount > 0.0001), out])
    return out
  },
  launch: async (input, onProgress) => {
    await simulate(LAUNCH_STEPS, onProgress, 1000)
    return mock.launch(input, await fetchSolUsd())
  },
  withdraw: async (noteId, _addr, onProgress) => {
    await simulate(WITHDRAW_STEPS, onProgress)
    mock.saveNotes(mock.notes().filter((n) => n.id !== noteId))
  },
  notes: async () => mock.notes(),
  fees: async () => mock.fees(),
  claim: async (coinId, onProgress) => {
    const f = mock.fees().find((x) => x.coinId === coinId)
    await simulate(CLAIM_STEPS, onProgress)
    mock.claimFees(coinId)
    if (f && f.unclaimedUsd > 0) {
      mock.saveNotes([...mock.notes(), { id: Math.random().toString(16).slice(2, 10), kind: 'usdc', amount: f.unclaimedUsd, usd: f.unclaimedUsd, createdAt: Date.now() }])
    }
  },
  image: (id) => mock.image(id),
  solUsd: fetchSolUsd,
}

function notConnected(): never {
  throw new Error('The Starknet backend is not connected yet.')
}

// Fill these in when the backend exists. Shapes must match `Backend`.
const live: Backend = {
  start: () => {},
  subscribe: () => () => {},
  coins: async () => notConnected(),
  coin: async () => notConnected(),
  trades: async () => notConnected(),
  allTrades: async () => notConnected(),
  series: async () => notConnected(),
  quoteBuy: async () => notConnected(),
  quoteSell: async () => notConnected(),
  buy: async () => notConnected(),
  sell: async () => notConnected(),
  launch: async () => notConnected(),
  withdraw: async () => notConnected(),
  notes: async () => notConnected(),
  fees: async () => notConnected(),
  claim: async () => notConnected(),
  image: () => undefined,
  solUsd: fetchSolUsd,
}

export const api: Backend = SITE.demoMode ? demo : live
