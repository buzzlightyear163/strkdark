import { api } from '../lib/backend'
import type { Coin } from '../lib/types'

// Uploaded image if there is one; otherwise a generated mark from the coin's
// seed so every coin has a face without anyone hosting images yet.
export function CoinAvatar({ coin, size = 40 }: { coin: Pick<Coin, 'id' | 'hue' | 'seed' | 'ticker'>; size?: number }) {
  const img = api.image(coin.id)
  const radius = size >= 64 ? 14 : 8
  if (img) {
    return <img src={img} width={size} height={size} alt="" style={{ borderRadius: radius, objectFit: 'cover', flex: 'none', background: '#eee' }} />
  }
  const h = coin.hue
  const s = coin.seed
  const kind = s % 4
  const bg1 = `hsl(${h} 70% 56%)`
  const bg2 = `hsl(${(h + 40) % 360} 75% 38%)`
  const gid = 'g' + coin.id.slice(3, 11)
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ borderRadius: radius, flex: 'none' }} aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={bg1} />
          <stop offset="1" stopColor={bg2} />
        </linearGradient>
      </defs>
      <rect width="40" height="40" fill={`url(#${gid})`} />
      {kind === 0 && <circle cx="20" cy="20" r="10" fill="#fff" opacity="0.92" />}
      {kind === 1 && <path d="M8 28 L20 8 L32 28 Z" fill="#fff" opacity="0.92" />}
      {kind === 2 && <rect x="10" y="10" width="20" height="20" rx="3" fill="#fff" opacity="0.92" transform="rotate(45 20 20)" />}
      {kind === 3 && <path d="M8 20 h24 M20 8 v24" stroke="#fff" strokeWidth="6" opacity="0.92" />}
      <rect x="6" y="18" width="28" height="5" fill="#000" />
    </svg>
  )
}
