import { useEffect, useRef, useState } from 'react'
import { api } from './backend'
import type { Coin, Trade } from './types'

export function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(t)
  }, [ms])
  return now
}

// Coins, refreshed whenever a trade lands.
export function useCoins() {
  const [coins, setCoins] = useState<Coin[]>([])
  useEffect(() => {
    let alive = true
    const load = () => api.coins().then((c) => alive && setCoins(c))
    load()
    let pending = false
    const off = api.subscribe(() => {
      if (pending) return
      pending = true
      setTimeout(() => {
        pending = false
        load()
      }, 400)
    })
    return () => {
      alive = false
      off()
    }
  }, [])
  return coins
}

export function useCoin(id: string | undefined) {
  const [coin, setCoin] = useState<Coin | undefined | null>(null)
  useEffect(() => {
    if (!id) return
    let alive = true
    const load = () => api.coin(id).then((c) => alive && setCoin(c))
    load()
    const off = api.subscribe((t) => t.coinId === id && load())
    return () => {
      alive = false
      off()
    }
  }, [id])
  return coin
}

// Live tape. `fresh` holds ids of rows that just arrived, for the ink-in.
export function useTape(coinId?: string, limit = 14) {
  const [rows, setRows] = useState<Trade[]>([])
  const [fresh, setFresh] = useState<Set<string>>(new Set())
  const lim = useRef(limit)
  useEffect(() => {
    let alive = true
    api.trades(coinId, lim.current).then((t) => alive && setRows(t))
    const off = api.subscribe((t) => {
      if (coinId && t.coinId !== coinId) return
      setRows((r) => [t, ...r].slice(0, lim.current))
      setFresh((f) => new Set(f).add(t.id))
      setTimeout(() => setFresh((f) => {
        const n = new Set(f)
        n.delete(t.id)
        return n
      }), 1600)
    })
    return () => {
      alive = false
      off()
    }
  }, [coinId])
  return { rows, fresh }
}
