export type CoinStatus = 'curve' | 'graduated'

export interface Coin {
  id: string // Starknet contract address of the coin
  name: string
  ticker: string
  description: string
  createdAt: number // ms
  creator: string // public: the creator's Starknet account
  priceUsd: number
  mcapUsd: number
  vol24hUsd: number
  change24h: number // percent
  curvePct: number // 0..100 progress to graduation
  status: CoinStatus
  privateHolders: number // count is public, identities are not
  trades24h: number
  bundleScore: number // 0..100, higher = more clustered buying
  devPct: number // public dev allocation in % of supply
  devUnlockAt: number // ms
  hue: number // used to draw the coin's avatar
  art?: string // which drawn image the coin uses when it has no upload
  seed: number
  x?: string
  web?: string
  tg?: string
}

export type Side = 'buy' | 'sell'

export interface Trade {
  id: string
  coinId: string
  at: number // ms
  side: Side
  usd: number
  tokens: number
  priceUsd: number
  // Buyers are private. `dev` marks the one public, locked dev buy.
  actor: 'private' | 'dev'
  noteTag: string // short public tag of the pool transaction, never the buyer
}

export interface PricePoint {
  t: number
  p: number
}

export interface Note {
  id: string
  kind: 'coin' | 'usdc'
  coinId?: string
  amount: number
  usd: number
  createdAt: number
}

export interface CreatorFee {
  coinId: string
  unclaimedUsd: number
  claimedUsd: number
}

export interface LaunchInput {
  name: string
  ticker: string
  description: string
  image?: string // data URL for now
  x?: string
  web?: string
  tg?: string
  devBuySol: number
}

export type StepState = 'waiting' | 'active' | 'done' | 'error'

export interface FlowStep {
  key: string
  label: string
  detail: string
}

export interface FlowProgress {
  step: number // index of the active step
  state: StepState
  message?: string
}
