import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

interface PhantomProvider {
  isPhantom?: boolean
  publicKey?: { toString(): string } | null
  connect(opts?: { onlyIfTrusted?: boolean }): Promise<{ publicKey: { toString(): string } }>
  disconnect(): Promise<void>
  on?(event: string, cb: (...args: unknown[]) => void): void
}

declare global {
  interface Window {
    phantom?: { solana?: PhantomProvider }
    solana?: PhantomProvider
  }
}

function provider(): PhantomProvider | undefined {
  const p = window.phantom?.solana ?? window.solana
  return p?.isPhantom ? p : undefined
}

// The Starknet account that belongs to a Phantom wallet. The backend derives
// it deterministically from a Phantom signature; the demo derives a stand-in
// from the public key so it stays the same between visits.
export function starknetAccountFor(solana: string): string {
  let h1 = 0x811c9dc5
  let out = ''
  for (let round = 0; round < 8; round++) {
    for (let i = 0; i < solana.length; i++) {
      h1 ^= solana.charCodeAt(i) + round
      h1 = Math.imul(h1, 0x01000193) >>> 0
    }
    out += h1.toString(16).padStart(8, '0')
  }
  return '0x0' + out.slice(0, 63)
}

interface WalletCtx {
  address?: string
  starknet?: string
  hasPhantom: boolean
  connecting: boolean
  error?: string
  connect(): Promise<void>
  disconnect(): Promise<void>
}

const Ctx = createContext<WalletCtx | null>(null)

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string>()
  const [connecting, setConnecting] = useState(false)
  const [error, setError] = useState<string>()
  const [hasPhantom, setHasPhantom] = useState(false)

  useEffect(() => {
    const p = provider()
    setHasPhantom(!!p)
    if (!p) return
    p.connect({ onlyIfTrusted: true })
      .then((r) => setAddress(r.publicKey.toString()))
      .catch(() => {})
    p.on?.('accountChanged', (pk) => setAddress(pk ? String(pk) : undefined))
    p.on?.('disconnect', () => setAddress(undefined))
  }, [])

  const connect = useCallback(async () => {
    const p = provider()
    if (!p) {
      window.open('https://phantom.com/download', '_blank', 'noopener')
      return
    }
    setConnecting(true)
    setError(undefined)
    try {
      const r = await p.connect()
      setAddress(r.publicKey.toString())
    } catch {
      setError('Phantom did not connect. Open Phantom and try again.')
    } finally {
      setConnecting(false)
    }
  }, [])

  const disconnect = useCallback(async () => {
    await provider()?.disconnect()
    setAddress(undefined)
  }, [])

  const value = useMemo<WalletCtx>(
    () => ({ address, starknet: address ? starknetAccountFor(address) : undefined, hasPhantom, connecting, error, connect, disconnect }),
    [address, hasPhantom, connecting, error, connect, disconnect],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useWallet() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useWallet outside WalletProvider')
  return v
}
